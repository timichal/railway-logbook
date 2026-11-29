import fs from "node:fs";
import type { ClientBase } from "pg";
import { formatStationProximity, refreshAllStationProximity } from "../../lib/stationProximity";
import {
  createFeatureStreamStats,
  describeFeatureStream,
  streamFeatures,
} from "./geojsonFeatureStream";
import { PIECE_ID_BASE, PIECES_PER_WAY } from "./partPieces";

// GeoJSON types
interface GeoJSONGeometry {
  type: "Point" | "LineString";
  coordinates: number[] | number[][];
}

interface GeoJSONProperties {
  "@id"?: number;
  name?: string;
  [key: string]: unknown;
}

interface GeoJSONFeature {
  type: "Feature";
  geometry: GeoJSONGeometry;
  properties: GeoJSONProperties;
}

interface LoadResult {
  stationsCount: number;
  partsCount: number;
}

/** What loading the parts did to `railway_parts` (see applyStagedParts). */
interface PartChanges {
  added: number;
  changed: number;
  removed: number;
  unchanged: number;
}

/**
 * The parts are read into this first, then compared with `railway_parts` (see
 * applyStagedParts). A temp table: private to the loading session, dropped with
 * the transaction whichever way it ends, and written without WAL, trigger or
 * spatial index, which is most of what made inserting into `railway_parts` slow.
 */
const STAGED_PARTS = "railway_parts_staged";

/** Rows are sent in batches; 1000 x 4 parameters stays well under Postgres' 65535. */
const BATCH_SIZE = 1000;

/** Enough of the file's tail to see the `]}` that closes the collection. */
const TAIL_BYTES = 64;

interface StationRow {
  id: number;
  name: string;
  lon: number;
  lat: number;
}

interface PartRow {
  id: number;
  wkt: string;
  usage: string | null;
  highspeed: boolean;
}

/**
 * Refuse the whole import before a single row is touched if any file is missing,
 * empty or truncated.
 *
 * The loader clears stations and drops every part the files don't hold, so a
 * mistyped path or a transfer that died halfway would otherwise wipe the map and
 * only then discover it has nothing to put back — and with one file per region,
 * there is more than one chance to get that wrong. A pruned file ends with the
 * `]}` closing its FeatureCollection, so reading the last bytes catches a
 * truncated download without reading gigabytes.
 */
function validateGeoJSONFiles(paths: string[]): void {
  for (const path of paths) {
    let stat: fs.Stats;
    try {
      stat = fs.statSync(path);
    } catch {
      throw new Error(`Data file not found: ${path}`);
    }
    if (!stat.isFile()) throw new Error(`Not a file: ${path}`);
    if (stat.size === 0) throw new Error(`Data file is empty: ${path}`);

    const length = Math.min(TAIL_BYTES, stat.size);
    const tail = Buffer.alloc(length);
    const fd = fs.openSync(path, "r");
    try {
      fs.readSync(fd, tail, 0, length, stat.size - length);
    } finally {
      fs.closeSync(fd);
    }

    if (!tail.toString("utf8").trimEnd().endsWith("]}")) {
      throw new Error(
        `Data file looks truncated (does not end with "]}"), refusing to import: ${path}`,
      );
    }
  }
}

/** Insert a batch of stations. Parameterised: names come from OSM, i.e. third parties. */
async function insertStations(client: ClientBase, rows: StationRow[]): Promise<void> {
  if (rows.length === 0) return;

  const values: unknown[] = [];
  const tuples = rows.map((row, index) => {
    const base = index * 4;
    values.push(row.id, row.name, row.lon, row.lat);
    // ST_MakePoint alone yields SRID 0, which neither matches the column's
    // declared 4326 nor survives the ST_Transform that fills coordinates_3857.
    return `($${base + 1}, $${base + 2}, ST_SetSRID(ST_MakePoint($${base + 3}, $${base + 4}), 4326))`;
  });

  await client.query(
    `INSERT INTO stations (id, name, coordinates)
     VALUES ${tuples.join(", ")}
     ON CONFLICT (id) DO NOTHING`,
    values,
  );
}

/**
 * Stage a batch of railway parts. Ids are unique in a pruned file (prepare.sh's
 * merge keeps one version of each way). An id repeated in a later batch keeps
 * its first geometry and takes the last tags; one repeated within a batch fails
 * the import ("cannot affect row a second time").
 */
async function stageParts(client: ClientBase, rows: PartRow[]): Promise<void> {
  if (rows.length === 0) return;

  // A VALUES list rather than one array per column through unnest(), which
  // staged half as fast again (45s against 30s for the whole map, measured).
  const values: unknown[] = [];
  const tuples = rows.map((row, index) => {
    const base = index * 4;
    values.push(row.id, row.wkt, row.usage, row.highspeed);
    return `($${base + 1}, ST_GeomFromText($${base + 2}, 4326), $${base + 3}, $${base + 4})`;
  });

  await client.query(
    `INSERT INTO ${STAGED_PARTS} (id, geometry, usage, highspeed)
     VALUES ${tuples.join(", ")}
     ON CONFLICT (id) DO UPDATE SET
       usage = EXCLUDED.usage,
       highspeed = EXCLUDED.highspeed`,
    values,
  );
}

/**
 * The direction from a node to the next vertex, in degrees from north (-180 to
 * 180), with longitude scaled by the latitude so that angles are as on the
 * ground.
 */
function azimuthSql(from: string, to: string): string {
  return `degrees(atan2((ST_X(${to}) - ST_X(${from})) * cos(radians(ST_Y(${from}))), ST_Y(${to}) - ST_Y(${from})))`;
}

/** The angle between two directions, 0 to 180 degrees. */
function directionAngleSql(a: string, b: string): string {
  return `(180 - abs(180 - abs((${a}) - (${b}))))`;
}

/** Two ends whose directions differ by at least this continue each other: one line through the node. */
const STRAIGHT_THROUGH_DEGREES = 150;
/**
 * Two lines through a node at least this far apart cross there. A switch's
 * diverging track leaves at far less (some 5–15°), so branches leaving on both
 * sides of a line at one node are not taken for a crossing.
 */
const CROSSING_DEGREES = 25;

/**
 * Cut every staged part at each interior vertex that is another part's endpoint
 * (or its own: a balloon loop drawn as one way).
 *
 * The pathfinder connects parts only where they share an endpoint
 * (`PartNetwork`), and OSM doesn't require a way to end at a switch: a branch
 * that starts on a node in the middle of the main line's way is joined to it in
 * OSM, but was unreachable for us, and the only fix was to split the way in OSM
 * itself.
 *
 * A diamond crossing, which no train turns at, is not cut. Where the two lines
 * both run through the node it has no endpoint and is never a candidate. Where
 * one of them is split there, or a siding also ends there, it is told by its
 * geometry: a node is a crossing when two lines pass through it at
 * `CROSSING_DEGREES` or more to each other, a line being a way running through,
 * or two ways ending there that continue each other (`STRAIGHT_THROUGH_DEGREES`).
 * A ring way's two ends are one way, so they make no line, and its loop is cut
 * into. A crossing shallower than that is cut like a switch, and a double slip
 * mapped as a crossing stays unconnected, as before any cutting.
 *
 * A vertex matches an endpoint when both coordinates are equal to the bit, which
 * is how an OSM node shared by two ways arrives (one node, one location, at
 * osmium's 7 decimals, which `PartNetwork`'s keys round to). A piece is the
 * way's own vertices between two cuts, never re-interpolated, so the pieces join
 * to the bit. Its id is numbered by the vertex it starts at (`partPieces.ts`), so
 * a way's pieces keep their ids and geometry across imports while its nodes stay,
 * whatever junctions come or go elsewhere on it. A zero-length piece (a way
 * repeating a vertex at a cut) is dropped: its neighbours meet without it. A way
 * of more vertices than ids can number (OSM caps a way at 2000 nodes) is left
 * uncut, with a warning.
 *
 * `table` is the staging table; a test passes its own. The caller holds a
 * transaction: the working tables are dropped at its commit.
 */
export async function splitStagedPartsAtJunctions(
  client: ClientBase,
  table: string = STAGED_PARTS,
): Promise<number> {
  // Every end, with the direction its way leaves the node in
  await client.query(
    `CREATE TEMP TABLE staged_part_end_arms ON COMMIT DROP AS
     SELECT id, ST_X(p) AS x, ST_Y(p) AS y, ${azimuthSql("p", "q")} AS az
     FROM (
       SELECT id, ST_StartPoint(geometry) AS p, ST_PointN(geometry, 2) AS q FROM ${table}
       UNION ALL
       SELECT id, ST_EndPoint(geometry), ST_PointN(geometry, -2) FROM ${table}
     ) ends`,
  );
  await client.query(
    `CREATE TEMP TABLE staged_part_ends ON COMMIT DROP AS
     SELECT DISTINCT x, y FROM staged_part_end_arms`,
  );
  await client.query("ANALYZE staged_part_end_arms");
  await client.query("ANALYZE staged_part_ends");

  // Every interior vertex that is an endpoint, with the direction its way runs
  // through it
  await client.query(
    `CREATE TEMP TABLE staged_part_candidates ON COMMIT DROP AS
     SELECT v.id, v.n, v.i, v.x, v.y,
            ${azimuthSql("ST_PointN(s.geometry, v.i - 1)", "ST_PointN(s.geometry, v.i + 1)")} AS az
     FROM (
       SELECT s.id, ST_NPoints(s.geometry) AS n, d.path[1] AS i, ST_X(d.geom) AS x, ST_Y(d.geom) AS y
       FROM ${table} s, ST_DumpPoints(s.geometry) d
     ) v
     JOIN staged_part_ends e ON e.x = v.x AND e.y = v.y
     JOIN ${table} s ON s.id = v.id
     WHERE v.i > 1 AND v.i < v.n`,
  );
  await client.query("ANALYZE staged_part_candidates");

  // The lines through each candidate node: its through ways, and each pair of
  // ends of two ways that continue each other. Keyed so that two lines differ.
  await client.query(
    `CREATE TEMP TABLE staged_part_crossings ON COMMIT DROP AS
     WITH nodes AS (SELECT DISTINCT x, y FROM staged_part_candidates),
     lines AS (
       SELECT x, y, 'w' || id AS line, az FROM staged_part_candidates
       UNION ALL
       SELECT a.x, a.y, 'e' || a.id || '-' || b.id, a.az
       FROM staged_part_end_arms a
       JOIN nodes n ON n.x = a.x AND n.y = a.y
       JOIN staged_part_end_arms b ON b.x = a.x AND b.y = a.y AND b.id > a.id
       WHERE ${directionAngleSql("a.az", "b.az")} >= ${STRAIGHT_THROUGH_DEGREES}
     )
     SELECT DISTINCT l1.x, l1.y
     FROM lines l1
     JOIN lines l2 ON l2.x = l1.x AND l2.y = l1.y AND l2.line > l1.line
     WHERE least(${directionAngleSql("l1.az", "l2.az")}, 180 - ${directionAngleSql("l1.az", "l2.az")})
           >= ${CROSSING_DEGREES}`,
  );

  await client.query(
    `CREATE TEMP TABLE staged_part_cuts ON COMMIT DROP AS
     SELECT c.id, c.n, array_agg(DISTINCT c.i ORDER BY c.i) AS cuts
     FROM staged_part_candidates c
     WHERE NOT EXISTS (SELECT 1 FROM staged_part_crossings x WHERE x.x = c.x AND x.y = c.y)
     GROUP BY c.id, c.n`,
  );

  const tooLong = await client.query<{ id: string }>(
    `DELETE FROM staged_part_cuts WHERE n >= $1 RETURNING id::TEXT`,
    [PIECES_PER_WAY],
  );
  if (tooLong.rows.length > 0) {
    console.warn(
      `Left ${tooLong.rows.length} way(s) uncut, too long to number their pieces: ${tooLong.rows
        .slice(0, 10)
        .map((row) => row.id)
        .join(", ")}`,
    );
  }

  // Bounds 1, cuts…, n: piece k runs from bounds[k] to bounds[k + 1], the cut
  // vertex shared by the two pieces either side of it, and is numbered by
  // bounds[k], the vertex it starts at.
  await client.query(
    `INSERT INTO ${table} (id, geometry, usage, highspeed)
     SELECT $1::BIGINT + c.id * $2 + piece.first_vertex, piece.geom, s.usage, s.highspeed
     FROM staged_part_cuts c
     JOIN ${table} s ON s.id = c.id
     CROSS JOIN LATERAL (
       SELECT bb.bounds[b.k] AS first_vertex, ST_MakeLine(d.geom ORDER BY d.path[1]) AS geom
       FROM (SELECT ARRAY[1] || c.cuts || c.n AS bounds) bb
       CROSS JOIN LATERAL generate_series(1, cardinality(bb.bounds) - 1) AS b(k)
       JOIN ST_DumpPoints(s.geometry) d
         ON d.path[1] BETWEEN bb.bounds[b.k] AND bb.bounds[b.k + 1]
       GROUP BY b.k, bb.bounds
     ) piece
     WHERE ST_Length(piece.geom) > 0`,
    [PIECE_ID_BASE, PIECES_PER_WAY],
  );
  const cut = await client.query(
    `DELETE FROM ${table} s USING staged_part_cuts c WHERE s.id = c.id`,
  );
  return cut.rowCount ?? 0;
}

/**
 * Bring `railway_parts` to the staged set, writing only the rows that differ.
 *
 * Few parts change between two deploys (Czechia over 5 days: 232 of 62.5k), and
 * deleting and reinserting all 1.5M rewrote the table, ran its trigger's
 * transform and rebuilt four indexes for the sake of those few, then left the
 * whole table dead behind it for the recalculation's index scans to wade through.
 * A part has changed when a tag differs or its geometry differs to the bit. Both
 * sides come from the same text through ST_GeomFromText, so an unchanged way
 * parses to the same doubles, and PostGIS's `=` compares the coordinates exactly
 * and in order (a one-ulp shift counts), faster than comparing `::bytea`. A
 * changed part is updated in place and keeps its `created_at` (when it was first
 * imported).
 */
async function applyStagedParts(client: ClientBase): Promise<PartChanges> {
  // Autovacuum never analyses a temp table: without this the joins below are
  // planned for an empty one.
  await client.query(`ANALYZE ${STAGED_PARTS}`);

  const removed = await client.query(
    `DELETE FROM railway_parts p
     WHERE NOT EXISTS (SELECT 1 FROM ${STAGED_PARTS} s WHERE s.id = p.id)`,
  );
  // Two updates, because the trigger refreshing geometry_3857 fires whenever
  // `geometry` is in the SET list, equal or not: a part retagged only keeps its
  // geometry untouched. The second finds the moved parts already retagged.
  const moved = await client.query(
    `UPDATE railway_parts p
     SET geometry = s.geometry,
         usage = s.usage,
         highspeed = s.highspeed,
         updated_at = CURRENT_TIMESTAMP
     FROM ${STAGED_PARTS} s
     WHERE s.id = p.id AND p.geometry IS DISTINCT FROM s.geometry`,
  );
  const retagged = await client.query(
    `UPDATE railway_parts p
     SET usage = s.usage,
         highspeed = s.highspeed,
         updated_at = CURRENT_TIMESTAMP
     FROM ${STAGED_PARTS} s
     WHERE s.id = p.id
       AND (p.usage IS DISTINCT FROM s.usage OR p.highspeed IS DISTINCT FROM s.highspeed)`,
  );
  const added = await client.query(
    `INSERT INTO railway_parts (id, geometry, usage, highspeed)
     SELECT s.id, s.geometry, s.usage, s.highspeed
     FROM ${STAGED_PARTS} s
     WHERE NOT EXISTS (SELECT 1 FROM railway_parts p WHERE p.id = s.id)`,
  );
  const staged = await client.query<{ count: number }>(
    `SELECT count(*)::int AS count FROM ${STAGED_PARTS}`,
  );

  const counts = {
    added: added.rowCount ?? 0,
    changed: (moved.rowCount ?? 0) + (retagged.rowCount ?? 0),
    removed: removed.rowCount ?? 0,
  };
  return { ...counts, unchanged: staged.rows[0].count - counts.added - counts.changed };
}

/**
 * Load stations and railway parts from GeoJSON files into the database.
 *
 * Stations are emptied and refilled; parts are staged and only their differences
 * written (applyStagedParts). Both happen inside one transaction, so the swap is
 * atomic: a crash halfway leaves the previous map in place instead of a
 * half-loaded one, and readers keep being served the old data until the new set
 * commits. DELETE rather than TRUNCATE for exactly that reason: TRUNCATE takes an
 * ACCESS EXCLUSIVE lock held until commit, which would block every tile query for
 * the length of the import. Nothing here takes more than ROW EXCLUSIVE.
 *
 * The refilled stations' `near_route` is set inside the same transaction, against
 * the routes as they stand. A station goes in with the column's default, FALSE,
 * and committed so, the user map and the station search would have none for as
 * long as the route recalculation that follows runs (13 minutes on the server).
 * importMapData refreshes it again once the routes have moved.
 */
export async function loadStationsAndParts(
  client: ClientBase,
  geojsonPaths: string | string[],
): Promise<LoadResult> {
  const paths = Array.isArray(geojsonPaths) ? geojsonPaths : [geojsonPaths];

  // Before anything is cleared (see validateGeoJSONFiles).
  validateGeoJSONFiles(paths);

  const total: LoadResult = { stationsCount: 0, partsCount: 0 };

  await client.query("BEGIN");
  try {
    // Cleared and staged once, before the first file: the regions share these
    // tables, so doing it per file would drop whichever region was loaded just
    // before. OSM ids are globally unique, so the regions cannot collide.
    await client.query("DELETE FROM stations");
    await client.query(
      `CREATE TEMP TABLE ${STAGED_PARTS} (
         id BIGINT PRIMARY KEY,
         geometry GEOMETRY(LINESTRING, 4326) NOT NULL,
         usage TEXT,
         highspeed BOOLEAN NOT NULL
       ) ON COMMIT DROP`,
    );

    for (const path of paths) {
      const result = await loadOneFile(client, path);
      total.stationsCount += result.stationsCount;
      total.partsCount += result.partsCount;
    }

    if (paths.length > 1) {
      console.log(
        `  All ${paths.length} files: ${total.stationsCount} stations, ${total.partsCount} railway ways`,
      );
    }

    const cut = await splitStagedPartsAtJunctions(client);
    console.log(`  Cut ${cut} ways into pieces at their junctions`);

    const changes = await applyStagedParts(client);
    const parts = changes.added + changes.changed + changes.unchanged;
    console.log(
      `  ${parts} railway parts. Against the live map: ${changes.added} new, ${changes.changed} changed, ${changes.removed} gone, ${changes.unchanged} unchanged`,
    );

    const proximity = await refreshAllStationProximity(client);
    console.log(`  ${formatStationProximity(proximity)} (the routes as they are now)`);

    await client.query("COMMIT");
    console.log("  Committed: the site now serves the new stations and railway parts");
  } catch (error) {
    // A lost connection rolls back on its own; don't let the failed ROLLBACK
    // replace the error that explains why
    await client.query("ROLLBACK").catch(() => {});
    console.error("Load failed — rolled back, the previous map data is still in place.");
    throw error;
  }

  return total;
}

/**
 * Load a single GeoJSON file: its stations into the (already cleared) table, its
 * parts into the staging table.
 *
 * The file is streamed rather than read whole: these run to several gigabytes,
 * and holding one as a single string was what forced importMapData's raised heap
 * limit.
 */
async function loadOneFile(client: ClientBase, geojsonPath: string): Promise<LoadResult> {
  let stationsCount = 0;
  let partsCount = 0;
  let stationRows: StationRow[] = [];
  let partRows: PartRow[] = [];

  const stats = createFeatureStreamStats();
  const source = fs.createReadStream(geojsonPath, { encoding: "utf8" });

  for await (const feature of streamFeatures<GeoJSONFeature>(source, stats)) {
    const { geometry, properties } = feature;
    const id = properties["@id"];
    if (typeof id !== "number") continue;

    if (geometry.type === "Point") {
      const [lon, lat] = geometry.coordinates as [number, number];
      stationRows.push({ id, name: properties.name || "Unknown Station", lon, lat });
      stationsCount++;
    } else if (geometry.type === "LineString") {
      const coords = geometry.coordinates as number[][];
      const wkt = `LINESTRING(${coords.map((coord) => `${coord[0]} ${coord[1]}`).join(",")})`;
      partRows.push({
        id,
        wkt,
        usage: typeof properties.usage === "string" ? properties.usage : null,
        highspeed: properties.highspeed === "yes",
      });
      partsCount++;
    }

    if (stationRows.length >= BATCH_SIZE) {
      await insertStations(client, stationRows);
      stationRows = [];
    }
    if (partRows.length >= BATCH_SIZE) {
      await stageParts(client, partRows);
      partRows = [];
    }

    if (stats.total % 10000 === 0) {
      process.stdout.write(`\r  ${geojsonPath}: ${stats.total} features read...`);
    }
  }

  console.log(
    `\r  ${geojsonPath}: ${describeFeatureStream(stats)} (${stationsCount} stations, ${partsCount} railway ways)`,
  );

  // A file that ends before its features array closes has lost data; the transaction is
  // rolled back rather than committing a partial map.
  if (stats.truncated) {
    throw new Error(`${geojsonPath} ends before its features array closes — the file is truncated`);
  }
  if (stats.malformed > 0) {
    throw new Error(`${geojsonPath} contains ${stats.malformed} feature(s) that failed to parse`);
  }

  if (stationRows.length > 0) await insertStations(client, stationRows);
  if (partRows.length > 0) await stageParts(client, partRows);

  return { stationsCount, partsCount };
}
