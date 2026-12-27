/**
 * Public route and station reads, with no user in them at all.
 *
 * Route geometry and station names are public — they are served to everyone as
 * tiles — so unlike `progressQueries.ts` these are not withheld for privacy.
 * They live in a plain module for the other reason: a route handler must not
 * import a "use server" action (see MOBILE_APP_PLAN.md, Phase 1), so the query
 * is here and the `api/public` handlers are among its callers.
 */

import { AI_ENTRY } from "./aiEntry";
import { boundsSql } from "./coordinateUtils";
import pool, { escapeLikePattern } from "./db";
import { onLineSql, routeLinesSql } from "./lineMembership";
import { withinMetersSql } from "./mercatorDistance";
import { MIN_SEARCH_QUERY_LENGTH, type UsageType } from "./shared/constants";
import { REGIONS, type RegionId, regionContainsSql } from "./shared/regions";
import { mergeStops, type RouteStop, type RouteStops, routeEndNames } from "./shared/routeStops";
import { SEARCH_WORD_BREAKS, searchQueryLength } from "./shared/searchQuery";
import type {
  LineGeometry,
  LineSearchResult,
  MapSearchResults,
  RailwayRoute,
  RouteBounds,
  RouteDetails,
  RouteSummary,
  Station,
} from "./shared/types";
import { STATION_ROUTE_PROXIMITY_METERS } from "./stationProximity";

/**
 * A query of two words or more as LIKE patterns over a name's words
 * (`search_words(name)`, stored on stations as `name_words`): each word the
 * start of a word of the name, in the query's order, so "pr de" finds
 * "Praha-Dejvice", "pr hl" "Praha hlavní nádraží" and "fr ma" "Frankfurt (Main)
 * Hbf". The pattern (` pr% de%`) finds them from the name's first word on; SQL
 * folds it with `search_words`, as the name is folded, and puts a `%` before the
 * folded pattern to let them start at any word (`'%' || search_words($n)`: a `%`
 * folded with it would get a space of its own before it). Null for a single word,
 * which the whole-query substring match already covers.
 */
function wordPrefixPattern(searchQuery: string): string | null {
  const words = searchQuery
    .split(SEARCH_WORD_BREAKS)
    .filter((word) => searchQueryLength(word) > 0)
    .map(escapeLikePattern);
  if (words.length < 2) {
    return null;
  }
  return `${words.map((word) => ` ${word}`).join("%")}%`;
}

/**
 * Station name search for the map search boxes and the Journey Planner.
 *
 * Restricted by default to `near_route` stations — the same set the user map
 * draws (public_stations_tile), so the autocomplete can't offer a station that
 * isn't on the map and has no route within reach of the planner. The admin map
 * draws every station (route creation needs the ones with no route yet), so its
 * search passes `nearRouteOnly: false` to match.
 *
 * Also restricted to the current region: the map is locked to it, so a hit in
 * the other one could neither be flown to nor routed from.
 *
 * Compared as `search_key` (02-vector-tiles.sql) on both sides — case,
 * diacritics, spaces and hyphens aside, so "owariseto" finds "Owari Seto". The
 * station side is `name_key`, the same key stored, which the trigram index is
 * built over; calling `search_key(name)` here instead would compute it on every
 * row and miss the index. The two-character floor is
 * counted without separators (`searchQueryLength`), so "a-" is one character.
 *
 * A query of several words also matches word by word (`wordPrefixPattern`), on
 * the stored and indexed `name_words`. A name starting as the query does comes
 * first: the whole query at its start, or the query's first word at its first.
 * The word pattern is NULL for a one-word query, and `LIKE NULL` matches
 * nothing.
 */
export async function searchStationsByName(
  searchQuery: string,
  region: RegionId,
  { nearRouteOnly = true }: { nearRouteOnly?: boolean } = {},
): Promise<Station[]> {
  if (searchQueryLength(searchQuery) < MIN_SEARCH_QUERY_LENGTH) {
    return [];
  }

  const pattern = escapeLikePattern(searchQuery);
  const words = wordPrefixPattern(searchQuery);

  // A BIGINT id comes back from pg as a string
  const result = await pool.query<{ id: string; name: string; lon: number; lat: number }>(
    `
    SELECT id, name,
           ST_X(coordinates) as lon,
           ST_Y(coordinates) as lat
    FROM stations
    WHERE ($3 OR near_route)
      AND ${regionContainsSql(region, "coordinates")}
      AND (name_key LIKE search_key($1) OR name_words LIKE '%' || search_words($4))
    ORDER BY
      CASE
        WHEN name_key LIKE search_key($2) OR name_words LIKE search_words($4) THEN 0  -- Start match first
        ELSE 1  -- Contains match second
      END,
      name
    LIMIT 10
  `,
    [`%${pattern}%`, `${pattern}%`, !nearRouteOnly, words],
  );

  return result.rows.map((row) => ({
    id: row.id,
    name: row.name,
    coordinates: [row.lon, row.lat],
  }));
}

/**
 * Line name search for the map search box, in a region that names its lines
 * (`hasRouteNames`); nothing elsewhere, where `name` is never set. The routes
 * sharing a name come back as one line, boxed round all of them, so picking it
 * shows the whole line. A route is on a line whether the line is its `name` or
 * one of its `other_names` (a stretch two lines share). Every usage type: a line is a place to look at, whichever
 * layers happen to be on. Matched as station names are — by `search_key`, or word
 * by word for a query of several words, start matches first. Unindexed, which a
 * region's few thousand routes do not need. Each name is folded once (`folded`,
 * materialized so the planner doesn't inline it and fold each name twice).
 *
 * The five names are picked before anything is boxed: `ST_Extent` reads each
 * route's whole (TOASTed) line, and a query like "Li" matches nearly every route
 * in Japan. A line with no geometry to box is dropped rather than returned with
 * bounds nobody can fly to.
 */
async function searchLinesByName(
  searchQuery: string,
  region: RegionId,
): Promise<LineSearchResult[]> {
  if (!REGIONS[region].hasRouteNames || searchQueryLength(searchQuery) < MIN_SEARCH_QUERY_LENGTH) {
    return [];
  }

  const pattern = escapeLikePattern(searchQuery);
  const words = wordPrefixPattern(searchQuery);

  const result = await pool.query<{
    name: string;
    route_count: number;
    usage_types: UsageType[];
    bounds: RouteBounds;
  }>(
    `
    WITH folded AS MATERIALIZED (
      SELECT name, search_key(name) AS key, search_words(name) AS words
      FROM (
        SELECT DISTINCT line.name
        FROM railway_routes rr
        CROSS JOIN LATERAL ${routeLinesSql("rr")} AS line(name)
        WHERE line.name IS NOT NULL
          AND rr.is_public
          AND ${regionContainsSql(region, "rr.starting_coordinate")}
      ) names
    ),
    matched AS (
      SELECT name,
             CASE WHEN key LIKE search_key($2) OR words LIKE search_words($3) THEN 0
                  ELSE 1 END AS rank
      FROM folded
      WHERE key LIKE search_key($1) OR words LIKE '%' || search_words($3)
      ORDER BY rank, name
      LIMIT 5
    )
    SELECT name, route_count, usage_types, ${boundsSql("box")} AS bounds
    FROM (
      SELECT m.name, m.rank, count(*)::int AS route_count,
             array_agg(DISTINCT rr.usage_type ORDER BY rr.usage_type) AS usage_types,
             ST_Extent(rr.geometry) AS box
      FROM matched m
      JOIN railway_routes rr ON ${onLineSql("rr", "m.name")}
      WHERE rr.is_public
        AND ${regionContainsSql(region, "rr.starting_coordinate")}
      GROUP BY m.name, m.rank
    ) lines
    WHERE box IS NOT NULL
    ORDER BY rank, name
  `,
    [`%${pattern}%`, `${pattern}%`, words],
  );

  return result.rows.map((row) => ({
    name: row.name,
    routeCount: row.route_count,
    usageTypes: row.usage_types,
    bounds: row.bounds,
  }));
}

/**
 * A searched line's geometry, for its highlight band on the map: the routes on the
 * line (by `name` or `other_names`) merged into as few lines as they make, one entry per usage type among
 * them (so the map can leave out what its layer switches hide).
 *
 * Merged because the band is translucent, and MapLibre blends wherever a layer's
 * features overlap: drawn per route, every junction between two of the line's routes
 * is a pair of round caps on top of each other, i.e. a dark blot. Consecutive routes
 * do not share their endpoint exactly — each is its own hand-picked click point, a
 * few metres from the next — so each endpoint is first moved to the midpoint between
 * it and the nearest endpoint of *another* route within `LINE_ENDPOINT_SNAP`, after
 * which `ST_LineMerge` can join the two. Pairwise rather than clustered: a cluster
 * chains (A near B near C), so it can drag an end further than the snap distance,
 * and it can take in both ends of a short connector and collapse it to a point. An
 * end moves at most half the snap distance, and never towards its own route's other
 * end. Endpoints of one line's routes sit within ~20m of each other or hundreds of
 * metres apart, nothing in between, so the snap neither misses a junction nor joins
 * two that are not one.
 *
 * Simplified only to what no zoom shows (`LINE_SIMPLIFY`, ~2m): the per-zoom
 * simplification the scenic tile does in SQL is done here by the GeoJSON source
 * itself, and the long Japanese main lines come to some 50KB.
 */
const LINE_ENDPOINT_SNAP = 50; // EPSG:3857 units, ~40m in Europe and Japan
const LINE_SIMPLIFY = 3; // EPSG:3857 units

export async function lineGeometryByName(name: string, region: RegionId): Promise<LineGeometry[]> {
  const result = await pool.query<{ usage_type: UsageType; geometry: LineGeometry["geometry"] }>(
    `
    WITH routes AS (
      SELECT track_id, usage_type, geometry_3857 AS geom
      FROM railway_routes rr
      WHERE ${onLineSql("rr", "$1")}
        AND rr.is_public
        AND geometry_3857 IS NOT NULL
        AND ${regionContainsSql(region, "starting_coordinate")}
    ),
    ends AS (
      SELECT track_id, true AS is_start, ST_StartPoint(geom) AS pt FROM routes
      UNION ALL
      SELECT track_id, false, ST_EndPoint(geom) FROM routes
    ),
    snapped_ends AS (
      SELECT e.track_id, e.is_start,
             CASE WHEN partner.pt IS NULL THEN e.pt
                  ELSE ST_Centroid(ST_Collect(e.pt, partner.pt)) END AS pt
      FROM ends e
      LEFT JOIN LATERAL (
        SELECT o.pt
        FROM ends o
        WHERE o.track_id <> e.track_id AND ST_DWithin(o.pt, e.pt, $2)
        ORDER BY o.pt <-> e.pt
        LIMIT 1
      ) partner ON true
    ),
    snapped AS (
      SELECT r.usage_type,
             ST_SetPoint(ST_SetPoint(r.geom, 0, s.pt), ST_NPoints(r.geom) - 1, e.pt) AS geom
      FROM routes r
      JOIN snapped_ends s ON s.track_id = r.track_id AND s.is_start
      JOIN snapped_ends e ON e.track_id = r.track_id AND NOT e.is_start
    )
    SELECT usage_type,
           ST_AsGeoJSON(
             ST_Transform(ST_Simplify(ST_LineMerge(ST_Collect(geom)), $3), 4326),
             6
           )::json AS geometry
    FROM snapped
    GROUP BY usage_type
    ORDER BY usage_type
  `,
    [name, LINE_ENDPOINT_SNAP, LINE_SIMPLIFY],
  );

  return result.rows.map((row) => ({ usageType: row.usage_type, geometry: row.geometry }));
}

/**
 * Everything the map's search box offers for a query, in one call: one request
 * per keystroke, and the admin's search is a server action, which Next dispatches
 * one at a time per client, so two per keystroke would run back to back. Lines
 * only where the region names them (see searchLinesByName), and a failed line
 * search costs only the lines — the stations are what the box is for.
 */
export async function searchMapByName(
  searchQuery: string,
  region: RegionId,
  { nearRouteOnly = true }: { nearRouteOnly?: boolean } = {},
): Promise<MapSearchResults> {
  const [lines, stations] = await Promise.all([
    searchLinesByName(searchQuery, region).catch((error) => {
      console.error("Error searching lines:", error);
      return [];
    }),
    searchStationsByName(searchQuery, region, { nearRouteOnly }),
  ]);
  return { lines, stations };
}

/**
 * The track ids of every route in a region, hidden ones included: a ride logged
 * before its route was hidden still belongs to the region.
 *
 * A few thousand integers, cheap to ship whole, and the only thing the
 * localStorage journey list can use to tell which of its journeys belong to the
 * region on screen: it stores track ids and nothing else, so unlike the
 * database journey list it cannot ask the question in SQL.
 */
export async function trackIdsInRegion(region: RegionId): Promise<number[]> {
  const result = await pool.query<{ track_id: number }>(`
    SELECT track_id
    FROM railway_routes
    WHERE ${regionContainsSql(region, "starting_coordinate")}
      AND ${NOT_AI_ENTRY}
  `);

  return result.rows.map((row) => row.track_id);
}

/**
 * Not an AI entry waiting for approval, whose text nobody but the admin may read. For
 * the lookups by id, which a journey's hidden routes must still get through, and for
 * logging a ride, which would let its text be read through the journey.
 */
export const NOT_AI_ENTRY = `(is_valid OR error_message IS DISTINCT FROM '${AI_ENTRY}')`;

/** A route's `RouteDetails` as JSON. Nulls and empty values are left out. */
const ROUTE_DETAILS_JSON = `json_strip_nulls(json_build_object(
             'track_id', track_id,
             'name', nullif(name, ''),
             'other_names', nullif(other_names, '{}'),
             'from_station', from_station,
             'to_station', to_station,
             'description', nullif(description, ''),
             'usage_tags', nullif(usage_tags, '{}'),
             'link', nullif(link, ''),
             'link_name', nullif(link_name, ''),
             'length_km', length_km,
             'closed_on', closed_on
           ))`;

/**
 * The `RouteDetails` of every public route in a region, as the JSON array the client
 * is sent. The others' are the admin's alone (`nonPublicRouteDetails`).
 *
 * Built in SQL, so the ~850KB for Europe never becomes rows and objects in Node.
 * It costs ~300ms, so the route handler keeps the answer per `routesFingerprint`
 * rather than asking again.
 */
export async function routeDetailsJson(region: RegionId): Promise<string> {
  const result = await pool.query<{ details: string }>(`
    SELECT coalesce(json_agg(${ROUTE_DETAILS_JSON} ORDER BY track_id), '[]')::text AS details
    FROM railway_routes
    WHERE is_public
      AND ${regionContainsSql(region, "starting_coordinate")}
  `);

  return result.rows[0].details;
}

/** The details `routeDetailsJson` leaves out, which only the admin may read. */
export async function nonPublicRouteDetails(region: RegionId): Promise<RouteDetails[]> {
  const result = await pool.query<{ details: RouteDetails }>(`
    SELECT ${ROUTE_DETAILS_JSON} AS details
    FROM railway_routes
    WHERE NOT is_public
      AND ${regionContainsSql(region, "starting_coordinate")}
  `);

  return result.rows.map((row) => row.details);
}

/**
 * Every public route in a region, reduced to what progress needs (`RouteSummary`). The
 * logged-out map works out its progress and colouring from this client-side, and
 * waits for it to do so: with geometry the list is ~50MB for Europe, which held
 * the local rides off the map for seconds on every load.
 */
export async function routeSummariesInRegion(region: RegionId): Promise<RouteSummary[]> {
  const result = await pool.query<RouteSummary>(`
    SELECT track_id, usage_type, length_km, start_country, end_country, closed
    FROM railway_routes
    WHERE is_public
      AND ${regionContainsSql(region, "starting_coordinate")}
    ORDER BY track_id
  `);

  return result.rows;
}

/**
 * The bounding box of a set of routes, or null when none of them is there. What the
 * user map fits to when a journey, trip or plan is opened: its highlights are
 * tile-filter overlays carrying only ids, so the client has no geometry of its own
 * to measure.
 *
 * Only the routes in `region` count. A journey or trip is not scoped to one — a
 * trip may hold a ride in Czechia and one in Japan — and a box spanning both would
 * fit the Europe view zoomed out to the whole continent. `null` takes every route,
 * for a set that cannot straddle the two (a planner result).
 *
 * A route that isn't public is left out: a hidden one is drawn nowhere, so there is
 * nothing to fit to, and where an AI entry runs is not for anyone to ask.
 */
export async function routeBoundsByIds(
  trackIds: number[],
  region: RegionId | null,
): Promise<RouteBounds | null> {
  if (trackIds.length === 0) return null;

  const inRegion = region ? `AND ${regionContainsSql(region, "starting_coordinate")}` : "";
  const result = await pool.query<{ bounds: RouteBounds }>(
    `
    SELECT ${boundsSql("box")} AS bounds
    FROM (
      SELECT ST_Extent(geometry) AS box
      FROM railway_routes
      WHERE track_id = ANY($1::int[]) AND is_public ${inRegion}
    ) e
    WHERE box IS NOT NULL
  `,
    [trackIds],
  );

  return result.rows[0]?.bounds ?? null;
}

/** The most routes `routeStopsByIds` is asked about: those under one point of the map. */
export const MAX_ROUTE_STOPS_ROUTES = 12;

/** How near a route's end a station has to be to say which label is that end's, in km. */
const END_STATION_KM = 1;

/**
 * The stops of a set of routes, in order along each: the stations by the line, as
 * near as the map shows them for it, and its two ends (`RouteStop`).
 */
export async function routeStopsByIds(trackIds: number[]): Promise<RouteStops[]> {
  if (trackIds.length === 0) return [];

  const result = await pool.query<{
    track_id: number;
    from_station: string;
    to_station: string;
    length_km: number;
    first: [number, number];
    last: [number, number];
    stations: RouteStop[];
  }>(
    `
    SELECT
      r.track_id, r.from_station, r.to_station, r.length_km,
      ARRAY[ST_X(ST_StartPoint(r.geometry)), ST_Y(ST_StartPoint(r.geometry))] AS first,
      ARRAY[ST_X(ST_EndPoint(r.geometry)), ST_Y(ST_EndPoint(r.geometry))] AS last,
      COALESCE(near.stations, '[]'::json) AS stations
    FROM railway_routes r
    CROSS JOIN LATERAL (
      SELECT json_agg(
        json_build_object(
          -- Text: a BIGINT id is handled as a string
          'stationId', s.id::text,
          'name', s.name,
          'fraction', p.fraction,
          'coordinates', json_build_array(ST_X(p.point), ST_Y(p.point))
        )
        ORDER BY p.fraction
      ) AS stations
      FROM stations s
      CROSS JOIN LATERAL (
        SELECT ST_Transform(ST_ClosestPoint(r.geometry_3857, s.coordinates_3857), 4326) AS point
      ) c
      -- Clamped, and located from the point itself, as in findRoutesNearStations
      CROSS JOIN LATERAL (
        SELECT c.point, least(1, greatest(0, ST_LineLocatePoint(r.geometry, c.point))) AS fraction
      ) p
      WHERE s.near_route
        -- At the route's own latitude, not the station's, so the index on stations is usable
        AND ${withinMetersSql("s.coordinates_3857", "r.geometry_3857", "$2", "ST_Y(r.starting_coordinate)")}
    ) near
    WHERE r.track_id = ANY($1::int[]) AND r.is_public
    `,
    [trackIds, STATION_ROUTE_PROXIMITY_METERS],
  );

  return result.rows.map((row) => {
    const margin = row.length_km > 0 ? Math.min(END_STATION_KM / row.length_km, 0.5) : 0.5;
    const namesWhere = (test: (fraction: number) => boolean) =>
      row.stations.filter((s) => test(s.fraction)).map((s) => s.name);
    const [firstName, lastName] = routeEndNames(row.from_station, row.to_station, {
      first: namesWhere((fraction) => fraction <= margin),
      last: namesWhere((fraction) => fraction >= 1 - margin),
    });
    return {
      track_id: row.track_id,
      length_km: row.length_km,
      stops: mergeStops(
        [
          { stationId: null, name: firstName, fraction: 0, coordinates: row.first },
          { stationId: null, name: lastName, fraction: 1, coordinates: row.last },
        ],
        row.stations,
        row.length_km,
      ),
    };
  });
}

/**
 * The bounding box of the route aliased `alias`, as a `RouteBounds` column, NULL
 * where it has no geometry or isn't public — or, given `region`, where it is not in
 * that region (as `routeBoundsByIds` leaves both out). For a read that already lists the routes
 * a fit is made from (opening a journey or trip, a plan), which then unions the
 * boxes (`unionBounds`) rather than asking for them in a query of its own.
 *
 * The box is taken once (OFFSET 0 keeps the subquery from being flattened into
 * four copies): `boundsSql` on the column itself would read a long, TOASTed line
 * four times.
 */
export function routeBoxSql(alias: "rr" | "r", region: RegionId | null = null): string {
  const box = `(SELECT ${boundsSql("b")} FROM (SELECT Box2D(${alias}.geometry) AS b OFFSET 0) x WHERE b IS NOT NULL)`;
  const inRegion = region ? `AND ${regionContainsSql(region, `${alias}.starting_coordinate`)}` : "";
  return `CASE WHEN ${alias}.is_public ${inRegion} THEN ${box} END`;
}

/**
 * `RailwayRoute.ends` of the route aliased `alias`: its geometry's first and last
 * point, all a journey needs of the geometry to be read as station chains
 * (`journeyChains.ts`).
 */
export function routeEndsSql(alias: string): string {
  const geometry = `${alias}.geometry`;
  return `CASE WHEN ${geometry} IS NOT NULL THEN json_build_array(
      json_build_array(ST_X(ST_StartPoint(${geometry})), ST_Y(ST_StartPoint(${geometry}))),
      json_build_array(ST_X(ST_EndPoint(${geometry})), ST_Y(ST_EndPoint(${geometry})))
    ) END`;
}

/**
 * Metadata (no geometry beyond its two ends) for a specific set of routes by
 * track_id. Used to label logged parts held in localStorage, which retain only
 * the track id. A hidden route is among them, for a ride logged before it was hidden.
 */
export async function routeMetadataByIds(trackIds: number[]): Promise<RailwayRoute[]> {
  if (trackIds.length === 0) return [];

  const result = await pool.query<Omit<RailwayRoute, "geometry">>(
    `
    SELECT
      track_id,
      name,
      other_names,
      from_station,
      to_station,
      description,
      usage_type,
      usage_tags,
      link,
      link_name,
      line_class,
      length_km,
      start_country,
      end_country,
      is_valid,
      closed,
      closed_on,
      ${routeEndsSql("railway_routes")} AS ends
    FROM railway_routes
    WHERE track_id = ANY($1::int[])
      AND ${NOT_AI_ENTRY}
  `,
    [trackIds],
  );

  return result.rows.map((row) => ({
    ...row,
    geometry: "",
  }));
}
