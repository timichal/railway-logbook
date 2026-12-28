// node_modules/.bin/tsx ai-routes/tools/approvalTest.mts [first id] [last id]
// Finds the path of every open entry again as the approval does (approveAiEntry), and lists
// those it would refuse. Read-only. Also lists, as "longer way", a route that comes back over
// its own line only because the search avoids the track of other routes.
const R = new URL("../../src/", import.meta.url).href;
const { default: pool } = await import(`${R}lib/db.ts`);
const { RailwayPathFinder } = await import(`${R}scripts/lib/railwayPathFinder.ts`);
const { coordinatesToWKT } = await import(`${R}lib/coordinateUtils.ts`);
const { lengthMismatchError, lineLengthKmSql } = await import(`${R}lib/lineLength.ts`);
const { AI_ENTRY } = await import(`${R}lib/aiEntry.ts`);

const SEARCHES = 4; // at once
const [first = "0", last = "2147483647"] = process.argv.slice(2);
if (!/^\d+$/.test(first) || !/^\d+$/.test(last))
  throw new Error("approvalTest [first id] [last id]");

type Entry = {
  id: number;
  name: string;
  start: [number, number];
  end: [number, number];
  km: number;
  backtracking: boolean;
};

const { rows: entries }: { rows: Entry[] } = await pool.query(
  `select track_id id, from_station||' - '||to_station name, length_km km, intended_backtracking backtracking,
     array[st_x(starting_coordinate),st_y(starting_coordinate)] start,
     array[st_x(ending_coordinate),st_y(ending_coordinate)] "end"
   from railway_routes
   where not is_valid and not closed and not under_repair and not osm_error and error_message=$1
     and track_id between $2 and $3 order by 1`,
  [AI_ENTRY, first, last],
);

/** Its length and how far it strays from the line entered, or null where there is no path */
async function search(entry: Entry, options: object) {
  const finder = new RailwayPathFinder({
    quiet: true,
    intendedBacktracking: entry.backtracking,
    ...options,
  });
  const path = await finder.findPathFromCoordinates(pool, entry.start, entry.end);
  if (!path) return null;
  const { rows } = await pool.query(
    `select ${lineLengthKmSql("$1")} km,
       (select max(st_distance(d.geom,o.g)) from st_dumppoints(st_segmentize(st_transform(st_geomfromtext($1,4326),3035),50)) d,
         (select st_transform(geometry,3035) g from railway_routes where track_id=$2) o) off`,
    [coordinatesToWKT(path.coordinates), entry.id],
  );
  return rows[0] as { km: number; off: number };
}

let refused = 0;
const queue = [...entries];
const work = async () => {
  for (let entry = queue.shift(); entry; entry = queue.shift()) {
    const where = `${entry.id} ${entry.name}, ${entry.km.toFixed(2)} km`;
    const found = await search(entry, { avoidOtherRoutes: { trackId: entry.id } });
    if (!found) {
      refused++;
      console.log(`REFUSED: ${where}: no path`);
    } else if (lengthMismatchError(entry.km, found.km)) {
      refused++;
      console.log(`REFUSED: ${where}: comes back with ${found.km.toFixed(2)} km`);
    } else if (found.off > 30) {
      console.log(`other line: ${where}: comes back up to ${Math.round(found.off)} m away`);
    } else {
      const plain = await search(entry, {});
      if (plain && lengthMismatchError(entry.km, plain.km))
        console.log(`longer way: ${where}: ${plain.km.toFixed(2)} km without the other routes`);
    }
  }
};
await Promise.all(Array.from({ length: SEARCHES }, work));
console.log(`${entries.length} entries, ${refused} the approval would refuse`);
await pool.end();
process.exitCode = refused ? 1 : 0;
