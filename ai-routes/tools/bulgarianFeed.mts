// node_modules/.bin/tsx ai-routes/tools/bulgarianFeed.mts <out folder> <BDZ year feed.zip> <month feed.zip>
//
// Bulgaria's timetable for `lab init`, from two feeds, neither of which is enough alone:
// - BDZ's own for the whole timetable year (https://jbb.ghsq.de/gtfs/bg-bdz.gtfs.zip), which has
//   none of the trains Ivkoni Express took over on 13 December 2026.
// - livetransport.eu's (https://gtfs.livetransport.eu/gtfs/bdz.zip), with both operators and the
//   changes for works, but only a month ahead.
// The month feed is taken as it is for the days it covers. For the rest of the year come BDZ's year
// feed, and Ivkoni's trains on the weekdays they run in that month. Buses are left out.
// Stops become the map's stations, with their names and places, as those of the feeds are Cyrillic
// and sometimes a kilometre or two out. A stop the map lacks keeps the feed's place.
import { spawnSync } from "node:child_process";
import fs from "node:fs";

const R = new URL("../../src/", import.meta.url).href;
const { default: pool } = await import(R + "lib/db.ts");
const [out, yearZip, monthZip] = process.argv.slice(2);
if (!monthZip) throw new Error("bulgarianFeed.mts <out folder> <year feed.zip> <month feed.zip>");

const YEAR = ["20261213", "20271211"];
const IVKONI =
  /^(192\d\d|2015[0-3]|2016[0-9]|262\d\d|282\d\d|3013\d|3015\d|30230|401[1-3]\d|40202|4022[13]|422\d\d|46[36][12]|801\d\d|8025[01]|822\d\d|863[12]|901\d\d|902\d\d|911\d\d|962[0145])$/;
/** Trains of BDZ and CFR that run all year, but are missing from the year feed */
const ALL_YEAR = new Set(["493", "1090", "1091"]);

type Row = Record<string, string>;
function rows(zip: string, file: string): Row[] {
  const read = spawnSync("unzip", ["-p", zip, file], { encoding: "utf8", maxBuffer: 1 << 29 });
  if (read.status) throw new Error(`${zip} ${file}: ${read.stderr}`);
  const lines = read.stdout
    .replace(/^\uFEFF/, "")
    .split(/\r?\n/)
    .filter(Boolean);
  const fields = (line: string) =>
    [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
      .map((m) => (m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]))
      .slice(0, head?.length);
  let head: string[] | undefined;
  head = fields(lines[0]).slice(0, lines[0].split(",").length);
  return lines.slice(1).map((line) => {
    const values = fields(line);
    return Object.fromEntries(head!.map((name, i) => [name, values[i] ?? ""]));
  });
}

// Bulgarian as its official romanization has it, for comparing with the map's names
const LATIN: Record<string, string> = Object.fromEntries(
  "аa бb вv гg дd еe жzh зz иi йy кk лl мm нn оo пp рr сs тt уu фf хh цts чch шsh щsht ъa ьy юyu яya"
    .split(" ")
    .map((pair) => [pair[0], pair.slice(1)]),
);
const fold = (name: string) =>
  [...name.toLowerCase()]
    .map((c) => LATIN[c] ?? c)
    .join("")
    .replace(/tsentralna gara|metrostantsiya|\b(sp|zh\.p)\.|spirka/g, "")
    .replace(/[^a-z0-9]/g, "");
/** A halt ("spirka") often has the name of the station next to it */
const isHalt = (name: string) => /спирка|сп\.|spirka|sp\./i.test(name);
/** How alike two names are, 0 to 1: the share of letter pairs they have in common */
function alike(a: string, b: string) {
  if (a === b) return 1;
  const pairs = (s: string) => [...s].slice(1).map((c, i) => s[i] + c);
  const [x, y] = [pairs(a), pairs(b)];
  const total = x.length + y.length;
  return total
    ? (2 * x.filter((p) => y.includes(p) && y.splice(y.indexOf(p), 1)).length) / total
    : 0;
}
const km = (a: number[], b: number[]) =>
  Math.hypot((a[0] - b[0]) * Math.cos((a[1] * Math.PI) / 180), a[1] - b[1]) * 111.2;

const stations = (
  await pool.query(
    "select id::text,name,st_x(coordinates) x,st_y(coordinates) y from stations where coordinates && st_makeenvelope(22.2,41.1,28.9,44.6,4326)",
  )
).rows.map((s: any) => ({
  id: s.id,
  name: s.name,
  at: [s.x, s.y],
  key: fold(s.name),
  halt: isHalt(s.name),
}));
const used = new Map<string, { name: string; at: number[] }>();
/** The same stop, spelt in two ways by the two feeds, where the map lacks it */
const SPELT: Record<string, string> = {
  Kostenec: "Костенец",
  "Blagoj Zahariev": "Благой Захариев",
  Капъкуле: "Kapıkule",
  "Бяло поле": "Бело поле",
};
/** The feed's stop as a station of the map, or as itself */
function station(stop: Row) {
  const at = [+stop.stop_lon, +stop.stop_lat];
  stop.stop_name = SPELT[stop.stop_name] ?? stop.stop_name;
  const key = fold(stop.stop_name);
  const halt = isHalt(stop.stop_name);
  const best = stations
    .map((s: any) => ({
      s,
      d: km(at, s.at),
      like: alike(key, s.key) - (halt === s.halt ? 0 : 0.2),
    }))
    .filter((c: any) => c.d < 4 && (c.like > 0.75 || (c.like > 0.45 && c.d < 0.4) || c.d < 0.12))
    .sort((a: any, b: any) => b.like - b.d * 0.12 - (a.like - a.d * 0.12))[0];
  const id = best ? `s${best.s.id}` : `x${key}`;
  const name = [...stop.stop_name]
    .map(
      (c) =>
        LATIN[c] ??
        (LATIN[c.toLowerCase()]
          ? LATIN[c.toLowerCase()][0].toUpperCase() + LATIN[c.toLowerCase()].slice(1)
          : c),
    )
    .join("");
  if (!used.has(id)) {
    used.set(id, best ? { name: best.s.name, at: best.s.at } : { name, at });
    if (!best) console.log(`not on the map: ${stop.stop_name} as ${name}, ${at}`);
    else if (best.d > 0.6 || best.like < 0.7)
      console.log(`${stop.stop_name}: ${best.s.name} on the map, ${best.d.toFixed(1)} km away`);
  }
  return id;
}

type Train = { number: string; days: Set<string>; calls: [string, string, string][] };
function read(zip: string): Train[] {
  const routes = new Map(rows(zip, "routes.txt").map((r) => [r.route_id, r]));
  const stops = new Map(rows(zip, "stops.txt").map((s) => [s.stop_id, s]));
  const days = Map.groupBy(rows(zip, "calendar_dates.txt"), (c) => c.service_id);
  const calls = Map.groupBy(rows(zip, "stop_times.txt"), (c) => c.trip_id);
  const ids = new Map(
    [...new Set([...calls.values()].flat().map((c) => c.stop_id))].map((id) => [
      id,
      station(stops.get(id)!),
    ]),
  );
  return rows(zip, "trips.txt")
    .filter((t) => /^(2|1\d\d)$/.test(routes.get(t.route_id)!.route_type))
    .map((t) => ({
      number: (t.trip_short_name || routes.get(t.route_id)!.route_short_name).replace(/^\D+/, ""),
      days: new Set(
        (days.get(t.service_id) ?? []).filter((c) => c.exception_type === "1").map((c) => c.date),
      ),
      calls: calls
        .get(t.trip_id)!
        .sort((a, b) => +a.stop_sequence - +b.stop_sequence)
        .map((c) => [ids.get(c.stop_id)!, c.arrival_time, c.departure_time]),
    }));
}
const [year, month] = [read(yearZip), read(monthZip)];
const window = month.flatMap((t) => [...t.days]).sort();
const [first, last] = [window[0], window.at(-1)!];
const date = (day: string) => new Date(`${day.slice(0, 4)}-${day.slice(4, 6)}-${day.slice(6)}`);
const rest: string[] = [];
for (let d = +date(YEAR[0]); d <= +date(YEAR[1]); d += 864e5) {
  const day = new Date(d).toISOString().slice(0, 10).replaceAll("-", "");
  if (day < first || day > last) rest.push(day);
}
const outside = new Set(rest);
const yearly = new Set(year.map((t) => t.number));
const trains: Train[] = [
  ...month,
  ...year.map((t) => ({ ...t, days: new Set([...t.days].filter((d) => outside.has(d))) })),
];
// One of a train's variants stands for the year: the one on most days
const byNumber = Map.groupBy(month, (t) => t.number);
for (const [number, variants] of byNumber) {
  if (yearly.has(number) || !(IVKONI.test(number) || ALL_YEAR.has(number))) continue;
  const main = variants.sort((a, b) => b.days.size - a.days.size)[0];
  const weekdays = new Set(variants.flatMap((t) => [...t.days].map((d) => date(d).getUTCDay())));
  trains.push({ ...main, days: new Set(rest.filter((d) => weekdays.has(date(d).getUTCDay()))) });
}
console.log(
  `${first} to ${last} from the month feed; not in the year feed, and left to that month:`,
  [...byNumber.keys()].filter((n) => !yearly.has(n) && !IVKONI.test(n) && !ALL_YEAR.has(n)).join(),
);

fs.mkdirSync(out, { recursive: true });
const write = (file: string, head: string, lines: string[]) =>
  fs.writeFileSync(`${out}/${file}`, `${[head, ...lines].join("\n")}\n`);
const running = trains.filter((t) => t.days.size);
write("agency.txt", "agency_id,agency_name,agency_url,agency_timezone", [
  "BDZ,BDZ,https://www.bdz.bg,Europe/Sofia",
  "IVKONI,Ivkoni Express,https://ivkoni-express.com,Europe/Sofia",
]);
write("routes.txt", "route_id,agency_id,route_short_name,route_long_name,route_type", [
  "BDZ,BDZ,BDZ,BDZ,2",
  "IVKONI,IVKONI,IVKONI,Ivkoni Express,2",
]);
write(
  "stops.txt",
  "stop_id,stop_name,stop_lat,stop_lon",
  [...used].map(([id, s]) => `${id},${s.name.replaceAll(",", " ")},${s.at[1]},${s.at[0]}`),
);
const services = new Map<string, string>();
const service = (t: Train) => {
  const key = [...t.days].sort().join();
  return services.get(key) ?? services.set(key, `d${services.size}`).get(key)!;
};
write(
  "trips.txt",
  "route_id,service_id,trip_id,trip_short_name",
  running.map(
    (t, i) => `${IVKONI.test(t.number) ? "IVKONI" : "BDZ"},${service(t)},${i},${t.number}`,
  ),
);
write(
  "stop_times.txt",
  "trip_id,arrival_time,departure_time,stop_id,stop_sequence",
  running.flatMap((t, i) => t.calls.map((c, n) => `${i},${c[1]},${c[2]},${c[0]},${n + 1}`)),
);
write(
  "calendar_dates.txt",
  "service_id,date,exception_type",
  [...services].flatMap(([key, id]) => key.split(",").map((d) => `${id},${d},1`)),
);
console.log({ trains: running.length, stations: used.size, services: services.size });
await pool.end();
