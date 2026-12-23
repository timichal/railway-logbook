# Database files (`database/init/`)

- `01-schema.sql`: tables and indexes. **Never re-run on deploy**, so a schema change also needs a migration script (see `src/scripts/CLAUDE.md`). The exception is a column derived from others (the 3857 geometries, generated columns): `02-vector-tiles.sql` adds it with `IF NOT EXISTS`, and `01` notes it on its table. For a new user-data table, see "Data model" in the root CLAUDE.md.
- **A new text or array column on `railway_routes` or `scenic_lines` gets `SET STORAGE MAIN`** (beside the others in `01`, plus its migration), or an overflowing row moves it out to TOAST ahead of the geometries.
- `02-vector-tiles.sql`: tile functions, derived columns and their triggers, the search and coverage functions. **Every app deploy re-applies it** in one transaction (locally: `npm run applyVectorTiles`), so it must stay **idempotent**. A change `CREATE OR REPLACE` can't make (a new return type) needs its `DROP FUNCTION IF EXISTS` in the file. Keep its opening `SET CONSTRAINTS ALL IMMEDIATE`: the `data_versions` bump on `railway_routes` is deferred, and a backfill that touched a route would otherwise fail every later `ALTER TABLE` or `CREATE INDEX` on the table.

## Functions

- Which functions Martin may publish: "Vector tiles" in the root CLAUDE.md.
- Line tiles are simplified by one tile unit (`tile_unit(z)`), which keeps them within about a quarter pixel of the full-resolution overlays drawn over them. Don't raise it.
- `user_fully_ridden_routes` is the server's definition of "ridden whole", twin of `src/lib/shared/routeCoverage.ts`. It returns a set joined once per query, so don't turn it into a per-route call. `tests/routeCoverage.sql.test.ts` shadows the tables it reads with temp tables, so a new table it reads needs a temp twin there.
- `search_key` is the SQL twin of `foldForSearch` (`src/lib/shared/searchText.ts`). Use it on both sides of a comparison, except that on stations the name side is the stored, indexed `name_key` (`name_words` for `search_words`, the multi-word prefix search). Those two recompute themselves on apply when the folding changes. A pattern goes through the same fold, with any leading `%` added after folding (`'%' || search_words(...)`), since a folded `%` gets a space of its own before it.
- Region filters take a point column: `starting_coordinate` (routes, scenic lines), `coordinates` (stations), `coordinate` (notes). `geometry &&` detoasts every route's line, ~100ms.
