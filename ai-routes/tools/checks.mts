// Three lists of `lab check`, made after Provence-Alpes-Côte d'Azur, Occitanie and Corse, where
// the admin found these faults on the map and no check had looked for them (2 January 2027).
// They read the temporary tables `ck` and `ck_end` that `lab check` makes, in EPSG:3035.
type Query = (sql: string, values?: unknown[]) => Promise<any[]>;

/** Ends at a station on a track without a usage tag, with a main or branch track beside it that
 * no route runs on (Pau, Narbonne, Mazamet). `dot_m`: how far the end is from the station. */
export const sidingEnds = (q: Query, all: boolean) =>
  q(
    `with e as (select *,st_transform(p,4326) w from ck_end where n not like '%junction]' and ${all ? "true" : "not ok"}),
      u as (select e.*,t.usages from e cross join lateral (select array_agg(r.usage) usages from railway_parts r
        where r.geometry && st_expand(e.w,0.00002) and st_dwithin(st_transform(r.geometry,3035),e.p,0.6)) t where t.usages is not null)
    select u.n place,u.id,u.r,round(m.d::numeric,1) beside_m,m.usage,
      (select round(min(st_distance(s.coordinates::geography,u.w::geography)))::int from stations s where s.coordinates && st_expand(u.w,0.01) and s.name=u.n) dot_m,
      round(st_x(m.at)::numeric,7)||','||round(st_y(m.at)::numeric,7) move_to
    from u cross join lateral (select r.usage,st_distance(l.g,u.p) d,st_transform(st_closestpoint(l.g,u.p),4326) at
      from railway_parts r cross join lateral (select st_transform(r.geometry,3035) g) l
      where r.geometry && st_expand(u.w,0.0006) and r.usage in ('main','branch') and st_dwithin(l.g,u.p,25)
        and not exists (select 1 from ck x where st_dwithin(x.g,st_closestpoint(l.g,u.p),0.6)) order by 2 limit 1) m
    where coalesce(array_length(array_remove(u.usages,null),1),0)=0 order by 1,2`,
  );

/** High-speed routes that go straight on from each other but end apart, where neither goes on
 * as straight from a shared point (Manduel [north junction], where the curve had the point). The
 * direction is that of the first 1.5 km, as a curve hardly turns in less. */
export const brokenHighSpeed = (q: Query, all: boolean) =>
  q(
    `with h as (select a.*,degrees(st_azimuth(a.p,st_lineinterpolatepoint(l.g,least(1,1500/st_length(l.g))))) way
        from ck_end a join ck x on x.id=a.id join railway_routes t on t.track_id=a.id and t.line_class='highspeed'
        cross join lateral (select case when st_distance(st_startpoint(x.g),a.p)<st_distance(st_endpoint(x.g),a.p) then x.g else st_reverse(x.g) end g) l),
      pair as (select a.n,a.id,a.r,a.ok,b.id id2,b.r r2,b.ok ok2,st_distance(a.p,b.p) m,abs((a.way-b.way+540)::numeric%360-180) turn
        from h a join h b on a.id<>b.id and a.n=b.n and st_dwithin(a.p,b.p,500))
    select n place,id,r a,id2,r2 b,round(m::numeric,1) m from pair a
    where id<id2 and m>1 and turn>150 and ${all ? "true" : "not (ok and ok2)"}
      and not exists (select 1 from pair c where c.n=a.n and c.m<1 and c.id in (a.id,a.id2) and c.turn>=a.turn-0.5) order by 1`,
  );

/** Notes on a curve whose line doesn't reach from one route to another: an end over 300 m from
 * every route (Narbonne, drawn along another line). Without `all`, those within 20 km of an
 * entry waiting for approval. A curve into a yard or from a goods line is listed too. */
export const strayCurveNotes = (q: Query, all: boolean) =>
  q(
    `with c as (select e.id,e.country,e.note,e.g from explained e where st_geometrytype(e.g)='ST_LineString' and split_part(e.note,'.',1) ~* '\\mcurve\\M'
        and ${all ? "true" : "exists (select 1 from ck where not ck.ok and st_dwithin(ck.g,e.g,20000))"}),
      d as (select c.*,v.p,(select min(st_distance(k.g,v.p)) from ck k where st_dwithin(k.g,v.p,300)) m from c cross join lateral (values (st_startpoint(c.g)),(st_endpoint(c.g))) v(p))
    select id note_id,country,left(note,100) note,string_agg((select round(st_x(w)::numeric,4)||','||round(st_y(w)::numeric,4) from st_transform(p,4326) w),' ') ends_off from d where m is null group by 1,2,3 order by 3`,
  );
