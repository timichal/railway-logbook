# Journey planner

`src/lib/routePathFinder.ts` is the flow and the reads. This folder holds the network model (`routeGraph.ts`) and its cache (`routeGraphCache.ts`), the search (`routeSearch.ts`), the turns at a junction (`turnarounds.ts`), each station's routes (`stations.ts`) and the travelled stretches (`routeVisits.ts`). The modules carry the reasoning behind each invariant below. `npm run inspectPath` runs it from the CLI, and `tests/planner.test.ts` covers the search and trims.

The planner searches over **whole routes**, not OSM parts: Dijkstra over `(track_id, exit endpoint)`, cost = `length_km × line_class multiplier` + gap penalty.

- A route is entered at its **nearer** endpoint, not the first one within tolerance, and left at the other.
- The terminal routes are costed for the stretch travelled, so the search keeps the cheapest finish and runs until nothing queued can beat it. An end route is never travelled through.
- `GAP_PENALTY_PER_KM` charges the gap at each connection, so the search can't skip a junction complex's short connectors. In `inspectPath`'s output, gaps of tens of metres are normal; hundreds mean something was skipped.
- The graph is cached on `routesFingerprint`, a counter a trigger moves with every write to `railway_routes`, not on `updated_at`.
- **Boarding or leaving a route costs the walk past the nearest matched route** (`accessCosts`), at the journey's start and end only. A via is priced by `changeCosts` alone, which already charges the gap between lines: charging the arrival there too would count a change's walk twice. Don't narrow the station tolerance instead: a big station's platforms spread over hundreds of metres.
- **A plan never turns round at a `[junction]`**: a leg that doubles back at a point both routes' labels call a junction is split at the station further on, the one the junction is named after or else the next (`turnarounds.ts`, at most 10 km), which goes into the form as a via (`addedVias`). So a line may be split at the junction alone, without a second split at its station (`ai-routes/BRIEF.md`).
- Every route is trimmed to the stretch travelled (`planVisits` → `planTrims` → `cutTravelledStretches`). The endpoints travelled come from the search (`SearchResult.sides`) and are never inferred.
- A route the plan covers in part arrives in the Route Logger marked `partial`, with its stretch. The only other source of a partial ride is a stretch picked on the web map (`shared/routeStops.ts`).
