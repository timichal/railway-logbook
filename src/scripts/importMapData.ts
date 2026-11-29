import { rmSync } from "node:fs";
import { formatStationProximity, refreshAllStationProximity } from "../lib/stationProximity";
import { loadStationsAndParts } from "./lib/loadRailwayData";
import {
  createRecalcPool,
  parseConcurrencyArg,
  printRecalculationSummary,
  type VerifyResult,
  verifyAndRecalculateRoutes,
} from "./verifyRouteData";

// Relative to the repository root, where npm runs the script.
const DEPLOYED_INPUTS_FILE = "data/deployed-extracts.inputs";

/** "4m 12s", "38s": a wall-clock since `startedAt` (performance.now()). */
function took(startedAt: number): string {
  const seconds = Math.round((performance.now() - startedAt) / 1000);
  const minutes = Math.floor(seconds / 60);
  return `${minutes > 0 ? `${minutes}m ` : ""}${seconds % 60}s`;
}

/**
 * "  took 4m 12s" under each step: its wall-clock, so a run's split can be read
 * off its log (RECALC_PERFORMANCE.md).
 */
function logStepTime(startedAt: number): void {
  console.log(`  took ${took(startedAt)}`);
}

async function loadGeoJSONData(): Promise<void> {
  // A pool rather than a single client: step 2 recalculates several routes at
  // once, and node-pg serialises concurrent queries on one connection.
  let pool: ReturnType<typeof createRecalcPool> | undefined;
  // Kept outside the try: a failure after step 2 still lists what it marked
  // invalid, which is committed by then.
  let recalculation: VerifyResult | undefined;

  try {
    // Parse CLI args: every non-flag positional is a data file path. prepare.sh
    // writes one file holding every region; several load into the same tables as
    // one map (stations cleared once, parts compared once with all files read).
    const args = process.argv.slice(2);
    const concurrency = parseConcurrencyArg(args);
    const dataPaths = args.filter((arg) => !arg.startsWith("--"));

    const usage = () => {
      console.error("Usage: npm run importMapData <filepath> [<filepath> ...] [--concurrency=N]");
      console.error("Example: npm run importMapData ./data/pruned.geojson");
    };

    if (dataPaths.length === 0) {
      console.error("Error: At least one data file path is required");
      usage();
      process.exit(1);
    }

    // Validate file extensions
    const badPath = dataPaths.find((path) => !path.toLowerCase().endsWith(".geojson"));
    if (badPath) {
      console.error("Error: File must be a .geojson file");
      console.error(`Provided file: ${badPath}`);
      usage();
      process.exit(1);
    }

    // The record of what the last map deploy built the map from
    // (remote-deploy.sh), which lets the next deploy skip when nothing is new.
    // Whatever this loads replaces that map, so the record goes first. Without
    // it the next deploy rebuilds and imports.
    rmSync(DEPLOYED_INPUTS_FILE, { force: true });

    pool = createRecalcPool(concurrency);
    const started = performance.now();

    // What the site sees while this runs, said up front: the load's log alone
    // reads as though the map were emptied and refilled.
    console.log(`=== Importing ${dataPaths.join(", ")} ===`);
    console.log("The site keeps the current map until step 1 commits the new one in one go.");
    console.log("In step 2 the routes then move onto it one by one.");

    // Step 1: Load stations and railway parts from pruned GeoJSON.
    // One dedicated session, because the load runs as a single transaction.
    console.log("");
    console.log("[import 1/3] Loading the new stations and railway parts (one transaction)");
    const step1 = performance.now();
    const loader = await pool.connect();
    try {
      await loadStationsAndParts(loader, dataPaths);
    } finally {
      loader.release();
    }
    logStepTime(step1);

    // Step 2: Verify and recalculate routes if they exist
    console.log("");
    console.log("[import 2/3] Recalculating the routes and scenic lines on the new map");
    const step2 = performance.now();
    recalculation = await verifyAndRecalculateRoutes(pool, { concurrency });
    logStepTime(step2);

    // Step 3: Route geometries have just settled, so the station flags derived
    // from them are refreshed last
    console.log("");
    console.log("[import 3/3] Flagging the stations near the recalculated routes");
    const step3 = performance.now();
    console.log(`  ${formatStationProximity(await refreshAllStationProximity(pool))}`);
    logStepTime(step3);

    // Last, so that what needs the admin's attention ends the deploy's log.
    console.log("");
    console.log(`=== Import finished in ${took(started)} ===`);
    printRecalculationSummary(recalculation);
  } catch (error) {
    console.error("Error loading data:", error);
    if (recalculation) {
      console.log("");
      console.log("=== The recalculation before the failure ===");
      printRecalculationSummary(recalculation);
    }
    process.exit(1);
  } finally {
    await pool?.end();
  }
}

// Run the script
loadGeoJSONData().catch(console.error);
