# Pathfinder caveats

Known limits of the route pathfinder (`src/scripts/lib/railwayPathFinder.ts`), none of which any valid route runs into today. Nothing here is to be done unless a real route needs it; each entry says what would show it and what to do then.

## A reversal can lose to any detour, unless the route is marked

A path without backtracking wins **however much longer** it is (`findPath`). So a real reversal, a train turning back at a station, loses to any loop within the search buffer that avoids it. Cutting ways at junctions on import (2026-11) made that common, as a junction near the reversal opens some way round (Mělník–Mladá Boleslav 49km → 125km, Vilémov u Kadaně–Kaštice 12km → 70km, Ostrava střed–Karviná-Doly 21km → 48km). So a route marked `intended_backtracking` keeps the shortest path, reversal and all (`PathFinderOptions.intendedBacktracking`), in the recalculation and the admin preview alike; a new route is ticked before its points are picked. With it, all five such routes the cutting broke came back identical.

**Still open:** an unmarked route with a real reversal shows the detour, until it is marked (or split at the station). A cap on the alternative (+50% or +20km, whichever is larger) would cover it without the flag: the cases that needed the alternative were +5% / +8.4km (Olsztyn–Ełk) and +16% / +3km (Urakami–Kikitsu).

## A new junction loses to a path up to 1km longer

A turn at a junction the import made by cutting a way costs `CUT_JUNCTION_METERS` (1km), so where the original topology offers a path less than 1km longer, the preview takes it. **If one turns up:** lower the charge (the recalculation stayed identical for 3560 of 3590 routes at 1km; untried below), or split the way in OSM as before.

## Related backtracking limits

- When the search without backtracking finds a walk that passes a part twice (round a balloon loop), `findPath` falls back to the backtracking path without trying a longer simple one.
- Between click-point combinations (a click on a node matched to several parts), a shorter backtracking path still beats a clean one unless within 10m (`findBestCoordinatePath`), unlike the rule within one combination.

## New routes that should lie on other routes' track

A _new_ route's preview keeps off every other route's track (`avoidOtherRoutes`, ×1.5, so up to 50% longer). A Special route drawn over regular track (a diversion, a tourist run) or a tram-train therefore can't be drawn on it. Re-picks and recalculation are fine, since a route's own track never counts against it.

**If one turns up:** a "Keep off other routes' track" checkbox in the New Route tab, on by default, passed through `AdminPathFor`. Limiting the penalty to routes of the same usage type would not do: 5682 (Abukuma Express, Special) must keep off 5684 (Tōhoku Main Line, Regular).
