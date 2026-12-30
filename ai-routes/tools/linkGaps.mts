// node_modules/.bin/tsx ai-routes/tools/linkGaps.mts [area]
// Which of the timetabled links that `lab todo` lists are real gaps: those with track that has
// neither a route nor a note, inside the area (data/areas/<area>.geojson) where one is given.
// The rest run on into parts not made yet, or over track that has a note. Read-only.
// Run it after `lab todo`, whose tables it reads.
import fs from "node:fs";

const { default: pool } = await import(new URL("../../src/lib/db.ts", import.meta.url).href);
const area = process.argv[2];
const border = area
  ? JSON.stringify(
      JSON.parse(fs.readFileSync(new URL(`../data/areas/${area}.geojson`, import.meta.url), "utf8"))
        .geometry,
    )
  : null;

const { rows } = await pool.query(
  `with links as materialized (select row_number() over() i,a,b,st_transform(g,3035) g from tt_link where inside),
   missing as materialized (
     select i,a,b,st_difference(g,coalesce((select st_union(c.g) from tt_cover c where c.kind='wide' and st_intersects(c.g,l.g)),st_geomfromtext('POLYGON EMPTY',3035))) g from links l),
   border as materialized (select st_makevalid(st_transform(st_setsrid(st_geomfromgeojson($1),4326),3035)) g),
   inside as materialized (
     select i,a,b,st_length(g) missing,case when $1::text is null then g else st_intersection(g,(select g from border)) end g
     from missing where st_length(g)>400),
   bare as materialized (
     select a,b,missing,st_difference(g,coalesce((select st_union(c.g) from tt_cover c where c.kind='note' and st_intersects(c.g,n.g)),st_geomfromtext('POLYGON EMPTY',3035))) g from inside n)
   select a,b,round(missing)::int missing_m,round(st_length(g))::int no_note_m,
     (select string_agg(round(st_x(p)::numeric,4)||','||round(st_y(p)::numeric,4)||' ('||round(l)||' m)','; ')
        from (select st_transform(st_pointonsurface(d.geom),4326) p,st_length(d.geom) l
              from st_dump(st_linemerge(st_collectionextract(g,2))) d where st_length(d.geom)>60 order by 2 desc limit 4) z) at
   from bare order by no_note_m desc,missing_m desc`,
  [border],
);
const gaps = rows.filter((row: { no_note_m: number }) => row.no_note_m > 60);
if (gaps.length) console.table(gaps);
console.log(
  `${rows.length} links with track no route covers, ${gaps.length} with over 60 m that has no note either`,
);
await pool.end();
process.exitCode = gaps.length ? 1 : 0;
