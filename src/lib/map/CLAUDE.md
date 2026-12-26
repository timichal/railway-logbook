# Map: the web app's

What the map draws is decided in `src/lib/shared/map/` (see its CLAUDE.md). This folder is the web map's alone. `index.ts` binds the tile hosts from `window.location` at module load, so never import it from RN.

## Map lifecycle

- The map is built once per region and colour scheme, never rebuilt for a refresh. Refresh a source's tiles with `setTiles` on the existing source (`useSourceTileRefresh`). Never remove and re-add the layers: they would land above the station labels and lose their state.
- **MapLibre is a chunk of its own** (`maplibre.ts`), so the sidebar renders without waiting for it. Import `maplibre-gl` for types only (`import type`); code that runs once a map exists takes the module from `mapLibre()`.
- **Clear a highlight by filtering its layers to nothing, never by removing them** (`syncHighlightOverlay`). MapLibre keeps parsed tile features per layer id, so a re-added layer flashes the old ones.
- `useCoverageOverlay`: sync as soon as the data arrives. Don't gate on `isStyleLoaded()`.
- The owner's rides (`useRouteRides`) restyle the route lines in place, and `useLayerFilters` hides every route layer while the rides are null.
- **The map shows only the open sidebar tab's highlights** (`TAB_HIGHLIGHT_KIND`). Map clicks act only in the Route Logger tab, on its routes: the new journey's selection, or the saved journey it is editing (`updateLoggerRoutes` in `RailwayMap`).

## Opening something flies to it

`{ fit: true }`, the fourth argument of `HighlightRoutesFn`, uses a bbox from the server limited to the region, read in the same query as the routes (`routeBoxSql` + `unionBounds`; local journeys use `getRoutesBounds`). The fit happens only on open, and any later highlight or camera move drops a pending fit, except the `sheetPadding` jump.

## Popups

- **Popups are raw HTML** (`setHTML`). Every interpolated value goes through `escapeHtml()` and every URL through `safeHref()` (`utils/tooltipFormatting.ts`): station names come from OSM, i.e. from third parties.
- Popup inline styles read `var(--color-…)`, since no stylesheet can reach them. Badges are written as a light fallback, then CSS `light-dark()`.
- Hover: `interactions/mapHover.ts`, registered per layer with `hover.layer(id, { buildBody, click })`. `click` must say what the click handlers do there. Never drive a popup from `mouseenter`/`mouseleave`, which fire once per layer, not per feature.
- Every hit test of both maps' click handlers is in `featuresAt.ts` (`ROUTE_HIT_LAYERS`).

## Touch interactions (`interactions/userMapInteractions.ts`)

- **A map click never inherits `partial`**: it selects with `partial: null`. A station wins over the route under it.
- **Shift+click picks one end of a stretch**, and no other click handler acts on it (`picksStretch`), so a station doesn't win then. The first click keeps every route under it and the second settles which was meant, the one under both (`shared/routeStops.ts`): at a junction one click can't say. Ends snap to a station by the line or to the route's own end. By touch, the route sheet's "Part of this line" starts it with that route alone, and the next tap on it ends it. MapLibre swallows a Shift+click as an empty box zoom, so `handleShiftUp` calls that off first.
- **Touch gets a sheet, not a hover popup**, decided per interaction by `lastPointerWasTouch`, not by screen width. A tap opens the feature's sheet with buttons instead of acting.
- `sheetTookThisClick` is consulted first by every click handler. MapLibre's `closeOnClick` stays off.
- `useUserMapInteractions` attaches the handlers **once per map** and reads the callbacks through `useEffectEvent`. A sheet therefore outlives callback changes, so its button asks `routeTapAction` again before acting.
- The shared map is read-only by calling `useUserMapInteractions` without `onRouteClick`.

## Line search highlight

In `hasRouteNames` regions, a picked line fits the map and is highlighted as a blue band drawn from its own GeoJSON (`getLineGeometry`, `useLineSearchHighlight`).
