/**
 * Single source of truth for map styling: colors, widths, opacities.
 *
 * Anywhere a paint expression needs a color/width/opacity, pull it from
 * here rather than hardcoding it locally. Width stops are organized by
 * the zoom level they apply at so the user-map / click-buffer expressions all
 * stay in sync.
 */

import type { ResolvedTheme } from "../theme/types";

// ============================================================================
// COLORS
// ============================================================================

export const COLORS = {
  railwayParts: {
    default: "#2563eb",
    hover: "#dc2626",
  },
  railwayRoutes: {
    // Admin selected route (orange).
    selected: "#ff6b35",
    visited: { branch: "#1f8a4c", main: "#1f8a4c", highspeed: "#155e34" },
    // Also the colour wherever no visit status applies (the admin map, and the
    // layer factories' fallback).
    unvisited: { branch: "#b8554f", main: "#b8554f", highspeed: "#7a3633" },
    partial: { branch: "#d97706", main: "#d97706", highspeed: "#92400e" },
    invalid: "#9ca3af", // Grey for invalid routes
    // Violet for invalid routes the admin flagged as under repair — the OSM
    // layout is only temporarily broken, so they are parked, not a worklist item.
    underRepair: "#8b5cf6",
    // Teal for the ones whose trains run over track OSM has wrong: to be corrected there.
    osmError: "#0d9488",
  },
  /**
   * The visit states over the dark basemap (`routeColors`). Not the light values
   * brightened: on white the three states were three temperatures of one warm
   * hue (green aside), and the orange/brick pair that read apart on paper ran
   * together on near-black. Here they are three hues — a blue-leaning green,
   * amber, a crimson leaning to rose — and they differ in lightness too, so they
   * survive the colour-blind readings: under each of the three simulated
   * dichromacies every pair stays at least ΔE 20 apart (the light palette's
   * visited/unvisited falls to 4 under deuteranopia).
   *
   * **Unvisited is the dark one** on purpose: it is most of the map, and on a dark
   * ground the network not yet ridden should recede while the user's own rides
   * carry. **Highspeed goes lighter, not darker** — on white the stronger line is
   * the one with more ink, on black it is the one with more light; a darker
   * shade is what turned the light palette's highspeed muddy here.
   *
   * Partial stays amber rather than yellow, so it is not mistaken for the Journey
   * Planner's gold highlight; its highspeed shade sits as far from the gold as the
   * branch shade does. Any further toward orange and it meets the rose under
   * tritanopia.
   *
   * The admin map keeps the light palette: it colours routes by status, not by
   * visit, and its violet under-repair routes need the brick red beside them.
   */
  railwayRoutesDark: {
    visited: { branch: "#33c28a", main: "#33c28a", highspeed: "#86ebbd" },
    unvisited: { branch: "#a8456a", main: "#a8456a", highspeed: "#d4688c" },
    partial: { branch: "#e8a01c", main: "#e8a01c", highspeed: "#f4b23c" },
  },
  // Highlight overlays drawn on top of railway_routes.
  // 'planner' — Journey Planner pathfinder result (gold).
  // 'view'    — My Trips browsing; same orange as the admin selected-route style.
  highlight: {
    planner: "#FFD700",
    view: "#ff6b35",
  },
  /**
   * Scenic lines (`createScenicLinesLayer`): a translucent blue band drawn *under*
   * the routes, a little wider than them, so it reads as the route outlined. It
   * often runs over track with no route at all, so it has to read on the bare
   * basemap too.
   *
   * **Blue because it is the one hue that sits apart from the routes.** They own
   * green, orange and red. Amber (the first try) sat on liberty's yellow motorways,
   * which follow the same valleys as the railways. Violet (the second) blended with
   * the red-pink unridden routes into something visceral. A light cyan reads as the
   * river beside the line on the light basemap, so the light scheme takes a deep
   * blue, the dark one a sky blue that doesn't sink into the ground. The searched
   * line (`lineSearchHighlight`) is a blue too, but only in regions without scenic
   * lines (`hasRouteNames` and `hasScenicHighlight` never meet).
   */
  scenicLine: "#2563eb",
  scenicLineDark: "#38bdf8",
  // On the admin map an invalid line is greyed like an invalid route, and the
  // selected one is drawn in the selected-route orange.
  scenicLineInvalid: "#9ca3af",
  /**
   * A line picked in the map's search box (`createLineSearchHighlightLayer`): a band
   * like the scenic lines', in blue. Blue because it must not read as either of the
   * overlays drawn over routes (planner gold, selection orange) nor as a scenic
   * stretch. Lighter over the dark basemap, where the strong blue sinks into the
   * ground.
   */
  lineSearchHighlight: "#2563eb",
  lineSearchHighlightDark: "#60a5fa",
  // Bright preview line shown while creating/editing an admin route.
  preview: "#ff6600",
  stations: {
    fill: "#ff7800",
    stroke: "#000",
    // Station names, lifted from openstreetmap-carto's own station styling
    // (style/stations.mss): `@station-color: #7981b0` with
    // `@station-text: darken(saturate(@station-color, 15%), 10%)`, which
    // evaluates to #4957ad. The halo is carto's `@standard-halo-fill`,
    // rgba(255,255,255,0.6) - a *translucent* white, which is what gives the
    // labels their faded look instead of the hard cutout a solid halo produces.
    label: "#4957ad",
    labelHalo: "rgba(255, 255, 255, 0.6)",
  },
  /**
   * The same dots and labels over the dark basemap.
   *
   * Carto's palette is chosen against paper, and both halves of it invert here:
   * a #4957ad label is unreadable on a near-black ground, and a *white* halo
   * around it stops being the soft wash it is on paper and becomes a glowing
   * outline. So the text goes light and the halo goes translucent black — same
   * trick, opposite direction, and the faded quality still comes from the
   * alpha rather than from blur or a dimmer text colour.
   *
   * The dot keeps its orange, which reads on either ground; only its stroke
   * follows the basemap it has to separate from.
   */
  stationsDark: {
    fill: "#ff8c1a",
    stroke: "#101418",
    label: "#aab4ee",
    labelHalo: "rgba(0, 0, 0, 0.65)",
  },
  /**
   * Country borders, drawn by us above the basemap fade (see
   * `createCountryBordersLayer`).
   *
   * **Neutral on purpose.** Zoomed out over Europe the routes are the only
   * saturated thing on the map, and a border has to be traceable through them
   * without joining in - anything with a hue reads as one more line of data, and
   * the greens/oranges/reds and the scenic blue are all spoken for. A grey at
   * this contrast is the one thing that can be crisp without competing: it is the
   * only sharp element left on a basemap washed 25-40% toward its own ground.
   *
   * Each theme's value is picked against that ground, not derived from the other:
   * mid-grey over the whitened liberty, a lighter one over the near-black dark
   * style, both a little cool so they sit under the warm basemap rather than in
   * front of it.
   */
  countryBorder: "#6b7280",
  countryBorderDark: "#9aa4b2",
  /**
   * Place names over the dark basemap, lifted above the fade by
   * `restylePlaceLabelsDark`.
   *
   * The dark style prints every place in one rgb(101,101,101), which the fade
   * then takes down to about #3f4040 - town names you have to search for, on a
   * map whose lines alone don't say where you are. Here the grey steps with
   * the place's weight: cities brightest, towns a little under, villages and
   * suburbs dimmer, and the big area names (regions, countries) dimmest of
   * all, since they label a whole screen rather than a point on it.
   *
   * **Where they sit in lightness**: above the unvisited routes (`#a8456a`),
   * because those are most of the map and a name darker than them is the
   * unreadable one this replaced - but under the visited and partial routes
   * and our own station labels, so that what the user rode and where they can
   * stop still carry the screen. Neutral, for the reason the borders are:
   * anything with a hue reads as data.
   */
  placeLabelsDark: {
    city: "#a9afb8",
    town: "#959ba5",
    village: "#7c828c",
    area: "#6b717b",
    halo: "rgba(5, 7, 10, 0.8)",
  },
  /**
   * The ground the basemap is drawn on, which the fade washes toward (so it fades
   * rather than tints) and which the dark raster fallback paints under its tiles.
   * The two uses of the dark one must agree, or the fallback would fade toward
   * one black and sit on another.
   */
  basemapGround: "#ffffff",
  basemapGroundDark: "#05070a",
  adminNotes: {
    fill: "#fbbf24", // Yellow/amber for notes
    stroke: "#78350f", // Dark brown stroke
    hover: "#f59e0b", // Darker amber on hover
  },
  // Markers drawn on the admin map for picked coordinates and existing endpoints.
  adminMarkers: {
    start: "#16a34a", // Green for start coordinate
    end: "#dc2626", // Red for end coordinate
    routeEndpoint: "#3b82f6", // Blue dot for every existing route endpoint
    scenicEndpoint: "#9333ea", // Violet dot for every scenic line's endpoint (admin scenic mode)
    stroke: "#ffffff",
  },
  /**
   * Badges in the route popup and the native feature sheet (`routeBadges` in
   * `routeFeature.ts`). Line class only earns one above branch. The usage-type
   * badges take theirs from `usageOptions` in `constants.ts`, beside the labels
   * the sidebar shows them with.
   */
  badges: {
    highspeed: { color: "#ffffff", bgColor: "#ef4444" },
    main: { color: "#1e40af", bgColor: "#bfdbfe" },
    usageTag: { color: "#166534", bgColor: "#dcfce7" },
    // A closed route: grey, as the line no longer runs
    closed: { color: "#374151", bgColor: "#e5e7eb" },
    // The violet the admin map draws these routes in
    underRepair: { color: "#5b21b6", bgColor: "#ede9fe" },
    osmError: { color: "#115e59", bgColor: "#ccfbf1" },
  },
  /**
   * The same badges on a dark popup: a deep fill with light text, the dark-mode
   * chip, rather than the pastel fill that would be the brightest thing on screen.
   * Highspeed, a solid red chip on white, follows the others down to a deep fill:
   * at full strength it outshone everything else in the popup.
   */
  badgesDark: {
    highspeed: { color: "#fecaca", bgColor: "#991b1b" },
    main: { color: "#dbeafe", bgColor: "#1e40af" },
    usageTag: { color: "#bbf7d0", bgColor: "#14532d" },
    closed: { color: "#e5e7eb", bgColor: "#374151" },
    underRepair: { color: "#ddd6fe", bgColor: "#4c1d95" },
    osmError: { color: "#99f6e4", bgColor: "#134e4a" },
  },
} as const;

type LineClassColors = { branch: string; main: string; highspeed: string };

/** The user map's visit-state colours for a scheme. */
export function routeColors(theme: ResolvedTheme): {
  visited: LineClassColors;
  partial: LineClassColors;
  unvisited: LineClassColors;
} {
  return theme === "dark" ? COLORS.railwayRoutesDark : COLORS.railwayRoutes;
}

// ============================================================================
// WIDTHS
// ============================================================================

export const WIDTHS = {
  // All line classes are visible at every zoom; widths just shrink when
  // zoomed out so the map stays readable.
  userRoute: {
    z4: { branch: 0.5, main: 0.6, highspeed: 0.8 },
    z7: { branch: 2, main: 2.5, highspeed: 3 },
  },
  adminRoute: { branch: 2.5, main: 3, highspeed: 3 },
  // What the route layer factories draw with when the caller passes no width
  // expression of its own.
  fallback: { route: 3, clickBuffer: 16 },
  // Raw OSM parts on the admin map; a hovered part thickens from z7.
  railwayParts: { z4: 0.8, z7: 3, z7Hover: 5 },
  // The invisible hit area of the user map's routes, one width for every line.
  clickBuffer: { z4: 14, z12: 16 },
  // Scenic line band: a couple of times a route's width, growing with zoom so it
  // stays a band around the line rather than shrinking into a second line beside it.
  // Wider read as a worm crawling along the line.
  // `blur` only antialiases the edge: a wide blur turned the band into a fuzzy
  // glow that, with the route wiggling through it, read as a worm.
  scenicLine: { z4: 4, z7: 4, z12: 8, blur: 0.5 },
  // Special-usage routes are drawn a little fatter than branch (multiplier on
  // the branch width at each stop). A dashed line lays down less ink than a
  // solid one of the same width, so matching branch exactly reads as thinner
  // than branch; the extra width buys the dashes back their visual weight.
  specialUsageMultiplier: 1.2,
  // Heritage routes are drawn as a dotted line whose dot diameter equals the
  // line width, so they're noticeably fatter than branch to read as clear round
  // dots rather than tiny dashes (multiplier on the branch width at each stop).
  heritageDotMultiplier: 1.8,
  // Solid casing drawn underneath a dashed/dotted highlight overlay (Heritage,
  // Special). The overlay itself keeps the route's own dash pattern and width so
  // the type stays readable, which leaves it too faint to tell from the route's
  // own colour; a translucent solid line of the highlight colour underneath
  // makes the whole length read as selected without filling in the gaps.
  highlightCasing: 7,
  // Constant pixel width used for: admin map's selected route, user map's
  // Route Logger selection (selected_routes_highlight), and user map's
  // Journey Planner / My Trips highlight (highlighted_routes).
  selectedRoute: 5,
  // Bright preview line shown while creating/editing an admin route.
  preview: 8,
  /**
   * Country borders. Widest, relatively, exactly where they are needed most: at
   * z4 a border is 1.6px against a 0.5-0.8px route, so the outline of a country
   * still reads through the tangle; by z10 the routes have caught up and the
   * border settles back to being context.
   */
  countryBorder: { z4: 1.6, z10: 2.6 },
  /** State borders, on the admin map alone: under a country's at every zoom. */
  stateBorder: { z4: 1, z10: 2.2 },
} as const;

// ============================================================================
// DASHES
// ============================================================================

/**
 * Dash patterns (in line-width multiples). Non-regular routes are each drawn in
 * their own layer because MapLibre's line-dasharray is not data-driven — it
 * can't switch on a feature property like usage_type.
 * - `special` (usage_type=2): dashed.
 * - `heritage` (usage_type=1): dotted. A zero-length dash rendered with a round
 *   line-cap shows up as a dot; the gap is in line-width multiples. The layer
 *   MUST set `line-cap: "round"` or the zero-length dashes render as nothing.
 */
export const DASHES = {
  special: [2.5, 2] as [number, number],
  // Round dots, well separated so they read as dots (not short dashes). Gap is
  // in line-width multiples, so the bigger heritageDotMultiplier already widens
  // it; keep this large enough that dots stay distinct from `special` dashes.
  heritage: [0, 3] as [number, number],
} as const;

// ============================================================================
// CIRCLES
// ============================================================================

/**
 * Radius + stroke width for every circle layer on the map.
 */
export const CIRCLES = {
  station: { radius: 3, strokeWidth: 1 },
  adminNote: { radius: 6, hoverRadius: 8, strokeWidth: 2 },
  aiNote: { radius: 4, hoverRadius: 6 }, // The AI's: many, so smaller; same outline
  // Picked start/end coordinate markers shown while creating/editing an admin route.
  pickedPoint: { radius: 8, strokeWidth: 2 },
  // Blue dots marking every existing route endpoint on the admin map.
  routeEndpoint: { radius: 5, strokeWidth: 1.5 },
} as const;

// ============================================================================
// LABELS
// ============================================================================

/**
 * Station name labels.
 *
 * These are ours rather than the basemap's. The old raster basemap drew station
 * names itself, baked into the tile in the local script - which is how Japan came
 * out in kanji, and why the vector switch left the dots unlabelled. Drawing them
 * from our own `stations` tile means they match the dots exactly (same
 * `near_route` filter on the user map), sit above the basemap fade at full
 * contrast, and carry the Latin-preferring name `pruneData` already resolved.
 *
 * The styling reproduces openstreetmap-carto's, which is what the raster basemap
 * used to draw: bold, a muted blue, and softened by a translucent halo. Each
 * value below cites the carto rule it came from.
 */
export const LABELS = {
  // modified from carto defaults
  station: {
    // Carto starts these at z14; this map wants them further out, and z9 is as
    // far as they can go — it is the `stations` tile's own minzoom
    // (ZOOM_RANGES.stations), below which the dots aren't served either.
    minZoom: 9,
    size: { base: 13, large: 14 },
    largeZoom: 16,
    haloWidth: 1.5,
    offsetEm: 0.9,
    maxWidthEm: 8,
    lineHeight: 1.05,
  },
  /**
   * Basemap place names in dark mode (`restylePlaceLabelsDark`). The dark style
   * draws every settlement at 10px but its largest cities at 14, which at the
   * zooms this map lives at (6-10) is too small to orient by. The country size
   * is a constant where upstream's is a zoom curve (10-14 over z0-4): the map
   * starts at z4, and those labels are gone by z8.
   */
  placeDark: {
    size: {
      cityLarge: 16,
      city: 14,
      town: 12.5,
      village: 11,
      country: 13,
      region: 11,
      other: 10,
    },
    // Cities at or under this OpenMapTiles rank count as large (the dark
    // style's own `place_city_large` split).
    largeCityMaxRank: 3,
    haloWidth: 1.5,
    haloBlur: 0.5,
  },
} as const;

// ============================================================================
// OPACITIES
// ============================================================================

export const OPACITIES = {
  // The whole basemap, washed out under the railway data (see createBasemapFadeLayer).
  // Dark needs more of it: OpenFreeMap's dark style draws its roads and labels at a
  // higher contrast against its own near-black ground than liberty does against
  // white, so the same 0.25 left the basemap still competing with the routes.
  basemapFade: 0.25,
  basemapFadeDark: 0.4,
  // The dot beside a town or city name below z9, in dark mode. Its layer is lifted
  // above the fade with the name (restylePlaceLabelsDark); this keeps the dot as
  // dim as it was under the fade (the style's 0.7, washed 40% toward black), so it
  // marks the place without joining the station dots.
  placeIconDark: 0.4,
  defaultRoute: 0.8,
  // A closed route (railway_routes.closed): in its visit colour, but faded, so it
  // reads as not part of today's network. The admin map uses it too
  closedRoute: 0.35,
  selectedRoute: 1.0,
  highlight: 1.0,
  // Casing under a dashed/dotted highlight: enough colour to read as selected,
  // light enough that the dashes on top still stand out against it.
  highlightCasing: 0.45,
  preview: 1.0,
  scenicLine: 0.35,
  // The admin map draws them a little stronger (an invalid grey one all but
  // vanishes over the parts otherwise), and the selected one near solid.
  scenicLineAdmin: 0.55,
  scenicLineSelected: 0.85,
  // The searched line's band: a touch stronger than the scenic one it is drawn over,
  // so where the two meet the searched line wins. Stronger again over the dark
  // basemap, where a translucent band lets the near-black ground through and all but
  // disappears among the lit routes.
  lineSearchHighlight: 0.45,
  lineSearchHighlightDark: 0.7,
  railwayParts: 0.7,
  stations: 0.8,
  // Country borders (createCountryBordersLayer). Just short of solid: they are
  // drawn above the fade at full contrast, and the small transparency is what
  // keeps them reading as the frame around the data rather than as data.
  countryBorder: 0.9,
  stateBorder: 0.85,
  adminNotes: 0.9,
  routeEndpoint: 0.8,
} as const;
