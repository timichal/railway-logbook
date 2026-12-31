// node ai-routes/tools/italianFeed.mjs <out folder> <trenitalia.zip> <sta.zip> <trentino.zip> <Austria's folder> <trenord.zip>
//
// Italy's trains as one feed for `lab init`, out of five that each know some of them:
// - Trenitalia's: all its own trains, to June.
// - Südtirol's (STA): every operator there, the whole timetable year. Its routes of Trenitalia
//   ("-T-", and "-V-" for the Regionale Veloce) are left out, as the first feed has them.
// - Trentino Trasporti's: the line to Mezzana.
// - Austria's (data/gtfs/at): the trains of ÖBB, DB and FUC that go on into Italy. Those that only
//   reach Brennero or San Candido are left out, as Südtirol's feed has them.
// - Trenord's: every train in Lombardia, those into Switzerland and to the regions around it
//   included, the whole timetable year. Its replacement buses are a route of their own, a bus.
//   Its stations carry the number Trenitalia's do (S01529, 830001529), so they are made one.
// Italo is in none of them.
// Ids get the feed's number in front, stops too, as the feeds number them each in their own way.
// Services are numbered anew: Trenord's have long names and a row for every day of every train.
import { spawn } from "node:child_process";
import fs from "node:fs";
import readline from "node:readline";

const [out, trenitalia, sta, trentino, austria, trenord] = process.argv.slice(2);
if (!trenord)
  throw new Error(
    "italianFeed.mjs <out> <trenitalia.zip> <sta.zip> <trentino.zip> <at folder> <trenord.zip>",
  );
fs.mkdirSync(out, { recursive: true });

const SHARED = /^it:22021:/; // Bolzano's province, where Südtirol's feed knows every train
const OWN_NUMBERS = { S09999: "S01717" }; // Brescia, which Trenord numbers apart from Trenitalia
const feeds = [
  { from: trenitalia },
  { from: sta, route: (r) => !/-[TV]-/.test(r.route_id) },
  { from: trentino },
  {
    from: austria,
    trip: (t, stops) =>
      !/^FR /.test(t.trip_short_name) && stops.some((s) => /^it:/.test(s) && !SHARED.test(s)),
  },
  { from: trenord, number: (id) => `83${(OWN_NUMBERS[id] ?? id).replace("S", "00")}` },
];

const fields = (line) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
    .slice(0, line.endsWith(",") ? undefined : -1)
    .map((m) => (m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]));

async function* rows(from, file) {
  if (!from.endsWith(".zip") && !fs.existsSync(`${from}/${file}`)) return;
  const input = from.endsWith(".zip")
    ? spawn("unzip", ["-p", from, file], { stdio: ["ignore", "pipe", "inherit"] }).stdout
    : fs.createReadStream(`${from}/${file}`);
  let head;
  for await (const line of readline.createInterface({ input })) {
    const values = fields(line.replace(/^\uFEFF/, ""));
    if (!head) head = values;
    else if (values.length === head.length)
      yield Object.fromEntries(head.map((name, i) => [name, values[i]]));
    else if (line) throw new Error(`${from} ${file}: ${values.length} of ${head.length}: ${line}`);
  }
}

const COLUMNS = {
  "agency.txt": ["agency_id", "agency_name", "agency_url", "agency_timezone"],
  "routes.txt": ["route_id", "agency_id", "route_short_name", "route_long_name", "route_type"],
  "trips.txt": ["route_id", "service_id", "trip_id", "trip_headsign", "trip_short_name"],
  "calendar.txt": [
    "service_id",
    ...["monday", "tuesday", "wednesday", "thursday", "friday", "saturday", "sunday"],
    ...["start_date", "end_date"],
  ],
  "calendar_dates.txt": ["service_id", "date", "exception_type"],
  "stop_times.txt": ["trip_id", "arrival_time", "departure_time", "stop_id", "stop_sequence"],
  "stops.txt": ["stop_id", "stop_name", "stop_lat", "stop_lon", "location_type", "parent_station"],
};
const quoted = (v) => (/[",\s]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
const files = {};
for (const [name, columns] of Object.entries(COLUMNS)) {
  files[name] = { stream: fs.createWriteStream(`${out}/${name}`), n: 0 };
  files[name].stream.write(`${columns.join()}\n`);
}
function write(name, row) {
  files[name].n++;
  files[name].stream.write(`${COLUMNS[name].map((k) => quoted(row[k] ?? "")).join()}\n`);
}

const stations = new Map(); // Trenitalia's, by number
for (const [i, feed] of feeds.entries()) {
  const { from } = feed;
  const own = (id) => (id ? `${i + 1}:${id}` : "");
  /** The same station of a feed before this one, or the stop under an id of its own. */
  const ownStop = (id) => (feed.number && stations.get(feed.number(id))) || own(id);
  const routes = new Map();
  for await (const r of rows(from, "routes.txt"))
    if ((r.route_type === "2" || /^1\d\d$/.test(r.route_type)) && (feed.route?.(r) ?? true))
      routes.set(r.route_id, r);
  const trips = new Map();
  for await (const t of rows(from, "trips.txt"))
    if (routes.has(t.route_id)) trips.set(t.trip_id, t);
  const times = new Map();
  for await (const s of rows(from, "stop_times.txt"))
    if (trips.has(s.trip_id)) times.set(s.trip_id, [...(times.get(s.trip_id) ?? []), s]);
  const usedRoutes = new Set();
  const services = new Map();
  const ownService = (id) => own(String(services.get(id)));
  const stops = new Set();
  for (const [id, t] of trips) {
    const calls = times.get(id) ?? [];
    const ids = calls.map((s) => s.stop_id);
    if (!calls.length || !(feed.trip?.(t, ids) ?? true)) {
      trips.delete(id);
      continue;
    }
    usedRoutes.add(t.route_id);
    if (!services.has(t.service_id)) services.set(t.service_id, services.size + 1);
    for (const s of ids) stops.add(s);
    write("trips.txt", {
      ...t,
      route_id: own(t.route_id),
      service_id: ownService(t.service_id),
      trip_id: own(id),
    });
    for (const s of calls)
      write("stop_times.txt", { ...s, trip_id: own(id), stop_id: ownStop(s.stop_id) });
  }
  const carriers = new Set();
  for (const id of usedRoutes) {
    const r = routes.get(id);
    carriers.add(r.agency_id);
    write("routes.txt", { ...r, route_id: own(id), agency_id: own(r.agency_id || "0") });
  }
  for await (const r of rows(from, "agency.txt"))
    if (carriers.has(r.agency_id) || carriers.has("") || carriers.has(undefined))
      write("agency.txt", { ...r, agency_id: own(carriers.has(r.agency_id) ? r.agency_id : "0") });
  for (const file of ["calendar.txt", "calendar_dates.txt"])
    for await (const r of rows(from, file))
      if (services.has(r.service_id)) write(file, { ...r, service_id: ownService(r.service_id) });
  const known = new Map();
  for await (const s of rows(from, "stops.txt")) known.set(s.stop_id, s);
  for (const id of [...stops])
    if (known.get(id)?.parent_station) stops.add(known.get(id).parent_station);
  for (const id of stops) {
    const s = known.get(id);
    if (!s) throw new Error(`${from}: no stop ${id}`);
    if (ownStop(id) !== own(id)) continue;
    write("stops.txt", { ...s, stop_id: own(id), parent_station: own(s.parent_station) });
    if (from === trenitalia && !s.parent_station) stations.set(id.split(":").at(-1), own(id));
  }
  console.log(`${from}: ${usedRoutes.size} routes, ${trips.size} trips, ${stops.size} stops`);
}
await Promise.all(
  Object.values(files).map(({ stream }) => new Promise((done) => stream.end(done))),
);
for (const [name, { n }] of Object.entries(files)) console.log(`${name}: ${n}`);
