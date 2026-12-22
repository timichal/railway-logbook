import type {
  CircleLayerSpecification,
  ExpressionSpecification,
  FilterSpecification,
  LineLayerSpecification,
  SymbolLayerSpecification,
} from "@maplibre/maplibre-gl-style-spec";
import { getNoteTypeColor, noteTypeOptions, type UsageType } from "../constants";
import type { ResolvedTheme } from "../theme/types";
import { BASEMAP_FONT_BOLD } from "./basemap";
import { CIRCLES, COLORS, DASHES, LABELS, OPACITIES, WIDTHS } from "./style";
import { ZOOM_RANGES } from "./zoomRanges";

/**
 * The features of the given usage types, as a filter. One expression for every layer
 * that follows the usage switches (the click buffer, the searched line), so its
 * shape — which MapLibre Native is particular about — is written once.
 *
 * None given matches nothing, as a comparison no feature passes (no usage type is
 * -1), never a bare `false`: a `match` needs at least one label, and the iOS binding
 * turns a constant filter into the predicate `0 == 1`, which MapLibre Native refuses
 * ("Invalid predicate").
 */
export function usageTypeFilter(usageTypes: readonly UsageType[]): FilterSpecification {
  if (usageTypes.length === 0) return ["==", ["get", "usage_type"], -1];
  return ["match", ["get", "usage_type"], [...usageTypes], true, false];
}

/**
 * The routes still running: not closed (railway_routes.closed). The one place the
 * tile's `closed` property is read by a filter, for the user map's and the admin
 * map's closed-route filters alike.
 */
export const OPEN_ROUTES_FILTER: ExpressionSpecification = ["!=", ["get", "closed"], true];

/**
 * Both ends in one of the countries: the user map's country filter, for its route
 * lines and their hit area, the scenic lines and the ridden stretches. Applied on
 * the client, so a country toggle needs no tile refresh and the route tile's URL
 * stays the same whatever is ticked. An empty list passes nothing.
 */
export function countryFilter(countries: readonly string[]): FilterSpecification {
  return [
    "all",
    ["in", ["get", "start_country"], ["literal", [...countries]]],
    ["in", ["get", "end_country"], ["literal", [...countries]]],
  ];
}

/** Both filters, where either may be absent (null: everything passes). */
export function bothFilters(
  a: FilterSpecification | null,
  b: FilterSpecification | null,
): FilterSpecification | null {
  if (a === null) return b;
  if (b === null) return a;
  return ["all", a, b] as FilterSpecification;
}

/**
 * One usage type's route line filter: that type, narrowed by `routesFilter`
 * where given (which closed routes show, and on the web user map which
 * countries: `userRoutesFilter`). Never null — a route line always
 * draws its own type alone.
 */
export function routeLineFilter(
  usageType: UsageType,
  routesFilter: FilterSpecification | null = null,
): FilterSpecification {
  return bothFilters(usageTypeFilter([usageType]), routesFilter) as FilterSpecification;
}

/**
 * Every layer the two clients draw over the basemap, as MapLibre layer
 * specifications.
 *
 * **Shared with the native app** (`@shared/map/layers`), which is why the types
 * come from `@maplibre/maplibre-gl-style-spec` rather than from `maplibre-gl`:
 * it is the package both `maplibre-gl`'s types and the React Native binding's
 * `<Layer>` props come from, so one spec object typechecks against either
 * renderer. Nothing here may import anything that reaches the DOM — the web
 * app's own entry point is `index.ts`, which re-exports all of this.
 */

export interface RailwayRoutesPaintConfig {
  colorExpression?: ExpressionSpecification;
  widthExpression?: ExpressionSpecification;
  opacityExpression?: ExpressionSpecification;
  defaultWidth?: number;
  defaultOpacity?: number;
}

export interface RouteLineConfig extends RailwayRoutesPaintConfig {
  /**
   * Shown from the start. Defaults to Regular only: the user map's switches reveal
   * Heritage and Special later (useLayerFilters); the maps that show them from the
   * start say so.
   */
  visible?: boolean;
  /**
   * Which of the type's routes are drawn (`routeLineFilter`): the closed ones each
   * map lets through, and on the web user map the selected countries. Omitted,
   * every route of the type.
   */
  routesFilter?: FilterSpecification | null;
  /**
   * The draw order within a tile (`line-sort-key`): on the user map, ridden over
   * unridden (`getUserRouteSortKeyExpression`). Omitted, the tile's own order.
   */
  sortKeyExpression?: ExpressionSpecification | number;
}

export interface RouteClickLayerConfig extends RailwayRoutesPaintConfig {
  filter?: FilterSpecification | null;
  /** Shown from the start (the default); hidden with the route lines it serves. */
  visible?: boolean;
}

/**
 * Helper: returns a MapLibre expression that picks a color based on line_class
 *
 * A `match` rather than a chain of `["==", ["get", "line_class"], ...]` cases:
 * one property read instead of three, and it is a shape MapLibre Native's
 * binding converts without trouble. See `userRouteStyling.ts` for why
 * that second point matters here.
 */
export function lineClassColorExpression(colors: {
  branch: string;
  main: string;
  highspeed: string;
}): ExpressionSpecification {
  return [
    "match",
    ["get", "line_class"],
    "highspeed",
    colors.highspeed,
    "main",
    colors.main,
    colors.branch,
  ] as ExpressionSpecification;
}

// ============================================================================
// LAYER CONFIGURATION FACTORIES
// ============================================================================

/**
 * How each usage type's route line is drawn. Each type is its own layer, drawing
 * that type alone, because line-dasharray can't be data-driven — and a solid line
 * under the dashed or dotted ones would fill their gaps. Heritage's zero-length
 * dashes need a round cap, or they render as nothing.
 */
const ROUTE_LINES: Record<
  UsageType,
  { id: string; dash?: readonly [number, number]; roundCap?: boolean }
> = {
  0: { id: "railway_routes" },
  1: { id: "railway_routes_heritage", dash: DASHES.heritage, roundCap: true },
  2: { id: "railway_routes_special", dash: DASHES.special },
};

/** The route line layer of one usage type. */
export const routeLineLayerId = (usageType: UsageType): string => ROUTE_LINES[usageType].id;

/**
 * The Regular route line: the layer whose presence means the route layers are
 * there, and the one overlays meant to lie under the routes are added before.
 */
export const REGULAR_ROUTE_LAYER_ID = routeLineLayerId(0);

/** The three route line layers. */
export const ROUTE_LINE_LAYERS = Object.values(ROUTE_LINES).map(({ id }) => id);

/** The invisible route hit area (`createRailwayRoutesClickLayer`). */
export const ROUTE_CLICK_LAYER_ID = "railway_routes_click";

/**
 * The route line of one usage type: Regular solid, Heritage dotted, Special dashed.
 * All three share the route source, and on the user map one colour and draw order
 * (the rides, `userRouteLayerConfigs`).
 */
export function createRouteLineLayer(
  usageType: UsageType,
  config: RouteLineConfig = {},
): LineLayerSpecification {
  const { id, dash, roundCap } = ROUTE_LINES[usageType];
  const {
    colorExpression,
    widthExpression,
    opacityExpression,
    defaultWidth = WIDTHS.fallback.route,
    defaultOpacity = OPACITIES.defaultRoute,
    visible = usageType === 0,
    routesFilter = null,
    sortKeyExpression,
  } = config;

  return {
    id,
    type: "line",
    source: "railway_routes",
    "source-layer": "railway_routes",
    minzoom: ZOOM_RANGES.railwayRoutes.min,
    layout: {
      visibility: visible ? "visible" : "none",
      ...(roundCap ? { "line-cap": "round" as const } : {}),
      ...(sortKeyExpression !== undefined ? { "line-sort-key": sortKeyExpression } : {}),
    },
    paint: {
      "line-color": colorExpression || lineClassColorExpression(COLORS.railwayRoutes.unvisited),
      "line-width": widthExpression || defaultWidth,
      "line-opacity": opacityExpression || defaultOpacity,
      ...(dash ? { "line-dasharray": [...dash] } : {}),
    },
    filter: routeLineFilter(usageType, routesFilter),
  };
}

/**
 * Invisible wide line layer used as a click/hover hit area for routes.
 * Sits underneath the visible railway_routes layer; queryRenderedFeatures
 * picks it up so thin visible lines stay easy to tap on touch screens.
 *
 * The native app has no equivalent and needs none: a press is delivered by the
 * source's own `onPress` with a 44×44pt hitbox, which is the same affordance
 * without a layer to pay for.
 */
export function createRailwayRoutesClickLayer(
  config: RouteClickLayerConfig = {},
): LineLayerSpecification {
  const {
    widthExpression,
    defaultWidth = WIDTHS.fallback.clickBuffer,
    filter,
    visible = true,
  } = config;

  const layer: LineLayerSpecification = {
    id: ROUTE_CLICK_LAYER_ID,
    type: "line",
    source: "railway_routes",
    "source-layer": "railway_routes",
    minzoom: ZOOM_RANGES.railwayRoutes.min,
    layout: { visibility: visible ? "visible" : "none" },
    paint: {
      "line-color": "#000000",
      "line-width": widthExpression || defaultWidth,
      "line-opacity": 0,
    },
  };

  if (filter !== undefined) {
    layer.filter = filter as FilterSpecification;
  }

  return layer;
}

/**
 * The width and soft edges of a highlighter band drawn under the routes — the scenic
 * lines, and the line picked in the search box, which is meant to read the same way.
 */
export function highlighterBandPaint(): {
  "line-width": ExpressionSpecification;
  "line-blur": number;
} {
  const w = WIDTHS.scenicLine;
  return {
    "line-width": ["interpolate", ["linear"], ["zoom"], 4, w.z4, 7, w.z7, 12, w.z12],
    "line-blur": w.blur,
  };
}

export const SCENIC_LINES_LAYER_ID = "scenic_lines";

export function scenicLineColor(theme: ResolvedTheme): string {
  return theme === "dark" ? COLORS.scenicLineDark : COLORS.scenicLine;
}

/**
 * Scenic lines: a translucent band under the routes (see `COLORS.scenicLine`), from their
 * own tile (`scenic_lines_tile`) — a scenic stretch is a piece of track, not a
 * route, and rarely starts or ends where one does. Drawn first, so every route
 * line sits on top of it.
 *
 * Hidden by default on the user map ("Scenic lines" toggle), shown on the admin
 * map, which passes its own colour and opacity (invalid grey, the selected line
 * solid orange).
 */
export function createScenicLinesLayer(
  options: {
    visible?: boolean;
    /** The user map's scheme, which picks the band's blue. */
    theme?: ResolvedTheme;
    colorExpression?: ExpressionSpecification;
    opacity?: ExpressionSpecification | number;
    filter?: FilterSpecification;
  } = {},
): LineLayerSpecification {
  const layer: LineLayerSpecification = {
    id: SCENIC_LINES_LAYER_ID,
    type: "line",
    source: "scenic_lines",
    "source-layer": "scenic_lines",
    minzoom: ZOOM_RANGES.scenicLines.min,
    layout: {
      visibility: options.visible ? "visible" : "none",
      // Butt, not round: where two scenic lines meet end to end, round caps
      // overlapped into a brighter disc on the translucent band.
      "line-cap": "butt",
      "line-join": "round",
    },
    paint: {
      "line-color": options.colorExpression ?? scenicLineColor(options.theme ?? "light"),
      ...highlighterBandPaint(),
      "line-opacity": options.opacity ?? OPACITIES.scenicLine,
    },
  };
  if (options.filter) layer.filter = options.filter;
  return layer;
}

/**
 * The dots and their names depend on the basemap under them rather than on the
 * data in them, so they take the scheme — as do the route colours (`routeColors`).
 * Notes and admin markers are drawn in a saturated colour that carries on either ground.
 */
function stationColors(theme: ResolvedTheme) {
  return theme === "dark" ? COLORS.stationsDark : COLORS.stations;
}

export function createStationsLayer(theme: ResolvedTheme = "light"): CircleLayerSpecification {
  const colors = stationColors(theme);
  return {
    id: "stations",
    type: "circle",
    source: "stations",
    "source-layer": "stations",
    minzoom: ZOOM_RANGES.stations.min,
    paint: {
      "circle-radius": CIRCLES.station.radius,
      "circle-color": colors.fill,
      "circle-stroke-color": colors.stroke,
      "circle-stroke-width": CIRCLES.station.strokeWidth,
      "circle-opacity": OPACITIES.stations,
    },
  };
}

/**
 * Station names, drawn from the same tile as the dots (see LABELS in style.ts).
 *
 * Styled after openstreetmap-carto's station labels - see LABELS.station in
 * style.ts for the carto rule each value comes from.
 */
export function createStationLabelsLayer(theme: ResolvedTheme = "light"): SymbolLayerSpecification {
  const colors = stationColors(theme);
  return {
    id: "station_labels",
    type: "symbol",
    source: "stations",
    "source-layer": "stations",
    minzoom: LABELS.station.minZoom,
    layout: {
      "text-field": ["get", "name"],
      // Carto's `@bold-fonts`, whose first entry is this. It must be the *only*
      // entry: MapLibre joins a text-font array with commas into one
      // `{fontstack}` path segment, so naming a fallback asks the glyph server
      // for "Noto Sans Bold,Noto Sans Regular" - a composite range OpenFreeMap
      // 404s, and a failed range means MapLibre draws the text with a local
      // system font instead. Which is exactly what a two-font stack here looked
      // like: not bold Noto at all.
      "text-font": [BASEMAP_FONT_BOLD],
      "text-size": [
        "step",
        ["zoom"],
        LABELS.station.size.base,
        LABELS.station.largeZoom,
        LABELS.station.size.large,
      ],
      "text-anchor": "top",
      "text-offset": [0, LABELS.station.offsetEm],
      "text-max-width": LABELS.station.maxWidthEm,
      "text-line-height": LABELS.station.lineHeight,
      // Drop labels that would collide rather than stacking them - a junction
      // complex has more station points than there is room for names.
      "text-allow-overlap": false,
      "text-padding": 2,
    },
    paint: {
      "text-color": colors.label,
      "text-halo-color": colors.labelHalo,
      "text-halo-width": LABELS.station.haloWidth,
    },
  };
}

export function createRailwayPartsLayer(): LineLayerSpecification {
  return {
    id: "railway_parts",
    type: "line",
    source: "railway_parts",
    "source-layer": "railway_parts",
    minzoom: ZOOM_RANGES.railwayParts.min,
    layout: {
      visibility: "visible",
    },
    paint: {
      "line-color": [
        "case",
        ["boolean", ["feature-state", "hover"], false],
        COLORS.railwayParts.hover,
        COLORS.railwayParts.default,
      ],
      "line-width": [
        "interpolate",
        ["linear"],
        ["zoom"],
        4,
        WIDTHS.railwayParts.z4,
        7,
        [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          WIDTHS.railwayParts.z7Hover,
          WIDTHS.railwayParts.z7,
        ],
      ],
      "line-opacity": OPACITIES.railwayParts,
    },
  };
}

export function createAdminNotesLayer(): CircleLayerSpecification {
  // Color by note_type, derived straight from noteTypeOptions so the map can
  // never drift from the badge colors used in the sidebar.
  // The tuple assertion is what lets this spread into a `match` expression:
  // noteTypeOptions is a non-empty const tuple, so there is always at least one
  // label/color pair, but TS can't infer that through flatMap.
  const labelColorPairs = noteTypeOptions.flatMap((opt) => [opt.id, opt.color]) as [
    string,
    string,
    ...string[],
  ];

  const colorByType: ExpressionSpecification = [
    "match",
    ["get", "note_type"],
    ...labelColorPairs,
    COLORS.adminNotes.fill, // `match` requires a fallback; no note should reach it
  ];

  return {
    id: "admin_notes",
    type: "circle",
    source: "admin_notes",
    "source-layer": "admin_notes",
    minzoom: ZOOM_RANGES.adminNotes.min,
    // The AI's notes outnumber the admin's, so they go under them
    layout: { "circle-sort-key": ["match", ["get", "note_type"], "UsageAI", 0, 1] },
    paint: {
      "circle-radius": [
        "match",
        ["get", "note_type"],
        "UsageAI",
        [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          CIRCLES.aiNote.hoverRadius,
          CIRCLES.aiNote.radius,
        ],
        [
          "case",
          ["boolean", ["feature-state", "hover"], false],
          CIRCLES.adminNote.hoverRadius,
          CIRCLES.adminNote.radius,
        ],
      ],
      "circle-color": [
        "case",
        ["boolean", ["feature-state", "hover"], false],
        COLORS.adminNotes.hover,
        colorByType,
      ],
      "circle-stroke-color": COLORS.adminNotes.stroke,
      "circle-stroke-width": CIRCLES.adminNote.strokeWidth,
      "circle-opacity": OPACITIES.adminNotes,
    },
  };
}

/**
 * Every route's start and end point on the admin map, clickable to reuse as a new
 * route's endpoint. Drawn from a GeoJSON source of the same id that the admin map
 * builds empty and fills once the endpoints have loaded.
 */
export function createRouteEndpointsLayer(): CircleLayerSpecification {
  return {
    id: "route-endpoints",
    type: "circle",
    source: "route-endpoints",
    paint: {
      "circle-radius": CIRCLES.routeEndpoint.radius,
      "circle-color": COLORS.adminMarkers.routeEndpoint,
      "circle-stroke-color": COLORS.adminMarkers.stroke,
      "circle-stroke-width": CIRCLES.routeEndpoint.strokeWidth,
      "circle-opacity": OPACITIES.routeEndpoint,
    },
  };
}

export const SCENIC_ENDPOINTS_LAYER_ID = "scenic-endpoints";

/**
 * Every scenic line's start and end point, as `createRouteEndpointsLayer` is for
 * routes: clickable to reuse as a new scenic line's point, since a click on the
 * band itself selects the line. Filled only in the admin's scenic mode.
 */
export function createScenicEndpointsLayer(): CircleLayerSpecification {
  return {
    id: SCENIC_ENDPOINTS_LAYER_ID,
    type: "circle",
    source: SCENIC_ENDPOINTS_LAYER_ID,
    paint: {
      "circle-radius": CIRCLES.routeEndpoint.radius,
      "circle-color": COLORS.adminMarkers.scenicEndpoint,
      "circle-stroke-color": COLORS.adminMarkers.stroke,
      "circle-stroke-width": CIRCLES.routeEndpoint.strokeWidth,
      "circle-opacity": OPACITIES.routeEndpoint,
    },
  };
}

export function createPublicNotesLayer(): CircleLayerSpecification {
  return {
    id: "public_notes",
    type: "circle",
    source: "public_notes",
    "source-layer": "public_notes",
    minzoom: ZOOM_RANGES.publicNotes.min,
    paint: {
      "circle-radius": CIRCLES.adminNote.radius,
      // These are all note_type='Usage' by definition, so paint them the Usage color.
      "circle-color": getNoteTypeColor("Usage"),
      "circle-stroke-color": COLORS.adminNotes.stroke, // same dark stroke as the admin map
      "circle-stroke-width": CIRCLES.adminNote.strokeWidth,
      "circle-opacity": OPACITIES.adminNotes,
    },
  };
}
