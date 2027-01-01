// node_modules/.bin/tsx ai-routes/tools/inTreno.mts <tables.json> <gtfs folder> <first day> <last day> [--write]
//
// Adds to Italy's feed the trains it lacks, out of Trenitalia's printed timetable (inTreno.py makes
// the JSON): Trenitalia Tper's in Emilia-Romagna, and the other operators with tables in it.
// Without --write it only says what it would add, and what it couldn't read.
// - A train is taken when its number is in none of the other feeds. Buses are left out.
// - The days come from the notes ("Si effettua il sabato dal 9/1", "Sospeso nei festivi"), each
//   read to the end: a note with words it doesn't know is listed, and its train runs every day.
// - A train can stand in several tables, with some of its stops in each. They are put together
//   by its number, for each day.
// - Stations are found by name in the feed, then on the map. ALIASES has those written otherwise,
//   as another name or as "#" and the id on the map.
// Its rows begin with "6:". Running it again replaces them.
import fs from "node:fs";

const { default: pool } = await import(new URL("../../src/lib/db.ts", import.meta.url).href);
const [json, dir, first, last] = process.argv.slice(2).filter((a) => !a.startsWith("--"));
const write = process.argv.includes("--write");
if (!last)
  throw new Error("inTreno.mts <tables.json> <gtfs folder> <first day> <last day> [--write]");

/** Tables of operators that are in the other feeds: Trenord and Südtirol's SAD. */
const SKIP_TABLES = new Set(["401", "402", "405", "406", "407", "409", "418"]);
const ALIASES: Record<string, string> = JSON.parse(
  fs.readFileSync(new URL("./inTrenoStations.json", import.meta.url), "utf8"),
);

type Column = { train: string; sym: string[]; notes: string[]; stops: [string, string][] };
type Table = { page: number; table: string; cols: Column[]; notes: Record<string, string> };
const tables: Table[] = JSON.parse(fs.readFileSync(json, "utf8"));

// ---- Days ----
const DAY = 86400000;
const iso = (t: number) => new Date(t).toISOString().slice(0, 10);
const days: string[] = [];
for (let t = Date.parse(first); t <= Date.parse(last); t += DAY) days.push(iso(t));
const easterMonday = (y: number) => {
  const a = y % 19,
    b = Math.floor(y / 100),
    c = y % 100,
    d = Math.floor(b / 4),
    e = b % 4;
  const g = Math.floor((8 * b + 13) / 25),
    h = (19 * a + b - d - g + 15) % 30;
  const i = Math.floor(c / 4),
    k = c % 4,
    l = (32 + 2 * e + 2 * i - h - k) % 7;
  const m = Math.floor((a + 11 * h + 22 * l) / 451),
    n = h + l - 7 * m + 114;
  return iso(Date.UTC(y, Math.floor(n / 31) - 1, (n % 31) + 1) + DAY);
};
const FIXED = [
  "01-01",
  "01-06",
  "04-25",
  "05-01",
  "06-02",
  "08-15",
  "10-04",
  "11-01",
  "12-08",
  "12-25",
  "12-26",
];
const holiday = (d: string) => FIXED.includes(d.slice(5)) || d === easterMonday(+d.slice(0, 4));
const weekday = (d: string) => new Date(d).getUTCDay();
const festive = (d: string) => weekday(d) === 0 || holiday(d);
const shift = (d: string, n: number) => iso(Date.parse(d) + n * DAY);
/** "9/1" is the only such day in the timetable's period. */
const dated = (s: string) => {
  const [d, m] = s.split("/").map(Number);
  const end = `-${String(m).padStart(2, "0")}-${String(d).padStart(2, "0")}`;
  const [y0, y1] = [first.slice(0, 4), last.slice(0, 4)];
  return y0 + end >= first ? y0 + end : y1 + end;
};
const WEEK = ["domenica", "lunedì", "martedì", "mercoledì", "giovedì", "venerdì", "sabato"];
const W = `(${WEEK.join("|")})`;
type Rule = [
  RegExp,
  (m: RegExpMatchArray) => {
    days?: (d: string) => boolean;
    range?: [string, string];
    one?: string;
    end?: true;
  },
];
const RULES: Rule[] = [
  [
    /^nei (?:giorni )?lavorativi (?:escluso il sabato|esclusi i sabati)/,
    () => ({ days: (d) => !festive(d) && weekday(d) !== 6 }),
  ],
  [
    /^nei (?:giorni )?lavorativi pre-?festivi/,
    () => ({ days: (d) => !festive(d) && festive(shift(d, 1)) }),
  ],
  [
    /^nei (?:giorni )?lavorativi post-?festivi/,
    () => ({ days: (d) => !festive(d) && festive(shift(d, -1)) }),
  ],
  [/^nei (?:giorni )?(?:lavorativi|feriali)/, () => ({ days: (d) => !festive(d) })],
  [/^nei (?:giorni )?festivi/, () => ({ days: festive })],
  [
    new RegExp(`^dal(?:la)? ${W} al(?:la)? ${W}`),
    (m) => {
      const [a, b] = [WEEK.indexOf(m[1]), WEEK.indexOf(m[2])];
      return { days: (d) => (weekday(d) - a + 7) % 7 <= (b - a + 7) % 7 };
    },
  ],
  [new RegExp(`^(?:il|la|di)? ?${W}`), (m) => ({ days: (d) => weekday(d) === WEEK.indexOf(m[1]) })],
  [/^fino al(?:l[`'’])? ?(\d+\/\d+)/, (m) => ({ range: [first, dated(m[1])] })],
  [
    /^da(?:l|ll[`'’]) ?(\d+\/\d+) (?:fino )?al(?:l[`'’])? ?(\d+\/\d+)/,
    (m) => ({ range: [dated(m[1]), dated(m[2])] }),
  ],
  [/^da(?:l|ll[`'’]) ?(\d+\/\d+)/, (m) => ({ range: [dated(m[1]), last] })],
  [/^(?:il |l[`'’] ?|i giorni )?(\d+\/\d+)/, (m) => ({ one: dated(m[1]) })],
  [/^(?:;|nonché)/, () => ({ end: true })],
  [/^(?:,|e(?= )|tutti i giorni|anche)/, () => ({})],
];
const unread = new Map<string, number>();
/** The days one sentence names, or null where a word of it isn't known. */
function named(text: string) {
  const out = new Set<string>();
  let kinds: ((d: string) => boolean)[] = [],
    ranges: [string, string][] = [];
  const flush = () => {
    if (kinds.length || ranges.length)
      for (const d of days)
        if (
          (!kinds.length || kinds.some((k) => k(d))) &&
          (!ranges.length || ranges.some(([a, b]) => d >= a && d <= b))
        )
          out.add(d);
    kinds = [];
    ranges = [];
  };
  let rest = text.trim();
  while (rest) {
    const hit = RULES.map(([re, f]) => ({ m: rest.match(re), f })).find((x) => x.m);
    if (!hit?.m) return null;
    const r = hit.f(hit.m);
    if (r.end) flush();
    if (r.days) {
      if (ranges.length) flush();
      kinds.push(r.days);
    }
    if (r.range) ranges.push(r.range);
    if (r.one) out.add(r.one);
    rest = rest.slice(hit.m[0].length).trim();
  }
  flush();
  return out;
}
const SYMBOLS: Record<string, (d: string) => boolean> = {
  V: (d) => !festive(d) && weekday(d) !== 6,
  Y: (d) => !festive(d),
  Z: festive,
  W: (d) => weekday(d) !== 6,
  X: (d) => festive(d) || weekday(d) === 6,
};
const readNotes = new Map<string, Set<string> | null>();
/** The days a note leaves, or null where it says nothing about days. */
function noteDays(note: string): Set<string> | null {
  const known = readNotes.get(note);
  if (known !== undefined) return known;
  let runs: Set<string> | null = null;
  const off = new Set<string>();
  let said = false;
  for (const s of note.split(/(?<=\S)\.(?=\s|$)/)) {
    const m = s.trim().match(/^(Si effettua|Sospeso)[: ]*(.*)$/);
    if (!m) continue;
    let set = named(m[2]);
    // A foreign piece of text at the end, as from the column beside: read as far as it goes.
    if (!set) {
      const cut = m[2].match(/^(.*\d+\/\d+|.*festivi|.*sabato|.*domenica)\b/);
      set = cut ? named(cut[1]) : null;
      unread.set(note, (unread.get(note) ?? 0) + 1);
    }
    if (!set) continue;
    said = true;
    if (m[1] === "Sospeso") for (const d of set) off.add(d);
    else runs = new Set([...(runs ?? []), ...set]);
  }
  const result = said ? new Set([...(runs ?? days)].filter((d) => !off.has(d))) : null;
  readNotes.set(note, result);
  return result;
}

// ---- Trains ----
const rows = (file: string) =>
  fs
    .readFileSync(`${dir}/${file}`, "utf8")
    .split(/\r?\n/)
    .filter((l) => l && !l.startsWith("6:"));
const fields = (line: string) =>
  [...line.matchAll(/("(?:[^"]|"")*"|[^,]*)(?:,|$)/g)]
    .slice(0, line.endsWith(",") ? undefined : -1)
    .map((m) => (m[1].startsWith('"') ? m[1].slice(1, -1).replaceAll('""', '"') : m[1]));
const numbers = new Set(
  rows("trips.txt").flatMap((l) => (fields(l)[4] ?? "").match(/\d+/g)?.at(-1) ?? []),
);
const whose = (c: Column, t: Table) =>
  c.notes.map((k) => (t.notes[k] ?? "").match(/Serviz[^.;]*/)?.[0]).find(Boolean) ??
  "no operator named";
const operators = new Map<string, Set<string>>();
type Piece = { days: Set<string>; stops: [string, number][]; table: string };
const trains = new Map<string, Piece[]>();
for (const t of tables) {
  if (SKIP_TABLES.has(t.table)) continue;
  for (const c of t.cols) {
    if (c.sym.includes("0") || /^[A-Z]/.test(c.train) || c.stops.length < 2) continue;
    if (
      numbers.has(c.train) ||
      c.notes.some((k) => /Servizio (di Trenord|della Ferrovia SAD)/.test(t.notes[k] ?? ""))
    )
      continue;
    let set = new Set(days);
    for (const s of c.sym) if (SYMBOLS[s]) set = new Set([...set].filter(SYMBOLS[s]));
    for (const k of c.notes) {
      const only = t.notes[k] ? noteDays(t.notes[k]) : null;
      if (only) set = new Set([...set].filter((d) => only.has(d)));
    }
    if (!set.size) continue;
    const stops = c.stops.map(([s, at]): [string, number] => [
      s,
      +at.slice(0, 2) * 60 + +at.slice(3),
    ]);
    const by = `${whose(c, t).slice(0, 40)} [${t.table}]`;
    operators.set(by, (operators.get(by) ?? new Set()).add(c.train));
    trains.set(c.train, [...(trains.get(c.train) ?? []), { days: set, stops, table: t.table }]);
  }
}
/** Stops of a train out of several tables in the order of time, across midnight where it runs then. */
function inOrder(pieces: Piece[]) {
  const all = [...new Map(pieces.flatMap((p) => p.stops).map((s) => [s.join(), s])).values()];
  all.sort((a, b) => a[1] - b[1]);
  let gap = 1440 + all[0][1] - (all.at(-1)?.[1] ?? 0),
    start = 0;
  for (let i = 1; i < all.length; i++)
    if (all[i][1] - all[i - 1][1] > gap) [gap, start] = [all[i][1] - all[i - 1][1], i];
  const turned = [
    ...all.slice(start),
    ...all.slice(0, start).map(([s, m]): [string, number] => [s, m + 1440]),
  ];
  const out: { name: string; in: number; out: number }[] = [];
  for (const [name, at] of turned)
    if (out.at(-1)?.name === name) (out.at(-1) as { out: number }).out = at;
    else out.push({ name, in: at, out: at });
  return out;
}
const trips: { id: string; train: string; days: Set<string>; stops: ReturnType<typeof inOrder> }[] =
  [];
for (const [train, pieces] of trains) {
  const byDay = new Map<string, Set<string>>();
  for (const d of days) {
    const on = pieces.flatMap((p, i) => (p.days.has(d) ? [i] : []));
    if (on.length) byDay.set(on.join(), (byDay.get(on.join()) ?? new Set()).add(d));
  }
  let n = 0;
  for (const [on, set] of byDay)
    trips.push({
      id: `6:${train}-${++n}`,
      train,
      days: set,
      stops: inOrder(on.split(",").map((i) => pieces[+i])),
    });
}

// ---- Stations ----
const key = (s: string) =>
  s
    .normalize("NFD")
    .replace(/[\u0300-\u036f]/g, "")
    .toLowerCase()
    .replace(/\bc\.le\b/g, "centrale")
    .replace(/\bp\.n\.?/g, "porta nuova")
    .replace(/\bp\.te\b/g, "ponte")
    .replace(/\bm\.ma\b/g, "marittima")
    .replace(/\bs\. ?/g, "san ")
    .replace(/\b(santa|santo|sant|san)\b/g, "s")
    .replace(/[^a-z0-9]+/g, " ")
    .trim();
type Place = { id: string; name: string; lon: number; lat: number };
const places = new Map<string, Place[]>();
const all: Place[] = [];
for (const l of rows("stops.txt").slice(1)) {
  const [id, name, lat, lon, type] = fields(l);
  if (type !== "1" && id.startsWith("1:")) all.push({ id, name, lon: +lon, lat: +lat });
}
const { rows: osm } = await pool.query(
  `select id::text,name,st_x(coordinates::geometry) lon,st_y(coordinates::geometry) lat from stations
   where coordinates && st_makeenvelope(6.5,36.5,18.6,47.1,4326)`,
);
for (const s of osm) if (s.name) all.push({ ...s, id: `6:${s.id}` });
for (const p of all) places.set(key(p.name), [...(places.get(key(p.name)) ?? []), p]);
const km = (a: Place, b: Place) => Math.hypot((a.lon - b.lon) * 79, (a.lat - b.lat) * 111);
const options = (name: string): Place[] => {
  if (ALIASES[name]?.startsWith("#"))
    return all.filter((p) => p.id === `6:${ALIASES[name].slice(1)}`);
  const want = key(ALIASES[name] ?? name);
  const same = places.get(want);
  if (same) return same;
  const words = want.split(" ");
  return all.filter((p) => {
    const has = key(p.name).split(" ");
    let i = 0;
    for (const w of has) if (i < words.length && w.startsWith(words[i])) i++;
    return i === words.length && has[0].startsWith(words[0]);
  });
};
const near = new Map<string, Map<string, number>>(); // names that follow each other, with minutes
for (const t of trips)
  t.stops.forEach((s, i) => {
    for (const o of [t.stops[i - 1], t.stops[i + 1]])
      if (o)
        near.set(
          s.name,
          (near.get(s.name) ?? new Map()).set(o.name, Math.max(1, Math.abs(o.in - s.in))),
        );
  });
const found = new Map<string, Place>();
const names = [...near.keys()];
for (const n of names) {
  const o = options(n);
  if (o.length && o.every((p) => km(p, o[0]) < 1.5)) found.set(n, o[0]);
}
for (let round = 0; round < 6; round++)
  for (const n of names) {
    if (found.has(n)) continue;
    const by = [...(near.get(n) ?? [])].flatMap(([o, min]) =>
      found.has(o) ? [{ p: found.get(o) as Place, min }] : [],
    );
    if (!by.length) continue;
    const best = options(n)
      .map((p) => ({ p, off: Math.min(...by.map((b) => km(p, b.p) / (b.min + 3))) }))
      .sort((a, b) => a.off - b.off)[0];
    if (best && best.off < 3) found.set(n, best.p);
  }
const far = names.filter((n) => {
  const p = found.get(n);
  return (
    p &&
    [...(near.get(n) ?? [])].every(
      ([o, min]) => found.has(o) && km(p, found.get(o) as Place) / (min + 2) > 3,
    )
  );
});

// ---- What it found ----
console.log(
  `${trains.size} trains, ${trips.length} trips; ${readNotes.size} notes on days, ${unread.size} not read to the end`,
);
for (const [who, set] of [...operators].sort())
  console.log(`${who}: ${set.size}, as ${[...set].slice(0, 4).join(", ")}`);
for (const n of [...unread.keys()].slice(0, 60)) console.log("NOT READ:", n);
const lost = names.filter((n) => !found.has(n));
for (const n of lost)
  console.log(
    `NO STATION: ${n} (beside ${[...(near.get(n) ?? new Map()).keys()].slice(0, 3).join(", ")})`,
  );
for (const n of far) console.log(`FAR AWAY: ${n} = ${found.get(n)?.name}`);

if (write) {
  const q = (v: string) => (/[",\s]/.test(v) ? `"${v.replaceAll('"', '""')}"` : v);
  const time = (m: number) =>
    `${String(Math.floor(m / 60)).padStart(2, "0")}:${String(m % 60).padStart(2, "0")}:00`;
  const add = (file: string, lines: string[]) =>
    fs.writeFileSync(`${dir}/${file}`, `${[...rows(file), ...lines].join("\n")}\n`);
  const used = new Map<string, Place>();
  const times: string[] = [];
  for (const t of trips)
    t.stops
      .filter((s) => found.has(s.name))
      .forEach((s, i) => {
        const p = found.get(s.name) as Place;
        used.set(p.id, p);
        times.push([t.id, time(s.in), time(s.out), p.id, i + 1].join());
      });
  add("agency.txt", [
    `6:1,"In Treno (Trenitalia Tper and others) and the south's posters",https://www.trenitalia.com,Europe/Rome`,
  ]);
  add("routes.txt", ["6:1,6:1,REG,,2"]);
  add(
    "trips.txt",
    trips.map((t) => ["6:1", t.id, t.id, "", t.train].join()),
  );
  add(
    "calendar_dates.txt",
    trips.flatMap((t) => [...t.days].map((d) => `${t.id},${d.replaceAll("-", "")},1`)),
  );
  add("stop_times.txt", times);
  add(
    "stops.txt",
    [...used.values()]
      .filter((p) => p.id.startsWith("6:"))
      .map((p) => [p.id, q(p.name), p.lat, p.lon, 0, ""].join()),
  );
  console.log("Written.");
}
await pool.end();
