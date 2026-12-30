// node ai-routes/tools/mergeFeeds.mjs <out folder> [--rail=<route_id>,…] [--trips=<prefix>] <feed.zip> [<feed.zip> …]
//
// Several GTFS zips of one publisher as one unzipped feed with the trains alone, for `lab init`:
// Austria has one for the big railways, and one for each Verkehrsverbund, mostly of buses.
// --rail names routes to take in as trains whatever their type, such as a tram-train.
// --trips keeps the trips whose id begins that way: Romania's feed has two timetable years.
// Route, trip and service ids get the zip's number in front, as two feeds use the same ones.
// Stops keep theirs, which are the same all over the country. Shapes are left out: lab doesn't
// read them, and they are over what GitHub takes.
import { spawn } from "node:child_process";
import fs from "node:fs";
import readline from "node:readline";

const args = process.argv.slice(2);
const asRail = new Set(args.flatMap((a) => (a.startsWith("--rail=") ? a.slice(7).split(",") : [])));
const tripPrefix = args.find((a) => a.startsWith("--trips="))?.slice(8) ?? "";
const [out, ...zips] = args.filter((a) => !a.startsWith("--"));
if (!zips.length)
  throw new Error(
    "mergeFeeds.mjs <out folder> [--rail=<route_id>,…] [--trips=<prefix>] <feed.zip> …",
  );
fs.mkdirSync(out, { recursive: true });

const fields = (line) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
    .slice(0, line.endsWith(",") ? undefined : -1)
    .map((m) => (m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]));

async function* rows(zip, file) {
  const child = spawn("unzip", ["-p", zip, file], { stdio: ["ignore", "pipe", "inherit"] });
  let head;
  for await (const line of readline.createInterface({ input: child.stdout })) {
    const values = fields(line.replace(/^\uFEFF/, ""));
    if (!head) head = values;
    else if (values.length === head.length)
      yield Object.fromEntries(head.map((name, i) => [name, values[i]]));
    else if (line) throw new Error(`${zip} ${file}: ${values.length} of ${head.length}: ${line}`);
  }
}

/** Quotes only where a value needs them: they made Switzerland's file larger than GitHub takes. */
const quoted = (value) => (/[",\s]/.test(value) ? `"${value.replaceAll('"', '""')}"` : value);

const files = {};
/** Adds a row to a file, whose columns are those of its first row. */
function write(file, row) {
  files[file] ??= { head: Object.keys(row), stream: fs.createWriteStream(`${out}/${file}`), n: 0 };
  const { head, stream } = files[file];
  if (!files[file].n++) stream.write(`${head.join()}\n`);
  stream.write(`${head.map((k) => quoted(row[k] ?? "")).join()}\n`);
}

const agencies = new Set();
const allStops = new Map();
const usedStops = new Set();
for (const [i, zip] of zips.entries()) {
  const own = (id) => `${i + 1}:${id}`;
  const routes = new Set();
  const trips = new Set();
  const services = new Set();
  const carriers = new Set();
  for await (const r of rows(zip, "routes.txt")) {
    if (asRail.has(r.route_id)) r.route_type = "2";
    if (r.route_type !== "2" && !/^1\d\d$/.test(r.route_type)) continue;
    routes.add(r.route_id);
    carriers.add(r.agency_id);
    write("routes.txt", { ...r, route_id: own(r.route_id), agency_id: own(r.agency_id) });
  }
  for await (const r of rows(zip, "agency.txt"))
    if (carriers.has(r.agency_id)) {
      agencies.add(r.agency_name);
      write("agency.txt", { ...r, agency_id: own(r.agency_id) });
    }
  for await (const r of rows(zip, "trips.txt")) {
    if (!routes.has(r.route_id) || !r.trip_id.startsWith(tripPrefix)) continue;
    trips.add(r.trip_id);
    services.add(r.service_id);
    write("trips.txt", {
      ...r,
      route_id: own(r.route_id),
      service_id: own(r.service_id),
      trip_id: own(r.trip_id),
      shape_id: "",
    });
  }
  for (const file of ["calendar.txt", "calendar_dates.txt"])
    for await (const r of rows(zip, file))
      if (services.has(r.service_id)) write(file, { ...r, service_id: own(r.service_id) });
  for await (const r of rows(zip, "stop_times.txt")) {
    if (!trips.has(r.trip_id)) continue;
    usedStops.add(r.stop_id);
    write("stop_times.txt", { ...r, trip_id: own(r.trip_id) });
  }
  for await (const r of rows(zip, "stops.txt"))
    if (!allStops.has(r.stop_id)) allStops.set(r.stop_id, r);
  if (!i) for await (const r of rows(zip, "feed_info.txt")) write("feed_info.txt", r);
  console.log(`${zip}: ${routes.size} routes, ${trips.size} trips`);
}
for (const id of [...usedStops]) {
  const parent = allStops.get(id)?.parent_station;
  if (parent) usedStops.add(parent);
}
for (const [id, r] of allStops) if (usedStops.has(id)) write("stops.txt", r);
await Promise.all(
  Object.values(files).map(({ stream }) => new Promise((done) => stream.end(done))),
);
const missing = [...usedStops].filter((id) => !allStops.has(id));
if (missing.length) console.log(`WARNING: ${missing.length} stops missing, such as ${missing[0]}`);
for (const [file, { n }] of Object.entries(files)) console.log(`${file}: ${n}`);
console.log([...agencies].join(", "));
