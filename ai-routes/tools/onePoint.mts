// node_modules/.bin/tsx ai-routes/tools/onePoint.mts <first id> [last id] [metres, 160]
// The [junction]s where a route of these ids ends, whose ends don't share one point, and the
// switches near them that every route there reaches without a reversal and without a long way
// round. `lab check` leaves these places out on double track. Also the junctions whose point lies
// past the switch, so that two routes share track from there. Read-only. An id with * is approved.
const R = new URL("../../src/", import.meta.url).href;
const { default: pool } = await import(`${R}lib/db.ts`);
const { RailwayPathFinder } = await import(`${R}scripts/lib/railwayPathFinder.ts`);

type P = [number, number];
type End = { id: number; name: string; ok: boolean; at: P; far: P; km: number; line: P[] };

const [first, last = "2147483647", around = "160"] = process.argv.slice(2);
if (![first, last, around].every((v) => /^\d+$/.test(v ?? "")))
  throw new Error("onePoint <first id> [last id] [metres]");
const SEARCHES = 6; // at once
const SHARED = 5; // metres two routes may share from the point before they part

const metres = (a: P, b: P) =>
  Math.hypot((a[0] - b[0]) * Math.cos((a[1] * Math.PI) / 180), a[1] - b[1]) * 111200;
const length = (c: P[]) => c.reduce((l, p, i) => (i ? l + metres(c[i - 1], p) : 0), 0);
const key = (p: P) => p.map((v) => v.toFixed(7)).join();

const { rows: ends }: { rows: End[] } = await pool.query(
  `with r as (select track_id id,is_valid ok,length_km km,from_station f,to_station t,
      array[st_x(starting_coordinate::geometry),st_y(starting_coordinate::geometry)] s,
      array[st_x(ending_coordinate::geometry),st_y(ending_coordinate::geometry)] e,
      st_asgeojson(geometry,15)::json->'coordinates' l,st_asgeojson(st_reverse(geometry),15)::json->'coordinates' b from railway_routes
      where not closed)
   select id,ok,km,name,at,far,line from r,lateral (values (f,s,e,l),(t,e,s,b)) v(name,at,far,line)
   where name like '%[%' and name in (select unnest(array[f,t]) from r where id between $1 and $2)`,
  [first, last],
);
const junctions = Map.groupBy(ends, (e) => e.name);

/** Switches, and 2 m along each track from them: on the switch itself, the search for a path
 * may start on the wrong branch. */
async function switches([x, y]: P): Promise<P[]> {
  const { rows } = await pool.query(
    `with c as (select st_setsrid(st_makepoint($1,$2),4326) p),
      n as (select geometry g from railway_parts,c
        where geometry && st_expand(p,0.03) and st_dwithin(geometry::geography,p::geography,$3)),
      v as (select st_startpoint(g) v from n union select st_endpoint(g) from n),
      d as (select v,sum(case when st_equals(v,st_startpoint(g)) or st_equals(v,st_endpoint(g)) then 1 else 2 end) ways
        from v join n on g && v and st_dwithin(g,v,1e-8) group by v)
    select st_x(w) x,st_y(w) y from d,c,lateral (select v w union
      select st_lineinterpolatepoint(g,least(0.5,2/st_length(g::geography)))
      from (select case when st_equals(st_startpoint(g),v) then g else st_reverse(g) end g from n
        where st_equals(st_startpoint(g),v) or st_equals(st_endpoint(g),v)) o) u
    where ways>2 and st_distance(v::geography,p::geography)<$3`,
    [x, y, around],
  );
  return rows.map((r: { x: number; y: number }) => [r.x, r.y]);
}

/** Its path from the point, or null where it reverses or goes a long way round */
async function way(at: P, end: End): Promise<P[] | null> {
  const r = await new RailwayPathFinder({
    quiet: true,
    avoidOtherRoutes: { trackId: end.id }, // as `lab move` does
  })
    .findPathFromCoordinates(pool, at, end.far)
    .catch(() => null);
  if (!r || r.hasBacktracking) return null;
  const line = [...(r.coordinates as P[])];
  if (length(line) > end.km * 1010 + metres(at, end.at) + 60) return null;
  return metres(line[0], at) > metres(line[line.length - 1], at) ? line.reverse() : line;
}

function shared(a: P[], b: P[]) {
  const on = new Set(b.map(key));
  let m = 0;
  for (let i = 1; i < a.length && on.has(key(a[i])); i++) m += metres(a[i - 1], a[i]);
  return m;
}

for (const [name, all] of junctions) {
  // Two junctions far apart may have one name
  const here = all.filter((e) => metres(e.at, all[0].at) < 2000);
  const apart = Math.max(...here.map((e) => metres(e.at, here[0].at)));
  if (apart < 0.3) {
    for (const [i, a] of here.entries())
      for (const b of here.slice(i + 1)) {
        const m = shared(a.line, b.line);
        if (m > SHARED)
          console.log(`${name}: ${a.id} and ${b.id} share ${Math.round(m)} m from their point on`);
      }
    continue;
  }
  const middle = [0, 1].map((i) => here.reduce((s, e) => s + e.at[i], 0) / here.length) as P;
  const queue = [...here.map((e) => e.at), ...(await switches(middle))];
  const found: { at: P; farthest: number }[] = [];
  await Promise.all(
    Array.from({ length: SEARCHES }, async () => {
      for (let at = queue.pop(); at; at = queue.pop()) {
        const ways: P[][] = [];
        for (const e of here) {
          const w = await way(at, e);
          if (!w) break;
          ways.push(w);
        }
        if (ways.length < here.length) continue;
        if (ways.some((a, i) => ways.some((b, j) => j > i && shared(a, b) > SHARED))) continue;
        found.push({ at, farthest: Math.max(...here.map((e) => metres(e.at, at))) });
      }
    }),
  );
  found.sort((a, b) => a.farthest - b.farthest);
  console.log(
    `${name}: ${here.map((e) => e.id + (e.ok ? "*" : "")).join(" ")}, ${apart.toFixed(1)} m apart`,
  );
  for (const f of found.slice(0, 2))
    console.log(`  could all meet at ${key(f.at)}, ${Math.round(f.farthest)} m away`);
  if (!found.length) console.log("  no such switch");
}
await pool.end();
