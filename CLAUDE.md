# CLAUDE.md

The commands and the rules that cut across the codebase. Each area has a CLAUDE.md beside its code. The reasoning behind a rule is in the comments of the file it points to: read those before changing the behaviour.

**Area notes.** Read the matching file first when you change an area from outside its directory:

- `src/lib/shared/map/CLAUDE.md`: what the map draws, for both apps
- `src/lib/map/CLAUDE.md`: the web map (lifecycle, popups, touch, fit-to)
- `src/components/CLAUDE.md`: UI. Also covers `src/lib/ui/`, `src/lib/theme/` and `src/app/globals.css`.
- `src/lib/planner/CLAUDE.md`: Journey Planner, including `src/lib/routePathFinder.ts`
- `src/scripts/CLAUDE.md`: pathfinding, import, server data, migrations
- `database/CLAUDE.md`: schema and tile SQL
- `osmium-scripts/CLAUDE.md`: OSM pipeline and map data deploy
- `ai-routes/README.md`: the AI's rebuild of Europe's routes. Its data is a private repo of its own, `railway-logbook-data`, cloned into `ai-routes/data/` (gitignored). On the `ai-routes` branch the local database holds the AI's routes in place of Europe's old ones, so `pullRouteData`, `pullAllData` and `restoreRouteData` refuse to run there; `pullMapData` brings new map data.
- `mobile/CLAUDE.md`: the native app

## Overview

A Next.js app over OSM railway data for two regions: Europe (`SUPPORTED_COUNTRIES` in `src/lib/shared/constants.ts`) and Japan. One database, one pipeline, one deploy. Data flow: `OSM PBF → filtered → GeoJSON → pruned → Postgres → Martin (MVT) → MapLibre`.

**`mobile/` is a second app** (React Native / Expo) with its own `package.json`. The root `tsc` excludes it (run `npm run typecheck` inside `mobile/`); one root `npm run lint` covers both.

**`src/lib/shared/` is shared with `mobile/`**, which imports it as source (`@shared/*`), so a change there is a change to both apps. Biome enforces what it may import (`overrides` in `biome.json`): no server, web-only or Node modules, no `@/*`, relative imports only, never out of the folder. The climb-out rule is written once per folder depth, because a later override replaces options rather than merging them: a file deeper than three levels needs a depth added. Everything outside `shared/` is the web app's alone.

## Commands

### Working on code

- `npm run dev`. **Don't run `npm run build` unless asked.**
- After every batch of changes: `npx tsc --noEmit` and `npm run lint` (`npm run lint:fix` for fixes). **Never blanket-apply `--unsafe`**: its `useExhaustiveDependencies` autofix mangles intentional dependency arrays. Fix hook deps by hand, or add `// biome-ignore lint/correctness/useExhaustiveDependencies: <reason>`.
- `npm test` after touching `src/lib` or `src/scripts/lib`. Tests are `node:test` in `tests/`, importing through `@/`. The `*.sql.test.ts` files skip themselves without the database, and a skipped test fails CI.
- **Never commit, merge commits included.** The user commits. Leave the work in the tree and say it's ready; stage only when asked. For a merge, `git merge --no-commit` and stop once conflicts are resolved and checks pass. "Merge" or "finish" is not permission to commit. When the user does ask for a commit, use their message **exactly as given, with nothing added**: no co-author, session or other attribution lines.
- **Line endings are LF.** A Biome `format` finding showing `␍` is CRLF you wrote: convert it back. Windows Python's text mode writes CRLF (open with `newline=""`), and Git Bash's `grep $'\r$'` miscounts, so check with Node.
- **`TODO.md`** (when present) is the current worklist; "the next thing in TODO.md" means the first remaining item. **Delete an item once it's done** (don't tick it), and delete one found wrong or deliberate too, moving the reasoning here if it's worth keeping. Write items to be actionable cold. Delete the file when it's empty. Don't re-audit ground it already covers.

### Data pipeline and database (details in `src/scripts/CLAUDE.md`, `osmium-scripts/CLAUDE.md`)

- `docker-compose up -d db`: start Postgres+PostGIS.
- `npm run prepareMapData -- [extract ...]`: OSM → `data/pruned.geojson`. Naming extracts builds `data/pruned-partial.geojson`.
- `npm run importMapData <file> [...]`: load stations + railway_parts, **replacing the whole map**, all-or-nothing, then recalculate the valid routes (`--concurrency=N`).
- `npm run verifyRouteData`: recalculate the valid routes, then the valid scenic lines, marking the ones that fail invalid (`--concurrency=N`).
- `npm run applyVectorTiles`: re-apply `database/init/02-vector-tiles.sql`.
- `npm run markAllRoutesInvalid`: flag every open route for a manual recheck. Each one comes back only through a re-pick.
- `npm run fixSequences`: resync SERIAL sequences ("duplicate key violates …_pkey" after rows were loaded with explicit ids).
- `npm run createAdmin -- <email> [name] [--reset]`: create the admin (user 1), prompting for the password. **A setup step for every new database.** `--reset` replaces the credentials and signs out all their sessions. On the server, run it from its checkout.
- `npx tsx src/scripts/importCountryBoundaries.ts`: fetch OSM's country borders into `country_boundaries`, then correct the countries stored on every route's and scenic line's ends. **A setup step for every new database** (the table is in no backup or pull); rerun only when a border moves. On the server, run it from its checkout.
- `npm run inspectPath -- "<from>" "<to>" ["<via>"...] [--special] [--closed]`: run the Journey Planner from the CLI and print the chain, the partial legs and the gaps.
- `npm run showBacktracking`: list routes that backtrack unintentionally. Read-only.
- `npm run auditRoutes -- [--all] [--entries] [--region=<id>] [--save-baseline]`: the route data audit's candidates, read-only. For Japan, the procedure is the `route-audit` skill; for Europe, `--entries` is the AI's own check (`ai-routes/BRIEF.md`).
- `npm run listStations`: debug.

### Server data (run locally; the server only runs `pg_dump`)

- `npm run backupRouteData`: route data (everything not rebuilt from OSM, users included) → `data/backups/railway_data_<timestamp>.dump`.
- `npm run pullRouteData`: a backup, then replace the local route data with it. Local accounts become the server's. The geometry was computed against the server's map, so use `pullAllData` if the local map differs.
- `npm run pullAllData`: a backup, then map + route data from one snapshot (~450MB).
- `npm run pullMapData`: the map data alone, keeping the local routes, then `verifyRouteData`.
- `npm run restoreRouteData <file.dump>`: restore an earlier backup, or the dump a failed pull leaves behind (`data/server_data.dump`, `data/server_map.dump`).

### Deploys

- **Map data**: `npm run deployMapData -- [--concurrency=N] [--force] [--fresh] [--yes] [--follow]`, run locally, working on the server. **It stops when the terminal session ends**; rerun to resume. It refuses while local commits are unpushed, and does nothing when neither the extracts nor the pipeline code changed (`--force` overrides). A new import flag goes in both `deploy.sh` and `remote-deploy.sh`.
- **App**: a push to `main` builds and redeploys (`.github/workflows/deploy.yml`) once lint, `tsc` and `npm test` pass, unless it touches only `mobile/`, `osmium-scripts/` or `*.md`. Each deploy **re-applies `02-vector-tiles.sql`**, so keep it idempotent. It fails rather than stalls while a map import holds the tables: rerun it afterwards. `01-schema.sql` is never re-run, so schema changes are migration scripts, except columns derived from others (`database/CLAUDE.md`).
- **Changing the `db` service in `docker-compose.yml`** (its `command:` settings or its image) restarts Postgres on the next deploy, so take `backupRouteData` first, and run `ALTER EXTENSION postgis UPDATE` afterwards if PostGIS moved. Martin and PostGIS are pinned: bump tag and digest together. The `db` image stays **Alpine**: musl → glibc would reorder every text index.
- The server's runtime env is in `~/osm-trains/.env`. A compose command run there by hand needs `--env-file` for it. `.dockerignore` keeps every `.env*` out of the image.
- **Every published port is bound to `127.0.0.1`**: a Docker-published port bypasses ufw, and an exposed frontend lets a client set its own `X-Forwarded-For`.
- **A production server won't start without a `JWT_SECRET` of at least 32 bytes** (`resolveJwtSecret`).

## Data model (Postgres 18 + PostGIS 3.6)

Schema in `database/init/01-schema.sql`. What the columns don't tell you:

- **Type parsers** (`dbConfig.ts`, global to `pg`): NUMERIC arrives as a JS number, DATE as its `YYYY-MM-DD` string, and BIGINT as a string (OSM ids are handled as strings). Cast a `count(*)` to `::int` where it is read.
- **Every `pg` pool is made by `createPool`** (`db.ts`): without its `error` listener, an idle connection dying takes the process down.
- `users.email` is stored `lower(btrim(...))`, folded in SQL on every write and lookup.
- `stations`: areas are reduced to their centroid under a **negated id**. `near_route` = a route within 250m (see "Routes").
- `railway_routes.usage_type` (Europe; Japan splits on JR / non-JR instead, see `usageLabels`). Decide in this order:
  1. **2 Special** (drawn dashed): ordinary track (a main line, a state branch line, freight, an industrial railway) that passenger trains run over only now and then: diversions, pilgrimages, one-off enthusiast rides on an obscure line (Nučice → Lomy Mořina, Netolice → Dívčice). Freight or no freight doesn't decide it.
  2. **1 Heritage & tourist** (drawn dotted): a line given over to tourist traffic, with a heritage or tourist operation running on it regularly, whoever owns the track (Korneuburg → Ernstbrunn, the steam trains Tarnów → Żabno). Museum, forest and park railways are this. It wins over step 3: a line run as a tourist attraction is 1 even where it leads to a village and runs every day (the Rittner Bahn, Maria Himmelfahrt → Klobenstein).
  3. Otherwise ask what is at the far end. A village, town or resort that people live in or stay at, which the line is a way into, is **0 Regular**, rack line or not (Štrba → Štrbské Pleso, Starý Smokovec, Wengen, Zermatt). Only a summit, viewpoint, lake pier, cave, or a single hut or hotel at the top is **1** (Hochschneeberg, Schafbergspitze, Zugspitze). A line doing both is split at the last village. Switzerland's Rigi, Wengen → Kleine Scheidegg → Grindelwald, Jungfraujoch, Les Pléiades, Col de Bretaye, Rochers-de-Naye, Gornergrat, Monte Generoso, Pilatus, Schynige Platte and Brienzer Rothorn are **0** all the same, as their trains run by the timetable every day of a long season or all year.

  Being in the national timetable doesn't decide it (Switzerland lists its summit railways). Running only in summer leans to 1, and running all year with trains for locals, commuters or school leans to 0, but neither decides alone: a regular train extended in summer is 0 (Koidula → Piusa). Service character and kind of service go in `usage_tags` (free-form). 1 and 2 are left out of stats and planner unless the region counts them as ordinary (`ordinaryUsageTypes`).
- `line_class` ('highspeed' | 'main' | 'branch') is classified on create/edit by a length-weighted majority of the parts; the admin can override. The countries of a route's ends come from `countriesAt` (`countryBoundaries.ts`), OSM's borders first: country-coder's generalized ones put border stations on the wrong side. The Vatican counts as Italy there.
- **Ownership is in the schema**: the FKs into trips and journeys are composite with `user_id`.
- `user_preferences.selected_countries`: every write goes through `updateSelectedCountriesForUser` → `normalizeCountryCodes`.
- `admin_notes.note_type`: only `Usage` is public. `UsageInternal` is an admin draft, promoted to `Usage` to publish. `UsageAI` is the AI's note on track it gave no route, written by `ai-routes/tools/lab` and read-only in the app (`isEditableNoteType`).
- **A new table holding user data needs `ON DELETE CASCADE` on its `users` FK** (or it blocks account deletion) and a place in the route data backup (`serverData.ts`).

## Routes and their invariants

- A route is two exact click points on railway parts; its geometry is the path between them. Recalculation after an OSM update reuses the points.
- **`mergeLinearChain`** (`coordinateUtils.ts`) joins the path's parts **only at their first/last coordinates**, **in path order**; it must never work the order out itself.
- **Invalid** = no path, off-network, or a >0.1km AND >1% length mismatch → `is_valid=false` + `error_message`. **An invalid route is never recalculated**: it is the admin's to resolve by hand, with a re-pick, closing it or marking it under repair. The admin can also mark a valid, open route invalid. There is no "mark valid": only a re-pick makes a route valid again, or the approval of an AI entry. The rule is `lengthMismatchError` (`lineLength.ts`).
- **An AI entry** (`aiEntry.ts`) is a route the AI entered and the admin hasn't approved: invalid, with `error_message` = `AI_ENTRY`, and not public. `approveAiEntry` finds the path again from the stored points and refuses a changed length, so it amounts to a re-pick. A closed entry keeps its line. One whose track is broken in OSM is approved as under repair, still invalid; the AI enters it as **incomplete track** (`hidden`) as well, since part of its line is made up. `ai_note` is admin-only and read-only in the app: read it from `api/admin/routes/ai-notes`, never from the public route details.
- **`is_public`** (generated, `02-vector-tiles.sql`) is false for a **hidden** route ("Incomplete track" in the app: part of its line is made up, as the track is missing in OSM) and for an unapproved AI entry. `hidden` goes only with `under_repair` (CHECK), and is cleared with it by whatever makes the route valid. A line not worth showing gets a note, not a hidden route. Everything public reads by it, and **a new public read of the network must too.** Only the lookups by id (`routeMetadataByIds`, `trackIdsInRegion`) return hidden routes, for the rides logged on them, and never an AI entry, on which no ride can be logged (`assertNoAiEntry`). The admin map gets the rest through `with_hidden=1` on the tile and `api/admin/routes/hidden-details`. A ride already logged on a hidden route stays in its journey, but is drawn and counted nowhere.
- **`under_repair` and `osm_error` never outlive invalidity**, and never go together (`RouteBreakage`, `aiEntry.ts`). `under_repair`: works broke the track in OSM. `osm_error`: the trains run, and OSM lacks the track they use, so the route is shown to users as any other, and the admin list's "OSM error" filter is the worklist of what to correct in OSM. Both are refused on a valid route. The two paths that make a route valid, the re-pick and the approval of an AI entry (`adminRouteActions`), clear them. `under_repair` can't be taken off a hidden route, except by marking it an OSM error, which shows it.
- **A closed route** (`closed`; **"Inactive" everywhere in the app**) is one no train can be ridden on now, for whatever reason: dismantled, out of use, waiting for works to end, or out of reach. It is kept for the rides logged on it. It is **never recalculated**, so its geometry and validity stay frozen until it is reopened, which recalculates it if it was valid (`findReopenedLine`, `adminRouteActions.ts`), never `under_repair` or `osm_error` (CHECK), and in no "Invalid" worklist. It is left out of **progress** on both sides (`progressQueries.ts`, `dataAccess.ts`), ridden km included. The **user map draws it only to someone who rode it**, or under "All inactive lines" (`showClosed`), and the **planner rides it only under that same switch** (`includeClosed`). `near_route` still counts it, so its stations stay findable for logging a past trip.
- **Station proximity** (`stationProximity.ts`): `near_route` gates the user map's stations, `searchStations` and `inspectPath`'s name lookup. **Every write that moves route geometry, hides a route or approves an entry must refresh it**: `refreshAllStationProximity` after a bulk pass, `refreshStationProximityFor` for one route. Call `getStationsNearRoute` **before** an edit or delete, since afterwards the stations that lost their last route can't be found.
- **Duplicating a route clones every user's logs, on purpose** (`duplicateRailwayRoute`). Duplication exists to split A–C into A–B and B–C, and everyone who rode A–C rode both. A duplicate left un-split double-counts.
- **Scenic lines** are their own table, recalculated like routes, but used for highlighting alone: nothing is logged against them or derived from them. **A scenic line never backtracks**: every search for one uses `avoidBacktracking` (`findAdminPath`).
- Every stored `length_km` and the admin preview use one expression, `lineLengthKmSql` (`lineLength.ts`).

## Route labels (From/To, line names)

- **Name routes by From → To** (with the line name in Japan) whenever you report them, never by bare `track_id`: the admin searches by from/to.
- **From and To are interchangeable** (the UI shows "from ↔ to"). The rule for naming is the west end first, north first where neither is further west, with exceptions such as short branch lines, by feel. Which end of the geometry a label sits at is never an error: check a label against the stations near _either_ endpoint, and flag only one that matches neither.
- A point that is not a station is `<Place> [junction]`, or `[north junction]`, `[east junction]`, `[central junction]`… where a place has several (then all of them, never a plain `[junction]` beside one with a direction). **One point has one name** across every route that ends there.
- **Europe** keeps the local spelling with its diacritics (Starołęka, Zemitāni, Vácrátót); the OSM station name is the reference. A shortened form is fine ("Rīga" for Rīgas Centrālā stacija).
- **Japan** keeps each operator's own English spelling (hyphen or space, "-mae" or "-Mae", Onsen forms, n or m before b/m/p) and only adds macrons, because operators romanize differently even on their signs. Don't report those differences. Do report real typos, wrong pastes, labels that don't match the endpoints, and a missing macron. Same-named stations far apart (Fukushima, Ōmiya…) are different stations, and so are two operators' stations side by side (Meitetsu Nagoya, Kintetsu-Nagoya).
- An endpoint with no OSM station nearby is usually a station missing from OSM (Alūksne, Olecko, underground stations in Japan), not a wrong label.
- **The route audit** is the `route-audit` skill, for Japan's routes, made by hand. It covers **valid routes only**, as the admin asked. Findings the admin has accepted are in `ROUTE_DATA_AUDIT.md`: don't report them again. Europe's routes are audited as the AI makes them (`ai-routes/BRIEF.md`).

## Regions (`src/lib/shared/regions.ts`)

Europe and Japan are two views of one backend. A region is a **bounding box**: the map's `maxBounds`, and the filter in every query that must not leak the other network. Filter always through `regionContainsSql(region, point)` with a **point** column, never a line. There is no `region` column. A journey belongs to a region when it logged a route there, a trip when any of its journeys did; one with no routes yet belongs to every region.

**Per-region flags keep the differences declarative. Never write `region.id === "japan"`.** Each is documented where it is declared. Beyond that:

- **`hasRouteNames`** (Japan): a route can be on several lines (`other_names`, "Also part of"), ridden and counted once. `name` is the line it is called by, the admin's choice and never derived. Line membership always goes through `lineMembership.ts`, **never `name` alone**. Parallel _tracks_ of different kinds stay separate routes. Lines and stations are searched in one call (`searchMapByName`).
- **`requiresUsageTags`** (Europe): the server decides it from the route's start point (`usageTagsRequiredAt`), never from the client's region.
- **`usageLabels`**: everything user-facing goes through `regionUsageLabel` / `regionUsageOptions` / `regionUsagePluralLabel`.
- **`ordinaryUsageTypes`**: Europe `[0]`, Japan `[0, 2]`, Heritage never. It drives progress, Map & Stats, the planner and the Special layer's default.

**A server action taking a region checks it first** with `assertRegionId`, inside `asUser`/`asAdmin` where there is one: an unknown id fails deep in `regionContainsSql` otherwise. The HTTP API does the same through `requireRegion`.

The selected region lives in a cookie (`REGION_COOKIE`), read by server components for a correct first paint. **Switching clears everything picked in the old region**, except a saved journey being edited in the Route Logger, which is a draft.

## Progress and partial rides

- A route counts as **completed** if it was logged with `partial=false` in any journey, **or if its partial stretches add up to the whole line**. The country filter requires BOTH endpoints in the selected list. Only `ordinaryUsageTypes` count, and never a closed route.
- **"Ridden whole" is one rule in two implementations**: SQL `user_fully_ridden_routes`, and `isRouteFullyRidden` (`shared/routeCoverage.ts`) for localStorage users. Change both together, and run `tests/routeCoverage.sql.test.ts`.
- **A partial ride is a fraction range** (`covered_start`/`covered_end`, `ST_LineLocatePoint` space). **A ride is partial exactly when it carries its range** (CHECK); there is no "partial, extent unknown". Every write goes through `loggedRide` (`shared/routeCoverage.ts`), which logs a `partial` without a usable range whole (the HTTP API refuses it with a 400 instead). Two things produce a range: the Journey Planner, and on the web map two Shift+clicks on a line, or "Part of this line" in its touch sheet (`shared/routeStops.ts`). Rows for one route are never merged, and the cut geometry (`getCoveredStretches`) is **never simplified**.
- A re-pick carries partial rides over (`reprojectCoveredRanges`), and logs whole one it can't place; the geometry editor warns before that.

## Auth and security

- Email/password + bcrypt + session cookie. Anonymous users get localStorage (`localStorage.ts`, imported as `localStore`) behind `dataAccess.ts`, migrated on login (`migrationActions.ts`).
- **A signed token is not enough; the account has to agree.** `authTokens.ts` only reads tokens; `verifyToken` (`sessionQueries.ts`, `currentAccountIdSql`) refuses one issued before `tokens_valid_after` or whose user is gone. **Anything that sets a password must set `tokens_valid_after` beside it**, always from `tokenClockNow()`, never Postgres `now()`: the dev database's VM clock can run ahead and refuse the token minted right after.
- **The web session slides**: `POST /api/session` renews the cookie (`useSessionKeepAlive`). **A renewal goes through `verifySession` first**, or a fresh token would outlive a password change.
- **A password check is capped and costs the same on every path.** An unknown email compares against `ABSENT_USER_HASH`. `rateLimit.ts` counts every attempt, successes included, on both transports, keyed on the **client address only, never the email**: the rightmost `X-Forwarded-For` hop, never `X-Real-IP`.
- **Admin = user_id 1** (reserved, can't be deleted). Every admin server action is `return asAdmin(async () => …)` (`authHelpers.ts`).

## Two transports, one set of queries

User-scoped queries live in plain server-only modules taking a `userId` (`progressQueries.ts`, `journeyQueries.ts`, `tripQueries.ts`, `preferencesQueries.ts`, plus the user-less `routeQueries.ts`, `authQueries.ts`, `routePathFinder.ts`). Thin callers resolve who is asking and delegate:

| Caller                       | Who is asking                                       | Client side         |
| ---------------------------- | --------------------------------------------------- | ------------------- |
| `*Actions.ts`                | session, for writes                                 |                     |
| `src/app/api/me`             | session, GET reads                                  | `sessionReads.ts`   |
| `src/app/api/admin`          | the admin's session, GET reads, each an `adminRead` | `adminReads.ts`     |
| `src/app/api/public`         | nobody; never reads the cookie                      | `publicReads.ts`    |
| `src/app/api/shared/<token>` | share token, re-resolved on every call              | `sharedMapReads.ts` |
| `src/app/api/v1`             | bearer; the native app only (`API.md`)              | `mobile/`           |

- **Page reads are GET route handlers, not server actions**: Next runs a client's server actions one at a time, so reads as actions queue behind each other. Writes stay actions, and so does the admin route preview.
- Session reads go through `lib/api/webSession.ts` (`requireSessionUser`, `sessionJson`) and `apiHandler`. Answers that are the same for everyone and change only with the routes go through `routesCachedJson` (`lib/api/routesCache.ts`).
- **A route handler never imports a `"use server"` module, and a query taking a user id is never exported from one**: every export of a `"use server"` file is a client-callable endpoint. Where a needed query sits inside an action, lift it out. Shared input checks for the admin actions live in `adminValidation.ts` for the same reason.
- **Errors**: queries throw `ValidationError` (→ 400), `NotFoundError` (→ 404) or `RateLimitError` (→ 429) from `errors.ts`; anything else is an opaque 500. A production build replaces the message of anything thrown out of a server function, so actions _return_ `{ error }` (`asActionResult`, applied by `asUser` / `asAdmin`), and the client re-throws with `unwrap` and shows it through `actionErrorMessage(error, fallback)`. A Biome GritQL plugin (`biome-plugins/unwrapActions.grit`) requires the `unwrap`. When editing the plugin, look imports up with `$program <: JsModule(items=$items)`, never `$program <: contains` (lint goes from 2s to 19s).
- `/api/v1`: a handler never reads the cookie, and `region` is explicit everywhere and **never defaults**.

## Vector tiles and sharing

Martin (port 3001) serves the tiles. `stations_tile` is every station (admin map), `public_stations_tile` the `near_route` ones (user map).

- **Nothing Martin publishes may depend on who is asking**: it answers anyone, with no session in sight. So `admin_notes_tile` is kept out of it, and `api/tiles/admin_notes/...` checks the admin session on every tile. That handler answers **uncompressed** (`mvtResponse`): Caddy compresses, and Next strips a handler's own `Content-Encoding`.
- **The user maps' route tiles are cached for a year under a version** (`routesTileVersion.ts`): `railway_routes_tile_versioned`, with `v=<version>`. **Never send it a `v` that doesn't come from `routesTileVersion.ts`.** A new helper called by `railway_routes_tile` goes into `ROUTES_TILE_INPUTS_SQL`. The ticked countries are a layer filter, never in the URL. The admin map and old native builds use the uncached `railway_routes_tile`, so it stays published.
- **The route tile carries no text and no rides.** Clients read the text by `track_id` (web: `GET /api/route-details`; native: `POST /api/v1/routes/metadata`), fetch the owner's rides once as a list and lay them over the tile by feature id (`shared/map/routeRides.ts`). **A refused read of the rides hides the routes**, never draws them uncoloured, which would pass for an unridden map.
- **Public map sharing** (`/shared/<token>?view=<region>`): the token never changes, and `public_map_enabled` alone grants access. Every public read re-resolves the token through `sharedMapOwnerIdSql`, so switching sharing off stops an open map's next read.

## Conventions

- **Journey dates** always go through `formatDateOnly` / `formatDateOnlyRange` (`shared/getUntimezonedDateStr.ts`). Never `new Date("YYYY-MM-DD")`, which is UTC midnight and prints the day before west of UTC.
- **Search folding**: `foldForSearch` (`searchText.ts`) drops case, diacritics and separators exactly as SQL `search_key` does. `foldAccents` keeps separators, for the usage tags, where "1-2x" is not "12x".
- **Distance in SQL**: never `ST_DWithin` on a `::geography` cast. Use `withinMetersSql` (`mercatorDistance.ts`).
- **No `["all", ...]` in a data-driven paint expression**, in either app: MapLibre Native crashes on it (`src/lib/shared/map/CLAUDE.md`).
- **`public/sw.js` caches no HTML and no data**, only `/_next/static/` and `/maplibre/`, and is registered in production only. `theme-color` is written by `THEME_INIT_SCRIPT`, not by Next's metadata, because the scheme is a setting.

@AGENTS.md
