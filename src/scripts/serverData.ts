/**
 * Copy data from the server's database into a local file and into the local
 * database. Runs on your own machine; all the server does is `pg_dump`, streamed
 * back over plink (ssh off Windows), so nothing is left on the server. Its
 * checkout is consulted only to ask whether a deploy is running, and a failure to
 * answer is a warning, not a stop.
 *
 *   backup          the route data into data/backups/railway_data_<timestamp>.dump
 *   pull-routes     backup, then replace the local route data with it
 *   pull-all        backup, then replace the local map and route data with the
 *                   server's, so the local database mirrors it
 *   pull-map        replace the local map data alone, keeping the local routes
 *   restore <file>  replace the local data with a dump on disk: route data from a
 *                   backup, or what a failed pull-all or pull-map leaves behind
 *                   (data/server_data.dump, data/server_map.dump)
 *
 * While the AI rebuilds Europe's routes in the local database (ai-routes/README.md),
 * whatever would replace those routes is refused, and pull-map is what brings the map
 * up to date.
 *
 * A pull's restore can fail after its download (the container went away, say).
 * The local database is then as it was, and the error names the restore command
 * that finishes the job from the file already on disk.
 *
 * "Route data" is everything that is not rebuilt from OSM: the routes, the scenic
 * lines, the admin notes, and every user's account, preferences, trips, journeys and logged parts.
 * "Map data" is `stations` and `railway_parts`. Pulled on its own, it leaves the
 * local routes to be recalculated against it, which `npm run pullMapData` goes on to
 * do. pull-all takes both, because the server's routes were recalculated against that
 * very map data by the deploy that put it there: recalculating the local routes
 * (minutes) is then unnecessary, and the stations' `near_route` flags arrive already
 * matching the routes that come with them. For that to hold, both come out of one
 * pg_dump, i.e. one snapshot: two dumps would straddle anything committed between
 * them. The backup pull-all also leaves behind is a dump of its own.
 *
 * A dump is checked by reading it here (pgDumpArchive.ts), so a backup needs
 * nothing local but plink/ssh; only a restore needs the local database container.
 * A restore replaces the tables whole inside one transaction: if any part fails,
 * the local database is left as it was.
 */

import { type StdioOptions, spawnSync } from "node:child_process";
import * as fs from "node:fs";
import * as path from "node:path";
import pool from "../lib/db";
import { formatStationProximity, refreshAllStationProximity } from "../lib/stationProximity";
import { readDumpContents } from "./lib/pgDumpArchive";

const REMOTE_HOST = "railmap@railmap.zlatkovsky.cz";
const REMOTE_DIR = "/home/railmap/osm-trains";

/** The Postgres container, named alike by docker-compose.yml on both machines. */
const CONTAINER = "db";

/**
 * psql/pg_dump connection flags for use inside the container, whose environment
 * already names the database and its superuser, so neither machine's .env is
 * needed. Left unquoted on purpose: plink's command line only has to carry single
 * quotes, and neither value contains a space.
 */
const PG_CONNECT = "-U $POSTGRES_USER -d $POSTGRES_DB";

const ROUTE_TABLES = [
  "railway_routes",
  "scenic_lines",
  "admin_notes",
  "users",
  "user_preferences",
  "user_trips",
  "user_journeys",
  "user_logged_parts",
];
const MAP_TABLES = ["stations", "railway_parts"];
const ALL_TABLES = [...MAP_TABLES, ...ROUTE_TABLES];

const DATA_DIR = path.join(process.cwd(), "data");
const BACKUP_DIR = path.join(DATA_DIR, "backups");

/**
 * Run a command to completion, throwing unless it exits 0. `step` says what was
 * being done, since "docker exited with status 1" could be any of several things.
 */
function run(
  step: string,
  command: string,
  args: string[],
  stdio: StdioOptions = "inherit",
): string {
  const result = spawnSync(command, args, { stdio, encoding: "utf-8" });
  if (result.error) throw new Error(`${step} failed: ${result.error.message}`);
  if (result.status !== 0) {
    throw new Error(`${step} failed (${command} exited with status ${result.status})`);
  }
  return result.stdout ?? "";
}

/**
 * Run a shell command on the server; plink/ssh exit with the remote status. `-T`
 * because a dump is binary on stdout, and a pty (which a saved PuTTY session
 * could otherwise ask for) would turn its LFs into CRLFs.
 */
function remote(step: string, command: string, stdio: StdioOptions = "inherit"): string {
  return process.platform === "win32"
    ? run(step, "plink", ["-batch", "-T", REMOTE_HOST, command], stdio)
    : run(step, "ssh", ["-T", "-o", "BatchMode=yes", REMOTE_HOST, command], stdio);
}

/** Whether a map data deploy is running on the server; undefined if it cannot say. */
function deployIsRunning(): boolean | undefined {
  try {
    const state = remote(
      "Checking for a running deploy",
      `bash ${REMOTE_DIR}/osmium-scripts/remote-deploy.sh --state`,
      ["ignore", "pipe", "inherit"],
    );
    return state.trim() === "running";
  } catch (error) {
    console.warn(`Warning: ${error instanceof Error ? error.message : error}`);
    return undefined;
  }
}

/**
 * During a deploy the server's routes are mid-recalculation, so a pull would copy
 * a half-updated network. A backup only warns: the user data in it is whole either
 * way. Neither stops when the server cannot say, since the dump itself does not
 * need the checkout that answers.
 */
function checkNoDeploy(refuse: boolean): void {
  const running = deployIsRunning();
  if (running && refuse) {
    throw new Error(
      "A map data deploy is running on the server, so its map and routes are changing. " +
        "Pull once it has finished (npm run deployMapData -- --follow).",
    );
  }
  if (running) {
    console.warn("Note: a map data deploy is running; route geometry may be mid-recalculation.");
  } else if (running === undefined) {
    console.warn("Could not tell whether a deploy is running - continuing.");
  }
}

function megabytes(file: string): string {
  return `${(fs.statSync(file).size / 1024 / 1024).toFixed(1)}MB`;
}

/**
 * Refuse to replace the routes of a database the AI's are made in: they are nowhere
 * else until exported, and the server's old ones would take their place. Told by the
 * table `ai-routes/tools/lab` keeps there, so a new computer can still pull everything
 * once, before `ai-routes/tools/setup.sh`.
 */
async function assertNoAiRoutes(): Promise<void> {
  const { rows } = await pool.query<{ found: boolean }>(
    "SELECT to_regclass('public.lab_sync') IS NOT NULL AS found",
  );
  if (rows[0].found) {
    throw new Error(
      "The local database holds the routes the AI is rebuilding (ai-routes/README.md), and this would replace them. " +
        "For the server's map data alone, run npm run pullMapData.",
    );
  }
}

/**
 * Checked before anything is downloaded, since the restore at the end is the
 * first step to need the container, and finding it stopped there wastes the
 * download.
 */
function assertContainerRunning(): void {
  const result = spawnSync(
    "docker",
    ["inspect", "--type", "container", "--format", "{{.State.Running}}", CONTAINER],
    { encoding: "utf-8", stdio: ["ignore", "pipe", "pipe"] },
  );
  if (result.error) throw new Error(`Could not run docker: ${result.error.message}`);
  const missing = result.status !== 0 && /no such container/i.test(result.stderr ?? "");
  if (missing || (result.status === 0 && result.stdout.trim() !== "true")) {
    throw new Error(
      `The local database container (${CONTAINER}) is not running. Start it with docker-compose up -d db.`,
    );
  }
  // Anything else is Docker itself failing (the daemon not running, say), which
  // starting the container would not fix: show what Docker said.
  if (result.status !== 0) {
    throw new Error(
      `Could not check the local database container: ${result.stderr?.trim() || `docker exited with status ${result.status}`}`,
    );
  }
}

/** Copy a local dump into the local database container for as long as `use` runs. */
function inContainer(file: string, use: (containerFile: string) => void): void {
  const containerFile = `/tmp/${path.basename(file)}`;
  try {
    run("Copying the dump into the container", "docker", [
      "cp",
      file,
      `${CONTAINER}:${containerFile}`,
    ]);
    use(containerFile);
  } finally {
    spawnSync("docker", ["exec", CONTAINER, "rm", "-f", containerFile], { stdio: "ignore" });
  }
}

function holdsExactly(inDump: string[], tables: string[]): boolean {
  return inDump.length === tables.length && tables.every((table) => inDump.includes(table));
}

/**
 * Check that a dump holds data for exactly `tables` and reads to the end. The
 * full read is what catches a truncated download: the table of contents comes
 * first, so a listing alone would pass one.
 */
function verifyDump(file: string, tables: string[], name: string): void {
  const inDump = readDumpContents(file, name).tables;
  if (!holdsExactly(inDump, tables)) {
    const missing = tables.filter((table) => !inDump.includes(table));
    const unexpected = inDump.filter((table) => !tables.includes(table));
    throw new Error(
      `${name} is not the expected dump (missing: ${missing.join(", ") || "none"}; unexpected: ${unexpected.join(", ") || "none"})`,
    );
  }
}

/**
 * The tables a dump on disk replaces: a route data backup, a pull-all or a pull-map
 * dump, told apart by what it holds (and read to the end, as verifyDump does).
 */
function dumpTables(file: string): string[] {
  const name = path.basename(file);
  const inDump = readDumpContents(file, name).tables;
  const tables = [ROUTE_TABLES, ALL_TABLES, MAP_TABLES].find((set) => holdsExactly(inDump, set));
  if (!tables) {
    throw new Error(
      `${name} is not a route data backup, nor a pullAllData or pullMapData dump (it holds: ${inDump.join(", ") || "nothing"})`,
    );
  }
  return tables;
}

/**
 * Restore a pull's download, and when that fails, say how to finish from the
 * file on disk: the local database is as it was, and downloading again is the
 * slow part.
 */
function restoreDownload(file: string, tables: string[]): void {
  try {
    inContainer(file, (containerFile) => restore(containerFile, tables));
  } catch (error) {
    throw new Error(
      `${error instanceof Error ? error.message : error}\n` +
        "The local database is unchanged. Once the cause is fixed, restore the download without fetching it again:\n" +
        `  npm run restoreRouteData ${path.relative(process.cwd(), file)}`,
      { cause: error },
    );
  }
}

/**
 * Dump `tables` from the server's database straight into a local file and
 * verify it. Written under a temporary name until verified, so an interrupted
 * download never leaves a file that looks like a finished one.
 */
function download(tables: string[], file: string): void {
  const partFile = `${file}.part`;
  const tableArgs = tables.map((table) => `--table=public.${table}`).join(" ");
  try {
    const fd = fs.openSync(partFile, "w");
    try {
      remote(
        "Downloading from the server",
        `docker exec ${CONTAINER} sh -c 'pg_dump ${PG_CONNECT} --data-only --format=custom --compress=zstd ${tableArgs}'`,
        ["ignore", fd, "inherit"],
      );
    } finally {
      fs.closeSync(fd);
    }
    verifyDump(partFile, tables, path.basename(file));
    fs.renameSync(partFile, file);
  } finally {
    fs.rmSync(partFile, { force: true });
  }
}

function downloadRouteBackup(): string {
  fs.mkdirSync(BACKUP_DIR, { recursive: true });
  const timestamp = new Date().toISOString().replace(/:/g, "-").split(".")[0];
  const file = path.join(BACKUP_DIR, `railway_data_${timestamp}.dump`);
  console.log("Downloading route data from the server...");
  download(ROUTE_TABLES, file);
  console.log(`✓ Saved to ${path.relative(process.cwd(), file)} (${megabytes(file)})`);
  return file;
}

/**
 * Replace `tables` in the local database with a dump's contents, in one
 * transaction. The COMMIT is sent only once pg_restore has succeeded, and
 * pipefail carries a pg_restore failure out as the exit status. Otherwise psql
 * would reach the end of its input with the transaction still open, roll it back
 * and exit 0, and a failed restore would be reported as a success.
 *
 * Triggers are off for the load (`session_replication_role = replica`): the dump
 * already carries the columns they would compute (`geometry_3857`), and with them
 * go the foreign key checks, which a table-at-a-time load would trip in between
 * tables. TRUNCATE rather than DELETE, as there is no one to block locally.
 * With the triggers goes the `data_versions` bump, so the restore makes it
 * itself, or a running dev server would keep serving its cache of the old routes.
 * Schema-qualified, because pg_restore's script empties `search_path`.
 *
 * A dump taken before `logged_parts_partial_has_stretch` can hold rows the CHECK
 * (not a trigger, so still on) would refuse: partial rides with no stretch, and
 * whole ones still carrying one. It is dropped for the load, both are made whole
 * as `loggedRide` would, and it goes back on, in the same transaction.
 */
function restore(containerFile: string, tables: string[]): void {
  const bump = tables.includes("railway_routes")
    ? "UPDATE public.data_versions SET version = version + 1 WHERE table_name = 'railway_routes'; "
    : "";
  const parts = tables.includes("user_logged_parts");
  const unchecked = parts
    ? "ALTER TABLE public.user_logged_parts DROP CONSTRAINT IF EXISTS logged_parts_partial_has_stretch; "
    : "";
  const checked = parts
    ? "UPDATE public.user_logged_parts SET partial = FALSE WHERE partial AND covered_start IS NULL; " +
      "UPDATE public.user_logged_parts SET covered_start = NULL, covered_end = NULL WHERE NOT partial AND covered_start IS NOT NULL; " +
      "ALTER TABLE public.user_logged_parts ADD CONSTRAINT logged_parts_partial_has_stretch CHECK (partial = (covered_start IS NOT NULL)); "
    : "";
  run("Restoring into the local database", "docker", [
    "exec",
    CONTAINER,
    "sh",
    "-c",
    `set -o pipefail; { echo "BEGIN; SET session_replication_role = replica; ${unchecked}TRUNCATE ${tables.join(", ")};" && pg_restore -f - ${containerFile} && echo "${checked}${bump}COMMIT;"; } | psql -X -q -v ON_ERROR_STOP=1 ${PG_CONNECT} > /dev/null`,
  ]);
}

/** The routes changed under the stations, and `near_route` is derived from them. */
async function refreshProximity(): Promise<void> {
  console.log(`✓ ${formatStationProximity(await refreshAllStationProximity(pool))}`);
}

/**
 * The restore skipped the foreign key checks, so the composite ownership FKs
 * (see user_journeys in 01-schema.sql) went unchecked too, and a dump taken
 * before they existed can carry a journey filed under another user's trip —
 * which createJourney once allowed. Unfile those, as the migration that added
 * the FKs did. A logged part whose user differs from its journey's was never
 * producible by the app and has no obvious repair, so it is reported instead.
 */
async function repairOwnership(): Promise<void> {
  const unfiled = await pool.query(`
    UPDATE user_journeys uj
    SET trip_id = NULL
    FROM user_trips ut
    WHERE ut.id = uj.trip_id AND ut.user_id <> uj.user_id
    RETURNING uj.id
  `);
  if (unfiled.rows.length > 0) {
    console.log(
      `✓ Unfiled ${unfiled.rows.length} journey(s) from another user's trip: ${unfiled.rows.map((row) => row.id).join(", ")}`,
    );
  }

  const foreignParts = await pool.query(`
    SELECT ulp.id
    FROM user_logged_parts ulp
    JOIN user_journeys uj ON uj.id = ulp.journey_id
    WHERE ulp.user_id <> uj.user_id
  `);
  if (foreignParts.rows.length > 0) {
    throw new Error(
      `Restored logged parts whose user differs from their journey's (resolve by hand): ${foreignParts.rows.map((row) => row.id).join(", ")}`,
    );
  }
}

async function printLocalCounts(tables: string[]): Promise<void> {
  const counts = await pool.query<Record<string, string>>(
    `SELECT ${tables.map((table) => `(SELECT count(*) FROM ${table}) AS ${table}`).join(", ")}`,
  );
  for (const table of tables) {
    console.log(`  ${table}: ${counts.rows[0][table]}`);
  }
}

/**
 * The old export was a plain .sql script, which pg_restore rejects with a message
 * about psql - true, and the one thing not to do with those files (see CLAUDE.md).
 */
function assertCustomFormat(file: string): void {
  const fd = fs.openSync(file, "r");
  const magic = Buffer.alloc(5);
  try {
    fs.readSync(fd, magic, 0, 5, 0);
  } finally {
    fs.closeSync(fd);
  }
  if (magic.toString("latin1") !== "PGDMP") {
    throw new Error(`${file} is not a dump made by this script (no PGDMP header).`);
  }
}

const USAGE = `Usage:
  npm run backupRouteData
  npm run pullRouteData
  npm run pullAllData
  npm run pullMapData
  npm run restoreRouteData <file.dump>`;

async function main(): Promise<void> {
  const [mode, fileArg] = process.argv.slice(2);
  const started = Date.now();

  switch (mode) {
    case "backup": {
      checkNoDeploy(false);
      downloadRouteBackup();
      break;
    }

    case "pull-routes": {
      assertContainerRunning();
      await assertNoAiRoutes();
      checkNoDeploy(true);
      const file = downloadRouteBackup();
      console.log("\nReplacing the local route data...");
      restoreDownload(file, ROUTE_TABLES);
      await repairOwnership();
      await printLocalCounts(ROUTE_TABLES);
      await refreshProximity();
      console.log(
        "Note: route geometry and validity are the server's, computed against its map data. " +
          "If the local map data is older, npm run pullAllData brings both in line.",
      );
      break;
    }

    case "pull-all": {
      assertContainerRunning();
      await assertNoAiRoutes();
      checkNoDeploy(true);
      downloadRouteBackup();
      console.log("\nDownloading map and route data from the server...");
      const file = path.join(DATA_DIR, "server_data.dump");
      download(ALL_TABLES, file);
      console.log(`✓ Downloaded (${megabytes(file)})`);
      console.log("\nReplacing the local map and route data...");
      // Kept on a failure for restoreRouteData, and deleted once it is in.
      restoreDownload(file, ALL_TABLES);
      fs.rmSync(file, { force: true });
      await repairOwnership();
      await printLocalCounts(ALL_TABLES);
      break;
    }

    case "pull-map": {
      assertContainerRunning();
      checkNoDeploy(true);
      console.log("Downloading map data from the server...");
      fs.mkdirSync(DATA_DIR, { recursive: true });
      const file = path.join(DATA_DIR, "server_map.dump");
      download(MAP_TABLES, file);
      console.log(`✓ Downloaded (${megabytes(file)})`);
      console.log("\nReplacing the local map data...");
      restoreDownload(file, MAP_TABLES);
      fs.rmSync(file, { force: true });
      await printLocalCounts(MAP_TABLES);
      // The stations came flagged by the server's routes
      await refreshProximity();
      break;
    }

    case "restore": {
      if (!fileArg || !fs.existsSync(fileArg)) {
        throw new Error(fileArg ? `File not found: ${fileArg}` : USAGE);
      }
      assertCustomFormat(fileArg);
      const tables = dumpTables(fileArg);
      const what =
        tables === ALL_TABLES ? "map and route" : tables === MAP_TABLES ? "map" : "route";
      assertContainerRunning();
      if (tables !== MAP_TABLES) await assertNoAiRoutes();
      console.log(
        `Replacing the local ${what} data with ${fileArg} ` +
          `(made ${fs.statSync(fileArg).mtime.toLocaleString()})...`,
      );
      inContainer(fileArg, (containerFile) => restore(containerFile, tables));
      if (tables !== MAP_TABLES) await repairOwnership();
      await printLocalCounts(tables);
      // A full dump brings `near_route` as computed beside its own routes.
      if (tables !== ALL_TABLES) await refreshProximity();
      if (tables === MAP_TABLES) {
        console.log("Now recalculate the routes against this map: npm run verifyRouteData");
      }
      break;
    }

    default:
      throw new Error(USAGE);
  }

  console.log(`\n✓ Done in ${((Date.now() - started) / 1000).toFixed(0)}s`);
}

main()
  .catch((error) => {
    console.error(`\nError: ${error instanceof Error ? error.message : error}`);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
