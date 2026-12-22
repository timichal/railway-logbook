import { availableParallelism } from "node:os";
import type { Pool } from "pg";
import { SCENIC_BACKTRACKING_ERROR } from "../lib/adminValidation";
import { coordinatesToWKT } from "../lib/coordinateUtils";
import { createPool } from "../lib/db";
import { lineLengthKmSql } from "../lib/lineLength";
import { formatStationProximity, refreshAllStationProximity } from "../lib/stationProximity";
import { PartCatalog } from "./lib/partCatalog";
import { emptySearchTimings, type SearchTimings } from "./lib/partNetwork";
import { loadAllPartRoutes, type PartRoutes } from "./lib/partRoutes";
import { type PathFinderOptions, RailwayPathFinder } from "./lib/railwayPathFinder";
import { runPool } from "./lib/runPool";

/**
 * How many routes are recalculated at once by default.
 *
 * Every route is recalculated independently of every other one, so this is the
 * one part of the import that parallelises for free. The ceiling is memory as
 * much as CPU: each worker holds its own bufferful of `RailwayPart`s, beside the
 * run's `PartCatalog`, and `importMapData` and `verifyRouteData` run with the
 * heap capped (RECALC_PERFORMANCE.md). Raise it by measuring, not by guessing.
 *
 * Never more than the machine has CPUs. On the server (2 vCPUs) the part
 * queries are CPU-bound, every buffer a hit, and 2 workers took 8.1 min where 4
 * took 7.9 (2026-11-16): the other two only queued for the same CPUs, which the
 * live site shares during a deploy. Locally the JS thread is the limit, and 4
 * stays.
 */
const DEFAULT_RECALC_CONCURRENCY = Math.min(4, availableParallelism());

/** Read `--concurrency=N` off the command line, falling back to the default. */
export function parseConcurrencyArg(args: string[]): number {
  const flag = args.find((arg) => arg.startsWith("--concurrency="));
  if (!flag) return DEFAULT_RECALC_CONCURRENCY;

  const value = Number(flag.slice("--concurrency=".length));
  if (!Number.isInteger(value) || value < 1) {
    console.error(`Ignoring invalid ${flag} — using ${DEFAULT_RECALC_CONCURRENCY}`);
    return DEFAULT_RECALC_CONCURRENCY;
  }
  return value;
}

/** A pool sized for `concurrency` workers, plus headroom for their UPDATEs. */
export function createRecalcPool(concurrency: number): Pool {
  return createPool({ max: concurrency + 2 });
}

interface RecalculationResult {
  totalRoutes: number;
  successfulRoutes: number;
  invalidRoutes: number;
  /** Closed, marked invalid or deleted by the admin while the run was going: left as they were. */
  changedMeanwhile: number;
  backtrackingRoutes: Array<{ track_id: number; from_station: string; to_station: string }>;
  errors: Array<{ track_id: number; from_station: string; to_station: string; error: string }>;
  timings: RecalcTimings;
}

/**
 * Where a run spent its time, summed over every route (see `SearchTimings`),
 * plus its round trips besides the part loads: the length query and the
 * UPDATE. `poolMs` is the wall-clock of the workers' run, the snapshot of
 * `partRoutes` before it left out.
 */
interface RecalcTimings extends SearchTimings {
  writeMs: number;
  poolMs: number;
}

function emptyRecalcTimings(): RecalcTimings {
  return { ...emptySearchTimings(), writeMs: 0, poolMs: 0 };
}

/**
 * The split of a run's time, printed as a diagnostics line under each count
 * (RECALC_PERFORMANCE.md reads it). The synchronous parts (building parts, end
 * parts, search) are time on the one JS thread every worker shares, so their
 * share of the wall-clock says how far that thread is the bottleneck; the rest
 * is waiting on Postgres.
 */
function formatTimings(timings: RecalcTimings): string {
  const seconds = (ms: number) => `${(ms / 1000).toFixed(0)}s`;
  const jsMs = timings.loadParseMs + timings.endPartsMs + timings.searchMs;
  const busy = timings.poolMs > 0 ? ((jsMs / timings.poolMs) * 100).toFixed(0) : "0";
  return (
    `  (Diagnostics. Summed over the workers: part queries ${seconds(timings.loadQueryMs)} (${timings.loads} loads), ` +
    `building parts ${seconds(timings.loadParseMs)}, end parts ${seconds(timings.endPartsMs)}, ` +
    `search ${seconds(timings.searchMs)}, length query and write ${seconds(timings.writeMs)}. ` +
    `JS thread busy ${seconds(jsMs)} of ${seconds(timings.poolMs)}, ${busy}%)`
  );
}

interface RecalculationOptions {
  /** Routes to recalculate at once. Defaults to DEFAULT_RECALC_CONCURRENCY. */
  concurrency?: number;
}

/**
 * The run's `PartCatalog`, loaded on first ask and shared by the routes and the
 * scenic lines. Not before: the initial import has nothing to recalculate, and
 * loading every part takes a while (seconds locally).
 */
type CatalogSource = () => Promise<PartCatalog>;

function lazyCatalog(db: Pool): CatalogSource {
  let loading: Promise<PartCatalog> | null = null;
  return () => {
    loading ??= (async () => {
      const started = Date.now();
      const catalog = await PartCatalog.load(db);
      console.log(
        `  Loaded ${catalog.size} railway parts in ${((Date.now() - started) / 1000).toFixed(0)}s`,
      );
      return catalog;
    })();
    return loading;
  };
}

/** What a route and a scenic line share, as read for recalculation. */
interface StoredGeometryRow {
  from_station: string;
  to_station: string;
  start_point: [number, number];
  end_point: [number, number];
  length_km: number;
}

/**
 * The columns behind StoredGeometryRow. Only what recalculation actually reads.
 * Notably not the existing geometry: it is replaced wholesale, and
 * ST_AsGeoJSON'ing every route's full linestring just to discard it was costing
 * a serialise-and-ship per route.
 */
const STORED_GEOMETRY_COLUMNS = `
  from_station,
  to_station,
  ARRAY[ST_X(starting_coordinate), ST_Y(starting_coordinate)] AS start_point,
  ARRAY[ST_X(ending_coordinate), ST_Y(ending_coordinate)] AS end_point,
  length_km`;

/** One route as read from the database, ready to recalculate. */
interface RouteRow extends StoredGeometryRow {
  track_id: number;
  intended_backtracking: boolean;
  hidden: boolean;
}

/** What became of one route. Aggregated into RecalculationResult in track_id order. */
type RouteOutcome =
  | { status: "recalculated"; hasBacktracking: boolean }
  | { status: "invalid"; error: string }
  | { status: "changedMeanwhile" };

/**
 * Recalculate a geometry from its stored click points and judge it against the
 * stored length: what a route and a scenic line have in common. Writes nothing.
 * `finder` is how it is searched: a scenic line avoiding backtracking as its save
 * did, a route keeping off other routes' track (`PathFinderOptions`).
 */
async function recalculateGeometry(
  db: Pool,
  row: StoredGeometryRow,
  finder: Omit<PathFinderOptions, "quiet" | "timings" | "catalog">,
  catalog: PartCatalog,
  timings: RecalcTimings,
): Promise<
  | { status: "invalid"; error: string }
  | { status: "ok"; lineString: string; newLength: number; hasBacktracking: boolean }
> {
  const originalLength = row.length_km;

  // Quiet rather than silenced from outside: a bulk run makes thousands of these
  // searches, several at a time, and their progress logging would bury the
  // summary. See PathFinderOptions for why patching the global console.log —
  // which is what this used to do — cannot survive two overlapping searches.
  const pathFinder = new RailwayPathFinder({ ...finder, quiet: true, timings, catalog });

  // Deliberately no try/catch. Every way pathfinding can fail comes back as
  // null — the one failure that throws, a part combination whose chain doesn't
  // connect ("Chain is broken"), is caught per combination inside the finder —
  // so what does throw is the part-loading query or a bug. Catching it here
  // used to write e.g. "Connection terminated unexpectedly" as the route's
  // error_message with is_valid = FALSE, and since a recalculation passes
  // invalid routes by, nothing looked at the route again. Let it stop the run
  // instead.
  const path = await pathFinder.findPathFromCoordinates(db, row.start_point, row.end_point);
  if (!path) {
    return { status: "invalid", error: "No path found between starting and ending coordinates" };
  }

  const lineString = coordinatesToWKT(path.coordinates);
  const lengthStart = performance.now();
  const lengthQuery = await db.query<{ new_length_km: number }>(
    `SELECT ${lineLengthKmSql("$1")} AS new_length_km`,
    [lineString],
  );
  timings.writeMs += performance.now() - lengthStart;

  const newLength = lengthQuery.rows[0].new_length_km;
  const lengthDiff = Math.abs(newLength - originalLength);
  const lengthDiffPercent = (lengthDiff / originalLength) * 100;

  // A row with no usable stored length (NULL or 0) has nothing to compare
  // against — the percentage would be NaN/Infinity — so accept the
  // recalculated geometry, which also backfills the missing length.
  const comparable = Number.isFinite(originalLength) && originalLength > 0;

  // Check if the new length differs significantly from the original
  // Consider invalid if difference is more than 0.1 km AND more than 1%
  if (comparable && lengthDiff > 0.1 && lengthDiffPercent > 1) {
    return {
      status: "invalid",
      error: `Distance mismatch: original ${originalLength.toFixed(2)} km, recalculated ${newLength.toFixed(2)} km (diff: ${lengthDiff.toFixed(2)} km, ${lengthDiffPercent.toFixed(1)}%)`,
    };
  }

  return { status: "ok", lineString, newLength, hasBacktracking: path.hasBacktracking ?? false };
}

/**
 * Recalculate one route and write the outcome.
 *
 * Both writes are conditional on the route still being valid and open, as it
 * was when the run listed it. An admin who closed it or marked it invalid in the
 * meantime has taken it over by hand, and the run leaves it be. (A re-pick of a
 * route that stays valid is not caught: the path found from the old points
 * overwrites the new geometry.)
 *
 * The UPDATE is autocommitted, one per route — deliberately not wrapped in a
 * transaction spanning the whole run, which would hold row locks on
 * `railway_routes` for the length of the import.
 */
async function recalculateAndStoreRoute(
  db: Pool,
  route: RouteRow,
  partRoutes: PartRoutes,
  catalog: PartCatalog,
  timings: RecalcTimings,
): Promise<RouteOutcome> {
  const outcome = await recalculateGeometry(
    db,
    route,
    {
      avoidOtherRoutes: { trackId: route.track_id, snapshot: partRoutes },
      intendedBacktracking: route.intended_backtracking,
    },
    catalog,
    timings,
  );

  const writeStart = performance.now();
  if (outcome.status === "invalid") {
    const marked = await db.query(
      `
      UPDATE railway_routes
      SET
        is_valid = FALSE,
        error_message = $1
      WHERE track_id = $2 AND is_valid AND NOT closed
    `,
      [outcome.error, route.track_id],
    );
    timings.writeMs += performance.now() - writeStart;

    return marked.rowCount === 0 ? { status: "changedMeanwhile" } : outcome;
  }

  // Update route with new geometry and has_backtracking flag
  const updated = await db.query(
    `
    UPDATE railway_routes
    SET
      geometry = ST_GeomFromText($1, 4326),
      length_km = $2,
      has_backtracking = $3
    WHERE track_id = $4 AND is_valid AND NOT closed
  `,
    [outcome.lineString, outcome.newLength, outcome.hasBacktracking, route.track_id],
  );
  timings.writeMs += performance.now() - writeStart;

  if (updated.rowCount === 0) return { status: "changedMeanwhile" };
  return { status: "recalculated", hasBacktracking: outcome.hasBacktracking };
}

/**
 * Recalculate every valid, open railway route from its stored click points.
 *
 * An invalid route is never recalculated. Once a route is invalid it is the
 * admin's to resolve by hand: a geometry re-pick, closing it, or marking it
 * under repair. A recalculation that happened to find a path again would
 * otherwise quietly undo that decision, or revalidate a route on a path the
 * admin had rejected (`markRouteInvalid`).
 *
 * Routes are recalculated `concurrency` at a time. This needs a Pool rather than
 * a Client: node-pg serialises concurrent queries on a single connection, so
 * workers sharing one would queue behind each other and gain nothing.
 */
async function recalculateAllRoutes(
  db: Pool,
  options: RecalculationOptions,
  getCatalog: CatalogSource,
): Promise<RecalculationResult> {
  const concurrency = options.concurrency ?? DEFAULT_RECALC_CONCURRENCY;

  const result: RecalculationResult = {
    totalRoutes: 0,
    successfulRoutes: 0,
    invalidRoutes: 0,
    changedMeanwhile: 0,
    backtrackingRoutes: [],
    errors: [],
    timings: emptyRecalcTimings(),
  };

  // Never a closed route: its geometry is frozen at what it was when it closed
  // (railway_routes.closed). Its tracks may be gone from OSM, and a recalculation
  // would only mark it invalid, or find some other path between its points.
  // Nor an invalid one (see above).
  const routes = await db.query<RouteRow>(`
    SELECT track_id, intended_backtracking, hidden, ${STORED_GEOMETRY_COLUMNS}
    FROM railway_routes
    WHERE is_valid AND NOT closed
    ORDER BY track_id
  `);

  result.totalRoutes = routes.rows.length;
  console.log(
    `  ${result.totalRoutes} valid, open routes to recalculate, ${concurrency} at a time (invalid and closed ones are left as they are)`,
  );
  if (result.totalRoutes === 0) return result;

  // Which routes run along which parts, once for the whole run: each route keeps
  // off the others' track as it stood before the run, so the outcome doesn't
  // depend on which routes the workers happen to rewrite first.
  // The part catalog loads meanwhile, on connections of its own: neither needs
  // the other, and each takes a while.
  const snapshotStart = Date.now();
  const [partRoutes, catalog] = await Promise.all([
    loadAllPartRoutes(db).then((snapshot) => {
      console.log(
        `  Found which routes run along which parts (${snapshot.size} parts) in ${((Date.now() - snapshotStart) / 1000).toFixed(0)}s`,
      );
      return snapshot;
    }),
    getCatalog(),
  ]);

  // A pathfinding failure is already an outcome (see recalculateGeometry), so a
  // throw means the database itself is unhappy (or a bug): runPool stops the run
  // rather than marking a route invalid over what is probably a transient fault.
  // Outcomes come back in track_id order, so the summary reads that way too.
  const poolStart = performance.now();
  const outcomes = await runPool(
    routes.rows,
    concurrency,
    (route) => recalculateAndStoreRoute(db, route, partRoutes, catalog, result.timings),
    (processed) => {
      if (processed % 10 === 0 || processed === result.totalRoutes) {
        process.stdout.write(`\r  ${processed}/${result.totalRoutes} routes done...`);
      }
    },
  );

  result.timings.poolMs = performance.now() - poolStart;
  // Ends the progress line (its last write is the total, never skipped).
  process.stdout.write("\n");

  for (const [index, route] of routes.rows.entries()) {
    const outcome = outcomes[index];
    const { track_id, from_station, to_station, intended_backtracking, hidden } = route;

    if (outcome.status === "recalculated") {
      result.successfulRoutes++;

      // Track routes with unintended backtracking (hasBacktracking=true AND intended_backtracking=false),
      // as the admin's filter has them: not a hidden one
      if (outcome.hasBacktracking && !intended_backtracking && !hidden) {
        result.backtrackingRoutes.push({ track_id, from_station, to_station });
      }
    } else if (outcome.status === "changedMeanwhile") {
      result.changedMeanwhile++;
    } else {
      result.invalidRoutes++;
      result.errors.push({ track_id, from_station, to_station, error: outcome.error });
    }
  }

  return result;
}

/** One scenic line as read from the database, ready to recalculate. */
interface ScenicLineRow extends StoredGeometryRow {
  id: number;
}

/** A scenic line the run marked invalid, and why. */
interface ScenicFailure {
  id: number;
  from_station: string;
  to_station: string;
  error: string;
}

interface ScenicRecalculationResult {
  total: number;
  invalid: ScenicFailure[];
}

/**
 * Recalculate every valid scenic line from its stored click points, exactly as
 * routes are (same pathfinder, same length check). A line that no longer routes,
 * or whose new path backtracks (which a save refuses outright), is marked invalid
 * and keeps its last geometry, which the user map goes on drawing — it is only a
 * highlight. Like an invalid route, an invalid line is left to the admin's
 * re-pick and never recalculated.
 */
async function recalculateScenicLines(
  db: Pool,
  options: RecalculationOptions,
  getCatalog: CatalogSource,
): Promise<ScenicRecalculationResult> {
  const lines = await db.query<ScenicLineRow>(`
    SELECT id, ${STORED_GEOMETRY_COLUMNS}
    FROM scenic_lines
    WHERE is_valid
    ORDER BY id
  `);
  if (lines.rows.length === 0) return { total: 0, invalid: [] };

  console.log(`  ${lines.rows.length} valid scenic lines to recalculate`);
  const catalog = await getCatalog();
  const timings = emptyRecalcTimings();
  const poolStart = performance.now();
  const outcomes = await runPool(
    lines.rows,
    options.concurrency ?? DEFAULT_RECALC_CONCURRENCY,
    async (line) => {
      const recalculated = await recalculateGeometry(
        db,
        line,
        { avoidBacktracking: true },
        catalog,
        timings,
      );
      const outcome =
        recalculated.status === "ok" && recalculated.hasBacktracking
          ? { status: "invalid" as const, error: SCENIC_BACKTRACKING_ERROR }
          : recalculated;
      const writeStart = performance.now();
      if (outcome.status === "invalid") {
        await db.query(
          "UPDATE scenic_lines SET is_valid = FALSE, error_message = $1 WHERE id = $2 AND is_valid",
          [outcome.error, line.id],
        );
      } else {
        await db.query(
          `
          UPDATE scenic_lines
          SET geometry = ST_GeomFromText($1, 4326), length_km = $2
          WHERE id = $3 AND is_valid
          `,
          [outcome.lineString, outcome.newLength, line.id],
        );
      }
      timings.writeMs += performance.now() - writeStart;
      return outcome;
    },
  );
  timings.poolMs = performance.now() - poolStart;

  const invalid = lines.rows.flatMap((line, index) => {
    const outcome = outcomes[index];
    return outcome.status === "invalid"
      ? [
          {
            id: line.id,
            from_station: line.from_station,
            to_station: line.to_station,
            error: outcome.error,
          },
        ]
      : [];
  });

  console.log(
    `  Scenic lines: ${lines.rows.length - invalid.length} recalculated, ${invalid.length} newly invalid`,
  );
  console.log(formatTimings(timings));
  return { total: lines.rows.length, invalid };
}

/** What a recalculation did, for `printRecalculationSummary`. */
export interface VerifyResult {
  routes: RecalculationResult;
  scenicLines: ScenicRecalculationResult;
}

/**
 * Recalculate the routes, then the scenic lines, printing their counts as it
 * goes. The routes and lines it marked invalid are listed by
 * `printRecalculationSummary`, which the caller prints last, so that they end
 * the log rather than sit somewhere in its middle.
 */
export async function verifyAndRecalculateRoutes(
  db: Pool,
  options: RecalculationOptions = {},
): Promise<VerifyResult> {
  const started = performance.now();
  const getCatalog = lazyCatalog(db);
  const routes = await recalculateAllRoutes(db, options, getCatalog);
  const elapsedMinutes = (performance.now() - started) / 60000;

  // An empty table is the initial import: nothing to count.
  if (routes.totalRoutes > 0) {
    const meanwhile =
      routes.changedMeanwhile > 0
        ? `, ${routes.changedMeanwhile} left as the admin changed them during the run`
        : "";
    console.log(
      `  Routes: ${routes.successfulRoutes} recalculated, ${routes.invalidRoutes} newly invalid, ` +
        `${routes.backtrackingRoutes.length} with unintended backtracking${meanwhile}, in ${elapsedMinutes.toFixed(1)} min`,
    );
    console.log(formatTimings(routes.timings));
  }

  const scenicLines = await recalculateScenicLines(db, options, getCatalog);
  return { routes, scenicLines };
}

/**
 * The outcome to act on: the counts, then every route and scenic line the run
 * marked invalid (and every route that now backtracks unintentionally), by name.
 * The deploy prints it as the last thing in its log.
 */
export function printRecalculationSummary({ routes, scenicLines }: VerifyResult): void {
  const named = (id: number, from: string, to: string) => `[${id}] ${from} → ${to}`;

  if (routes.totalRoutes === 0) {
    console.log("Routes: none to recalculate");
  } else {
    console.log(
      `Routes: ${routes.successfulRoutes} of ${routes.totalRoutes} recalculated, ${routes.invalidRoutes} newly invalid`,
    );
    if (routes.changedMeanwhile > 0) {
      console.log(
        `  ${routes.changedMeanwhile} closed, marked invalid or deleted by the admin during the run, left as they were`,
      );
    }
    for (const error of routes.errors) {
      console.log(
        `  invalid: ${named(error.track_id, error.from_station, error.to_station)}: ${error.error}`,
      );
    }
    for (const route of routes.backtrackingRoutes) {
      console.log(
        `  backtracks (not marked intended): ${named(route.track_id, route.from_station, route.to_station)}`,
      );
    }
  }

  if (scenicLines.total > 0) {
    console.log(
      `Scenic lines: ${scenicLines.total - scenicLines.invalid.length} of ${scenicLines.total} recalculated, ${scenicLines.invalid.length} newly invalid`,
    );
    for (const line of scenicLines.invalid) {
      console.log(
        `  invalid: ${named(line.id, line.from_station, line.to_station)}: ${line.error}`,
      );
    }
  }

  if (routes.invalidRoutes > 0 || scenicLines.invalid.length > 0) {
    console.log("Re-pick the invalid lines with Edit Geometry.");
  }
}

async function verifyRoutes(): Promise<void> {
  const args = process.argv.slice(2);
  const concurrency = parseConcurrencyArg(args);
  const pool = createRecalcPool(concurrency);

  try {
    console.log("=== Recalculating the routes and scenic lines ===");
    const result = await verifyAndRecalculateRoutes(pool, { concurrency });

    // Which stations the user map shows follows the route geometries this just moved
    console.log("");
    console.log("=== Flagging stations near the routes ===");
    console.log(`  ${formatStationProximity(await refreshAllStationProximity(pool))}`);

    console.log("");
    console.log("=== Summary ===");
    printRecalculationSummary(result);
  } catch (error) {
    console.error("Error verifying routes:", error);
    process.exit(1);
  } finally {
    await pool.end();
  }
}

// Run the script only if executed directly (not imported)
// Check if this file is being run directly by tsx
const isMainModule =
  process.argv[1]?.endsWith("verifyRouteData.ts") ||
  process.argv[1]?.endsWith("verifyRouteData.js");
if (isMainModule) {
  verifyRoutes().catch(console.error);
}
