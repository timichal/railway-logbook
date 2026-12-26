// Daytime trains an hour in each direction between two stops, from a GTFS folder.
// node ai-routes/tools/hourly.mjs <gtfs dir> <weekday date> <Saturday> <Sunday> "A>B" ["A>B|C" …]   (B|C: any of them)
import fs from "node:fs";

const [dir, ...rest] = process.argv.slice(2),
  dates = rest.splice(0, 3),
  FROM = 7,
  TO = 19;
function csv(f) {
  // calendar.txt is left out where every date is listed in calendar_dates.txt (Poland)
  if (!fs.existsSync(`${dir}/${f}`)) return [];
  const t = fs.readFileSync(`${dir}/${f}`, "utf8").replace(/^\uFEFF/, ""),
    rows = [];
  let r = [],
    c = "",
    q = false;
  for (let i = 0; i < t.length; i++) {
    const h = t[i];
    if (q) {
      if (h === '"') {
        if (t[i + 1] === '"') {
          c += '"';
          i++;
        } else q = false;
      } else c += h;
    } else if (h === '"') q = true;
    else if (h === ",") {
      r.push(c);
      c = "";
    } else if (h === "\n") {
      r.push(c.replace(/\r$/, ""));
      rows.push(r);
      r = [];
      c = "";
    } else c += h;
  }
  if (c || r.length) {
    r.push(c);
    rows.push(r);
  }
  const H = rows.shift();
  return rows
    .filter((x) => x.length > 1)
    .map((x) => Object.fromEntries(H.map((h, i) => [h, x[i]])));
}
const rail = new Set(
  csv("routes.txt")
    .filter((r) => r.route_type === "2" || /^1\d\d$/.test(r.route_type))
    .map((r) => r.route_id),
);
const trips = new Map(
  csv("trips.txt")
    .filter((t) => rail.has(t.route_id))
    .map((t) => [t.trip_id, { s: t.service_id, st: [] }]),
);
// A platform can be named otherwise than its station ("Graz Hbf" at Graz Hauptbahnhof): the
// station's name counts, as in lab init
const stops = new Map(csv("stops.txt").map((s) => [s.stop_id, s]));
const names = new Map(
  [...stops].map(([id, s]) => [id, (stops.get(s.parent_station) ?? s).stop_name]),
);
for (const s of csv("stop_times.txt"))
  trips.get(s.trip_id)?.st.push([+s.stop_sequence, names.get(s.stop_id), s.departure_time]);
for (const t of trips.values()) t.st.sort((a, b) => a[0] - b[0]);
const W = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
  cal = csv("calendar.txt"),
  exc = csv("calendar_dates.txt");
const on = (date) => {
  const k = date.replaceAll("-", ""),
    w = W[new Date(date + "T00:00Z").getUTCDay()],
    s = new Set(
      cal
        .filter((c) => c[w] === "1" && c.start_date <= k && c.end_date >= k)
        .map((c) => c.service_id),
    );
  for (const c of exc)
    if (c.date === k) c.exception_type === "1" ? s.add(c.service_id) : s.delete(c.service_id);
  return s;
};
// Any other form of date would leave out the weekly calendar, and count too few trains
for (const date of dates)
  if (!/^\d{4}-\d\d-\d\d$/.test(date)) throw new Error(`expected YYYY-MM-DD, got ${date}`);
const services = dates.map(on);
// A row of zeros has to mean no trains, never a date or a name the timetable doesn't have
for (const [i, date] of dates.entries())
  if (!services[i].size) {
    console.log(date, "no trains at all on this date: is it in the timetable?");
    process.exitCode = 1;
  }
const fold = (s) => s.normalize("NFD").replace(/\p{M}/gu, "").replace(/ł/gi, "l").toLowerCase(),
  known = new Set(names.values());
const isKnown = (p) => {
  const unknown = p.split(/[>|]/).filter((x) => !known.has(x));
  if (!unknown.length && p.includes(">")) return true;
  const like = unknown.flatMap((x) => [...known].filter((n) => fold(n) === fold(x)));
  console.log(
    p,
    unknown.length ? `no such stop: ${unknown.join(", ")}` : 'expected "A>B"',
    like.length ? `(did you mean ${like.join(", ")}?)` : "",
  );
  process.exitCode = 1;
  return false;
};
const count = (a, b, sv) => {
  let day = 0,
    all = 0;
  for (const t of trips.values()) {
    if (!sv.has(t.s)) continue;
    const i = t.st.findIndex((x) => a.includes(x[1]));
    if (i < 0 || !t.st.slice(i + 1).some((x) => b.includes(x[1]))) continue;
    all++;
    // Hours before 10 may lack their zero ("9:05:00" in Germany's timetable)
    const [hours, minutes] = t.st[i][2].split(":"),
      h = +hours + minutes / 60;
    if (h >= FROM && h < TO) day++;
  }
  return [day / (TO - FROM), all];
};
console.table(
  rest.filter(isKnown).map((p) => {
    const [a, b] = p.split(">").map((x) => x.split("|"));
    const o = { stretch: p };
    ["weekday", "Sat", "Sun"].forEach((d, i) => {
      const x = count(a, b, services[i]),
        y = count(b, a, services[i]);
      o[d + " /h"] = `${x[0].toFixed(1)} · ${y[0].toFixed(1)}`;
      o[d + " all day"] = `${x[1]} · ${y[1]}`;
    });
    return o;
  }),
);
