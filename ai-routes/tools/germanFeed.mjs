// node ai-routes/tools/germanFeed.mjs <out folder> <…_fahrplaene_gesamtdeutschland_gtfs.zip>
//
// Germany's trains for `lab init`, from DELFI's GTFS of all public transport, most of it buses.
// - Some Länder file buses as trains (NOT_RAIL) and tram-trains as trams (TRAM_TRAINS). It lists
//   the operators filed under plain "railway" (100), where a new one of either would show.
// - Two Länder can deliver the same train, one of them only its part of the way, and so can a
//   neighbouring country. A train that is wholly inside another, with the same times (within
//   two minutes) at the same places, is left out on the days both run.
// - Ids are numbers and unused columns are left out, as GitHub takes no file over 100 MB.
import { spawn } from "node:child_process";
import fs from "node:fs";
import readline from "node:readline";

const NOT_RAIL = [
  "Ansbach Bd 6_1",
  "Ansbach Bd 6_2",
  "Busverkehr-Rhein-Neckar",
  "Regionalbuslinien",
  "Rhön-Grabfeld",
];
// Operator and line. Karlsruhe's, Kassel's and Chemnitz's are trains in the feed
const TRAM_TRAINS = [
  ["Saarbahn GmbH", "S1"],
  ["Verkehrsbetriebe Nordhausen GmbH", "10"],
];
// Two sources set a station's point apart, and round the times on the way differently. One stop in
// ten may lie further off (Fangschleuse, 2 km). A train with few stops could be another one, so
// its times have to be the same.
const SAME_PLACE_KM = 1.5;
const OUTLIER_KM = 3;
const SAME_TIME_MIN = 2;
const FEW_STOPS = 5;

const [out, zip] = process.argv.slice(2);
if (!zip) throw new Error("germanFeed.mjs <out folder> <…_gesamtdeutschland_gtfs.zip>");
fs.mkdirSync(out, { recursive: true });

const fields = (line) =>
  line.includes('"')
    ? [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)].map((m) =>
        m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1],
      )
    : line.split(",");

/** The rows of a file, those whose first column passes `wanted` alone where it is given. */
async function* rows(file, wanted) {
  const child = spawn("unzip", ["-p", zip, file], { stdio: ["ignore", "pipe", "inherit"] });
  let head;
  for await (const line of readline.createInterface({ input: child.stdout })) {
    if (!head) {
      head = fields(line.replace(/^\uFEFF/, ""));
      if (wanted && head[0] !== "trip_id") throw new Error(`${file} doesn't begin with trip_id`);
    } else if (line && (!wanted || wanted(line.slice(0, line.indexOf(","))))) {
      const values = fields(line);
      yield Object.fromEntries(head.map((name, i) => [name, values[i] ?? ""]));
    }
  }
}

const agencies = new Map();
for await (const r of rows("agency.txt")) agencies.set(r.agency_id, r);
const agencyName = (r) => agencies.get(r.agency_id)?.agency_name ?? "?";

const routes = new Map();
const plain = new Set();
for await (const r of rows("routes.txt")) {
  const tramTrain = TRAM_TRAINS.some(([a, l]) => a === agencyName(r) && l === r.route_short_name);
  if (!tramTrain && r.route_type !== "2" && !/^1\d\d$/.test(r.route_type)) continue;
  if (NOT_RAIL.includes(agencyName(r))) continue;
  if (r.route_type === "100") plain.add(agencyName(r));
  routes.set(r.route_id, { ...r, route_type: tramTrain ? "2" : r.route_type });
}
for (const name of NOT_RAIL)
  if (![...agencies.values()].some((a) => a.agency_name === name))
    console.log(`WARNING: no operator ${name} any more: are its buses still filed as trains?`);
for (const [name, line] of TRAM_TRAINS)
  if (![...routes.values()].some((r) => agencyName(r) === name && r.route_short_name === line))
    console.log(`WARNING: no line ${line} of ${name}`);

// The days of each service, as a set of YYYYMMDD
const WEEK = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
const days = new Map();
const time = (d) => Date.UTC(+d.slice(0, 4), +d.slice(4, 6) - 1, +d.slice(6));
for await (const c of rows("calendar.txt")) {
  const set = new Set();
  for (let t = time(c.start_date); t <= time(c.end_date); t += 864e5) {
    const d = new Date(t);
    if (c[WEEK[d.getUTCDay()]] === "1") set.add(d.toISOString().slice(0, 10).replaceAll("-", ""));
  }
  days.set(c.service_id, set);
}
for await (const c of rows("calendar_dates.txt")) {
  if (!days.has(c.service_id)) days.set(c.service_id, new Set());
  if (c.exception_type === "1") days.get(c.service_id).add(c.date);
  else days.get(c.service_id).delete(c.date);
}

const trips = new Map();
for await (const t of rows("trips.txt"))
  if (routes.has(t.route_id))
    trips.set(t.trip_id, { ...t, days: new Set(days.get(t.service_id)), calls: [] });
for await (const s of rows("stop_times.txt", (id) => trips.has(id)))
  trips.get(s.trip_id).calls.push([+s.stop_sequence, s.stop_id, s.arrival_time, s.departure_time]);

const stops = new Map();
for await (const s of rows("stops.txt")) stops.set(s.stop_id, s);
const station = (id) => stops.get(stops.get(id).parent_station) ?? stops.get(id);
const apartKm = (a, b) => {
  const [x, y] = [station(a), station(b)];
  if (x === y) return 0;
  const north = x.stop_lat - y.stop_lat;
  const east = (x.stop_lon - y.stop_lon) * Math.cos((x.stop_lat * Math.PI) / 180);
  return Math.hypot(north, east) * 111.2;
};

// The same train twice, whole or cut short: its calls are all among those of a longer one. The two
// parts of a train that divides on the way stay, as each has calls of its own.
const byHop = new Map();
const hop = (t, i) => `${t.calls[i][3]}>${t.calls[i + 1][2]}`;
const minutes = (time) => {
  const [h, m] = time.split(":");
  return h * 60 + +m;
};
const inside = (t, o, from) => {
  const last = t.calls.length - 1;
  const slack = t.calls.length < FEW_STOPS ? 0 : SAME_TIME_MIN;
  let outliers = Math.floor(t.calls.length / 10);
  return t.calls.every(([, stop, arrival, departure], i) => {
    const c = o.calls[from + i];
    if (!c) return false;
    // Where a cut train ends, the longer one goes on, so only the arrival is the same
    const [mine, other] = i < last ? [departure, c[3]] : [arrival, c[2]];
    if (Math.abs(minutes(mine) - minutes(other)) > slack) return false;
    const km = apartKm(c[1], stop);
    return km < SAME_PLACE_KM || (km < OUTLIER_KM && outliers-- > 0);
  });
};
const kept = [];
let doubled = 0;
let trainDays = 0;
for (const t of trips.values()) t.calls.sort((a, b) => a[0] - b[0]);
for (const t of [...trips.values()].sort((a, b) => b.calls.length - a.calls.length)) {
  if (t.calls.length < 2) continue;
  trainDays += t.days.size;
  let merged = false;
  for (const [o, from] of byHop.get(hop(t, 0)) ?? []) {
    if (!inside(t, o, from)) continue;
    for (const d of t.days)
      if (o.days.has(d)) {
        t.days.delete(d);
        doubled++;
      }
    if (o.route_id === t.route_id && o.calls.length === t.calls.length) {
      for (const d of t.days) o.days.add(d);
      merged = true;
    }
    if (merged || !t.days.size) break;
  }
  if (merged || !t.days.size) continue;
  kept.push(t);
  for (let i = 0; i < t.calls.length - 1; i++) {
    const key = hop(t, i);
    if (!byHop.has(key)) byHop.set(key, []);
    byHop.get(key).push([t, i]);
  }
}

const files = {};
function write(file, row) {
  files[file] ??= { head: Object.keys(row), stream: fs.createWriteStream(`${out}/${file}`), n: 0 };
  const { head, stream } = files[file];
  if (!files[file].n++) stream.write(`${head.join()}\n`);
  const cell = (v) => (/[",\n]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
  stream.write(`${head.map((k) => cell(String(row[k] ?? ""))).join()}\n`);
}
const number = () => {
  const ids = new Map();
  return Object.assign((id) => ids.get(id) ?? ids.set(id, ids.size + 1).get(id), { ids });
};
const [stopNo, serviceNo] = [number(), number()];
const usedRoutes = new Set();
let n = 0;
for (const t of kept) {
  n++;
  usedRoutes.add(t.route_id);
  write("trips.txt", {
    route_id: t.route_id,
    service_id: serviceNo([...t.days].sort().join()),
    trip_id: n,
    trip_headsign: t.trip_headsign,
    trip_short_name: t.trip_short_name,
  });
  t.calls.forEach(([, stop, arrival_time, departure_time], i) => {
    stopNo(station(stop).stop_id);
    write("stop_times.txt", {
      trip_id: n,
      arrival_time,
      departure_time,
      stop_id: stopNo(stop),
      stop_sequence: i + 1,
    });
  });
}
for (const [dates, service_id] of serviceNo.ids)
  for (const date of dates.split(","))
    write("calendar_dates.txt", { service_id, date, exception_type: 1 });
for (const [id, stop_id] of stopNo.ids) {
  const s = stops.get(id);
  const parent = station(id) === s ? "" : stopNo(station(id).stop_id);
  write("stops.txt", {
    stop_id,
    stop_code: id,
    stop_name: s.stop_name,
    stop_lat: +s.stop_lat,
    stop_lon: +s.stop_lon,
    location_type: s.location_type,
    parent_station: parent,
    platform_code: s.platform_code,
  });
}
const usedAgencies = new Set();
for (const id of usedRoutes) {
  const { route_id, agency_id, route_short_name, route_long_name, route_type } = routes.get(id);
  usedAgencies.add(agency_id);
  write("routes.txt", { route_id, agency_id, route_short_name, route_long_name, route_type });
}
for (const id of usedAgencies) write("agency.txt", agencies.get(id));
for await (const r of rows("feed_info.txt")) write("feed_info.txt", r);
await Promise.all(
  Object.values(files).map(({ stream }) => new Promise((done) => stream.end(done))),
);
console.log(
  `${trips.size} trips on ${trainDays} days in all, ${doubled} of them doubles, left out`,
);
for (const [file, { n: count }] of Object.entries(files))
  console.log(`${file}: ${count}, ${(fs.statSync(`${out}/${file}`).size / 1e6).toFixed(1)} MB`);
console.log(`Filed as plain "railway", check for buses: ${[...plain].sort().join(", ")}`);
