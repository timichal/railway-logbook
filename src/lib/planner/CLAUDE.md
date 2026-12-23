# Journey planner

`src/lib/routePathFinder.ts` is the flow and the reads. This folder holds the network model (`routeGraph.ts`) and its cache (`routeGraphCache.ts`), the search (`routeSearch.ts`), each station's routes (`stations.ts`) and the travelled stretches (`routeVisits.ts`). The modules carry the reasoning behind each invariant below. `npm run inspectPath` runs it from the CLI, and `tests/planner.test.ts` covers the search and trims.

The planner searches over **whole routes**, not OSM parts: Dijkstra over `(track_id, exit endpoint)`, cost = `length_km × line_class multiplier` + gap penalty.

- A route is entered at its **nearer** endpoint, not the first one within tolerance, and left at the other.
- The terminal routes are costed for the stretch travelled, so the search keeps the cheapest finish and runs until nothing queued can beat it. An end route is never travelled through.
- `GAP_PENALTY_PER_KM` charges the gap at each connection, so the search can't skip a junction complex's short connectors. In `inspectPath`'s output, gaps of tens of metres are normal; hundreds mean something was skipped.
- The graph is cached on `routesFingerprint`, a counter a trigger moves with every write to `railway_routes`, not on `updated_at`.
- **Boarding or leaving a route costs the walk past the nearest matched route** (`accessCosts`), at the journey's start and end only. A via is priced by `changeCosts` alone, which already charges the gap between lines: charging the arrival there too would count a change's walk twice. Don't narrow the station tolerance instead: a big station's platforms spread over hundreds of metres.
- Every route is trimmed to the stretch travelled (`planVisits` → `planTrims` → `cutTravelledStretches`). The endpoints travelled come from the search (`SearchResult.sides`) and are never inferred.
- The planner is the only way to log a partial ride: a route it covers in part arrives in the Route Logger marked `partial`, with its stretch.
