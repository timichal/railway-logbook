import type { LineClass, NoteType, UsageType } from "./constants";

// Types for pruneData.ts script
// Raw feature as produced by `osmium export` and consumed by pruneData.ts.
// Areas show up too: a closed way tagged railway=station is exported as a
// MultiPolygon (and, unless it carries area=yes, a second time as a LineString).
export type Feature = {
  type: "Feature";
  geometry: {
    type: "Point" | "LineString" | "Polygon" | "MultiPolygon";
    coordinates:
      | [number, number]
      | [number, number][]
      | [number, number][][]
      | [number, number][][][];
  };
  properties: {
    "@id"?: number;
    railway?: string;
    subway?: string;
    name?: string;
    usage?: string;
    [key: string]: string | number | undefined;
  };
};

// GeoJSON types for database queries
export type GeoJSONFeature = {
  type: "Feature";
  geometry:
    | {
        type: "Point";
        coordinates: [number, number];
      }
    | {
        type: "LineString";
        coordinates: [number, number][];
      };
  properties: {
    "@id"?: number | string;
    name?: string;
    track_id?: number;
    description?: string;
    usage?: number;
    zoom_level?: number;
    custom?: {
      date?: string;
      note?: string;
      partial?: boolean;
    };
    [key: string]: unknown;
  };
};

export type GeoJSONFeatureCollection = {
  type: "FeatureCollection";
  features: GeoJSONFeature[];
};

/**
 * A station the Journey Planner sent a plan through without being asked: the plan
 * turned round at a junction, and the train has to run on to a station first.
 */
export interface AddedVia {
  /** Its place among the plan's vias, counted with the added ones in. */
  position: number;
  station: Station;
}

// Station from database
export type Station = {
  id: string | number;
  name: string;
  coordinates: [number, number];
};

// Railway route from database (with geometry as JSON string)
export type RailwayRoute = {
  track_id: number;
  /**
   * Line name, in regions that name their lines (Japan). NULL where a route is
   * identified by its endpoints alone — see Region.hasRouteNames.
   */
  name?: string | null;
  /**
   * The other lines this route is part of, where two named lines share it (the
   * Tokaido and Chuo Main Lines into Nagoya). Empty unless `name` is set.
   */
  other_names?: string[];
  from_station: string;
  to_station: string;
  description: string | null;
  usage_type: UsageType; // 0=Regular, 1=Heritage, 2=Special
  usage_tags: string[]; // Usage tags: service character (Daily, Summer weekends, S-Bahn, Regional, Tram-train, Diversion…)
  link?: string | null; // External URL/link for the route
  link_name?: string | null; // What the link is shown as, in place of "Website"
  line_class?: LineClass | null; // Line classification: highspeed, main, branch
  geometry: string; // GeoJSON string
  length_km?: number;
  start_country?: string | null; // ISO 3166-1 alpha-2 country code of start point
  end_country?: string | null; // ISO 3166-1 alpha-2 country code of end point
  is_valid?: boolean;
  error_message?: string | null;
  under_repair?: boolean; // Invalid only because the OSM layout is temporarily broken (admin-set)
  /**
   * No passenger service any more (admin-set), kept for the rides logged on it:
   * out of progress, drawn only to those who rode it unless asked for, never
   * recalculated. See railway_routes.closed.
   */
  closed?: boolean;
  closed_on?: string | null; // When the service ended (YYYY-MM-DD), where known
  intended_backtracking?: boolean; // Flag to indicate backtracking is intentional
  has_backtracking?: boolean; // Flag set by verification script indicating route uses backtracking path
  date?: string | null; // From most recent journey
  journey_name?: string | null; // From most recent journey (renamed from 'note')
  partial?: boolean | null; // From most recent journey
  // The stretch ridden, where a journey's routes are read (see LoggedPart)
  covered_start?: number | null;
  covered_end?: number | null;
  /**
   * The geometry's first and last point, [lng, lat], where a journey's routes are
   * read without the geometry itself: what joins them into lines of stations.
   */
  ends?: [[number, number], [number, number]] | null;
};

/**
 * What a logged-out visitor's progress and map colouring need of a route, and no
 * more: the full route list with geometry runs to tens of megabytes. Served by
 * `routeSummariesInRegion` (`GET /api/public/route-summaries` on the web).
 * `closed` because a closed route is left out of progress but still coloured
 * where ridden.
 */
export type RouteSummary = Pick<
  RailwayRoute,
  "track_id" | "usage_type" | "length_km" | "start_country" | "end_country"
> & { closed: boolean };

/**
 * What the web map says about a route beyond what its tile carries: the text of
 * its popup, and what a click puts in the selection. The route tile holds only
 * what the layers style and filter by (see railway_routes_tile), so this is read
 * by track_id. Served for a whole region by `GET /api/route-details`
 * (`routeDetailsJson`); an absent field is null or empty in the database.
 */
export interface RouteDetails {
  track_id: number;
  name?: string;
  other_names?: string[];
  from_station: string;
  to_station: string;
  description?: string;
  usage_tags?: string[];
  link?: string;
  link_name?: string;
  length_km: number;
  /** YYYY-MM-DD, on a closed route where known. */
  closed_on?: string;
}

// User trip from database (groups of journeys)
export type Trip = {
  id: number;
  user_id: number;
  name: string; // User-defined trip name (required, non-empty)
  description: string | null;
  created_at: string;
  updated_at: string;
};

// User journey from database (named, dated collection of routes)
export type Journey = {
  id: number;
  user_id: number;
  name: string; // User-defined journey name (required, non-empty)
  description: string | null;
  date: string; // Journey date (required, YYYY-MM-DD)
  trip_id: number | null; // Optional trip grouping
  created_at: string;
  updated_at: string;
};

// Logged part from database (connects journeys to routes with partial flags)
export type LoggedPart = {
  id: number;
  user_id: number;
  journey_id: number;
  track_id: number | null; // Nullable to preserve history when routes are deleted
  partial: boolean; // Per-journey partial flag
  // Stretch ridden as fractions along the route geometry; NULL when unknown
  // (see CoveredRange and user_logged_parts.covered_start)
  covered_start?: number | null;
  covered_end?: number | null;
  created_at: string;
};

/**
 * An edit of a journey as a whole — saved by `saveJourneyEditsForUser`, or by
 * `saveJourneyEdits` in localStorage.ts for an anonymous visitor. Only what the
 * edit changed: a field left out (undefined) keeps whatever the journey holds
 * now, which may have changed elsewhere since the edit began.
 */
export interface JourneyEdits {
  name?: string;
  /** Null clears it. */
  description?: string | null;
  date?: string;
  /** The trip to file it under (null for none). */
  tripId?: number | null;
  /**
   * Routes to log, or whose ride changed, as they now stand: the partial flag and,
   * for a partial ride, its stretch. Written as sent through `loggedRide`, so
   * a route upserted partial without a usable stretch is logged whole.
   */
  upsert: { trackId: number; partial: boolean; range?: LoggedRange | null }[];
  /** Routes to unlog. */
  remove: number[];
}

// Local journey stored in localStorage (for unauthenticated users)
export type LocalJourney = {
  id: string; // UUID
  name: string; // User-defined journey name (required, non-empty)
  description: string | null;
  date: string; // YYYY-MM-DD
  created_at: string; // ISO timestamp
  updated_at: string; // ISO timestamp
};

// Local logged part stored in localStorage (for unauthenticated users)
export type LocalLoggedPart = {
  id: string; // UUID
  journey_id: string; // References LocalJourney.id
  track_id: number; // References railway_routes.track_id
  partial: boolean;
  // Stretch ridden as fractions along the route geometry, set exactly when partial
  // (mirrors user_logged_parts.covered_start/covered_end — see CoveredRange and
  // loggedRide, which every read and write applies)
  covered_start?: number | null;
  covered_end?: number | null;
  created_at: string; // ISO timestamp
};

// Admin note from database
export type AdminNote = {
  id: number;
  coordinate: [number, number]; // [longitude, latitude]
  text: string;
  note_type: NoteType;
  source: string | null; // Optional external link, shown in the note popup
  created_at: string;
  updated_at: string;
};

/**
 * Where a path turns back on itself: the connection between two consecutive
 * parts whose bearings differ by more than BACKTRACKING_THRESHOLD_DEGREES.
 *
 * The first such connection only — the detection stops at it — which is enough
 * to point an editor at the offending OSM way (`npm run showBacktracking`).
 */
export interface BacktrackingPoint {
  /** OSM way id of the part the path leaves. */
  fromPartId: string;
  /** OSM way id of the part it turns back onto. */
  toPartId: string;
  /** Bearing difference at the connection, 0-180 degrees. */
  angleDegrees: number;
  /** The connection point itself, [longitude, latitude]. */
  coordinate: [number, number];
}

// Pathfinding result (from railway pathfinder)
export interface PathResult {
  partIds: string[];
  coordinates: [number, number][];
  hasBacktracking?: boolean; // True if the final path contains backtracking
  /** Where it backtracks, set whenever hasBacktracking is true. */
  backtrackingAt?: BacktrackingPoint;
}

/**
 * Highlight colour on the user map:
 * 'planner'  — pathfinder result between two stations (gold)
 * 'view'     — viewing journeys/trips in My Trips (orange, matches admin selection)
 */
export type HighlightKind = "planner" | "view";

/**
 * Light up routes on the user map. Passing an empty list clears the highlight.
 */
export type HighlightRoutesFn = (
  routeIds: number[],
  kind?: HighlightKind,
  /**
   * Routes the highlight should only cover part of — a journey plan can join its
   * first/last route mid-way. These are drawn from their own geometry, since the
   * tile filter can only light up a whole route.
   */
  partials?: PartialRouteGeometry[],
  options?: HighlightOptions,
) => void;

export interface HighlightOptions {
  /**
   * Move the camera to the highlighted routes. Set when an item has just been
   * opened (a journey, a trip, a planner result), and only then: a re-highlight of
   * the same item — a route added or removed while editing it — leaves the view
   * where the user put it.
   */
  fit?: boolean;
  /**
   * The highlighted routes' bounds, when the caller already has them — the journey,
   * trip and planner actions return them with their result, which saves the map a
   * round trip of its own. `null` means none of the routes is in this region, so
   * there is nothing to fit to. Omitted, the map fetches them.
   */
  bounds?: RouteBounds | null;
}

/** A box around some routes, as [west, south, east, north]. */
export type RouteBounds = [number, number, number, number];

/**
 * A named line, as the map's search box offers it in a region that names its lines:
 * every route carrying the name, as one result to fly to.
 */
export interface LineSearchResult {
  name: string;
  /** How many routes carry the name — a line is usually split at its junctions. */
  routeCount: number;
  /** The usage types among them, so a client can tell when its layer switches hide them all. */
  usageTypes: UsageType[];
  bounds: RouteBounds;
}

/**
 * A searched line drawn as one band: its routes of one usage type, merged where they
 * meet (see `lineGeometryByName`). Multi where they do not join up into one line —
 * a branch, or a gap between two stretches of the name.
 */
export interface LineGeometry {
  usageType: UsageType;
  geometry: GeoJSON.LineString | GeoJSON.MultiLineString;
}

/** What the map's search box offers for a query; `lines` is empty where lines are not named. */
export interface MapSearchResults {
  lines: LineSearchResult[];
  stations: Station[];
}

/** A ridden stretch, as fractions along the route (see CoveredRange). */
export interface LoggedRange {
  covered_start: number;
  covered_end: number;
}

/**
 * Which stretch of a route was covered, as fractions along its geometry
 * (`ST_LineLocatePoint` space, 0 = the geometry's first point).
 *
 * This is the durable form: it survives the route geometry being recalculated
 * after an OSM update, where stored coordinates would not.
 */
export interface CoveredRange {
  track_id: number;
  covered_start: number;
  covered_end: number;
}

/**
 * A covered range plus the geometry it resolves to, ready to draw. Journey plans
 * produce these for a route they join mid-way, and logged partial rides for the
 * stretch already ridden — in both cases as their own GeoJSON overlay, because
 * the tile-filter highlight can only light up whole routes.
 */
export interface PartialRouteGeometry extends CoveredRange {
  coordinates: [number, number][];
  /** The route's, so the stretch keeps its dots or dashes (see `highlightLayers.ts`). */
  usage_type: UsageType;
}

/**
 * A ridden stretch of a route, with what the map needs to style and filter it —
 * the overlay has to honour the same country filter and Regular-only filter as
 * the route layer it is drawn over.
 */
export interface CoveredStretch extends PartialRouteGeometry {
  line_class: LineClass | null;
  /** The route is closed: its stretch is faded with the line under it. */
  closed: boolean;
  start_country: string | null;
  end_country: string | null;
}

/** One route in a Journey Planner result. */
export interface PlannerRoute {
  track_id: number;
  /** Line name, where the region names its lines (see RailwayRoute.name). */
  name: string | null;
  from_station: string;
  to_station: string;
  description: string;
  /** Full length of the route. */
  length_km: number;
  /** Length actually covered by the plan — below length_km on a partial route. */
  travelled_length_km: number;
  /** Set when only part of the route is covered; carries the covered stretch. */
  partial?: PartialRouteGeometry;
}

// Selected route for user map (used in JourneyLogger and map interactions)
export interface SelectedRoute {
  track_id: number;
  /** Line name, where the region names its lines (see RailwayRoute.name). */
  name?: string | null;
  from_station: string;
  to_station: string;
  description: string;
  usage_types: string;
  link: string | null;
  date: string | null;
  journey_name: string | null; // Renamed from 'note'
  partial: boolean | null;
  length_km: number;
  /**
   * Stretch ridden on a partial ride — set by the Journey Planner for a route it
   * joins mid-way, or picked on the web map (`shared/routeStops.ts`). Its fractions are carried through to user_logged_parts on
   * logging, and its geometry is what the selection highlight draws, so only the
   * part being logged lights up. Null on a whole ride.
   */
  covered?: PartialRouteGeometry | null;
  /**
   * Length of `covered`, as the Journey Planner measured it. Set alongside it, and
   * read only while `partial` is ticked: unticking claims the whole route.
   */
  travelled_length_km?: number | null;
  /** Where a stretch picked on the map starts and ends, by name, for the journey's. */
  stretch_ends?: [string, string];
}
