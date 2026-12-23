# Map: what it draws (both apps)

This folder is shared with the native app, so a decision about what the map draws is made once here. The web map's own notes are in `src/lib/map/CLAUDE.md`.

## Styling

- `style.ts` is the **single source of truth** for colours, widths and opacities. Route colour = visit status × line_class.
- **Visit status is the map owner's rides, by feature id** (`routeRides.ts`), as a `match` on `["id"]` in the style. A `match` may not have an empty label list, so an empty status is left out.
- Route layer ids come from `layers.ts`. Never write them out anywhere else.
- **The colour expression: no `["all", ...]` in data-driven paint.** MapLibre Native's React binding crashes (`std::bad_alloc`, with no JS error) converting a `case` with an `all` condition beside another branch. Write nested single-condition `case`s and use `match` for a value fan-out (`utils/userRouteStyling.ts`, `lineClassColorExpression`). The admin map follows the same rule, though only the web draws it.
- **No constant filter (`false`, `true`) on a layer**: the iOS binding turns it into a predicate like `0 == 1`, which MapLibre Native refuses ("Invalid predicate"). Match nothing with a comparison no feature passes (`usage_type == -1`, as `usageTypeFilter([])` does).
- **Scenic lines** (`createScenicLinesLayer`): a translucent band under the route lines, never smoothed (Chaikin pulled it off the track).
- **The country filter is a layer filter, in both apps** (`countryFilter`), so the route tile's URL never carries the ticked countries. Highlights don't take it, so a journey, trip or plan shows whole. `railway_routes_tile` still accepts `selected_countries` for old native builds.
- Each usage type has its own line layer, because `line-dasharray` isn't data-driven.
- **Closed routes** are filtered on the client (`closedRoutesFilter`), since the tile carries no rides. `OPEN_ROUTES_FILTER` is the one place the `closed` property is read. The user configs carry the switch-off default, so nothing flashes.
- Dark mode: the layers chosen to stand out against the basemap follow the scheme (stations, the user map's visit states). The admin map keeps the light palette. Popup badges carry a `dark` pair.
- Zoom ranges: `ZOOM_RANGES` in `zoomRanges.ts`. Its header lists what else must match.
- **The route tile carries no text and no rides**, only what the layers style and filter by. Don't add text back to `railway_routes_tile`: it was over half of a low-zoom tile's bytes and time.
- Tile URL templates (`tileSources.ts`) take the tile host as an argument, and build query strings by hand, for RN. Martin caches the versioned route tile under the raw query string, so its URL carries `v` alone.

## Basemap (`basemap.ts`)

- OpenFreeMap `liberty` (`dark` in dark mode), vector so that the labels can be rewritten to Latin script (`latinizeLabels`). The other transforms are each explained in the file; both apps take the stack from `basemapLayers`.
- The style is fetched **before** the map is created (`loadBasemapStyle`, memoised); null means the OSM raster fallback. Never call `setStyle` later, because it discards our layers. Never mutate the memoised layer objects.
- **Station labels are ours** (`createStationLabelsLayer`). Keep the halo translucent.
- **`text-font` must name exactly one font.** MapLibre joins the array into one glyph URL, which OpenFreeMap 404s, and the text silently falls back to a system font.

## Highlights and overlays

- Selection colours: Route Logger orange `#ff6b35`, Journey Planner gold `#FFD700`, My Trips orange.
- A highlight set is split by usage type (`highlightLayers.ts`) and reuses the base layer's width and dash, with a translucent solid casing underneath the non-regular ones, which is also their hit area. Highlights ignore the layer switches.
- Routes covered only in part get their overlay from a per-set `<baseId>_partial` GeoJSON source rather than the tile. Empty it with `setData`, never remove it. A stretch carries only the route id: a tap is hit-tested through `PARTIAL_HIGHLIGHT_LAYER_IDS` and the route is read from the tile.
- **Ridden stretches** (`coverageLayer.ts`) are drawn green over the route, repeating the route layers' usage and country filters.
- **Never `simplify` an overlay**: the stretches are drawn over the route's own line.

## Layer prefs (`layerPrefs.ts`)

Heritage, closed and scenic are one value for every region; the Special and Regular switches are stored per region. `switchableUsageTypes` decides which switches a region has.
