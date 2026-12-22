// Dates with trains (type 2) and with buses (type 3) between two stops, from a GTFS folder: node ai-routes/tools/feedDates.mjs <gtfs dir> "FROM>TO" …
import fs from "node:fs";

const [G, ...pairs] = process.argv.slice(2);
const rd = (f) => {
  // calendar.txt is left out where every date is listed in calendar_dates.txt (Poland)
  if (!fs.existsSync(G + "/" + f)) return [];
  const t = fs
    .readFileSync(G + "/" + f, "utf8")
    .trim()
    .split(/\r?\n/)
    .map((l) =>
      (l.match(/("([^"]|"")*"|[^,]*)(,|$)/g) || []).map((x) =>
        x.replace(/,$/, "").replace(/^"|"$/g, ""),
      ),
    );
  const H = t.shift();
  return t.map((r) => Object.fromEntries(H.map((h, i) => [h, r[i]])));
};
const type = new Map(
    rd("routes.txt").map((r) => [r.route_id, r.route_type + " " + r.route_short_name]),
  ),
  nm = new Map(rd("stops.txt").map((s) => [s.stop_id, s.stop_name.toUpperCase()]));
const tr = new Map(
  rd("trips.txt").map((t) => [
    t.trip_id,
    { s: t.service_id, r: type.get(t.route_id), n: t.trip_short_name, st: [] },
  ]),
);
for (const s of rd("stop_times.txt"))
  tr.get(s.trip_id)?.st.push([+s.stop_sequence, nm.get(s.stop_id)]);
const W = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"],
  C = rd("calendar.txt"),
  X = rd("calendar_dates.txt"),
  days = new Map();
for (const c of C) {
  const S = new Set();
  for (
    let d = new Date(c.start_date.replace(/(....)(..)(..)/, "$1-$2-$3") + "T00:00Z");
    ;
    d.setUTCDate(d.getUTCDate() + 1)
  ) {
    const k = d.toISOString().slice(0, 10).replaceAll("-", "");
    if (k > c.end_date) break;
    if (c[W[d.getUTCDay()]] === "1") S.add(k);
  }
  days.set(c.service_id, S);
}
for (const x of X) {
  if (!days.has(x.service_id)) days.set(x.service_id, new Set());
  x.exception_type === "1"
    ? days.get(x.service_id).add(x.date)
    : days.get(x.service_id).delete(x.date);
}
for (const p of pairs) {
  // The stops' names are in capitals here, whichever way the feed writes them
  const [a, b] = p.split(">").map((x) => x.trim().toUpperCase()),
    o = {},
    unknown = [a, b].filter((x) => !x || ![...nm.values()].some((n) => n.startsWith(x)));
  if (unknown.length) {
    console.log(p, "no such stop:", unknown.join(", ") || "(none given)");
    process.exitCode = 1;
    continue;
  }
  for (const t of tr.values()) {
    const n = t.st.map((x) => x[1]);
    if (!n.some((x) => x?.startsWith(a)) || !n.some((x) => x?.startsWith(b))) continue;
    const k = t.r;
    o[k] ??= { trips: 0, d: new Set() };
    o[k].trips++;
    for (const d of days.get(t.s) || []) o[k].d.add(d);
  }
  console.log(
    p,
    Object.entries(o)
      .map(([k, v]) => {
        const d = [...v.d].sort();
        return `${k}: ${v.trips} trips, ${d.length} dates ${d[0]}..${d.at(-1)}`;
      })
      .join(" | ") || "nothing at all",
  );
}
