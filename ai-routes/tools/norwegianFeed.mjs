// node ai-routes/tools/norwegianFeed.mjs <gtfs dir>
//
// Norway's feed, once mergeFeeds.mjs has taken the trains out of it, still lists replacement buses
// as trips of the train lines. They call at bus stops (vehicle_type 3, "Oslo S Trelastgata") and the
// trains at rail platforms, never a trip at both. This gives the buses routes of their own of type 3,
// which `lab init` passes over and feedDates.mjs tells apart, and drops the trips that never call in
// Norway (Öresundståg, Snälltåget). Running it again changes nothing.
import fs from "node:fs";

const [dir] = process.argv.slice(2);
if (!dir) throw new Error("norwegianFeed.mjs <gtfs dir>");
const BUS = "3";

/** mergeFeeds.mjs puts every field in quotes and no line break in any */
function read(file) {
  const [head, ...lines] = fs.readFileSync(`${dir}/${file}`, "utf8").trim().split("\n");
  const names = head.split(",");
  const rows = lines.map((line) => {
    const values = line.slice(1, -1).split('","');
    if (values.length !== names.length) throw new Error(`${file}: ${line}`);
    return Object.fromEntries(names.map((name, i) => [name, values[i].replaceAll('""', '"')]));
  });
  return { names, rows };
}
function write(file, { names }, rows) {
  const line = (row) => names.map((n) => `"${row[n].replaceAll('"', '""')}"`).join();
  fs.writeFileSync(`${dir}/${file}`, `${[names.join(), ...rows.map(line)].join("\n")}\n`);
}

const stops = read("stops.txt");
const stopTimes = read("stop_times.txt");
const trips = read("trips.txt");
const routes = read("routes.txt");
const days = read("calendar_dates.txt");

const stop = new Map(stops.rows.map((s) => [s.stop_id, s]));
/** Roughly: enough to tell Kristiansand from København, and Halden from Göteborg */
const inNorway = ({ stop_lat: lat, stop_lon: lon }) =>
  (+lat > 57.9 && +lon < 11) ||
  (+lat > 59 && +lon < 11.9) ||
  (+lat > 60 && +lon < 12.6) ||
  +lat > 65.9;

const calls = new Map();
for (const s of stopTimes.rows) {
  const at = stop.get(s.stop_id);
  const trip = calls.get(s.trip_id) ?? { kinds: new Set(), norway: false };
  trip.kinds.add(at.vehicle_type);
  trip.norway ||= inNorway(at);
  calls.set(s.trip_id, trip);
}

const kept = [];
let buses = 0;
for (const t of trips.rows) {
  const { kinds, norway } = calls.get(t.trip_id);
  if (kinds.size > 1) throw new Error(`${t.trip_id} calls at rail platforms and at bus stops`);
  if (!norway) continue;
  if (kinds.has(BUS)) {
    buses++;
    if (!t.route_id.endsWith(":bus")) t.route_id += ":bus";
  }
  kept.push(t);
}

const route = new Map(routes.rows.map((r) => [r.route_id, r]));
const keptRoutes = [...new Set(kept.map((t) => t.route_id))].map(
  (id) => route.get(id) ?? { ...route.get(id.replace(/:bus$/, "")), route_id: id, route_type: BUS },
);
const tripIds = new Set(kept.map((t) => t.trip_id));
const services = new Set(kept.map((t) => t.service_id));
const keptTimes = stopTimes.rows.filter((s) => tripIds.has(s.trip_id));
const usedStops = new Set(keptTimes.map((s) => s.stop_id));
for (const id of [...usedStops])
  if (stop.get(id).parent_station) usedStops.add(stop.get(id).parent_station);

write("routes.txt", routes, keptRoutes);
write("trips.txt", trips, kept);
write("stop_times.txt", stopTimes, keptTimes);
write(
  "calendar_dates.txt",
  days,
  days.rows.filter((d) => services.has(d.service_id)),
);
write(
  "stops.txt",
  stops,
  stops.rows.filter((s) => usedStops.has(s.stop_id)),
);
console.log(
  `${kept.length - buses} trains, ${buses} buses, ${trips.rows.length - kept.length} trips abroad left out`,
);
