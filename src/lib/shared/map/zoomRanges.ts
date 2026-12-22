/**
 * The zooms each tile source is served at.
 *
 * A module of its own, with no imports, because the server needs it too: the
 * admin notes tile handler (`src/app/api/tiles`) validates `z` against
 * `adminNotes`, and importing `src/lib/map` there would pull the basemap and
 * layer factories into a route handler. One copy, so the handler cannot start
 * refusing zooms the map asks for. Martin's own ranges (`martin/configuration.yml`)
 * are the other side of the same numbers and have to be kept in step by hand, as
 * do the maps' own limits (`minZoom`/`maxZoom` in `useMapLibre`, and
 * `MIN_ZOOM`/`MAX_ZOOM` in the native `RailwayMap`), which bound every range here.
 * The SQL tile functions may filter further inside a range (stations from z9,
 * short railway parts only when zoomed in).
 */
export const ZOOM_RANGES = {
  railwayRoutes: { min: 4, max: 18 }, // Matches Martin configuration
  railwayParts: { min: 4, max: 18 }, // Matches Martin configuration
  scenicLines: { min: 4, max: 18 }, // Matches Martin configuration
  stations: { min: 9, max: 18 }, // Matches Martin configuration
  adminNotes: { min: 4, max: 18 }, // Admin notes visible at all zooms
  aiNotes: { min: 8, max: 18 }, // The AI's among them, a filter on the same layer (AdminMap)
  publicNotes: { min: 7, max: 18 }, // Public Usage notes on the user map (from moderate zoom)
} as const;

/**
 * How far in a fit to some routes may go — an opened journey, trip or plan, or a
 * searched line: a single short route would otherwise fill the screen at street
 * level. Both maps' `fitCamera` read it.
 */
export const FIT_MAX_ZOOM = 12;
