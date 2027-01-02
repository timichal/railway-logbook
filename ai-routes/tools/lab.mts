// The tool routes are made with (ai-routes/BRIEF.md). Run it through ai-routes/tools/lab.
// Works on the local database, which setup.sh has prepared.
const M = 3035; // metres, all of Europe
const R = new URL("../../src/", import.meta.url).href;
const fs = await import("node:fs"),
  os = await import("node:os"),
  { createHash } = await import("node:crypto"),
  { execFile } = await import("node:child_process"),
  { promisify } = await import("node:util");
const run = promisify(execFile);
const PROCESSES = 6; // for init. Each holds the whole network, some 600 MB
const { default: pool } = await import(R + "lib/db.ts");
const { RailwayPathFinder } = await import(R + "scripts/lib/railwayPathFinder.ts");
const { PartCatalog } = await import(R + "scripts/lib/partCatalog.ts");
const { coordinatesToWKT } = await import(R + "lib/coordinateUtils.ts");
const { countriesAt } = await import(R + "lib/countryBoundaries.ts");
const { lineLengthKmSql } = await import(R + "lib/lineLength.ts");
const { AI_ENTRY } = await import(R + "lib/aiEntry.ts");
const { exportRoutes, loadRoutes, mirrorTrackNotes } = await import("./sync.mts");
const { aiNote, checkNotes } = await import("./notes.mjs");
const { showOsmErrors } = await import("./osm.mts");
const { draw, offSwitch, showBest, showMeetings, showSwitches, showTracks, wideJunctions } =
  await import("./tracks.mts");
const { showCurves } = await import("./curves.mts");
const { brokenHighSpeed, sidingEnds, strayCurveNotes } = await import("./checks.mts");
type P = [number, number];
const [cmd, ...a] = process.argv.slice(2);
const q = async (s: string, p: unknown[] = []) => (await pool.query(s, p)).rows as any[];
if (
  (
    await q(
      "select count(*)::int n from railway_routes where start_country is distinct from 'JP' and ai_note is null",
    )
  )[0].n > 1000
)
  throw new Error(
    "This database still has Europe's old routes. Run ai-routes/tools/setup.sh first",
  );
// Not before the check: lab_sync is what tells pullAllData this database is the AI's
await pool.query(`create table if not exists explained(id serial,country text,g geometry,buffer_m int,note text,source text);
  create table if not exists scope(id bigint primary key); create table if not exists lab_sync(hash text); alter table lab_sync add column if not exists files text;
  create table if not exists lab_unfound(track_id int primary key,g geometry,reason text,route json)`);
// A database set up before the AI's track notes went on the map: as addRouteAdminColumns.ts has it
if (
  !(
    await q(
      "select 1 from pg_constraint where conname='admin_notes_note_type_check' and pg_get_constraintdef(oid) like '%UsageAI%'",
    )
  ).length
)
  await pool.query(`alter table admin_notes drop constraint if exists admin_notes_note_type_check;
    alter table admin_notes add constraint admin_notes_note_type_check check (note_type in ('Usage','UsageInternal','UsageAI','Works','Todo'))`);
const pt = (s: string) => {
  const v = s.split(",").map(Number) as P;
  if (v.length !== 2 || v.some(Number.isNaN)) throw new Error("expected lon,lat, got " + s);
  return v;
};
const table = (r: any[]) => (r.length ? console.table(r) : console.log("(none)"));
function csv(f: string) {
  if (!fs.existsSync(f)) return [] as Record<string, string>[];
  const t = fs.readFileSync(f, "utf8").replace(/^\uFEFF/, ""),
    rows: string[][] = [];
  let r: string[] = [],
    c = "",
    k = false;
  for (let i = 0; i < t.length; i++) {
    const h = t[i];
    if (k) {
      if (h === '"') {
        if (t[i + 1] === '"') {
          c += '"';
          i++;
        } else k = false;
      } else c += h;
    } else if (h === '"') k = true;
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
  const H = rows.shift()!;
  return rows
    .filter((x) => x.length > 1)
    .map((x) => Object.fromEntries(H.map((h, i) => [h, x[i]])));
}
/** The nearest points on up to n different tracks. Measured in Mercator, which keeps angles: in
 * degrees the nearest point is not straight across from the one given. A point on the track stays. */
async function snaps(p: P, n: number, max: number) {
  return (
    await q(
      `select st_x(c) x, st_y(c) y, st_distance(c::geography,pt::geography) d from (select pt,case when st_distance(geometry,pt)<1e-7 then st_closestpoint(geometry,pt)
        else st_transform(st_closestpoint(geometry_3857,m),4326) end c from railway_parts,
    (select pt,st_transform(pt,3857) m from (select st_setsrid(st_makepoint($1,$2),4326) pt) y) z where geometry && st_expand(pt,0.06) order by geometry_3857 <-> m limit $3) t order by d`,
      [...p, n],
    )
  )
    .filter((s, i) => i === 0 || s.d <= max)
    .map((s) => ({ at: [s.x, s.y] as P, off: Math.round(s.d) }));
}
type Search = { back?: boolean; free?: boolean; catalog?: any; trackId?: number };
async function one(from: P, to: P, o: Search) {
  return new RailwayPathFinder({
    quiet: true,
    catalog: o.catalog,
    intendedBacktracking: o.back,
    ...(o.free ? {} : { avoidOtherRoutes: { trackId: o.trackId ?? null } }),
  })
    .findPathFromCoordinates(pool, from, to)
    .catch(() => null);
}
const hav = (x: P, y: P) =>
  Math.hypot((x[0] - y[0]) * Math.cos((x[1] * Math.PI) / 180), x[1] - y[1]) * 111.2;
const lengthKm = (c: P[]) => c.reduce((l, p, i) => (i ? l + hav(c[i - 1], p) : 0), 0);
/** So much longer than the straight line that the search went a long way round. */
const isLongWay = (km: number, from: P, to: P) => km > 2 * hav(from, to) + 2;
/** A path; where the nearest tracks give a reversal, neighbouring tracks at each end are tried.
 * A free search, between a timetable's points, tries them for a long way round as well: the
 * nearest track at a station may lead the wrong way alone (Dresden-Neustadt - Dresden Mitte). */
async function path(from: P, to: P, o: Search = {}) {
  const [S, E] = await Promise.all([snaps(from, 4, 40), snaps(to, 4, 40)]);
  if (!S.length || !E.length) return null;
  let r = await one(S[0].at, E[0].at, o),
    s = S[0],
    e = E[0];
  if (!o.back && (!r || r.hasBacktracking))
    for (const x of S) {
      for (const y of E) {
        const t = await one(x.at, y.at, o);
        if (t && (!r || !t.hasBacktracking)) {
          r = t;
          s = x;
          e = y;
          if (!t.hasBacktracking) break;
        }
      }
      if (r && !r.hasBacktracking) break;
    }
  if (o.free && r) {
    let km = lengthKm(r.coordinates as P[]);
    search: for (const x of S)
      for (const y of E) {
        if (!r.hasBacktracking && !isLongWay(km, from, to)) break search;
        if (x === s && y === e) continue;
        const t = await one(x.at, y.at, o),
          l = t ? lengthKm(t.coordinates as P[]) : 0;
        if (t && !t.hasBacktracking && (r.hasBacktracking || l < km)) {
          r = t;
          s = x;
          e = y;
          km = l;
        }
      }
  }
  return r && { r, s, e };
}
/** The path through optional via points, as one line. */
async function route(j: any) {
  const p: P[] = [j.start, ...(j.via ?? []), j.end],
    c: P[] = [];
  let back = false,
    s: any,
    e: any;
  for (let i = 1; i < p.length; i++) {
    // A leg listed in "gaps" has no track on the map, though a detour would give it a path
    const gap = j.gaps?.includes(i) === true,
      x = gap ? null : await path(i === 1 ? p[0] : e.at, p[i], { back: j.intended_backtracking });
    // Track broken in OSM: straight across the gap. An inactive route gets one only where listed
    if (!x && (gap || j.under_repair || j.osm_error)) {
      const a = i === 1 ? { at: p[0], off: 0 } : e;
      s ??= a;
      e = { at: p[i], off: 0 };
      c.push(...(c.length ? [p[i]] : [a.at, p[i]]));
      console.log("gap drawn straight:", a.at.join(), "to", p[i].join());
      continue;
    }
    if (!x) return null;
    s ??= x.s;
    e = x.e;
    back ||= x.r.hasBacktracking === true;
    c.push(...(x.r.coordinates as P[]).slice(c.length ? 1 : 0));
  }
  return { w: coordinatesToWKT(c), s, e, back };
}
const along = (w: string) =>
  q(
    `with g as (select st_geomfromtext($1,4326) g) select name, round((st_linelocatepoint(g,coordinates)*st_length(g::geography)/1000)::numeric,1) km
  from stations,g where coordinates && st_expand(g,0.01) and st_distance(coordinates::geography,g::geography)<250 order by 2`,
    [w],
  );
const service = (w: string) =>
  q(
    `with g as (select st_transform(st_geomfromtext($1,4326),${M}) g), c as (select t.id from tt_shape t,g where st_intersects(t.g,g.g) and st_length(st_intersection(g.g,st_buffer(t.g,70)))>0.85*st_length(g.g))
  select to_char(d,'ID Dy') dow,count(distinct d) days,round(sum(n)::numeric/count(distinct d),1) trains_a_day,min(d)::text a,max(d)::text z,string_agg(distinct line,',') lines from tt_day join c on c.id=shape group by 1 order by 1`,
    [w],
  );
/** How far a route's track goes on past its end to where the track stops, and that point. Null
 * where a switch comes first, or over 400 m. */
async function trackLeft(id: number, at: P) {
  let [p] = await q(
    `with r as (select c,case when st_distance(st_startpoint(geometry),c)<st_distance(st_endpoint(geometry),c) then geometry else st_reverse(geometry) end g
        from railway_routes,(select st_setsrid(st_makepoint($2,$3),4326) c) z where track_id=$1),
      b as (select c,st_lineinterpolatepoint(g,least(1,1.5/st_length(g::geography))) b from r),
      l as (select id,geometry g,st_linelocatepoint(geometry,c) l,st_linelocatepoint(geometry,b) lb from railway_parts,b
        where geometry && st_expand(c,0.0001) and st_distance(geometry::geography,c::geography)<0.5 and st_distance(geometry::geography,b::geography)<0.5)
      select id,st_length(g::geography)*case when lb<l then 1-l else l end m,st_x(e) x,st_y(e) y from l,
        lateral (select case when lb<l then st_endpoint(g) else st_startpoint(g) end e) z order by abs(l-lb)*st_length(g) desc limit 1`,
    [id, ...at],
  );
  for (let m = 0; p; ) {
    m += p.m;
    if (m > 400) return null;
    const next = await q(
      `select id,st_length(geometry::geography) m,st_x(e) x,st_y(e) y from railway_parts,(select st_setsrid(st_makepoint($1,$2),4326) c) z,
        lateral (select case when st_distance(st_startpoint(geometry),c)<1e-7 then st_endpoint(geometry) else st_startpoint(geometry) end e) w
        where geometry && st_expand(c,1e-6) and least(st_distance(st_startpoint(geometry),c),st_distance(st_endpoint(geometry),c))<1e-7 and id<>$3`,
      [p.x, p.y, p.id],
    );
    if (!next.length) return { m: Math.round(m), at: [p.x, p.y] as P };
    if (next.length > 1) return null;
    p = next[0];
  }
  return null;
}
// The class most of the line's length has, as the app works it out when a route is made or moved
async function classify(id: number) {
  await q(
    `update railway_routes r set line_class=coalesce((select case when sum(l) filter (where highspeed)>0.5*sum(l) then 'highspeed' when sum(l) filter (where usage='main')>0.5*sum(l) then 'main' end
    from (select highspeed,usage,st_length(st_intersection(r.geometry,p.geometry)::geography) l from railway_parts p where st_intersects(r.geometry,p.geometry)) z),'branch') where track_id=$1`,
    [id],
  );
}

/** Ends beside each other that are not straight across, and by how many metres along the track (m):
 * of the ends m for which `where` holds, each with the ends o around it. Less than 1 m `apart` they
 * are on one track, and miss each other on it. At a [junction] only where the two run parallel, as
 * no line is straight across from both otherwise. */
const aslant = (where: string, params: unknown[] = [], among = "true") =>
  q(
    `with r as materialized (select track_id,from_station f,to_station t,is_valid or error_message is distinct from '${AI_ENTRY}' ok,geometry g,starting_coordinate::geometry s,ending_coordinate::geometry e from railway_routes where start_country is distinct from 'JP' and ${among}),
      e as materialized (select track_id,f,t,ok,n,p,st_transform(p,3857) w,st_azimuth(st_transform(p,3857),st_transform(st_lineinterpolatepoint(l,least(1,30/st_length(l::geography))),3857)) az
        from r, lateral (values(f,s,g),(t,e,st_reverse(g))) v(n,p,l))
    select distinct m.track_id mine,m.f||' - '||m.t route,o.track_id id,o.f,o.t,m.n name,st_x(m.p) x,st_y(m.p) y,round(along::numeric,1) m,apart
    from e m join e o on o.track_id<>m.track_id and o.p && st_expand(m.p,0.001),
      lateral (select st_distance(o.p::geography,m.p::geography) d,st_azimuth(m.w,o.w) az) y,
      lateral (select d*least(abs(cos(y.az-m.az)),abs(cos(y.az-o.az))) along,abs(d*sin(y.az-m.az)) apart) z
    where ${where} and d between 0.1 and 40 and along>case when apart<1 then 0.1 else 0.3 end and (m.n not like '%[%' or abs(sin(m.az-o.az))<0.1) order by m desc`,
    params,
  );

/** Says where the ends break BRIEF.md: a route runs to the station itself, its west end first,
 * starts on another track than the routes leaving in the same direction, on one line with their ends that crosses the tracks at 90 degrees. */
async function checkEnds(id: number, ends: [string, P][]) {
  if (ends[0][1][0] > ends[1][1][0])
    console.log(
      "WARNING: the west end goes first, unless this is a short branch line: lab swap <id>",
    );
  const buffers = new Set<string>();
  for (const [name, at] of ends) {
    if (name.includes("[")) continue;
    const left = await trackLeft(id, at);
    if (left && left.m <= 1) buffers.add(name);
    else if (left)
      console.log(
        `NOTE: the track goes on from the end at ${name} for ${left.m} m and stops at ${left.at.join()}: end there only at a head station, with platforms entered from the front`,
      );
    const [s] = await q(
      "select name,round(st_distance(coordinates::geography,p::geography))::int m from stations,(select st_setsrid(st_makepoint($1,$2),4326) p) z where coordinates && st_expand(p,0.05) order by coordinates::geography <-> p::geography limit 1",
      at,
    );
    if (s && s.m > 100 && s.m < 1500)
      console.log(`WARNING: the end at ${name} is ${s.m} m from the station ${s.name}`);
  }
  // Each route's ends with the direction it leaves in, taken 300 m along
  const shared = await q(
    `with e as (select track_id,from_station f,to_station t,n,p,st_azimuth(p,st_lineinterpolatepoint(g,least(1,300/st_length(g::geography)))) az from railway_routes,
      lateral (values(from_station,starting_coordinate::geometry,geometry),(to_station,ending_coordinate::geometry,st_reverse(geometry))) v(n,p,g)
      where geometry && (select st_expand(geometry,0.001) from railway_routes where track_id=$1))
    select o.track_id id,o.f,o.t,round(st_x(m.p)::numeric,6)||','||round(st_y(m.p)::numeric,6) pos from e m join e o on o.track_id<>m.track_id and st_distance(o.p::geography,m.p::geography)<1
    where m.track_id=$1 and cos(o.az-m.az)>0 and m.n not like '%junction]'`,
    [id],
  );
  for (const s of shared)
    console.log(
      `WARNING: starts at the same point as ${s.f} - ${s.t} (${s.id}) and in the same direction, at ${s.pos}: move one to another track, if the station has one`,
    );
  const beside = await aslant(
    "m.track_id=$1",
    [id],
    "geometry && (select st_expand(geometry,0.001) from railway_routes where track_id=$1)",
  );
  // At the end of the track each keeps to its own
  for (const s of beside.filter((x) => !buffers.has(x.name)))
    console.log(
      s.apart < 1
        ? `WARNING: the end at ${s.name} misses that of ${s.f} - ${s.t} (${s.id}) by ${s.m} m on the same track: give both one point`
        : `WARNING: the end at ${s.name} is not straight across from ${s.f} - ${s.t} (${s.id}), but ${s.m} m along the track: move one`,
    );
  for (const s of await offSwitch(pool, "a.id=$1", [id]))
    console.log(
      `WARNING: ${s.place} is ${s.m} m from the switch where this line and ${s.b} (${s.id2}) part: move all its ends to ${s.to}`,
    );
  for (const w of await wideJunctions(pool, "$1 in (a.id,b.id)", [id]))
    console.log("WARNING: " + w);
}
async function show(w: string, s: any, e: any, back: boolean) {
  const [z] = await q(
    "select round((st_length(g::geography)/1000)::numeric,2) km, round((st_distance(st_startpoint(g)::geography,st_endpoint(g)::geography)/1000)::numeric,2) straight from (select st_geomfromtext($1,4326) g) x",
    [w],
  );
  console.log({ ...z, moved_to_track_m: [s.off, e.off], backtracking: back });
  console.log("stations:", (await along(w)).map((x) => `${x.name}@${x.km}`).join(", "));
  const v = await service(w);
  console.log(
    v.length
      ? "timetabled trains over the whole stretch:"
      : "NO timetabled trains over the whole stretch",
  );
  if (v.length) table(v);
  const o = await q(
    `select track_id id,from_station f,to_station t,round((st_length(st_intersection(st_transform(geometry,${M}),b))/1000)::numeric,1) km from railway_routes,(select st_buffer(st_transform(st_geomfromtext($1,4326),${M}),5) b) x where st_intersects(st_transform(geometry,${M}),b) and st_length(st_intersection(st_transform(geometry,${M}),b))>1000`,
    [w],
  );
  if (o.length) {
    console.log(
      "WARNING: shares over 1 km of the same track with these, split where the lines meet:",
    );
    table(o);
  }
  return z.km;
}
if (cmd === "export") await exportRoutes(pool, a.includes("--overwrite"));
else if (cmd === "load") await loadRoutes(pool, a.includes("--discard"));
else if (cmd === "init") {
  // country, GTFS folder, area: the country's timetable and track to work through, or an area's
  // (ai-routes/data/areas/<area>.geojson): the track inside it, and the trains that call there
  const CC = a.shift() ?? "";
  if (!/^[A-Z]{2}$/.test(CC) || !a[0]) throw new Error("init <CC> <gtfs folder> [area]");
  const area = a[1]
    ? JSON.stringify(
        JSON.parse(
          fs.readFileSync(new URL(`../data/areas/${a[1]}.geojson`, import.meta.url), "utf8"),
        ).geometry,
      )
    : null;
  await q(
    `drop table if exists tt_shape,tt_day,tt_link,tt_bad; create table tt_shape(id text primary key,g geometry); create table tt_day(shape text,line text,stops text,d date,n int); create table tt_link(a text,b text,km numeric,g geometry,inside boolean); create table tt_bad(a text,b text,why text)`,
  );
  const { countryAt } = await import(R + "lib/countryUtils.ts").catch(() => ({
    countryAt: null as any,
  }));
  const { feature } = await import(
    R.replace("src/", "node_modules/@rapideditor/country-coder/dist/country-coder.mjs")
  ).catch(() => ({ feature: null as any }));
  const cc = (p: P) =>
    feature
      ? (feature(p, { level: "territory" })?.properties.iso1A2 ?? feature(p)?.properties.iso1A2)
      : countryAt?.(p);
  const mid = await q(
    "select id::text,st_x(c) x,st_y(c) y from (select id,st_lineinterpolatepoint(geometry,0.5) c from railway_parts) z where $1::text is null or st_covers(st_setsrid(st_geomfromgeojson($1),4326),c)",
    [area],
  );
  const ids = mid.filter((r) => cc([r.x, r.y]) === CC).map((r) => r.id);
  await q("truncate scope");
  await q("insert into scope select unnest($1::bigint[])", [ids]);
  console.log(ids.length, "of", mid.length, "track parts are in", a[1] ?? CC);
  const D = a[0],
    rt = new Map(
      csv(D + "/routes.txt")
        .filter((r) => r.route_type === "2" || /^1\d\d$/.test(r.route_type))
        .map((r) => [r.route_id, r]),
    );
  const trips = csv(D + "/trips.txt").filter((t) => rt.has(t.route_id)),
    stop = new Map(csv(D + "/stops.txt").map((s) => [s.stop_id, s]));
  const st = new Map<string, [number, string][]>(),
    want = new Set(trips.map((t) => t.trip_id));
  for (const s of csv(D + "/stop_times.txt"))
    if (want.has(s.trip_id))
      (st.get(s.trip_id) ?? st.set(s.trip_id, []).get(s.trip_id)!).push([
        +s.stop_sequence,
        s.stop_id,
      ]);
  // A platform stands for its station: a pair of stations is then searched once
  const station = (i: string) => stop.get(i)!.parent_station || i;
  const inArea = new Set(
    (
      await q(
        "select id from unnest($1::text[],$2::float8[],$3::float8[]) s(id,x,y) where $4::text is null or st_covers(st_setsrid(st_geomfromgeojson($4),4326),st_setsrid(st_makepoint(x,y),4326))",
        [
          [...stop.keys()],
          [...stop.values()].map((s) => +s.stop_lon),
          [...stop.values()].map((s) => +s.stop_lat),
          area,
        ],
      )
    ).map((r) => r.id),
  );
  const days = new Map<string, Set<string>>(),
    get = (k: string) => days.get(k) ?? days.set(k, new Set()).get(k)!,
    iso = (s: string) => `${s.slice(0, 4)}-${s.slice(4, 6)}-${s.slice(6)}`;
  const W = ["sunday", "monday", "tuesday", "wednesday", "thursday", "friday", "saturday"];
  for (const c of csv(D + "/calendar.txt"))
    for (let d = Date.parse(iso(c.start_date)); d <= Date.parse(iso(c.end_date)); d += 864e5)
      if (c[W[new Date(d).getUTCDay()]] === "1")
        get(c.service_id).add(new Date(d).toISOString().slice(0, 10));
  for (const c of csv(D + "/calendar_dates.txt"))
    c.exception_type === "1"
      ? get(c.service_id).add(iso(c.date))
      : get(c.service_id).delete(iso(c.date));
  const nm = (i: string) => stop.get(i)!.stop_name,
    pat = new Map<string, string[]>(),
    n = new Map<string, number>(),
    pairs = new Map<string, [string, string]>();
  for (const t of trips) {
    const s = (st.get(t.trip_id) ?? []).sort((x, y) => x[0] - y[0]).map((x) => station(x[1]));
    if (s.length < 2 || !s.some((x) => inArea.has(x))) continue;
    const id = createHash("md5").update(s.join()).digest("hex").slice(0, 12);
    pat.set(id, s);
    for (let i = 1; i < s.length; i++) {
      const k = [s[i - 1], s[i]].sort() as [string, string];
      pairs.set(k.join(), k);
    }
    const line = rt.get(t.route_id)!.route_short_name || rt.get(t.route_id)!.route_long_name;
    for (const d of get(t.service_id)) {
      const k = JSON.stringify([id, line, s.map(nm).join(" > "), d]);
      n.set(k, (n.get(k) ?? 0) + 1);
    }
  }
  /** The links within some 30 km of the area, all of them where a whole country is prepared. */
  const near = async (l: [string, string][]) => {
    const ends = [0, 1].flatMap((e) =>
      ["stop_lon", "stop_lat"].map((k) => l.map((x) => +stop.get(x[e])![k])),
    );
    const close = await q(
      `select i::int from unnest($1::float8[],$2::float8[],$3::float8[],$4::float8[]) with ordinality u(a,b,c,d,i)
        where $5::text is null or st_dwithin(st_setsrid(st_makeline(st_makepoint(a,b),st_makepoint(c,d)),4326),st_simplify(st_setsrid(st_geomfromgeojson($5),4326),0.01),0.35)`,
      [...ends, area],
    );
    return close.map((r) => l[r.i - 1]);
  };
  const t0 = Date.now(),
    link = new Map<string, string>(),
    bad: string[][] = [],
    km = new Map<string, number>();
  const xy = (i: string): P => [+stop.get(i)!.stop_lon, +stop.get(i)!.stop_lat];
  // Far from the area no route is made, and nobody counts trains there
  const work = await near([...pairs.values()]);
  console.log(work.length, "of", pairs.size, "links are in or near", a[1] ?? CC);
  // Finding the paths is most of the time, and each is on its own: shared out over processes
  const dir = fs.mkdtempSync(os.tmpdir() + "/lab-links-"),
    file = dir + "/links.json";
  fs.writeFileSync(file, JSON.stringify(work.map(([x, y]) => [xy(x), xy(y)])));
  try {
    const parts = await Promise.all(
      Array.from({ length: PROCESSES }, async (_, k) => {
        await run(process.execPath, [
          ...process.execArgv,
          process.argv[1],
          "links",
          file,
          String(k),
        ]);
        return JSON.parse(fs.readFileSync(`${file}.${k}`, "utf8")) as [
          number,
          P[] | null,
          boolean,
        ][];
      }),
    );
    for (const [i, c, back] of parts.flat().sort((a, b) => a[0] - b[0])) {
      const [x, y] = work[i];
      if (!c) {
        bad.push([nm(x), nm(y), "no path"]);
        continue;
      }
      const L = lengthKm(c);
      if (back) bad.push([nm(x), nm(y), `reversal, ${L.toFixed(1)} km`]);
      else if (isLongWay(L, xy(x), xy(y)))
        bad.push([nm(x), nm(y), `long way round, ${L.toFixed(1)} km`]);
      // No way a train goes: its trains would be counted on every line of the detour
      if (!back && L > 4 * hav(xy(x), xy(y)) + 20) continue;
      link.set([x, y].join(), coordinatesToWKT(c));
      km.set([x, y].join(), L);
    }
  } finally {
    fs.rmSync(dir, { recursive: true });
  }
  await q(
    `insert into tt_link select a,b,k,st_transform(st_geomfromtext(w,4326),${M}),i from unnest($1::text[],$2::text[],$3::numeric[],$4::text[],$5::boolean[]) u(a,b,k,w,i)`,
    [
      [...link.keys()].map((k) => nm(k.split(",")[0])),
      [...link.keys()].map((k) => nm(k.split(",")[1])),
      [...link.keys()].map((k) => km.get(k)),
      [...link.values()],
      [...link.keys()].map((k) => k.split(",").some((s) => inArea.has(s))),
    ],
  );
  await q(
    "insert into tt_bad select * from unnest($1::text[],$2::text[],$3::text[])",
    [0, 1, 2].map((i) => bad.map((b) => b[i])),
  );
  for (const [id, s] of pat) {
    const w = s
      .slice(1)
      .map((x, i) => link.get([s[i], x].sort().join()))
      .filter(Boolean);
    if (w.length)
      await q(
        `insert into tt_shape select $1,st_linemerge(st_collect(st_transform(st_geomfromtext(w,4326),${M}))) from unnest($2::text[]) w`,
        [id, w],
      );
  }
  const K = [...n].map(([k, v]) => [...JSON.parse(k), v]);
  for (let i = 0; i < K.length; i += 50000)
    await q(
      "insert into tt_day select * from unnest($1::text[],$2::text[],$3::text[],$4::date[],$5::int[])",
      [0, 1, 2, 3, 4].map((x) => K.slice(i, i + 50000).map((r) => r[x])),
    );
  await q("create index on tt_day(shape); create index on tt_shape using gist(g); analyze");
  console.log({
    trips: trips.length,
    patterns: pat.size,
    links: link.size,
    suspicious: bad.length,
    pattern_days: K.length,
    seconds: Math.round((Date.now() - t0) / 1000),
  });
  table(bad.map((b) => ({ a: b[0], b: b[1], why: b[2] })));
} else if (cmd === "links") {
  // For init alone: file of [from, to] pairs, k: the paths of every PROCESSES-th pair from k on
  const pairs: [P, P][] = JSON.parse(fs.readFileSync(a[0], "utf8")),
    catalog = await PartCatalog.load(pool),
    found: [number, P[] | null, boolean][] = [];
  let next = Number(a[1]);
  await Promise.all(
    Array.from({ length: 3 }, async () => {
      while (next < pairs.length) {
        const i = next;
        next += PROCESSES;
        const x = await path(...pairs[i], { free: true, catalog }).catch(() => null);
        found.push([i, x && (x.r.coordinates as P[]), x?.r.hasBacktracking === true]);
      }
    }),
  );
  fs.writeFileSync(`${a[0]}.${a[1]}`, JSON.stringify(found));
} else if (cmd === "timetable") {
  table(
    (
      await q(
        `select line,min(d)::text a,max(d)::text z,count(distinct d) days,string_agg(distinct to_char(d,'Dy'),',') dow,sum(n) trips,stops from tt_day where unaccent(stops) ilike '%'||unaccent($1)||'%' and unaccent(stops) ilike '%'||unaccent($2)||'%' group by line,stops order by trips desc limit 45`,
        [a[0] ?? "", a[1] ?? ""],
      )
    ).map((r) => ({
      ...r,
      stops: r.stops.length > 170 ? r.stops.slice(0, 85) + " … " + r.stops.slice(-80) : r.stops,
    })),
  );
} else if (cmd === "station")
  table(
    await q(
      `select name,round(st_x(coordinates)::numeric,5) lon,round(st_y(coordinates)::numeric,5) lat from stations where unaccent(name) ilike '%'||unaccent($1)||'%' limit 25`,
      [a[0]],
    ),
  );
else if (cmd === "fork") {
  // common B C: where the lines from a common station towards B and C part
  const [c, b, d] = a.slice(0, 3).map(pt),
    x = await path(c, b, { free: true }),
    y = await path(c, d, { free: true });
  if (!x || !y) {
    console.log("no path");
    process.exit(1);
  }
  const [f] = await q(
    `with x as (select st_transform(st_geomfromtext($1,4326),${M}) x), y as (select st_transform(st_geomfromtext($2,4326),${M}) y), p as (select (st_dumppoints(st_segmentize(x,25))).geom p from x), k as (select p,st_linelocatepoint(x,p) l from p,x,y where st_dwithin(p,y,35)), far as (select min(st_linelocatepoint(x,p)) m from p,x,y where not st_dwithin(p,y,35) and st_linelocatepoint(x,p)>0.002),
    -- Together up to 35 m, but the junction goes back to where they start to spread
    near as (select p,l,gap,min(gap) over (order by along range between 300 preceding and current row) before from (select k.p,k.l,st_distance(k.p,y) gap,k.l*st_length(x) along from k,far,x,y where m is null or k.l<m) g),
    z as (select p from near where before>gap-3 order by l desc limit 1) select round(st_x(st_transform(p,4326))::numeric,6) lon,round(st_y(st_transform(p,4326))::numeric,6) lat,round(st_distance(p,st_startpoint(x)))::int m_from_common,(select s.name||', '||round(st_distance(st_transform(s.coordinates,${M}),p))||' m' from stations s order by st_transform(s.coordinates,${M}) <-> p limit 1) nearest_station from z,x`,
    [coordinatesToWKT(x.r.coordinates), coordinatesToWKT(y.r.coordinates)],
  );
  console.log(f ?? "the lines part right at the common point");
} else if (cmd === "path" || cmd === "add") {
  const j =
    cmd === "add"
      ? JSON.parse(fs.readFileSync(a[0], "utf8"))
      : { start: pt(a[0]), end: pt(a.at(-1)!), via: a.slice(1, -1).map(pt) };
  if (cmd === "add") {
    for (const k of [
      "from",
      "to",
      "usage_type",
      "usage_tags",
      "note",
      "ai_note",
      "sources",
      "confidence",
    ])
      if (j[k] === undefined) throw new Error("missing " + k);
    if (!j.sources.length || j.sources.some((x: any) => !x.ref || !x.says))
      throw new Error("each source needs ref and says");
    if (!j.usage_tags.length) throw new Error("no usage tag");
    if (j.gaps) {
      const legs = (j.via?.length ?? 0) + 1;
      if (!j.under_repair && !j.osm_error && !j.closed)
        throw new Error("gaps are for a route with under_repair, osm_error or closed");
      if (
        !Array.isArray(j.gaps) ||
        j.gaps.some((g: any) => !Number.isInteger(g) || g < 1 || g > legs)
      )
        throw new Error(`gaps are the numbers of legs, 1 to ${legs}`);
    }
    // Part of its line is made up: under repair for the recheck, hidden from the users
    if (j.hidden && !j.under_repair)
      throw new Error("nothing is hidden but a route under repair: use explain, or closed");
    if (j.under_repair && j.osm_error)
      throw new Error("under_repair where the works stop the trains, osm_error where they run");
    if ((j.under_repair || j.osm_error) && j.closed)
      throw new Error(
        "a route under repair or with an OSM error can't be inactive: leave out closed, and say in the note that no trains run",
      );
    j.hidden = j.under_repair === true;
    if (j.link && !j.link_name) throw new Error("missing link_name");
    if (/\bTurKol\b/.test(j.note ?? "") && !j.link)
      throw new Error("the note names TurKol: add link https://turkol.pl/ and link_name TurKol");
    if (j.usage_type === 2 && !j.usage_tags?.includes("Diversions") && !j.link)
      throw new Error(
        "a Special route other than a diversion needs a link and link_name: the operator's site, or an article about the trains",
      );
    if (j.usage_type === 1 && !j.link)
      console.log("WARNING: a museum railway links to its operator's site: add link and link_name");
    const w = checkNotes(j.note, j.ai_note);
    if (w.length) throw new Error("notes: " + w.join(" | "));
  }
  const x = await route(j);
  if (x && cmd === "add" && Math.max(x.s.off, x.e.off) > 200) {
    throw new Error(`an end is not on track: moved ${x.s.off} m and ${x.e.off} m`);
  }
  if (!x) {
    console.log("NO PATH");
    process.exit(1);
  }
  const km = await show(x.w, x.s, x.e, x.back);
  // A closed route is approved on the line it was entered with
  if (j.via?.length && !j.under_repair && !j.osm_error && !j.closed) {
    // The app keeps the ends alone, and finds the path between them again
    const y = await route({ ...j, start: x.s.at, end: x.e.at, via: [] });
    const [z] = y
      ? await q("select (st_length(st_geomfromtext($1,4326)::geography)/1000)::float8 km", [y.w])
      : [{ km: 0 }];
    if (Math.abs(z.km - km) > 0.1)
      console.log(
        `WARNING: without the via points the path is ${z.km.toFixed(2)} km. Approval, which has only the ends, would refuse this route: split it, or move an end.`,
      );
  }
  if (cmd === "add") {
    const [{ track_id }] = await q(
      `insert into railway_routes(from_station,to_station,description,usage_type,usage_tags,link,link_name,geometry,length_km,starting_coordinate,ending_coordinate,has_backtracking,intended_backtracking,closed,closed_on,hidden,under_repair,ai_note,start_country,end_country,is_valid,error_message,osm_error)
      values($1,$2,$3,$4,$5,$6,$7,st_geomfromtext($8,4326),$9,st_setsrid(st_makepoint($10,$11),4326),st_setsrid(st_makepoint($12,$13),4326),$14,$15,$16,$17,$18,$19,$20,$21,$22,false,$23,$24) returning track_id`,
      [
        j.from,
        j.to,
        j.note,
        j.usage_type,
        j.usage_tags,
        j.link ?? null,
        j.link ? j.link_name : null,
        x.w,
        km,
        ...x.s.at,
        ...x.e.at,
        x.back,
        j.intended_backtracking === true,
        j.closed === true,
        j.closed ? (j.closed_on ?? null) : null,
        j.hidden === true,
        j.under_repair === true,
        aiNote(j),
        ...(await countriesAt(pool, [x.s.at, x.e.at])),
        AI_ENTRY,
        j.osm_error === true,
      ],
    );
    await classify(track_id);
    console.log("SAVED route", track_id);
    await checkEnds(track_id, [
      [j.from, x.s.at],
      [j.to, x.e.at],
    ]);
  }
} else if (cmd === "move") {
  // id start|end lon,lat: another end point for an entry, its texts and its id kept
  const [id, end, to] = [+a[0], a[1], pt(a[2] ?? "")];
  if (end !== "start" && end !== "end") throw new Error("move <id> start|end lon,lat");
  const [r] = await q(
    `select from_station f,to_station t,intended_backtracking back,array[st_x(starting_coordinate),st_y(starting_coordinate)] s,array[st_x(ending_coordinate),st_y(ending_coordinate)] e
    from railway_routes where track_id=$1 and not is_valid and error_message=$2 and not under_repair and not osm_error`,
    [id, AI_ENTRY],
  );
  if (!r) throw new Error("not an entry waiting for approval, or one on broken track");
  const x = await path(end === "start" ? to : r.s, end === "end" ? to : r.e, {
    back: r.back,
    trackId: id,
  });
  if (!x) {
    console.log("NO PATH");
    process.exit(1);
  }
  const kept = end === "start" ? x.e : x.s;
  if (kept.off > 0) throw new Error(`the other end would move ${kept.off} m`);
  const w = coordinatesToWKT(x.r.coordinates),
    back = x.r.hasBacktracking === true;
  await show(w, x.s, x.e, back);
  await q(
    `update railway_routes set geometry=st_geomfromtext($2,4326),length_km=${lineLengthKmSql("$2")},starting_coordinate=st_setsrid(st_makepoint($3,$4),4326),ending_coordinate=st_setsrid(st_makepoint($5,$6),4326),has_backtracking=$7,start_country=$8,end_country=$9 where track_id=$1`,
    [id, w, ...x.s.at, ...x.e.at, back, ...(await countriesAt(pool, [x.s.at, x.e.at]))],
  );
  await classify(id);
  console.log("MOVED route", id, x.s.at.join(), x.e.at.join());
  await checkEnds(id, [
    [r.f, x.s.at],
    [r.t, x.e.at],
  ]);
} else if (cmd === "explain") {
  // lon,lat [lon,lat …] "note" "source": along the line through the points, or 800 m round one point.
  // Or a JSON file with a list of {"at": ["lon,lat", …], "note", "source"}, stored all together
  const list: { at: string[]; note: string; source: string }[] =
    a.length === 1
      ? JSON.parse(fs.readFileSync(a[0], "utf8"))
      : [{ at: a.slice(0, -2), note: a.at(-2), source: a.at(-1) }];
  if (!list.length || list.some((n) => !n.at?.length || !n.note || !n.source))
    throw new Error("points, note, source");
  const found = list.map((n) => ({ ...n, p: n.at.map(pt), w: "" }));
  // A few at a time, as each search takes a connection
  for (let i = 0; i < found.length; i += 4)
    await Promise.all(
      found.slice(i, i + 4).map(async (n) => {
        const { p } = n;
        if (p.length === 1) {
          n.w = `POINT(${p[0].join(" ")})`;
          return;
        }
        const x = await route({
          start: p[0],
          via: p.slice(1, -1),
          end: p.at(-1),
          intended_backtracking: true,
        });
        const name = list.length > 1 ? `${n.note.slice(0, 60)}: ` : "";
        if (!x) {
          console.log(`${name}NO PATH`);
          process.exitCode = 1;
          return;
        }
        n.w = x.w;
        console.log(
          `${name}stations:`,
          (await along(n.w)).map((s) => `${s.name}@${s.km}`).join(", "),
        );
        // The note's dot goes halfway along the line, which may then be on the regular line beside it
        if (x.back)
          console.log(
            `WARNING: ${name}the line turns back on itself, so the dot may be off the track it is about: delete the note and give it points on that track alone`,
          );
      }),
    );
  const notes = found.filter((n) => n.w),
    countries = await countriesAt(
      pool,
      notes.map((n) => n.p[0]),
    );
  // Together: a note stored without its dot would be entered a second time
  const client = await pool.connect();
  try {
    await client.query("begin");
    for (const [i, n] of notes.entries())
      await client.query(
        `insert into explained(g,buffer_m,note,source,country) values(st_transform(st_geomfromtext($1,4326),${M}),$2,$3,$4,$5)`,
        [n.w, n.p.length === 1 ? 800 : 250, n.note, n.source, countries[i] ?? "XX"],
      );
    await mirrorTrackNotes(client);
    await client.query("commit");
  } catch (error) {
    await client.query("rollback");
    throw error;
  } finally {
    client.release();
  }
  console.log("noted", notes.length);
} else if (cmd === "delete") {
  const [r] = await q(
    "delete from railway_routes where track_id=$1 and not is_valid and error_message=$2 returning from_station f,to_station t",
    [+a[0], AI_ENTRY],
  );
  if (!r) throw new Error("not an entry waiting for approval: any other is the admin's to delete");
  console.log("deleted", r.f, "-", r.t);
} else if (cmd === "swap") {
  // id: turn an entry round, its names and its line
  const [r] = await q(
    `update railway_routes set from_station=to_station,to_station=from_station,geometry=st_reverse(geometry),
      starting_coordinate=ending_coordinate,ending_coordinate=starting_coordinate,start_country=end_country,end_country=start_country
    where track_id=$1 and not is_valid and error_message=$2 returning from_station f,to_station t`,
    [+a[0], AI_ENTRY],
  );
  if (!r) throw new Error("not an entry waiting for approval");
  console.log("now", r.f, "-", r.t);
} else if (cmd === "list")
  table(
    await q(
      "select track_id id,from_station f,to_station t,usage_type u,usage_tags::text tags,round(length_km,1) km,start_country c,hidden,is_valid approved from railway_routes where start_country is distinct from 'JP' and ($1='' or $1 in (start_country,end_country)) order by 1",
      [a[0] ?? ""],
    ),
  );
else if (cmd === "leads") {
  const e = JSON.parse(fs.readFileSync(a[0], "utf8")).elements,
    m: any = {};
  for (const w of e) {
    const t = w.tags,
      k = [
        t.railway,
        t.name ?? t.old_name ?? "",
        t.gauge ?? "",
        t.operator ?? "",
        t.usage ?? "",
        t["railway:preserved"] ?? "",
      ].join(" | ");
    m[k] ??= { ways: 0, at: `${w.center.lon.toFixed(4)},${w.center.lat.toFixed(4)}` };
    m[k].ways++;
  }
  table(Object.entries(m).map(([k, v]: any) => ({ what: k, ...v })));
} else if (cmd === "todo") {
  // What routes and notes cover, as small indexed polygons: a track piece is then
  // compared with what is near it, and not with every route on the map
  await q(`drop table if exists tt_cover; create table tt_cover(kind text, g geometry);
    insert into tt_cover select w.kind,st_subdivide(st_buffer(st_transform(r.geometry,${M}),w.m),64) from railway_routes r, (values ('wide',110),('close',30)) w(kind,m)
      where r.geometry && (select st_expand(st_extent(st_transform(g,4326))::geometry,0.1) from (select g from tt_link where inside union all select st_transform(geometry,${M}) from railway_parts join scope using(id)) x);
    insert into tt_cover select 'note',st_subdivide(st_buffer(st_transform(g,${M}),buffer_m),64) from explained;
    create index on tt_cover using gist(g); analyze tt_cover`);
  // 'wide' takes in the tracks and yards beside a route. A curve of its own can lie that near
  // too (the Łuków avoiding curve), so numbered lines are also held against 'close'
  const covered = (line: string, ...kinds: string[]) =>
    `coalesce((select st_length(st_intersection(${line},st_union(c.g))) from tt_cover c where st_intersects(c.g,${line}) and c.kind in (${kinds.map((k) => `'${k}'`).join(",")})),0)`;
  console.log("timetabled links no route covers (over 400 m missing):");
  table(
    await q(
      `select a,b,round(km,1) km,round(missing)::int missing_m from (select a,b,km,st_length(g)-${covered("l.g", "wide")} missing from tt_link l where inside) z where missing>400 order by missing desc limit 70`,
    ),
  );
  console.log(
    "Track of the country with neither a route nor a note (clusters over 1 km; big ones are shown by their longest pieces):",
  );
  table(
    await q(`with p as materialized (select usage,st_transform(geometry,${M}) g from railway_parts join scope using(id)),
    c as (select usage,g,st_clusterdbscan(g,30,1) over() k from p where ${covered("p.g", "wide", "note")}<=0.6*st_length(p.g)),
    s as (select k,sum(st_length(g)) l,string_agg(distinct coalesce(usage,'-'),',') us,st_collect(g) g from c group by k having sum(st_length(g))>1000 order by 2 desc limit 60)
    select round((l/1000)::numeric,1) track_km,us usage,round((greatest(st_xmax(g)-st_xmin(g),st_ymax(g)-st_ymin(g))/1000)::numeric,1) span_km,(select round(st_x(z)::numeric,4)||','||round(st_y(z)::numeric,4) from (select st_transform(st_pointonsurface(g),4326) z) y) at,
    (select string_agg(name,', ') from (select name from stations where coordinates && st_expand(st_transform(st_envelope(s.g),4326),0.01) and st_dwithin(st_transform(coordinates,${M}),s.g,250) limit 6) n) stations from s order by l desc`),
  );
  console.log(
    "Main, branch and tourist track over 30 m from every route and in no note (curves, and lines beside a route), over 100 m. A note round a point hides all within its 800 m, so look there for curves:",
  );
  table(
    await q(`with p as materialized (select usage,st_transform(geometry,${M}) g from railway_parts join scope using(id) where usage in ('main','branch','tourism')),
    c as materialized (select usage,g,st_length(g)-${covered("p.g", "close", "note")} missing from p),
    k as (select *,st_clusterdbscan(g,60,1) over() k from c where missing>60),
    s as (select sum(missing) l,string_agg(distinct usage,',') us,st_collect(g) g from k group by k having sum(missing)>100)
    select round(l)::int missing_m,us usage,(select round(st_x(z)::numeric,4)||','||round(st_y(z)::numeric,4) from (select st_transform(st_pointonsurface(g),4326) z) y) at,
    (select string_agg(name,', ') from (select name from stations where coordinates && st_expand(st_transform(st_envelope(s.g),4326),0.03) order by st_distance(st_transform(coordinates,${M}),s.g) limit 3) n) stations from s order by l desc`),
  );
} else if (cmd === "check") {
  // The rules on splitting and on ends that can be measured (BRIEF.md, sections 2 and 3).
  // Only what involves an entry waiting for approval, or everything with --all
  const mine = a.includes("--all") ? "true" : "not (a.ok and b.ok)";
  await q(`create temp table ck as select track_id id,from_station f,to_station t,from_station||' - '||to_station r,usage_type u,usage_tags tags,(is_valid or error_message is distinct from '${AI_ENTRY}') ok,st_transform(geometry,${M}) g,
      st_transform(starting_coordinate,${M}) s,st_transform(ending_coordinate,${M}) e from railway_routes where not closed and start_country is distinct from 'JP';
    create index on ck using gist(g); analyze ck;
    create temp table ck_end as select id,r,ok,n,p,degrees(st_azimuth(p,st_lineinterpolatepoint(g,least(1,400/st_length(g))))) az
      from (select id,r,ok,f n,s p,g from ck union all select id,r,ok,t,e,st_reverse(g) from ck) x;
    analyze ck_end`);
  console.log(
    "Side by side (within 35 m) for over 3 km, or 6 km where one is Special: split where they part, unless BRIEF.md has a reason not to:",
  );
  table(
    await q(
      `select a.id,a.r a,b.id id2,b.r b,round((l/1000)::numeric,1) km,a.u=2 or b.u=2 special from ck a join ck b on a.id<b.id and st_dwithin(a.g,b.g,35)
        cross join lateral (select st_length(st_intersection(a.g,st_buffer(b.g,35))) l) z where l>case when a.u=2 or b.u=2 then 6000 else 3000 end and ${mine} order by l desc`,
    ),
  );
  console.log(
    "Only two routes meet here, one going on from the other, with the same type and tags: a split for nothing, unless a border or a line not made yet explains it:",
  );
  table(
    await q(
      `select a.n place,a.id,a.r a,b.id id2,b.r b from ck_end a join ck_end b on a.n=b.n and a.id<b.id and st_dwithin(a.p,b.p,500) join ck x on x.id=a.id join ck y on y.id=b.id
        where abs((a.az-b.az+540)::numeric%360-180)>90 and x.u=y.u and x.tags@>y.tags and y.tags@>x.tags and ${mine} and (select count(*) from ck_end c where c.n=a.n and st_dwithin(c.p,a.p,1000))=2
          and not exists (select 1 from ck z where z.id not in (a.id,b.id) and st_dwithin(z.g,a.p,300)) order by 1`,
    ),
  );
  // ck leaves out inactive routes, but where one ends the line beside it splits as well
  console.log(
    "Runs through a station where another route ends: split it there, unless the other has its own track beside it all the way:",
  );
  table(
    await q(
      `with b as (select id,r,ok,n,p from ck_end union all
          select track_id,from_station||' - '||to_station||' (inactive)',is_valid or error_message is distinct from '${AI_ENTRY}',n,st_transform(p,${M}) from railway_routes
            cross join lateral (values (from_station,starting_coordinate),(to_station,ending_coordinate)) v(n,p) where closed and start_country is distinct from 'JP')
        select b.n place,a.id,a.r,b.id id2,b.r ends_there,round(st_distance(a.g,b.p))::int m from b join ck a on a.id<>b.id and st_dwithin(a.g,b.p,100)
        where b.n not like '%junction]' and b.n not in (a.f,a.t) and least(st_distance(b.p,a.s),st_distance(b.p,a.e))>500 and ${mine} order by 1,2`,
    ),
  );
  console.log("Runs past a [junction] beside it without ending there:");
  table(
    await q(
      `select distinct on (b.n,a.id) b.n junction,a.id,a.r from ck a join ck_end b on b.n like '%junction]' and st_dwithin(a.g,b.p,35) and b.n not in (a.f,a.t) join ck c on c.id=b.id
        where st_length(st_intersection(a.g,st_intersection(st_buffer(b.p,400),st_buffer(c.g,35))))>250 and ${mine} order by b.n,a.id`,
    ),
  );
  console.log(
    "Ends side by side at a [junction], though the tracks run closer together further on: move them there, just before the lines spread:",
  );
  for (const w of await wideJunctions(pool, a.includes("--all") ? "true" : "not (a.ok and b.ok)"))
    console.log("  " + w);
  console.log(
    "Ends at a [junction] beside the switch where the tracks part: move all of them onto it:",
  );
  table(
    await offSwitch(pool, a.includes("--all") ? "a.id<b.id" : "not a.ok and (b.ok or a.id<b.id)"),
  );
  const slanted: any[] = [];
  // One at a time: the temporary tables are on one connection, and the pool opens more for queries
  // made together
  for (const x of await aslant(
    a.includes("--all") ? "m.track_id<o.track_id" : "not m.ok and (o.ok or m.track_id<o.track_id)",
  )) {
    // At a head station each goes to the end of its own track
    const left = x.apart < 1 ? null : await trackLeft(x.mine, [x.x, x.y]);
    if (!left || left.m > 1) slanted.push(x);
  }
  const pairs = (l: any[]) =>
    table(
      l.map((x) => ({
        place: x.name,
        id: x.mine,
        a: x.route,
        id2: x.id,
        b: `${x.f} - ${x.t}`,
        m: x.m,
      })),
    );
  console.log("Ends on one track that miss each other by a few metres (m): give both one point:");
  pairs(slanted.filter((x) => x.apart < 1));
  console.log(
    "Ends on neighbouring tracks that are not straight across from each other, by m along the track: move one, unless the platforms themselves are apart:",
  );
  pairs(slanted.filter((x) => x.apart >= 1));
  console.log("Lines come in from opposite sides, and no two of them meet at one point:");
  table(
    await q(
      `select a.n place,round(min(st_distance(a.p,b.p))::numeric,1) nearest_m,string_agg(distinct a.id||' '||a.r||' / '||b.id||' '||b.r,'; ') routes from ck_end a join ck_end b on a.n=b.n and a.id<b.id and st_dwithin(a.p,b.p,500)
        where abs((a.az-b.az+540)::numeric%360-180)>120 group by a.n having min(st_distance(a.p,b.p))>0.5 and bool_or(${mine}) order by 1`,
    ),
  );
  console.log(
    "Two ends face each other within 60 m and nothing continues from either: join them on one track, unless they belong on different platforms:",
  );
  table(
    await q(
      `with u as (select a.* from ck_end a where not exists (select 1 from ck_end b where b.id<>a.id and st_dwithin(a.p,b.p,2) and cos(radians(a.az-b.az))<-0.3))
        select a.n place,round(st_distance(a.p,b.p)::numeric,1) m,a.id,a.r a,b.id id2,b.r b from u a join u b on a.id<b.id and a.n=b.n and st_dwithin(a.p,b.p,60)
        where cos(radians(a.az-b.az))<-0.7 and ${mine} order by 2`,
    ),
  );
  // Seen by add and move only for ends at one point, and only when the route is made. Two routes
  // on one track into a station look like one line on the map (Visé - Welkenraedt). Over 100 m, or
  // any length where both start on the same track
  console.log(
    "Share track into a station from the same side: move one to a free track, if the station has one (lab best):",
  );
  table(
    await q(
      `select a.n place,a.id,a.r a,b.id id2,b.r b,round(l)::int shared_m from ck_end a join ck_end b on a.n=b.n and a.id<b.id and st_dwithin(a.p,b.p,150) join ck x on x.id=a.id join ck y on y.id=b.id
        cross join lateral (select st_length(st_intersection(st_intersection(x.g,st_buffer(a.p,3000)),y.g)) l) z
        where a.n not like '%junction]' and cos(radians(a.az-b.az))>0 and l>case when st_dwithin(a.p,b.p,2) then 3 else 100 end and ${mine} order by l desc`,
    ),
  );
  console.log("Cross within 2 km of an end (a preference: a flyover or a triangle is fine):");
  table(
    await q(
      `select a.id,a.r a,b.id id2,b.r b,string_agg(round(st_x(w)::numeric,4)||','||round(st_y(w)::numeric,4),' ') at from (select a.id ai,b.id bi,(st_dump(st_collectionextract(st_intersection(a.g,b.g),1))).geom c from ck a join ck b on a.id<b.id and st_intersects(a.g,b.g) where ${mine}) x
        join ck a on a.id=ai join ck b on b.id=bi cross join lateral (select st_transform(x.c,4326) w) y
        where exists (select 1 from ck_end e where e.id in (ai,bi) and st_dwithin(e.p,x.c,2000)) and not (exists (select 1 from ck_end e where e.id=ai and st_dwithin(e.p,x.c,5)) and exists (select 1 from ck_end e where e.id=bi and st_dwithin(e.p,x.c,5))) group by 1,2,3,4 order by 2`,
    ),
  );
  // The search above sees only points: lines that join a track, change sides and part again
  // share a piece of line instead (Lubawka and Marciszów at Sędzisław shared 19 m)
  console.log(
    "Change sides on track they share (swap their ends at the station, or try another track):",
  );
  table(
    await q(
      `with s as (select a.id,a.r a,b.id id2,b.r b,a.g ag,b.g bg,st_length(a.g) al,st_length(b.g) bl,(st_dump(st_linemerge(st_collectionextract(st_intersection(a.g,b.g),2)))).geom s from ck a join ck b on a.id<b.id and st_intersects(a.g,b.g) where ${mine}),
      f as (select *,st_linelocatepoint(ag,st_startpoint(s)) x,st_linelocatepoint(ag,st_endpoint(s)) y from s where st_length(s) between 1 and 6000),
      p as (select *,v.k,st_lineinterpolatepoint(ag,v.at) p from f cross join lateral (values (1,least(x,y)-30/al),(2,greatest(x,y)+30/al)) v(k,at) where least(x,y)*al>40 and (1-greatest(x,y))*al>40),
      n as (select *,st_linelocatepoint(bg,p) m from p),
      d as (select *,st_lineinterpolatepoint(bg,m) c,st_lineinterpolatepoint(bg,least(1,m+3/bl)) d from n),
      z as (select id,a,id2,b,s,sign((st_x(d)-st_x(c))*(st_y(p)-st_y(c))-(st_y(d)-st_y(c))*(st_x(p)-st_x(c))) side from d)
      select id,a,id2,b,round(st_length(s))::int shared_m,(select round(st_x(w)::numeric,4)||','||round(st_y(w)::numeric,4) from st_transform(st_pointonsurface(s),4326) w) at from z group by id,a,id2,b,s having min(side)*max(side)<0 order by a`,
    ),
  );
  const all = a.includes("--all");
  console.log(
    "Ends at a station on a siding, with a free main or branch track beside it: move it there, unless the platform is at the siding:",
  );
  table(await sidingEnds(q, all));
  console.log(
    "High-speed routes that go straight on from each other and end apart: give both one point, and end the link beside them:",
  );
  table(await brokenHighSpeed(q, all));
  console.log(
    "Notes on a curve whose line ends over 300 m from every route: see whether it is on the curve at all:",
  );
  table(await strayCurveNotes(q, all));
} else if (cmd === "curves") await showCurves(pool, a[0], a[1]);
else if (cmd === "tracks") await showTracks(pool, a[0], Number(a[1] ?? 60));
else if (cmd === "switches") await showSwitches(pool, pt(a[0]), Number(a[1] ?? 400));
else if (cmd === "meet") await showMeetings(pool, a);
else if (cmd === "best") await showBest(pool, a);
else if (cmd === "draw") await draw(pool, a[0], a.slice(1));
else if (cmd === "osm") await showOsmErrors(pool, a[0], a[1]);
else if (cmd === "rechecks") {
  // The "Recheck:" lines of the AI notes by month. [until], such as 2027-03, leaves out later ones
  const months =
    "January February March April May June July August September October November December".split(
      " ",
    );
  const seen: Record<string, Record<string, string[]>> = {};
  // "March 2027, whether …. January 2027, the way …": one route can have several
  for (const r of await q(
    "select from_station||' - '||to_station r,substring(ai_note from 'Recheck: ([^\\n]*)') w from railway_routes where start_country is distinct from 'JP' and ai_note ~ 'Recheck: ' order by 1",
  ))
    for (const part of r.w.split(/(?<=\.) (?=(?:[A-Z][a-z]+|[Ss]ummer) \d{4},)/)) {
      const m = part.match(/^(\w+) (\d{4})(?:, )?(.*)$/);
      const month = m ? (/summer/i.test(m[1]) ? 6 : months.indexOf(m[1]) + 1) : 0;
      const key = m && month ? `${m[2]}-${String(month).padStart(2, "0")}` : "no date";
      const what = (m && month ? m[3] : part) || "the season";
      if (a[0] && key !== "no date" && key > a[0]) continue;
      seen[key] ??= {};
      seen[key][what] ??= [];
      seen[key][what].push(r.r);
    }
  for (const key of Object.keys(seen).sort()) {
    console.log("\n" + key);
    for (const [what, routes] of Object.entries(seen[key]).sort())
      console.log("- " + what + "\n    " + routes.join("; "));
  }
} else
  console.log(
    `station <name> | timetable [stop] [stop2] | path lon,lat [via…] lon,lat | fork common b c | add file.json | move id start|end lon,lat | explain lon,lat [lon,lat…] "note" "source" | explain notes.json | leads file | list [CC] | swap id | delete id | todo | curves <area|CC> | check [--all] | tracks <place> [m] | switches lon,lat [m] | meet "A;B;C" … | best "<place>;id;id" … | draw out.png "<place>;<half width km>[;id,id…]" … | rechecks [until YYYY-MM] | osm [text|way id] ["comment"] | init CC gtfs-folder [area] | export [--overwrite] | load [--discard]`,
  );
await pool.end();
