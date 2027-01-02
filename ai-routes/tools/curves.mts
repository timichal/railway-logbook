/**
 * `lab curves <area|CC> [regexp]`: track that leads from one route to another and has neither a
 * route nor a note of its own, read-only. It finds what `lab todo` leaves out: curves without a
 * usage tag, those close beside their lines, and those within the 800 m of a note round a point
 * (Le Creusot TGV, Courtalain). <area> is a file in data/areas, CC a whole country.
 *
 * The regexp leaves out the notes it matches, which tests the search: a curve whose note is
 * ignored has to come up.
 */
import fs from "node:fs";
import type { Pool } from "pg";

type P = [number, number];
/** A piece of track between two switches (or ends). */
type Piece = {
  a: string;
  b: string;
  length: number;
  /** The way it runs at each end, from a towards b, as a unit vector. */
  startsTo: P;
  endsTo: P;
  middle: P;
  /** From the middle to the nearest route. */
  metres: number;
  /** Other tracks within 15 m of the middle: a yard has many. */
  beside: number;
  noted: boolean;
};
const ON_ROUTE = 12; // metres
const OWN_TRACK = 6; // metres: a double line's second track is nearer than this
const BESIDE = 30; // metres: as far as a line's other tracks run from its route in a station
const SEARCH = 2500; // metres from a curve along other track to the routes it leads to
const APPROACH = 500; // metres out along the routes from where a curve joins them
const SAME_WAY = 0.5; // cosine: a train goes on where the track bends by less than 60 degrees

const metresBetween = (a: P, b: P) =>
  Math.hypot((a[0] - b[0]) * 111_320 * Math.cos((a[1] * Math.PI) / 180), (a[1] - b[1]) * 111_200);

function pieceOf(points: P[], a: string, b: string): Piece {
  const steps = points.slice(1).map((p, i) => metresBetween(points[i], p));
  const length = steps.reduce((sum, step) => sum + step, 0);
  let middle = points[0];
  let done = 0;
  for (const [i, step] of steps.entries()) {
    if (done + step >= length / 2) {
      const t = step ? (length / 2 - done) / step : 0;
      const [from, to] = [points[i], points[i + 1]];
      middle = [from[0] + t * (to[0] - from[0]), from[1] + t * (to[1] - from[1])];
      break;
    }
    done += step;
  }
  const towards = (from: P, others: P[]): P => {
    const to = others.find((p) => metresBetween(from, p) > 10) ?? others[others.length - 1];
    const [x, y] = [(to[0] - from[0]) * Math.cos((from[1] * Math.PI) / 180), to[1] - from[1]];
    const size = Math.hypot(x, y) || 1;
    return [x / size, y / size];
  };
  const back = [...points].reverse();
  const endsTo = towards(back[0], back.slice(1)).map((v) => -v) as P;
  const startsTo = towards(points[0], points.slice(1));
  return { a, b, length, startsTo, endsTo, middle, metres: 0, beside: 0, noted: false };
}

/** A train at a switch, and the way it is going. */
type Position = { at: string; to: P; metres: number };

/**
 * Where a train gets to without reversing, nearest first, over the pieces of track given.
 * `stop` says whether it goes no further from there.
 */
function* rideFrom(
  starts: Position[],
  limit: number,
  piecesAt: (k: string) => Iterable<Piece>,
  stop: (k: string) => boolean,
  crossings?: Map<string, P[]>,
): Generator<Position> {
  const waiting: Position[] = [...starts];
  const done = new Set<string>();
  while (waiting.length) {
    let least = 0;
    for (let i = 1; i < waiting.length; i++)
      if (waiting[i].metres < waiting[least].metres) least = i;
    const [here] = waiting.splice(least, 1);
    // Two ways through one switch are two positions
    const key = `${here.at} ${Math.round(Math.atan2(here.to[1], here.to[0]) * 3)}`;
    if (done.has(key)) continue;
    done.add(key);
    yield here;
    if (stop(here.at)) continue;
    for (const e of piecesAt(here.at))
      for (const forwards of [true, false]) {
        if ((forwards ? e.a : e.b) !== here.at) continue;
        const sign = forwards ? 1 : -1;
        const off = forwards ? e.startsTo : e.endsTo;
        const on = forwards ? e.endsTo : e.startsTo;
        const straight = sign * (off[0] * here.to[0] + off[1] * here.to[1]);
        if (straight < SAME_WAY) continue;
        // Over a crossing a train goes straight on
        const ways = crossings?.get(here.at);
        if (ways?.some((way) => way[0] * here.to[0] + way[1] * here.to[1] > straight + 1e-9))
          continue;
        const metres = here.metres + e.length;
        if (metres <= limit)
          waiting.push({ at: forwards ? e.b : e.a, to: [sign * on[0], sign * on[1]], metres });
      }
  }
}

/** The parts cut at every point they share with another part. */
function cutAtSwitches(lines: P[][]): Piece[] {
  const uses = new Map<string, number>();
  const keyed = lines.map((line) => line.map((p) => p.join()));
  for (const keys of keyed) for (const k of new Set(keys)) uses.set(k, (uses.get(k) ?? 0) + 1);
  const pieces: Piece[] = [];
  for (const [n, line] of lines.entries()) {
    const keys = keyed[n];
    let start = 0;
    for (let i = 1; i < line.length; i++)
      if (i === line.length - 1 || (uses.get(keys[i]) ?? 0) > 1) {
        pieces.push(pieceOf(line.slice(start, i + 1), keys[start], keys[i]));
        start = i;
      }
  }
  return pieces;
}

export async function showCurves(pool: Pool, where: string | undefined, ignored?: string) {
  if (!where) throw new Error("curves <area|CC> [regexp of notes to ignore]");
  const file = new URL(`../data/areas/${where}.geojson`, import.meta.url);
  const border = fs.existsSync(file)
    ? JSON.stringify(JSON.parse(fs.readFileSync(file, "utf8")).geometry)
    : null;
  const withoutNotes = ignored || "^$";
  const client = await pool.connect();
  const rows = async (sql: string, params: unknown[] = []) =>
    (await client.query(sql, params)).rows as any[];
  /** The query's "q" has the points, numbered from 1. Its own parameters start at $3. */
  const atPoints = (points: P[], sql: string, params: unknown[] = []) =>
    rows(
      `with q as materialized (select i,st_transform(st_setsrid(st_makepoint(x,y),4326),3035) g
         from unnest($1::float8[],$2::float8[]) with ordinality t(x,y,i)) ${sql}`,
      [points.map((p) => p[0]), points.map((p) => p[1]), ...params],
    );
  try {
    await client.query("begin");
    if (border)
      await client.query(
        "create temp table cu_area on commit drop as select st_subdivide(st_setsrid(st_geomfromgeojson($1),4326),64) g",
        [border],
      );
    else
      await client.query(
        "create temp table cu_area on commit drop as select st_subdivide(geometry,64) g from country_boundaries where code=$1",
        [where],
      );
    if (!(await rows("select 1 from cu_area limit 1")).length)
      throw new Error(`no area or country ${where}`);
    await client.query("analyze cu_area");
    await client.query(
      `create temp table cu_part on commit drop as select distinct on (p.id) p.id,p.geometry g4,st_transform(p.geometry,3035) g
         from cu_area a join railway_parts p on st_intersects(p.geometry,a.g)`,
    );
    await client.query(
      `create temp table cu_route on commit drop as select n,st_subdivide(st_transform(geometry,3035),32) g from (
         select distinct on (r.track_id) r.from_station||' - '||r.to_station n,r.geometry
         from cu_area a join railway_routes r on st_intersects(r.geometry,a.g)) r`,
    );
    // A note round a point says little about which track it means, so only lines count
    await client.query(
      "create temp table cu_note on commit drop as select g from explained where st_npoints(g)>1 and note !~ $1",
      [withoutNotes],
    );
    for (const t of ["cu_part", "cu_route", "cu_note"]) {
      await client.query(`create index on ${t} using gist(g)`);
      await client.query(`analyze ${t}`);
    }

    const pieces = cutAtSwitches(
      (await rows("select st_asgeojson(g4,7)::json j from cu_part")).map((r) => r.j.coordinates),
    );
    const switches = [...new Set(pieces.flatMap((e) => [e.a, e.b]))];
    /** The points where two tracks cross, with the ways the track leaves them. */
    const crossings = new Map<string, P[]>();
    for (const e of pieces)
      for (const [k, way] of [
        [e.a, e.startsTo],
        [e.b, e.endsTo.map((v) => -v) as P],
      ] as [string, P][])
        crossings.set(k, [...(crossings.get(k) ?? []), way]);
    for (const [k, ways] of crossings) {
      const ahead = ways.filter((w) => w[0] * ways[0][0] + w[1] * ways[0][1] > 0).length;
      if (ways.length !== 4 || ahead !== 2) crossings.delete(k);
    }
    /** The routes at a switch. */
    const routesAt = new Map<string, string[]>();
    for (const r of await atPoints(
      switches.map((k) => k.split(",").map(Number) as P),
      `select q.i::int,array_agg(distinct r.n) n from q join cu_route r on st_dwithin(r.g,q.g,${ON_ROUTE}) group by 1`,
    ))
      routesAt.set(switches[r.i - 1], r.n);
    const onRoute = (k: string) => routesAt.has(k);
    /** From one route straight to another: a curve, however close to them it lies (Tassin). */
    const between = (e: Piece) =>
      e.metres > OWN_TRACK &&
      onRoute(e.a) &&
      onRoute(e.b) &&
      !routesAt.get(e.a)?.some((n) => routesAt.get(e.b)?.includes(n));
    for (const r of await atPoints(
      pieces.map((e) => e.middle),
      `select q.i::int,coalesce((select r.g<->q.g from cu_route r order by r.g<->q.g limit 1),9999) metres,
         (select count(*)::int from cu_part p where st_dwithin(p.g,q.g,15)) tracks,
         exists (select 1 from cu_note n where st_dwithin(n.g,q.g,40)) noted from q`,
    ))
      Object.assign(pieces[r.i - 1], {
        metres: r.metres,
        beside: r.tracks - 1,
        noted: r.noted,
      });

    // Off the routes. Measured at both ends too: a long side track can lie on the route at its
    // middle and have drifted off it where a curve joins
    const joined = new Map<string, Set<Piece>>();
    for (const e of pieces)
      if (!(onRoute(e.a) && onRoute(e.b) && e.metres < ON_ROUTE) || between(e))
        for (const k of [e.a, e.b]) {
          const at = joined.get(k) ?? new Set();
          joined.set(k, at.add(e));
        }
    // What only leads to a dead end goes, from its end inwards
    const ends = [...joined.keys()];
    for (let k = ends.pop(); k !== undefined; k = ends.pop()) {
      const at = joined.get(k);
      if (onRoute(k) || at?.size !== 1) continue;
      const [e] = at;
      const other = e.a === k ? e.b : e.a;
      at.delete(e);
      joined.get(other)?.delete(e);
      ends.push(other);
    }
    const through = new Set([...joined.values()].flatMap((at) => [...at]));
    const bare = [...through].filter(
      (e) => !e.noted && ((e.beside <= 2 && e.metres > ON_ROUTE) || between(e)),
    );

    // Pieces that meet make one curve
    const parent = new Map<string, string>();
    const root = (k: string): string => {
      const up = parent.get(k) ?? k;
      if (up === k) return k;
      const top = root(up);
      parent.set(k, top);
      return top;
    };
    for (const e of bare) parent.set(root(e.a), root(e.b));
    const curves = new Map<string, Piece[]>();
    for (const e of bare) curves.set(root(e.a), [...(curves.get(root(e.a)) ?? []), e]);

    /** The routes that go on from one another at a station or junction, as "a|b". */
    const goOn = new Set(
      (
        await rows(
          `with e as materialized (
             select r.from_station||' - '||r.to_station n,v.name,st_transform(v.p,3035) p,
               degrees(st_azimuth(st_transform(v.p,3035),st_transform(st_lineinterpolatepoint(v.g,least(1,300/greatest(1,st_length(v.g::geography)))),3035))) az
             from (select distinct on (x.track_id) x.* from cu_area a join railway_routes x on st_intersects(x.geometry,a.g)) r,
             lateral (values (r.from_station,r.starting_coordinate::geometry,r.geometry),(r.to_station,r.ending_coordinate::geometry,st_reverse(r.geometry))) v(name,p,g))
           select a.n a,b.n b from e a join e b on a.name=b.name and a.n<>b.n and st_dwithin(a.p,b.p,300)
           where abs((a.az-b.az+540)::numeric%360-180)>120`,
        )
      ).map((r) => `${r.a}|${r.b}`),
    );
    const alongRoutes = new Map<string, Piece[]>();
    for (const e of pieces)
      if (e.metres < BESIDE)
        for (const k of [e.a, e.b]) alongRoutes.set(k, [...(alongRoutes.get(k) ?? []), e]);
    const turned = ([x, y]: P): P => [-x, -y];
    /** The places on a route that a train gets to from one end of a piece. */
    const leadsTo = (start: Position) => {
      const reached: Position[] = [];
      for (const p of rideFrom([start], SEARCH, (k) => joined.get(k) ?? [], onRoute)) {
        if (onRoute(p.at)) reached.push(p);
        if (reached.length === 4) break;
      }
      return reached;
    };
    const others = (k: string, curve: Set<Piece>) =>
      (alongRoutes.get(k) ?? []).filter((e) => !curve.has(e));
    const outwards = (p: Position, curve: Set<Piece>) => [
      ...rideFrom(
        [{ ...p, metres: 0 }],
        APPROACH,
        (k) => others(k, curve),
        () => false,
      ),
    ];
    /**
     * Whether the routes lead from x to y the same way, and about as far as the curve does. A
     * train comes from further out: the switch into a yard often lies beyond the last one
     * that leads to the line itself.
     */
    const known = new Map<string, boolean>();
    const routesLead = (x: Position, y: Position, metres: number, curve: Set<Piece>) => {
      const key = `${x.at} ${x.to.map((v) => v.toFixed(1))} ${y.at} ${y.to.map((v) => v.toFixed(1))} ${Math.round(metres / 100)}`;
      let lead = known.get(key);
      if (lead !== undefined) return lead;
      const goals = new Map<string, Position[]>();
      for (const p of outwards(y, curve)) goals.set(p.at, [...(goals.get(p.at) ?? []), p]);
      lead = false;
      for (const p of rideFrom(
        outwards(x, curve).map((o) => ({ ...o, to: turned(o.to) })),
        metres * 1.3 + 200 + 2 * APPROACH,
        (k) => others(k, curve),
        () => false,
        crossings,
      ))
        if (
          goals.get(p.at)?.some((goal) => p.to[0] * goal.to[0] + p.to[1] * goal.to[1] > SAME_WAY)
        ) {
          lead = true;
          break;
        }
      known.set(key, lead);
      return lead;
    };
    /**
     * Two routes that the piece leads to, one from each end. Not those that lead to each other
     * the same way: then it is a track beside them, such as one of a yard.
     */
    const joins = (e: Piece, curve: Set<Piece>): [string, string] | null => {
      const before = leadsTo({ at: e.a, to: turned(e.startsTo), metres: 0 });
      const after = leadsTo({ at: e.b, to: e.endsTo, metres: 0 });
      for (const x of before)
        for (const y of after) {
          const [from, to] = [routesAt.get(x.at) ?? [], routesAt.get(y.at) ?? []];
          if (from.some((n) => to.includes(n))) continue;
          // One route goes on as the other, and this is another track beside them
          if (e.metres < BESIDE && from.some((n) => to.some((o) => goOn.has(`${n}|${o}`))))
            continue;
          if (!routesLead(x, y, x.metres + e.length + y.metres, curve)) return [from[0], to[0]];
        }
      return null;
    };

    const found: { piece: Piece; length: number; routes: [string, string] }[] = [];
    for (const curve of curves.values()) {
      const length = curve.reduce((sum, e) => sum + e.length, 0);
      if (length < 80) continue;
      // Any of its pieces may be the one that leads there: a yard throat can hide a curve
      const own = new Set(curve);
      known.clear();
      const far = [...curve].sort((a, b) => b.metres - a.metres);
      for (const piece of far) {
        const routes = joins(piece, own);
        if (!routes) continue;
        found.push({ piece, length, routes });
        break;
      }
    }
    found.sort((a, b) => b.piece.metres - a.piece.metres);
    const nearest = new Map<number, string>();
    for (const r of await atPoints(
      found.map((f) => f.piece.middle),
      `select q.i::int,n.note,n.m from q cross join lateral (
         select note,round(st_distance(e.g,q.g))::int m from explained e where st_dwithin(e.g,q.g,800) and note !~ $3 order by 2 limit 1) n`,
      [withoutNotes],
    ))
      nearest.set(r.i - 1, `${r.m} m: ${r.note}`);

    const lists: [string, boolean][] = [
      ["No note within 800 m:", false],
      ["A note within 800 m, which may be about other track:", true],
    ];
    for (const [title, near] of lists) {
      console.log(title);
      const listed = found.flatMap((f, i) => (nearest.has(i) === near ? [{ f, i }] : []));
      for (const { f, i } of listed) {
        console.log(
          `- ${f.piece.middle.map((v) => v.toFixed(4)).join()} | ${Math.round(f.length)} m long, up to ${Math.round(f.piece.metres)} m off | ${f.routes.join("  <>  ")}`,
        );
        if (near) console.log(`    ${nearest.get(i)}`);
      }
      if (!listed.length) console.log("(none)");
    }
  } finally {
    await client.query("rollback");
    client.release();
  }
}
