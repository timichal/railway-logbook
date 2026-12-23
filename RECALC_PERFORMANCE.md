# Route recalculation performance

Read this before changing `verifyRouteData.ts` or, beside it in `scripts/lib/`, `railwayPathFinder.ts`, `partNetwork.ts`, `partCatalog.ts` or `partGeometry.ts` for performance reasons. The work is **done**. This is what must not be broken, what was tried and gained nothing, and how to check a change. How each piece works is in the code's comments; the full history of measurements is in this file's git history (before 2026-12-23).

## Where a deploy's time goes

The server's deploy of 2026-11-16 (2 vCPU, 2932 routes, one day of diffs), ~27 min in all:

| Step                            | Time                    |
| ------------------------------- | ----------------------- |
| prepare 1: check, 54 updates    | 12m 23s                 |
| prepare 2: merge                | 43s                     |
| prepare 3: export and prune     | 2m 2s                   |
| import 1: load                  | 3m 49s                  |
| import 2: catalog / part-routes | 47s / 71s, side by side |
| import 2: recalculation         | 7.9 min                 |
| import 3: station proximity     | 9s                      |

Two days earlier it took ~2 h, ~97 min of it prepare's step 1, which then rewrote every raw extract on each update. A run that rebases them all costs about that again.

What bounds the recalculation differs by machine. **On the server it is the CPUs**: the part queries are all buffer hits, and 2 workers are as fast as 4, hence at most one worker per CPU. **On the dev machine it is the one JS thread** the workers share. The search itself is negligible (4s summed over 2552 routes): the time is in getting parts out of Postgres and building them.

## What must hold

- **The `UPDATE`s stay autocommitted, one per route.** A transaction around the run would hold row locks on `railway_routes` for the length of the import.
- **A thrown error stops the run.** Failing to find a path is an outcome (null); an exception means the database is unhappy. It was once caught, and a dropped connection was written into the route as `is_valid = FALSE`, which a recalculation then never rechecks.
- **Workers need a `Pool`** (`createRecalcPool`), as node-pg serialises queries on one connection.
- **Silence the finder with `{ quiet: true }`**, never by swapping out `console.log` around it: with two searches in flight that silences logging for good.
- **Keep the order of the parts** (text order, `id::TEXT`): it decides which of two equally short end-part combinations wins.
- **Keep the catalog compact.** Held as `RailwayPart`s, the 1.5M parts took 1.7GB of heap, on a 4GB server.
- **The heap limit has to reach the script**: `node --max-old-space-size=1536 --import tsx script.ts`. Through tsx's CLI, which runs the script in a child process, it never applies.

## Do not shrink the buffer

Tempting, and wrong. The `[50000, 100000, 222000]` ladder in `findPathFromCoordinates` only escalates when **no path is found**. A tighter first pass that happens to find a _longer_ path, because the true shortest one left the loaded area, returns that path instead, which then trips the length check in `verifyRouteData` and marks a perfectly good route invalid. Silent false invalidations are much worse than a slow import. If the buffer is ever revisited, escalation would have to trigger on a length mismatch too, not just on failure.

## Tried and dropped

- **Skipping the routes with no changed part within their 50km load** (2026-11-16). Even few edits reach most routes: Switzerland's 35 changed parts in 5 days touched 77% of its routes, Czechia's 232 touched 82%, Japan's 91 touched 61%. At weekly deploys it would spare at most a quarter of the recalculation, not worth a second way for a route to end up with stale geometry.
- **Folding the length query into the `UPDATE`** (2026-11-16). The two look like the largest share of a run (137s summed), but Postgres spends about a second on them: the rest is replies waiting their turn on the JS thread. Folded, the wait only moved to the round trip left, and the run took as long.
- **More workers.** Before the part catalog, on 16 cores: 170 ms/route at 2 workers, 157 at 4, 155 at 8.

## Measuring

`npm run verifyRouteData` runs the recalculation alone. Under each summary it prints the time summed over the workers per phase and how busy the JS thread was. The time awaited overlaps the other workers' JS, so it overstates Postgres. Treat single runs as rough: repeated runs on one box varied by well over a minute. `npm run inspectPath` exercises the journey planner, not this pathfinder.

## Regression check

A change here must leave the _same_ routes valid and invalid, with the same geometry.

- **Enough for most changes**: take the previous finder out of git and run both back to back through `findPathFromCoordinates`, comparing the `PathResult`s as JSON, with no writes. Over all routes if possible. A sample must hold the routes that reach the changed code: for the backtracking search, those with `has_backtracking`, plus the longest few.
- **A full pair of runs**: compare `is_valid`, `error_message`, `length_km` to three decimals, `has_backtracking` and `md5(ST_AsBinary(geometry))` per `track_id`. Both runs must start from the same table, so copy it first and restore it in between: recalculation writes `length_km`, which the length check compares against. After a restore, run `refreshAllStationProximity`.
