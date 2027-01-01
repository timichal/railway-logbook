// node ai-routes/tools/appendFeed.mjs <gtfs folder> <n> <unzipped feed> [--agency=<agency_id>] [--routes=<route_id>,…]
//
// Adds the trains of one more GTFS feed to a joined one, with "<n>:" in front of its ids: Italy's
// EAV and Italo, France's Transilien. Buses are left out, by the type of the route or a route id
// with "BUS" in it. --routes takes only the lines named, as the file of a whole large feed can be
// over what GitHub takes.
// Running it again replaces the rows it added.
import fs from "node:fs";

const [dir, n, from] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const agency = process.argv.find((a) => a.startsWith("--agency="))?.slice(9);
const only = process.argv
  .find((a) => a.startsWith("--routes="))
  ?.slice(9)
  .split(",");
if (!from)
  throw new Error(
    "appendFeed.mjs <gtfs folder> <n> <unzipped feed> [--agency=<id>] [--routes=<id>,…]",
  );

const fields = (line) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
    .slice(0, line.endsWith(",") ? undefined : -1)
    .map((m) => (m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]));
const csv = (file) => {
  if (!fs.existsSync(`${from}/${file}`)) return [];
  const [head, ...lines] = fs
    .readFileSync(`${from}/${file}`, "utf8")
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/);
  const names = fields(head);
  return lines
    .filter(Boolean)
    .map((l) => Object.fromEntries(fields(l).map((v, i) => [names[i], v])));
};
const quote = (v = "") => (/[",]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
const id = (v) => (v ? `${n}:${v}` : "");
const add = (file, ids, items) => {
  // A feed whose days are all in calendar_dates.txt has no calendar.txt
  if (!fs.existsSync(`${dir}/${file}`) && items.length)
    fs.writeFileSync(`${dir}/${file}`, `${Object.keys(items[0]).join()}\n`);
  if (!fs.existsSync(`${dir}/${file}`)) return;
  const [head, ...old] = fs.readFileSync(`${dir}/${file}`, "utf8").split(/\r?\n/).filter(Boolean);
  const names = head.split(",");
  const rows = items.map((r) =>
    names.map((k) => quote(ids.includes(k) ? id(r[k]) : r[k])).join(","),
  );
  const kept = old.filter((l) => !l.startsWith(`${n}:`));
  fs.writeFileSync(`${dir}/${file}`, `${[head, ...kept, ...rows].join("\n")}\n`);
  console.log(file, rows.length);
};

const routes = csv("routes.txt").filter(
  (r) =>
    r.route_type === "2" &&
    !/\bBUS\b/.test(r.route_id) &&
    (!agency || r.agency_id === agency) &&
    (!only || only.includes(r.route_id)),
);
const agencies = new Set(routes.map((r) => r.agency_id));
const routeIds = new Set(routes.map((r) => r.route_id));
const trips = csv("trips.txt").filter((t) => routeIds.has(t.route_id));
const tripIds = new Set(trips.map((t) => t.trip_id));
const services = new Set(trips.map((t) => t.service_id));
const times = csv("stop_times.txt").filter((t) => tripIds.has(t.trip_id));
const used = new Set(times.map((t) => t.stop_id));
const stops = csv("stops.txt").map((s) => ({ ...s, location_type: s.location_type || "0" }));
for (const s of stops) if (used.has(s.stop_id) && s.parent_station) used.add(s.parent_station);

add(
  "agency.txt",
  ["agency_id"],
  csv("agency.txt").filter((a) => agencies.has(a.agency_id) || !a.agency_id),
);
add("routes.txt", ["route_id", "agency_id"], routes);
add("trips.txt", ["trip_id", "route_id", "service_id"], trips);
add(
  "stops.txt",
  ["stop_id", "parent_station"],
  stops.filter((s) => used.has(s.stop_id)),
);
add("stop_times.txt", ["trip_id", "stop_id"], times);
add(
  "calendar.txt",
  ["service_id"],
  csv("calendar.txt").filter((c) => services.has(c.service_id)),
);
add(
  "calendar_dates.txt",
  ["service_id"],
  csv("calendar_dates.txt").filter((c) => services.has(c.service_id)),
);
