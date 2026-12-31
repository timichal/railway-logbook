// Looks for diverted trains in a timetable, as BRIEF.md, section 8, asks. Read-only.
//
// node_modules/.bin/tsx ai-routes/tools/diversions.mts <gtfs dir> [--days=25] [--all]
//   Two stations are a rare link if trains run from one to the other without a stop between on
//   at most 25 days, and never pass both with other stops between on more. Each rare link is
//   traced over the track by the shortest way, and the stretches of it are listed that are
//   over 250 m long and have no route within 25 m, with the note there. Tracks beside a route,
//   by their note or as they stay within 60 m of it, are counted, not listed (--all lists them).
//   The way is a guess: compare the time with the kilometres, and look at the trains.
// node_modules/.bin/tsx ai-routes/tools/diversions.mts trips <gtfs dir> "A>B" ["A>B|C" …]
//   Every train that calls at A and next at B, either way: its dates and all its stops. A and B
//   are regular expressions, matched against the stations' names.
//
// It misses trains that keep their usual stops on another way (line 27A at Antwerp, known from
// the platforms alone) and those that run on more days than the limit, which `lab todo` lists.
import { execFile } from "node:child_process";
import fs from "node:fs";
import os from "node:os";
import path from "node:path";
import { createInterface } from "node:readline";
import { promisify } from "node:util";

type P = [number, number];
type Call = { seq: number; name: string; arrives: string; leaves: string };
type Train = { line: string; dates: string[]; calls: Call[] };
type Link = { a: string; b: string; from: P; to: P; dates: string[]; minutes: number; ex: string };
type Gap = { m: number; away: number; at: P; note: string | null; country: string | null };
type Traced = { link: number; km: number | null; far?: boolean; gaps: Gap[] };

const PROCESSES = 6; // each holds the whole network, some 600 MB
const FAR_KM = 160; // no trace beyond: an express without a stop between, or a night train
const AWAY_M = 60; // a stretch that stays this near to a route is another track of the same way
const BESIDE = /beside the (route|main line)|other tracks|second (track|tube)|same way/i;
const R = new URL("../../src/", import.meta.url).href;
const [cmd, ...rest] = process.argv.slice(2);

/** Every row of a GTFS file, as a function that gives a column. A missing file has none. */
async function each(dir: string, file: string, use: (get: (column: string) => string) => void) {
  if (!fs.existsSync(`${dir}/${file}`)) return;
  const cells = (line: string) => {
    if (!line.includes('"')) return line.split(",");
    const row: string[] = [];
    let cell = "",
      quoted = false;
    for (const c of line)
      if (c === '"') quoted = !quoted;
      else if (c === "," && !quoted) {
        row.push(cell);
        cell = "";
      } else cell += c;
    row.push(cell);
    return row;
  };
  let at: Map<string, number> | null = null;
  for await (const line of createInterface({ input: fs.createReadStream(`${dir}/${file}`) })) {
    if (!line) continue;
    if (!at) {
      at = new Map(cells(line.replace(/^\uFEFF/, "")).map((h, i) => [h.trim(), i]));
      continue;
    }
    const row = cells(line),
      columns = at;
    use((column) => row[columns.get(column) ?? -1] ?? "");
  }
}

async function readTrains(dir: string) {
  if (!fs.existsSync(`${dir}/stop_times.txt`)) throw new Error(`no timetable in ${dir}`);
  const stops = new Map<string, { name: string; parent: string; at: P }>(),
    lines = new Map<string, string>(),
    trips = new Map<string, { service: string; line: string }>(),
    dates = new Map<string, Set<string>>(),
    calls = new Map<string, Call[]>(),
    places = new Map<string, P>();
  const addDate = (service: string, date: string) => {
    if (!dates.has(service)) dates.set(service, new Set());
    dates.get(service)?.add(date);
  };
  await Promise.all([
    each(dir, "stops.txt", (get) =>
      stops.set(get("stop_id"), {
        name: get("stop_name"),
        parent: get("parent_station"),
        at: [+get("stop_lon"), +get("stop_lat")],
      }),
    ),
    each(dir, "routes.txt", (get) => {
      const type = +get("route_type");
      if (type === 2 || (type >= 100 && type < 200))
        lines.set(get("route_id"), get("route_short_name") || get("route_long_name"));
    }),
  ]);
  await each(dir, "trips.txt", (get) => {
    const line = lines.get(get("route_id"));
    if (line !== undefined)
      trips.set(get("trip_id"), {
        service: get("service_id"),
        line: `${line} ${get("trip_short_name")}`.trim(),
      });
  });
  const week = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  await each(dir, "calendar.txt", (get) => {
    const on = week.map((day) => get(day) === "1"),
      [first, last] = [get("start_date"), get("end_date")];
    if (!on.includes(true)) return;
    const day = new Date(Date.UTC(+first.slice(0, 4), +first.slice(4, 6) - 1, +first.slice(6)));
    for (;;) {
      const date = day.toISOString().slice(0, 10).replaceAll("-", "");
      if (date > last) break;
      if (on[day.getUTCDay()]) addDate(get("service_id"), date);
      day.setUTCDate(day.getUTCDate() + 1);
    }
  });
  await each(dir, "calendar_dates.txt", (get) => {
    if (get("exception_type") === "1") addDate(get("service_id"), get("date"));
    else dates.get(get("service_id"))?.delete(get("date"));
  });
  const station = (id: string) => {
    const stop = stops.get(id);
    if (!stop) return id;
    const name = stops.get(stop.parent)?.name ?? stop.name;
    if (!places.has(name)) places.set(name, stop.at);
    return name;
  };
  await each(dir, "stop_times.txt", (get) => {
    const trip = get("trip_id");
    if (!trips.has(trip)) return;
    if (!calls.has(trip)) calls.set(trip, []);
    calls.get(trip)?.push({
      seq: +get("stop_sequence"),
      name: station(get("stop_id")),
      arrives: get("arrival_time") || get("departure_time"),
      leaves: get("departure_time") || get("arrival_time"),
    });
  });
  const trains: Train[] = [];
  for (const [id, list] of calls) {
    const trip = trips.get(id),
      on = [...(dates.get(trip?.service ?? "") ?? [])].sort();
    if (trip && on.length)
      trains.push({ line: trip.line, dates: on, calls: list.sort((a, b) => a.seq - b.seq) });
  }
  return { trains, places };
}

const minutes = (time: string) => {
  const [h, m] = time.split(":");
  return +h * 60 + +m;
};
const clock = (time: string) => time.split(":").slice(0, 2).join(":");
const pair = (a: string, b: string) => (a < b ? `${a}\t${b}` : `${b}\t${a}`);
const short = (dates: string[], most = 8) =>
  dates.length <= most
    ? dates.map((d) => `${d.slice(0, 4)}-${d.slice(4, 6)}-${d.slice(6)}`).join(" ")
    : `${dates.length} days ${short([dates[0]])} to ${short([dates[dates.length - 1]])}`;

/** The links that trains run on at most `most` days, without ever passing both ends on more */
function rareLinks(trains: Train[], places: Map<string, P>, most: number) {
  const patterns = new Map<string, { train: Train; dates: Set<string> }>();
  for (const train of trains) {
    const key = train.calls.map((c) => c.name).join("\t");
    if (!patterns.has(key)) patterns.set(key, { train, dates: new Set() });
    for (const date of train.dates) patterns.get(key)?.dates.add(date);
  }
  const links = new Map<string, { dates: Set<string>; train: Train; i: number }>();
  for (const { train, dates } of patterns.values())
    for (let i = 1; i < train.calls.length; i++) {
      if (train.calls[i - 1].name === train.calls[i].name) continue;
      const key = pair(train.calls[i - 1].name, train.calls[i].name);
      if (!links.has(key)) links.set(key, { dates: new Set(), train, i });
      for (const date of dates) links.get(key)?.dates.add(date);
    }
  const rare = new Map([...links].filter(([, l]) => l.dates.size <= most)),
    ends = new Set([...rare.keys()].flatMap((key) => key.split("\t"))),
    passing = new Map([...rare.keys()].map((key) => [key, new Set<string>()]));
  for (const { train, dates } of patterns.values()) {
    const names = train.calls.map((c) => c.name).filter((name) => ends.has(name));
    for (let i = 0; i < names.length; i++)
      for (let j = i + 1; j < names.length; j++) {
        const on = passing.get(pair(names[i], names[j]));
        if (on && on.size <= most) for (const date of dates) on.add(date);
      }
  }
  const found: Link[] = [];
  for (const [key, { dates, train, i }] of rare) {
    const [a, b] = key.split("\t"),
      [from, to] = [places.get(a), places.get(b)],
      [x, y] = [train.calls[i - 1], train.calls[i]];
    if ((passing.get(key)?.size ?? 0) > most || !from || !to) continue;
    found.push({
      a,
      b,
      from,
      to,
      dates: [...dates].sort(),
      minutes: minutes(y.arrives) - minutes(x.leaves),
      ex: `${train.line}, ${train.calls[0].name} ${clock(train.calls[0].leaves)} to ${train.calls.at(-1)?.name}, leaves ${x.name} ${clock(x.leaves)}`,
    });
  }
  return { patterns: patterns.size, links: links.size, rare: found };
}

const apart = (a: P, b: P) =>
  Math.hypot((a[0] - b[0]) * Math.cos((a[1] * Math.PI) / 180), a[1] - b[1]) * 111.2;

/** The shortest way over the track, and the stretches of it without a route */
async function trace(file: string, first: number) {
  const { default: pool } = await import(`${R}lib/db.ts`);
  const { RailwayPathFinder } = await import(`${R}scripts/lib/railwayPathFinder.ts`);
  const { PartCatalog } = await import(`${R}scripts/lib/partCatalog.ts`);
  const { coordinatesToWKT } = await import(`${R}lib/coordinateUtils.ts`);
  const { countriesAt } = await import(`${R}lib/countryBoundaries.ts`);
  const links: Link[] = JSON.parse(fs.readFileSync(file, "utf8")),
    catalog = await PartCatalog.load(pool),
    done: Traced[] = [];
  // Which of a station's tracks the trains use isn't known: from the nearest four, the shortest
  const nearest = async (p: P) =>
    (
      await pool.query(
        `select st_x(c) x,st_y(c) y from (
           select st_transform(st_closestpoint(geometry_3857,m),4326) c,geometry_3857<->m d
           from railway_parts,(select st_transform(st_setsrid(st_makepoint($1,$2),4326),3857) m) z
           where geometry && st_expand(st_setsrid(st_makepoint($1,$2),4326),0.03)
           order by 2 limit 4) t where d<900`,
        p,
      )
    ).rows.map((r: { x: number; y: number }) => [r.x, r.y] as P);
  const one = async (i: number): Promise<Traced> => {
    const { from, to } = links[i],
      straight = apart(from, to);
    if (!(straight < FAR_KM)) return { link: i, km: null, far: true, gaps: [] };
    let best: P[] | null = null,
      km = Number.POSITIVE_INFINITY;
    const [starts, ends] = await Promise.all([nearest(from), nearest(to)]);
    tracks: for (const start of starts)
      for (const end of ends) {
        const way = await new RailwayPathFinder({ quiet: true, catalog })
          .findPathFromCoordinates(pool, start, end)
          .catch(() => null);
        if (!way || way.hasBacktracking) continue;
        const line = way.coordinates as P[],
          length = line.reduce((sum, p, k) => (k ? sum + apart(line[k - 1], p) : 0), 0);
        if (length < km) {
          km = length;
          best = line;
        }
        if (km < 1.4 * straight + 1) break tracks;
      }
    if (!best) return { link: i, km: null, gaps: [] };
    const { rows } = await pool.query(
      `with way as (select st_transform(st_geomfromtext($1,4326),3035) g),
         routes as (select st_union(st_buffer(st_transform(geometry,3035),25)) g from railway_routes,way
           where geometry && st_transform(st_expand(way.g,200),4326)),
         bare as (select (st_dump(st_linemerge(st_collectionextract(st_difference(way.g,
           coalesce(routes.g,st_geomfromtext('POLYGON EMPTY',3035))),2)))).geom g from way,routes),
         middle as (select g,st_lineinterpolatepoint(g,0.5) p from bare where st_length(g)>250)
       select round(st_length(middle.g))::int m,st_x(st_transform(p,4326)) x,st_y(st_transform(p,4326)) y,
         (select note from explained e where st_dwithin(e.g,p,150) order by e.g<->p limit 1) note,
         (select round(max(least(9999,coalesce((select min(st_distance(d.geom,st_transform(o.geometry,3035)))
             from railway_routes o where o.geometry && st_transform(st_expand(d.geom,1500),4326)),9999))))::int
           from st_dumppoints(st_segmentize(middle.g,100)) d) away
       from middle`,
      [coordinatesToWKT(best)],
    );
    const gaps: Gap[] = [];
    for (const r of rows as (Omit<Gap, "at" | "country"> & { x: number; y: number })[]) {
      const at: P = [r.x, r.y];
      const [country] = await countriesAt(pool, [at]);
      gaps.push({ m: r.m, away: r.away, at, note: r.note, country: country ?? null });
    }
    return { link: i, km, gaps };
  };
  let next = first;
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < links.length) {
        const i = next;
        next += PROCESSES;
        done.push(await one(i));
      }
    }),
  );
  fs.writeFileSync(`${file}.${first}`, JSON.stringify(done));
  await pool.end();
}

async function search(gtfs: string, options: string[]) {
  const unknown = options.find((o) => o !== "--all" && !/^--days=\d+$/.test(o));
  if (unknown) throw new Error(`unknown option ${unknown}`);
  const most = Number(options.find((o) => o.startsWith("--days="))?.slice(7) ?? 25),
    everything = options.includes("--all"),
    began = Date.now();
  const { trains, places } = await readTrains(gtfs),
    { patterns, links, rare } = rareLinks(trains, places, most);
  const dir = fs.mkdtempSync(path.join(os.tmpdir(), "diversions-")),
    file = path.join(dir, "links.json");
  fs.writeFileSync(file, JSON.stringify(rare));
  let traced: Traced[];
  try {
    const run = promisify(execFile);
    traced = (
      await Promise.all(
        Array.from({ length: Math.min(PROCESSES, rare.length) }, async (_, k) => {
          await run(process.execPath, [
            ...process.execArgv,
            process.argv[1],
            "trace",
            file,
            String(k),
          ]);
          return JSON.parse(fs.readFileSync(`${file}.${k}`, "utf8")) as Traced[];
        }),
      )
    ).flat();
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
  // A country without a route of its own isn't made yet
  const { default: pool } = await import(`${R}lib/db.ts`);
  const made = new Set(
    (
      await pool.query(
        "select distinct start_country c from railway_routes where start_country=end_country",
      )
    ).rows.map((r: { c: string }) => r.c),
  );
  await pool.end();
  // One place comes up once, with all the links over it
  const spots: { gap: Gap; links: Traced[] }[] = [];
  let beside = 0,
    elsewhere = 0;
  for (const t of traced)
    for (const gap of t.gaps) {
      if (!made.has(gap.country ?? "")) {
        elsewhere++;
        continue;
      }
      if (!everything && (gap.away < AWAY_M || BESIDE.test(gap.note ?? ""))) {
        beside++;
        continue;
      }
      const spot = spots.find((s) => apart(s.gap.at, gap.at) < 0.4);
      if (!spot) spots.push({ gap, links: [t] });
      else {
        spot.links.push(t);
        if (gap.m > spot.gap.m) spot.gap = gap;
      }
    }
  const today = new Date().toISOString().slice(0, 10).replaceAll("-", "");
  const days = (s: { links: Traced[] }) =>
    [...new Set(s.links.flatMap((t) => rare[t.link].dates))].sort();
  const toCome = (s: { links: Traced[] }) => days(s).some((d) => d >= today);
  for (const [title, list] of [
    ["With dates to come", spots.filter(toCome)],
    ["With past dates only", spots.filter((s) => !toCome(s))],
  ] as const) {
    console.log(`\n${title}: ${list.length} places`);
    for (const s of list.sort((a, b) => b.gap.m - a.gap.m)) {
      console.log(
        `\n${s.gap.m} m, up to ${s.gap.away} m from a route, at ${s.gap.at.map((v) => v.toFixed(5)).join(",")} (${s.gap.country}): ${s.gap.note ?? "no note"}\n  ${short(days(s))}`,
      );
      const all = s.links.sort((a, b) => (a.km ?? 0) - (b.km ?? 0));
      for (const t of all.slice(0, 4)) {
        const l = rare[t.link];
        console.log(
          `  ${l.a} - ${l.b}: ${t.km?.toFixed(1)} km in ${l.minutes} min, ${short(l.dates, 4)} (${l.ex})`,
        );
      }
      if (all.length > 4) console.log(`  and ${all.length - 4} more links`);
    }
  }
  const list = (title: string, some: Traced[]) => {
    console.log(`\n${title}: ${some.length}`);
    for (const t of some) {
      const l = rare[t.link];
      console.log(`  ${l.a} - ${l.b}: ${l.minutes} min, ${short(l.dates, 4)} (${l.ex})`);
    }
  };
  list(
    "No path without a reversal, or no track near a station",
    traced.filter((t) => t.km === null && !t.far),
  );
  list(
    `Over ${FAR_KM} km without a stop, not traced`,
    traced.filter((t) => t.far),
  );
  console.log(
    `\n${patterns} patterns of trains, ${links} links, ${rare.length} of them rare. Left out: ${beside} stretches that are a track beside a route, ${elsewhere} in countries not made yet. ${Math.round((Date.now() - began) / 1000)} s`,
  );
}

async function trips(gtfs: string, wanted: string[]) {
  const pairs = wanted.map((w) => w.split(">").map((name) => new RegExp(name)));
  if (!pairs.length || pairs.some((p) => p.length !== 2)) throw new Error('expected "A>B"');
  const { trains } = await readTrains(gtfs);
  for (const [k, [a, b]] of pairs.entries()) {
    console.log(`\n${wanted[k]}`);
    for (const { line, dates, calls } of trains) {
      const hit = calls.some((call, i) => {
        const before = calls[i - 1]?.name;
        return (
          i > 0 && ((a.test(before) && b.test(call.name)) || (b.test(before) && a.test(call.name)))
        );
      });
      if (hit)
        console.log(
          `${line} | ${short(dates, 12)} | ${calls.map((c) => `${c.name} ${clock(c.arrives)}${c.leaves === c.arrives ? "" : `/${clock(c.leaves)}`}`).join(" > ")}`,
        );
    }
  }
}

if (cmd === "trace") await trace(rest[0], Number(rest[1]));
else if (cmd === "trips") await trips(rest[0], rest.slice(1));
else if (cmd) await search(cmd, rest);
else throw new Error('diversions <gtfs dir> [--days=25] [--all] | trips <gtfs dir> "A>B" …');
