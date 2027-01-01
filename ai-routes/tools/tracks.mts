/**
 * What the tracks look like at a station, for choosing where routes end (BRIEF.md, sections
 * 2 and 3). Commands of `lab`, all read-only. A <place> is a station's name or lon,lat.
 *
 *   lab tracks <place> [m]        the tracks straight across from it, and the routes on each
 *   lab switches lon,lat [m]      where three or more pieces of track meet
 *   lab meet "A;B;C" …            where the ways from A and from B to C come together
 *   lab best "<place>;id;id" …    which tracks two routes should end on so as not to cross
 *   lab draw out.png "<place>;<half width km>[;id,id…]" …   a picture, one panel each
 */
import type { Pool } from "pg";
import sharp from "sharp";
import { RailwayPathFinder } from "../../src/scripts/lib/railwayPathFinder";

type P = [number, number];
const rows = async (pool: Pool, sql: string, params: unknown[] = []) =>
  (await pool.query(sql, params)).rows as any[];
const point = (s: string) => {
  const p = s.split(",").map(Number) as P;
  if (p.length !== 2 || p.some(Number.isNaN)) throw new Error("expected lon,lat, got " + s);
  return p;
};
const text = (p: P) => p.map((v) => v.toFixed(7)).join(",");
const POINT = "st_setsrid(st_makepoint($1,$2),4326)";

/** A place's point. Of several stations with one name, the one nearest to the route. */
async function placeAt(pool: Pool, place: string, routeId: string | null = null): Promise<P> {
  if (/^[\d.-]+,[\d.-]+$/.test(place)) return point(place);
  const [s] = await rows(
    pool,
    `select st_x(coordinates) x,st_y(coordinates) y from stations where name=$1
      order by st_distance(coordinates,(select geometry from railway_routes where track_id=$2)) limit 1`,
    [place, routeId],
  );
  if (!s) throw new Error("no station " + place);
  return [s.x, s.y];
}

/** The tracks on a line that crosses the nearest one at 90 degrees, west (or north) first. */
async function across(pool: Pool, [x, y]: P, m: number) {
  return rows(
    pool,
    `with p as (select st_transform(${POINT},3857) p,1/cos(radians($2)) k),
      n as (select r.geometry_3857 g,p,k from railway_parts r,p order by r.geometry_3857<->p limit 1),
      a as (select p,k,st_azimuth(st_lineinterpolatepoint(g,greatest(0,l-0.02)),st_lineinterpolatepoint(g,least(1,l+0.02))) az
        from (select g,p,k,st_linelocatepoint(g,p) l from n) z),
      b as (select p,k,case when cos(az)<0 then az+pi() else az end az from a),
      l as (select st_makeline(st_translate(p,-sin(az+pi()/2)*$3*k,-cos(az+pi()/2)*$3*k),st_translate(p,sin(az+pi()/2)*$3*k,cos(az+pi()/2)*$3*k)) l from b)
    select round(((st_linelocatepoint(l,c)-0.5)*2*$3)::numeric,1) m,st_x(w) x,st_y(w) y,r.id::text part,coalesce(usage,'') usage,
      (select string_agg(track_id||' '||from_station||' - '||to_station,'; ' order by track_id) from railway_routes q
        where q.geometry && st_expand(w,0.0001) and st_dwithin(q.geometry::geography,w::geography,1)) routes
    from l join railway_parts r on st_intersects(r.geometry_3857,l),
      lateral (select (st_dump(st_intersection(r.geometry_3857,l))).geom c) z,lateral (select st_transform(c,4326) w) t order by 1`,
    [x, y, m],
  );
}

export async function showTracks(pool: Pool, place: string, m = 60) {
  const at = await placeAt(pool, place);
  console.log(`${place} ${text(at)}, metres from there straight across the tracks:`);
  for (const t of await across(pool, at, m))
    console.log([t.m, text([t.x, t.y]), t.part, t.usage || "siding", t.routes ?? ""].join(" | "));
}

export async function showSwitches(pool: Pool, at: P, m = 400) {
  console.log(
    "point | metres away | the directions the track leaves in, with ma(in), br(anch) or -:",
  );
  // A track can also end on the middle of another, so every piece is asked, not only the ends
  for (const s of await rows(
    pool,
    `with n as (select id,left(coalesce(usage,'-'),2) u,geometry g,st_length(geometry::geography) len from railway_parts
        where geometry && st_expand(${POINT},0.03) and st_dwithin(geometry::geography,${POINT}::geography,$3)),
      v as (select st_startpoint(g) v from n union select st_endpoint(g) from n),
      b as (select v,u,degrees(st_azimuth(v::geography,st_lineinterpolatepoint(g,greatest(0,least(1,l+s*30/len)))::geography)) az
        from v join n on g && v and st_dwithin(g,v,1e-8),lateral (select st_linelocatepoint(g,v) l) q,(values (1),(-1)) d(s)
        where not (s=1 and l>0.99999) and not (s=-1 and l<0.00001))
      select st_x(v) x,st_y(v) y,round(st_distance(v::geography,${POINT}::geography)) m,string_agg(round(az)||u,' ' order by az) ways
      from b group by v having count(*)>2 and st_distance(v::geography,${POINT}::geography)<$3 order by m`,
    [...at, m],
  ))
    console.log([text([s.x, s.y]), s.m, s.ways].join(" | "));
}

async function snap(pool: Pool, p: P): Promise<P> {
  const [r] = await rows(
    pool,
    `select st_x(c) x,st_y(c) y from (select st_transform(st_closestpoint(geometry_3857,m),4326) c
      from railway_parts,(select st_transform(${POINT},3857) m) z order by geometry_3857<->m limit 1) t`,
    p,
  );
  return [r.x, r.y];
}
async function path(pool: Pool, from: P, to: P): Promise<P[] | null> {
  const [a, b] = await Promise.all([snap(pool, from), snap(pool, to)]);
  const r = await new RailwayPathFinder({ quiet: true }).findPathFromCoordinates(pool, a, b);
  return r && (r.coordinates as P[]);
}

export async function showMeetings(pool: Pool, jobs: string[]) {
  for (const job of jobs) {
    const [a, b, c] = job.split(";").map(point);
    if (!c) throw new Error("expected lon,lat;lon,lat;lon,lat, got " + job);
    const [x, y] = await Promise.all([path(pool, a, c), path(pool, b, c)]);
    console.log(job);
    if (!x || !y) {
      console.log("  no path from " + (x ? "the second" : "the first") + " point");
      continue;
    }
    // Backwards from C, as far as both run on the same track
    let i = x.length;
    for (let j = y.length; i > 0 && j > 0 && text(x[i - 1]) === text(y[j - 1]); j--) i--;
    if (i === x.length) console.log("  they reach C on different tracks");
    else {
      const near = await rows(
        pool,
        `select name,round(st_distance(coordinates::geography,${POINT}::geography)) m from stations order by coordinates<->${POINT} limit 2`,
        x[i],
      );
      console.log(`  ${text(x[i])}, ${near.map((s) => `${s.m} m from ${s.name}`).join(", ")}`);
    }
  }
}

/** The nearest point of a line, and how far it is. Points in metres. */
function nearest([x, y]: P, line: P[]): { m: number; at: P } {
  let best: { m: number; at: P } = { m: Number.POSITIVE_INFINITY, at: line[0] };
  for (let i = 1; i < line.length; i++) {
    const [ax, ay] = line[i - 1],
      dx = line[i][0] - ax,
      dy = line[i][1] - ay;
    const u = Math.max(
      0,
      Math.min(1, ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9)),
    );
    const at: P = [ax + u * dx, ay + u * dy],
      m = Math.hypot(x - at[0], y - at[1]);
    if (m < best.m) best = { m, at };
  }
  return best;
}

/** Along the track from the origin, straight on at every switch, a point every 20 m. */
function follow(parts: P[][], heading: P, metres: number): P[] {
  const out: P[] = [];
  let at: P = [0, 0],
    way = heading,
    left = metres;
  while (left > 0) {
    let next: { turn: number; line: P[] } | null = null;
    for (const line of parts) {
      const n = nearest(at, line);
      if (n.m > 0.5) continue;
      const i = line.findIndex(
        (_, k) => k > 0 && nearest(at, [line[k - 1], line[k]]).m <= n.m + 1e-6,
      );
      for (const rest of [line.slice(i), line.slice(0, i).reverse()]) {
        const ahead = rest.filter((p) => Math.hypot(p[0] - at[0], p[1] - at[1]) > 0.5);
        if (!ahead.length) continue;
        const [dx, dy] = [ahead[0][0] - at[0], ahead[0][1] - at[1]];
        const turn = Math.acos(
          Math.max(
            -1,
            Math.min(1, (dx * way[0] + dy * way[1]) / (Math.hypot(dx, dy) * Math.hypot(...way))),
          ),
        );
        if (turn < 0.5 && (!next || turn < next.turn)) next = { turn, line: ahead };
      }
    }
    if (!next) break;
    for (const p of next.line) {
      const d = Math.hypot(p[0] - at[0], p[1] - at[1]),
        steps = Math.max(1, Math.ceil(d / 20));
      for (let k = 1; k <= steps; k++)
        if (d * (k / steps) <= left)
          out.push([at[0] + ((p[0] - at[0]) * k) / steps, at[1] + ((p[1] - at[1]) * k) / steps]);
      way = [p[0] - at[0], p[1] - at[1]];
      at = p;
      left -= d;
    }
  }
  return out;
}

/**
 * Ends side by side at a [junction] whose tracks run clearly closer together further on:
 * the junction belongs there, just before the lines spread. `where` picks the ends, on
 * a (the lone one) and b (the route that goes on beside its track).
 */
export async function wideJunctions(pool: Pool, where: string, params: unknown[] = []) {
  // Per end, against the route it runs closest to
  const found = new Map<string, { m: number; says: string }>();
  for (const j of await rows(
    pool,
    `with e as (select track_id id,from_station||' - '||to_station r,(is_valid or error_message is distinct from 'AI entry') ok,n,p,g,st_azimuth(p::geography,st_lineinterpolatepoint(g,least(1,100/st_length(g::geography)))::geography) az
        from railway_routes,lateral (values (from_station,starting_coordinate::geometry,geometry::geometry),(to_station,ending_coordinate::geometry,st_reverse(geometry))) v(n,p,g)
        where not closed and start_country is distinct from 'JP' and n like '%junction]')
      select a.n,a.id,a.r,b.id id2,b.r b,st_x(a.p) x,st_y(a.p) y,a.az::float8 az,st_asgeojson(b.g)::json g,
        (select json_agg(st_asgeojson(q.geometry)::json) from railway_parts q where q.geometry && st_expand(a.p,0.03)) parts
      from e a join e b on a.n=b.n and a.id<>b.id and st_dwithin(a.p,b.p,0.01) and cos(a.az-b.az)<0
      where st_distance(a.p::geography,b.p::geography) between 12 and 500 and ${where}
        and not exists (select 1 from e c where c.n=a.n and c.id<>a.id and st_dwithin(a.p,c.p,0.00002) and cos(a.az-c.az)<0) order by a.n,a.id,b.id`,
    params,
  )) {
    const k = 111320 * Math.cos((j.y * Math.PI) / 180);
    const metres = ([x, y]: P): P => [(x - j.x) * k, (y - j.y) * 111200];
    const degrees = ([x, y]: P): P => [j.x + x / k, j.y + y / 111200];
    const beside = (j.g.coordinates as P[]).map(metres);
    const track = follow(
      (j.parts ?? []).map((p: { coordinates: P[] }) => p.coordinates.map(metres)),
      [-Math.sin(j.az), -Math.cos(j.az)],
      1500,
    );
    const now = nearest([0, 0], beside).m;
    const gaps = track.map((p) => ({ p, ...nearest(p, beside) }));
    // Where they stop closing in: no more than 3 m closer over the next 300 m (15 points)
    const to = gaps.find((g, i) => gaps.slice(i, i + 16).every((h) => h.m > g.m - 3));
    if (!to || now - to.m < 8) continue;
    const end = `${j.id} ${j.n}`;
    if (to.m >= (found.get(end)?.m ?? Number.POSITIVE_INFINITY)) continue;
    found.set(end, {
      m: to.m,
      says: `${j.n}: ${j.r} (${j.id}) ends ${now.toFixed(0)} m from the track of ${j.b} (${j.id2}), and ${Math.hypot(...to.p).toFixed(0)} m further on they are ${to.m.toFixed(0)} m apart. Move it to ${text(degrees(to.p))}, and those that meet at the other end to ${text(degrees(to.at))}`,
    });
  }
  return [...found.values()].map((f) => f.says);
}

/**
 * Ends at a [junction] on two tracks that come together behind them, within 600 m, with a single
 * track from there on: the routes belong on that switch, all at one point. On a double-track line
 * the switch is a mere crossover, and the ends stay side by side. `where` picks the ends a and b.
 */
export async function offSwitch(pool: Pool, where: string, params: unknown[] = []) {
  const found = [];
  for (const j of await rows(
    pool,
    `with e as materialized (select track_id id,from_station||' - '||to_station r,(is_valid or error_message is distinct from 'AI entry') ok,n,p,st_azimuth(p::geography,st_lineinterpolatepoint(g,least(1,50/st_length(g::geography)))::geography) az
        from railway_routes,lateral (values (from_station,starting_coordinate::geometry,geometry::geometry),(to_station,ending_coordinate::geometry,st_reverse(geometry))) v(n,p,g)
        where start_country is distinct from 'JP' and n like '%junction]')
      select a.n,a.id,a.r,b.id id2,b.r b,st_x(a.p) x,st_y(a.p) y,a.az::float8 az,st_x(b.p) x2,st_y(b.p) y2,b.az::float8 az2,
        (select json_agg(st_asgeojson(q.geometry)::json) from railway_parts q where q.geometry && st_expand(a.p,0.01)) parts
      from e a join e b on a.n=b.n and a.id<>b.id and b.p && st_expand(a.p,0.001) and cos(a.az-b.az)>0.9
      where st_distance(a.p::geography,b.p::geography) between 0.1 and 40 and (${where}) order by a.n,a.id,b.id`,
    params,
  )) {
    const k = 111320 * Math.cos((j.y * Math.PI) / 180);
    const back = (x: number, y: number, az: number) => {
      const metres = (p: P): P => [(p[0] - x) * k, (p[1] - y) * 111200];
      return follow(
        (j.parts ?? []).map((p: { coordinates: P[] }) => p.coordinates.map(metres)),
        [-Math.sin(az), -Math.cos(az)],
        700,
      ).map(([dx, dy]): P => [x + dx / k, y + dy / 111200]);
    };
    const metres = (p: P): P => [(p[0] - j.x) * k, (p[1] - j.y) * 111200];
    const mine = back(j.x, j.y, j.az),
      other = back(j.x2, j.y2, j.az2).map(metres);
    const i = other.length > 1 ? mine.findIndex((p) => nearest(metres(p), other).m < 0.3) : -1;
    if (i < 0) continue;
    const at = mine[i],
      m = Math.round(Math.hypot(...metres(at)));
    const on = mine.slice(i).find((p) => Math.hypot(...metres(p)) > m + 60);
    const double =
      !on ||
      (j.parts ?? []).some((p: { coordinates: P[] }) => {
        const gap = nearest(metres(on), p.coordinates.map(metres)).m;
        return gap > 1 && gap < 8;
      });
    if (m > 600 || double) continue;
    // The points along the track lie up to 20 m apart: the switch is the first end of a piece of
    // track that both have passed
    const line = [[0, 0] as P, ...mine.map(metres)],
      beside = [metres([j.x2, j.y2]), ...other];
    const [to] = (j.parts ?? [])
      .flatMap((p: { coordinates: P[] }) => [p.coordinates[0], p.coordinates.at(-1) as P])
      .filter((p: P) => nearest(metres(p), line).m < 0.3 && nearest(metres(p), beside).m < 0.3)
      .sort((p: P, q: P) => Math.hypot(...metres(p)) - Math.hypot(...metres(q)));
    if (!to) continue;
    const far = (x: number, y: number) => Math.hypot((to[0] - x) * k, (to[1] - y) * 111200);
    const gap = Math.max(far(j.x, j.y), far(j.x2, j.y2));
    if (gap < 1) continue;
    found.push({
      place: j.n,
      id: j.id,
      a: j.r,
      id2: j.id2,
      b: j.b,
      m: Math.round(gap),
      to: text(to),
    });
  }
  return found;
}

/** How often line b changes sides of line a, and how many metres they share. Points in metres. */
function crossings(a: P[], b: P[]) {
  let times = 0,
    shared = 0,
    last = 0;
  for (let i = 1; i < b.length; i++) {
    const [x0, y0] = b[i - 1],
      [x1, y1] = b[i];
    const length = Math.hypot(x1 - x0, y1 - y0),
      steps = Math.max(1, Math.ceil(length / 15));
    for (let t = 0; t < steps; t++) {
      const x = x0 + ((x1 - x0) * t) / steps,
        y = y0 + ((y1 - y0) * t) / steps;
      if (Math.hypot(x, y) > 4500) continue;
      let nearest = Number.POSITIVE_INFINITY,
        side = 0;
      for (let h = 1; h < a.length; h++) {
        const [ax, ay] = a[h - 1],
          dx = a[h][0] - ax,
          dy = a[h][1] - ay;
        const u = ((x - ax) * dx + (y - ay) * dy) / (dx * dx + dy * dy || 1e-9);
        const v = Math.max(0, Math.min(1, u));
        const d = Math.hypot(x - ax - v * dx, y - ay - v * dy);
        if (d >= nearest) continue;
        nearest = d;
        // Past the end of the line there are no sides
        const beyond = (h === 1 && u < 0) || (h === a.length - 1 && u > 1);
        side = beyond ? 0 : Math.sign(dx * (y - ay) - dy * (x - ax));
      }
      if (nearest < 0.6) shared += length / steps;
      if (nearest < 1.5 || side === 0) continue;
      if (nearest > 150) {
        last = 0;
        continue;
      }
      if (last && side !== last) times++;
      last = side;
    }
  }
  return { times, shared };
}

/**
 * Tries both routes on every track within `width` metres, and lists the choices with the
 * fewest crossings first, with each other and with the other routes near. The other end stays.
 */
const lengthOf = (line: P[]) =>
  line.reduce(
    (sum, p, i) => sum + (i ? Math.hypot(p[0] - line[i - 1][0], p[1] - line[i - 1][1]) : 0),
    0,
  );

export async function showBest(pool: Pool, jobs: string[], width = 32, count = 6) {
  for (const job of jobs) {
    const [place, ...ids] = job.split(";");
    if (ids.length !== 2) throw new Error('expected "<place>;id;id", got ' + job);
    const at = await placeAt(pool, place, ids[0]);
    const metres = ([x, y]: P): P => [
      (x - at[0]) * 111320 * Math.cos((at[1] * Math.PI) / 180),
      (y - at[1]) * 111200,
    ];
    const tracks = await across(pool, at, width);
    const others = (
      await rows(
        pool,
        `select track_id id,st_asgeojson(geometry)::json g from railway_routes
          where track_id<>all($3::int[]) and st_dwithin(geometry::geography,${POINT}::geography,3500)`,
        [...at, ids.map(Number)],
      )
    ).map((o) => ({ id: o.id, line: (o.g.coordinates as P[]).map(metres) }));
    const choices = await Promise.all(
      ids.map(async (id) => {
        // 4 km out is far enough to see every crossing at the station
        const [r] = await rows(
          pool,
          `select name,at_start,st_x(p) x,st_y(p) y,st_x(e) ex,st_y(e) ey,st_x(o) ox,st_y(o) oy,length_km::float8 km from (select *,case when at_start then ending_coordinate else starting_coordinate end o,st_lineinterpolatepoint(geometry,case when at_start then far else 1-far end) p,
              case when at_start then starting_coordinate else ending_coordinate end e
            from (select from_station||' - '||to_station name,geometry,starting_coordinate,ending_coordinate,length_km,least(1,4/length_km)::float8 far,
              st_distance(starting_coordinate::geography,${POINT}::geography)<st_distance(ending_coordinate::geography,${POINT}::geography) at_start
              from railway_routes where track_id=$3) z) t`,
          [...at, id],
        );
        if (!r) throw new Error("no route " + id);
        const found = [];
        for (const t of tracks) {
          let line = (await path(pool, [t.x, t.y], [r.x, r.y]))?.map(metres);
          if (!line) {
            // The tracks may come together only further out (Dulcino): the way to the other end
            const whole = (await path(pool, [t.x, t.y], [r.ox, r.oy]))?.map(metres);
            if (!whole || lengthOf(whole) > r.km * 1000 + 250) continue;
            let sum = 0;
            line = whole.filter((p, i) => {
              if (i) sum += Math.hypot(p[0] - whole[i - 1][0], p[1] - whole[i - 1][1]);
              return sum <= 4000;
            });
          }
          const length = lengthOf(line);
          const [ex, ey] = metres([r.ex, r.ey]),
            [tx, ty] = metres([t.x, t.y]);
          const over: string[] = [];
          let score = 0;
          for (const o of others) {
            const c = crossings(line, o.line);
            if (!c.times && c.shared <= 60) continue;
            score += c.times + c.shared / 300;
            over.push(`${o.id}: ${c.times}, ${Math.round(c.shared)} m shared`);
          }
          const now = Math.hypot(tx - ex, ty - ey) < 2.5;
          found.push({ t, line, length, over, now, score: score + (now ? 0 : 0.05) });
        }
        // A track reached only by a detour or a reversal is no choice
        const shortest = Math.min(...found.map((f) => f.length));
        return { id, r, found: found.filter((f) => f.length < shortest + 250) };
      }),
    );
    const [a, b] = choices;
    const all = a.found.flatMap((x) =>
      b.found.map((y) => {
        const c = crossings(x.line, y.line);
        const end = (f: typeof x, id: string) =>
          `${id} on ${f.t.m}${f.now ? " (now)" : ""}${f.t.usage ? "" : " (SIDING, perhaps without a platform)"} ${text([f.t.x, f.t.y])}${f.over.length ? ` [${f.over.join("; ")}]` : ""}`;
        return {
          now: x.now && y.now,
          score: c.times + c.shared / 300 + x.score + y.score,
          line: `${x.t.part === y.t.part && x.t.m === y.t.m ? "one point, " : ""}${c.times} crossings, ${Math.round(c.shared)} m shared | ${end(x, a.id)} | ${end(y, b.id)}`,
        };
      }),
    );
    all.sort((x, y) => x.score - y.score);
    console.log(
      `${place}: ${choices.map((c) => `${c.id} ${c.r.name} (${c.r.at_start ? "start" : "end"})`).join(" and ")}`,
    );
    const now = all.find((x) => x.now);
    if (now) console.log(`  now  ${now.score.toFixed(2)} ${now.line}`);
    for (const x of all.slice(0, count)) console.log(`  ${x.score.toFixed(2)} ${x.line}`);
  }
}

const COLOURS = ["#e02020", "#2040ff", "#ff9000", "#a020c0"];
/** Track black (main), blue-grey (branch) or grey (sidings), routes green, the given ones coloured. */
export async function draw(pool: Pool, out: string, jobs: string[]) {
  if (!out?.endsWith(".png") || !jobs.length)
    throw new Error('expected out.png "<place>;<half width km>[;id,id…]" …');
  const size = jobs.length > 1 ? 700 : 1300,
    columns = Math.min(3, jobs.length);
  const escaped = (s: string) => s.replace(/&/g, "&amp;").replace(/</g, "&lt;");
  const panels = await Promise.all(
    jobs.map(async (job, i) => {
      const [place, half, ids] = job.split(";");
      const km = Number(half);
      if (!(km > 0)) throw new Error("no half width in km in " + job);
      const wanted = ids?.split(",") ?? [];
      const at = await placeAt(pool, place, wanted[0] ?? null);
      const w = km / (111.32 * Math.cos((at[1] * Math.PI) / 180)),
        h = km / 111.2;
      const box = [at[0] - w, at[1] - h, at[0] + w, at[1] + h];
      const inBox = "geometry && st_makeenvelope($1,$2,$3,$4,4326)";
      const [parts, routes, stations] = await Promise.all([
        rows(
          pool,
          `select usage,st_asgeojson(geometry)::json g from railway_parts where ${inBox}`,
          box,
        ),
        rows(
          pool,
          `select track_id::text id,from_station||' - '||to_station name,st_asgeojson(geometry)::json g from railway_routes where ${inBox} order by track_id`,
          box,
        ),
        rows(
          pool,
          "select name,st_x(coordinates) x,st_y(coordinates) y from stations where coordinates && st_makeenvelope($1,$2,$3,$4,4326)",
          box,
        ),
      ]);
      const xy = ([x, y]: P): P => [
        ((x - box[0]) / (2 * w)) * size,
        ((box[3] - y) / (2 * h)) * size,
      ];
      const line = (g: any, colour: string, width: number) =>
        `<polyline fill="none" stroke="${colour}" stroke-width="${width}" points="${(g.coordinates as P[]).map((p) => xy(p).map((v) => v.toFixed(1))).join(" ")}"/>`;
      const label = (x: number, y: number, s: string, colour: string) =>
        `<text x="${x}" y="${y}" fill="${colour}" font-family="Arial, sans-serif" font-size="14">${escaped(s)}</text>`;
      const grid = [1, 2, 3].map((n) => {
        const v = (size * n) / 4;
        return `<path d="M${v} 0V${size}M0 ${v}H${size}" stroke="#eee2fa"/>
          ${label(v + 2, size - 6, (box[0] + (w * n) / 2).toFixed(5), "purple")}${label(2, v - 3, (box[3] - (h * n) / 2).toFixed(5), "purple")}`;
      });
      const colour = (id: string) => COLOURS[wanted.indexOf(id) % COLOURS.length];
      const mine = routes.filter((r) => wanted.includes(r.id));
      return `<svg x="${(i % columns) * size}" y="${Math.floor(i / columns) * size}" width="${size}" height="${size}">${[
        ...grid,
        ...parts.map((p) =>
          p.usage === "main"
            ? line(p.g, "#000", 1.2)
            : line(p.g, p.usage === "branch" ? "#6080a0" : "#bbb", 1),
        ),
        ...routes.filter((r) => !wanted.includes(r.id)).map((r) => line(r.g, "#50b050", 2.5)),
        ...mine.map((r) => line(r.g, colour(r.id), 3)),
        ...stations.map((s) => {
          const [x, y] = xy([s.x, s.y]);
          return `<circle cx="${x}" cy="${y}" r="4"/>${label(x + 7, y + 5, s.name, "#000")}`;
        }),
        ...mine.map((r, n) => label(6, 18 + 18 * n, `${r.id} ${r.name}`, colour(r.id))),
      ].join("")}<rect width="${size}" height="${size}" fill="none" stroke="#000"/></svg>`;
    }),
  );
  const width = columns * size,
    height = Math.ceil(jobs.length / columns) * size;
  await sharp(
    Buffer.from(
      `<svg xmlns="http://www.w3.org/2000/svg" width="${width}" height="${height}"><rect width="100%" height="100%" fill="#fff"/>${panels.join("")}</svg>`,
    ),
  )
    .png()
    .toFile(out);
  console.log(`${out}, ${width} x ${height}`);
}
