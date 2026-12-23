# Scripts

The commands are listed in the root CLAUDE.md. Read `RECALC_PERFORMANCE.md` before touching `verifyRouteData.ts`, `lib/railwayPathFinder.ts`, `lib/partNetwork.ts`, `lib/partCatalog.ts` or `lib/partGeometry.ts` for performance. `PATHFINDER_CAVEATS.md` lists the pathfinder's known limits and what to do if a route runs into one.

## Migrations

Schema changes and data transforms are a TS script here: import `pool` from `../lib/db`, run SQL, log progress, exit. Reference: `markAllRoutesInvalid.ts`. Register it in `package.json` and add it to "Data pipeline and database" in the root CLAUDE.md's commands. `01-schema.sql` gets the change too, for new databases.

## Route pathfinding (`lib/railwayPathFinder.ts`, over `partNetwork.ts` + `partGeometry.ts`)

- Dijkstra by length between the click points, matched to railway parts at 1m tolerance.
- **A path without reversals wins however much longer it is.** The backtracking one is kept only when nothing else connects, or when the route is marked `intended_backtracking`.
- **A route keeps off track other routes run along** (`avoidOtherRoutes`, `TAKEN_PART_WEIGHT`), unless it runs along it already. Scenic lines don't. A bulk run takes which routes run where (`partRoutes.ts`) **once, before it starts**, so the outcome doesn't depend on the order of the workers. The admin preview passes the id of the route being re-picked (`AdminPathFor`).
- **A junction the import made costs `CUT_JUNCTION_METERS` (1km) to turn at** (`PartNetwork.isCutJunction`). Without it, 1300 of 3590 routes moved on recalculation, hopping between parallel tracks and reversing at switches.
- **A bulk run loads every part once** (`PartCatalog`), and its paths must stay the same to the bit as a single search's. The order of the parts is part of that: `ORDER BY id` binds to `id::TEXT`.
- Writes of `verifyRouteData` are conditional on the line still being valid (and a route open), so one the admin closed or marked invalid mid-run is left be. A mid-run re-pick of a route that stays valid is not caught.

## Importing (`importMapData.ts`, `lib/loadRailwayData.ts`)

- **All-or-nothing**: every file is validated first, then the load runs in one transaction. Use `DELETE`, not `TRUNCATE`, which would block every tile query for the length of the import. **The re-inserted stations get `near_route` inside that transaction**, or the user map and station search would show no station for the whole recalculation.
- **Ways are cut at their junctions** (`splitStagedPartsAtJunctions`), since the pathfinder joins parts only at endpoints. So a part's id isn't always an OSM way's: `osmWayIdOfPart` (`lib/partPieces.ts`) gives the way, for anything that links to OSM.
- **Only changed parts are written** (`applyStagedParts`). `railway_parts` was put in spatial order once, on 2026-11-16, which cut the pages a load reads by 4×. If that ever decays, the script is in git history (`reorderRailwayParts`, last in commit `7aab9ff`).
- **GeoJSON is streamed** through `streamFeatures`. Parse failures and truncated input are counted and raised, never skipped.
- Metro-only stations are dropped (`lib/stationTags.ts`). Station names are resolved in `pruneData.ts`: romanized tags for CJK, transliteration by the station's country for Cyrillic (`lib/cyrillicRomanization.ts`) and ELOT 743 for Greek. OSM's `name:en` is not read for those: it is often a translation, a typo or another language's spelling.

## Server data (`serverData.ts`)

- **Route data** = everything not rebuilt from OSM; **map data** = `stations` + `railway_parts`. A new table of the first kind goes in its list.
- A restore runs in the local `db` container in **one transaction** with triggers and FK checks off, so it repairs ownership and bumps `data_versions` itself.
- **Whatever would replace the routes is refused while the AI's are in the database** (`assertNoAiRoutes`, told by the table `lab_sync`). See `ai-routes/README.md`.
- Pulls refuse to start while a map data deploy is running; a backup only warns.

## Other

- `createAdmin`: no user is seeded and `users_id_seq` starts at 2, so id 1 stays reserved. `fixSequences` keeps that floor.
- `generateAppIcons.ts` is run by hand and its outputs are committed. `copyMaplibreWorker.ts` runs on `predev`/`prebuild`.
