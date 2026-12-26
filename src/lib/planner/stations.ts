/**
 * Which routes serve each of a journey's stations, and where along them the
 * station sits.
 */

import pool from "../db";
import { withinMetersSql } from "../mercatorDistance";
import type { Station } from "../shared/types";
import type { PlannerOptions } from "./routeGraph";
import { plannerRouteSql } from "./routeGraphCache";
import {
  MAX_TURN_KM,
  NAMED_STATION_METERS,
  pickTurnStation,
  type Turnaround,
  type TurnCandidate,
} from "./turnarounds";

/** Progressive tolerance levels (meters) for matching routes to a station */
const STATION_TOLERANCES = [100, 500, 1000, 2000, 5000];

/** Everything found near one station, per route serving it. */
export interface StationRouteMatch {
  /** The routes passing near the station. */
  routes: number[];
  /** Fraction along each route where the station sits, by track id. */
  fractions: Map<number, number>;
  /** The point on each route closest to the station, by track id. */
  points: Map<number, [number, number]>;
  /** How far each route passes from the station, in metres, by track id (`accessCosts`). */
  distances: Map<number, number>;
}

/**
 * Find the routes passing near each of the given stations, by station id.
 *
 * One indexed query covers every station at the widest tolerance; the
 * progressive narrowing then happens in memory. (Querying each tolerance level
 * separately meant up to six sequential scans per station, because
 * `ST_DWithin` on a `::geography` cast cannot use the geometry index.)
 *
 * Per station: the smallest tolerance level that matches anything wins, extended
 * to the next level up to catch nearby routes at slightly different distances
 * (e.g. parallel tracks at the same station). That widening also takes in other
 * lines merely passing near — one a few hundred metres off, with no stop there,
 * beside the line that does stop — so the search charges each route for how much further off it
 * passes than the nearest (`accessCosts`) rather than this narrowing harder: a big
 * station's own platforms can spread over hundreds of metres.
 *
 * Each match also carries where the station falls along that route, as a 0..1
 * fraction of its geometry: a station is regularly mid-route, and the search
 * charges a terminal route for the stretch between the station and the endpoint
 * it leaves through rather than for the whole line. And the point on the route
 * nearest the station, which is where a journey changing lines at a via gets on
 * or off it (see `changeCosts`). Both are kept for every route within the widest
 * tolerance, not only the matched ones — nothing asks about any other.
 *
 * Only the routes the search may ride (`options`) are matched: a station served
 * by nothing else would otherwise be "near" a route the graph does not hold.
 */
export async function findRoutesNearStations(
  stationIds: number[],
  options: PlannerOptions = {},
): Promise<Map<number, StationRouteMatch>> {
  const matches = new Map<number, StationRouteMatch>();
  for (const stationId of stationIds) {
    matches.set(stationId, {
      routes: [],
      fractions: new Map(),
      points: new Map(),
      distances: new Map(),
    });
  }
  if (stationIds.length === 0) return matches;

  const maxTolerance = STATION_TOLERANCES[STATION_TOLERANCES.length - 1];
  // An indexed, Mercator-scaled prefilter (withinMetersSql); the exact distance
  // is then measured on the few candidates that survive.
  const rows = await pool.query<{
    station_id: string | number;
    track_id: number;
    distance_m: number;
    frac: number;
    lon: number;
    lat: number;
  }>(
    `
      WITH s AS (
        SELECT id, coordinates, coordinates_3857 AS geom_3857
        FROM stations
        WHERE id = ANY($1)
      )
      SELECT
        s.id AS station_id,
        r.track_id,
        ST_Distance(c.point::geography, s.coordinates::geography) AS distance_m,
        -- Clamped: a point at the very end of the route can locate a float ulp
        -- past it (1.0000000000000002), which ST_LineSubstring refuses when the
        -- stretch is cut (cutTravelledStretches) and which would be stored as a
        -- partial ride's covered_end
        least(1, greatest(0, ST_LineLocatePoint(r.geometry, c.point))) AS frac,
        ST_X(c.point) AS lon,
        ST_Y(c.point) AS lat
      FROM s
      JOIN railway_routes r
        ON ${plannerRouteSql("r", options)}
       AND ${withinMetersSql("r.geometry_3857", "s.geom_3857", "$2", "ST_Y(s.coordinates)")}
      -- The route's point nearest the station, found once and in 3857, where it
      -- is the true nearest point to within centimetres: Mercator is conformal,
      -- and the scale barely changes across a few kilometres. Taken planar in
      -- 4326 it can be off by hundreds of metres (a degree of longitude is
      -- shorter than one of latitude). The distance is then measured on the
      -- spheroid from that point alone, rather than from the whole route as a
      -- geography, which costs several times more. The fraction is located from
      -- the same point, so it and the boarding point name one place on the route.
      CROSS JOIN LATERAL (
        SELECT ST_Transform(ST_ClosestPoint(r.geometry_3857, s.geom_3857), 4326) AS point
      ) c
      ORDER BY s.id, distance_m
      `,
    [stationIds, maxTolerance],
  );

  const byStation = new Map<number, { track_id: number; distance: number }[]>();
  for (const row of rows.rows) {
    const stationId = Number(row.station_id);
    const distance = row.distance_m;
    if (distance > maxTolerance) continue;
    if (!byStation.has(stationId)) byStation.set(stationId, []);
    byStation.get(stationId)!.push({ track_id: row.track_id, distance });
    const match = matches.get(stationId)!;
    match.fractions.set(row.track_id, row.frac);
    match.points.set(row.track_id, [Number(row.lon), Number(row.lat)]);
    match.distances.set(row.track_id, distance);
  }

  for (const stationId of stationIds) {
    const candidates = byStation.get(stationId) ?? [];

    for (let i = 0; i < STATION_TOLERANCES.length; i++) {
      if (!candidates.some((c) => c.distance <= STATION_TOLERANCES[i])) continue;
      const cutoff = STATION_TOLERANCES[Math.min(i + 1, STATION_TOLERANCES.length - 1)];
      matches.get(stationId)!.routes = candidates
        .filter((c) => c.distance <= cutoff)
        .map((c) => c.track_id);
      break;
    }
  }

  return matches;
}

/**
 * The station a plan turning round at a junction has to run on to, or null where it
 * needn't (`pickTurnStation`). Only the first MAX_TURN_KM of each onward route is
 * looked along, so a long line costs no more than a short one.
 */
export async function findTurnStation({
  arriving,
  leaving,
  onward,
}: Turnaround): Promise<Station | null> {
  if (onward.length === 0) return null;

  const [labels, stations] = await Promise.all([
    pool.query<{ track_id: number; from_station: string; to_station: string }>(
      "SELECT track_id, from_station, to_station FROM railway_routes WHERE track_id = ANY($1)",
      [[arriving, leaving]],
    ),
    // A BIGINT id comes back from pg as a string
    pool.query<TurnCandidate & { id: string; lon: number; lat: number }>(
      `
      WITH onward AS MATERIALIZED (
        SELECT
          r.length_km * least(1, $3 / r.length_km) AS km,
          -- From the turning point on, whichever way the route is stored
          CASE WHEN o.side = 'start'
            THEN ST_LineSubstring(r.geometry, 0, least(1, $3 / r.length_km))
            ELSE ST_Reverse(ST_LineSubstring(r.geometry, 1 - least(1, $3 / r.length_km), 1))
          END AS line
        FROM unnest($1::int[], $2::text[]) AS o(track_id, side)
        JOIN railway_routes r ON r.track_id = o.track_id
        WHERE r.length_km > 0
      ),
      projected AS MATERIALIZED (
        SELECT km, line, ST_Transform(line, 3857) AS line_3857 FROM onward
      )
      SELECT
        s.id,
        s.name,
        ST_X(s.coordinates) AS lon,
        ST_Y(s.coordinates) AS lat,
        ST_Distance(o.line::geography, s.coordinates::geography) AS distance,
        o.km * ST_LineLocatePoint(o.line_3857, s.coordinates_3857) AS km
      FROM projected o
      JOIN stations s
        ON s.near_route
       AND ${withinMetersSql("s.coordinates_3857", "o.line_3857", "$4", "ST_Y(ST_StartPoint(o.line))")}
      `,
      [onward.map((o) => o.trackId), onward.map((o) => o.side), MAX_TURN_KM, NAMED_STATION_METERS],
    ),
  ]);

  const labelsOf = (trackId: number) =>
    labels.rows.flatMap((r) => (r.track_id === trackId ? [r.from_station, r.to_station] : []));
  const station = pickTurnStation(labelsOf(arriving), labelsOf(leaving), stations.rows);
  return station && { id: station.id, name: station.name, coordinates: [station.lon, station.lat] };
}
