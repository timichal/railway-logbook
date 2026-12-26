/**
 * Journey-planner pathfinding over whole routes. See
 * `planner/CLAUDE.md` and the modules under `planner/` for the search itself.
 *
 * This module is the flow — find the stations' routes, search each segment,
 * work out what was travelled — and the reads that turn the plan into
 * `PlannerRoute`s. The pieces are under `planner/`: the network model
 * (`routeGraph.ts`) and its cache (`routeGraphCache.ts`), the search
 * (`routeSearch.ts`), the stations' routes (`stations.ts`) and the travelled
 * stretches (`routeVisits.ts`). The search and the stretches are pure.
 *
 * A plain module rather than a "use server" one: the web app reaches it through
 * `plannerActions.ts`, the mobile API through its own route handler, and
 * `inspectPath.ts` imports it straight from the CLI (MOBILE_APP_PLAN.md,
 * Phase 1). Nothing here touches a cookie or a request.
 */

import { unionBounds } from "./coordinateUtils";
import pool from "./db";
import type { PlannerOptions } from "./planner/routeGraph";
import { getRouteNetwork } from "./planner/routeGraphCache";
import {
  accessCosts,
  changeCosts,
  type SearchResult,
  searchSegment,
  type TerminalFractions,
} from "./planner/routeSearch";
import { planTrims, planVisits, type TrimSpec } from "./planner/routeVisits";
import {
  findRoutesNearStations,
  findTurnStation,
  type StationRouteMatch,
} from "./planner/stations";
import { findTurnarounds } from "./planner/turnarounds";
import { routeBoxSql } from "./routeQueries";
import { getUsagePluralLabel, MAX_VIA_STATIONS, type UsageType } from "./shared/constants";
import { REGIONS, type RegionId, regionOfPoint, regionUsagePluralLabel } from "./shared/regions";
import type { AddedVia, PartialRouteGeometry, PlannerRoute, RouteBounds } from "./shared/types";

export interface PathResult {
  routes: PlannerRoute[];
  totalDistance: number;
  /** What the map fits to when the plan is shown (`planBounds`); absent on a refusal. */
  bounds?: RouteBounds | null;
  /** The stations the plan was sent through besides the ones asked for, in order. */
  addedVias?: AddedVia[];
  error?: string;
}

/**
 * Get route details for a list of route IDs, with each route's box by track id
 * (for `planBounds`, so fitting the map to a plan costs no query of its own)
 */
async function getRouteDetails(
  routeIds: number[],
): Promise<{ routes: PlannerRoute[]; boxes: Map<number, RouteBounds> }> {
  const boxes = new Map<number, RouteBounds>();
  if (routeIds.length === 0) return { routes: [], boxes };

  const result = await pool.query<{
    track_id: number;
    name: string | null;
    from_station: string;
    to_station: string;
    description: string;
    length_km: number;
    box: RouteBounds | null;
  }>(
    `
    SELECT rr.track_id, rr.name, rr.from_station, rr.to_station, rr.description, rr.length_km,
      ${routeBoxSql("rr")} AS box
    FROM railway_routes rr
    WHERE rr.track_id = ANY($1)
    ORDER BY array_position($1, rr.track_id)
    `,
    [routeIds],
  );
  const routes = result.rows.map(({ box, ...row }) => {
    if (box) boxes.set(row.track_id, box);
    return { ...row, travelled_length_km: row.length_km };
  });
  return { routes, boxes };
}

/**
 * The lines a search rode, named as its region names them — "Regular lines" in
 * Europe, "JR lines or Non-JR lines" in Japan with the non-JR switch on — for the
 * message that says they do not connect the stations.
 */
/**
 * What a failed search adds when it left the closed lines out: someone logging a
 * past trip over a line since closed is told where the switch is, rather than
 * left to guess why the stations don't connect. Empty when they were searched.
 */
function closedLinesHint(options: PlannerOptions): string {
  return options.includeClosed
    ? ""
    : ' Inactive lines are searched only while "All inactive lines" is switched on.';
}

function searchedLinesLabel(regionId: RegionId | null, options: PlannerOptions): string {
  const types: readonly UsageType[] =
    regionId && options.includeSpecial ? REGIONS[regionId].ordinaryUsageTypes : [0];
  return types
    .map((type) => (regionId ? regionUsagePluralLabel(regionId, type) : getUsagePluralLabel(type)))
    .join(" or ");
}

/**
 * Cut each route down to the fraction range `planTrims` picked, with the length
 * of what is left, by track id.
 */
async function cutTravelledStretches(
  trims: TrimSpec[],
): Promise<Map<number, { geometry: PartialRouteGeometry; lengthKm: number }>> {
  const cut = new Map<number, { geometry: PartialRouteGeometry; lengthKm: number }>();
  if (trims.length === 0) return cut;

  const result = await pool.query<{
    track_id: number;
    lo: number;
    hi: number;
    usage_type: UsageType;
    geojson: string;
    length_km: number;
  }>(
    `
    SELECT
      t.track_id,
      t.lo,
      t.hi,
      r.usage_type,
      ST_AsGeoJSON(ST_LineSubstring(r.geometry, t.lo, t.hi)) AS geojson,
      ST_Length(ST_LineSubstring(r.geometry, t.lo, t.hi)::geography) / 1000 AS length_km
    FROM unnest($1::int[], $2::float8[], $3::float8[]) AS t(track_id, lo, hi)
    JOIN railway_routes r ON r.track_id = t.track_id
    `,
    [trims.map((s) => s.trackId), trims.map((s) => s.lo), trims.map((s) => s.hi)],
  );

  for (const row of result.rows) {
    const parsed = JSON.parse(row.geojson) as { coordinates: [number, number][] };
    if (!parsed.coordinates || parsed.coordinates.length < 2) continue;
    cut.set(row.track_id, {
      geometry: {
        track_id: row.track_id,
        // The fractions travel with the geometry: they are what gets stored when
        // the route is logged, so the stretch survives an OSM recalculation
        covered_start: Number(row.lo),
        covered_end: Number(row.hi),
        coordinates: parsed.coordinates,
        usage_type: row.usage_type,
      },
      lengthKm: Number(row.length_km),
    });
  }

  return cut;
}

/**
 * Find the shortest path of routes connecting from -> via -> to stations, over
 * Regular routes — and Special ones too where `options` asks (see `PlannerOptions`)
 */
export async function findRoutePathBetweenStations(
  fromStationId: number,
  toStationId: number,
  viaStationIds: number[] = [],
  options: PlannerOptions = {},
): Promise<PathResult> {
  // Refused here rather than in each caller, so the cap holds for the web action,
  // the HTTP handler and the CLI alike (see MAX_VIA_STATIONS)
  if (viaStationIds.length > MAX_VIA_STATIONS) {
    return {
      routes: [],
      totalDistance: 0,
      error: `A journey may have at most ${MAX_VIA_STATIONS} via stations`,
    };
  }

  // Normalized because station ids are bigint-backed: pg hands them back as
  // strings, and they are used as map keys below
  const stationSequence = [fromStationId, ...viaStationIds, toStationId].map(Number);

  // A leg from a station to itself has no stretch to cover: the direct finish
  // costs 0 and the plan would be a zero-width trim, which says nothing useful
  // (see planTrims). A loop (A via B to A) is fine — only consecutive stops are
  // refused.
  if (stationSequence.some((id, i) => i > 0 && id === stationSequence[i - 1])) {
    return {
      routes: [],
      totalDistance: 0,
      error: "Consecutive stops must be different stations",
    };
  }

  try {
    const [stations, network] = await Promise.all([
      findRoutesNearStations([...new Set(stationSequence)], options),
      getRouteNetwork(options),
    ]);

    // Every id in the sequence was asked about, so each has an entry
    const stops = stationSequence.map((id) => stations.get(id)!);

    // Validate we found routes near all stations
    if (stops[0].routes.length === 0) {
      return {
        routes: [],
        totalDistance: 0,
        error: `No routes found near starting station.${closedLinesHint(options)}`,
      };
    }
    if (stops[stops.length - 1].routes.length === 0) {
      return {
        routes: [],
        totalDistance: 0,
        error: `No routes found near ending station.${closedLinesHint(options)}`,
      };
    }
    for (let i = 1; i < stops.length - 1; i++) {
      if (stops[i].routes.length === 0) {
        return {
          routes: [],
          totalDistance: 0,
          error: `No routes found near via station ${i}.${closedLinesHint(options)}`,
        };
      }
    }

    // Find path sequentially between each pair of stations. A segment after a
    // via is seeded from every route serving the via, not only the one the
    // previous segment arrived on: where two lines cross mid-route, pinning the
    // second segment to the arriving line forced it out through an endpoint —
    // a detour, or no path at all — although the other line serves the via
    // directly. Carrying on along the arriving line is still one of the seeds,
    // and `planVisits` merges the two visits back into one when it is taken;
    // changing to another costs what `changeCosts` says.
    const segments: SearchResult[] = [];

    const searchStops = (
      from: StationRouteMatch,
      to: StationRouteMatch,
      previous: SearchResult | undefined,
      isLast: boolean,
    ): SearchResult | null => {
      // Getting on at the journey's start and off at its end costs the walk to a
      // line further off than the nearest (`accessCosts`). A via is costed by
      // `changeCosts` alone: charging the arrival there too would count a change's
      // walk twice, and charge a rider who stays on board for getting off
      const startCosts = previous
        ? changeCosts(previous.path[previous.path.length - 1], from.routes, from.points)
        : accessCosts(from.routes, from.distances);
      const endCosts = isLast ? accessCosts(to.routes, to.distances) : undefined;

      // Each segment is costed from its own pair of stations, so a via station
      // partway along a route splits that route's cost between the two segments
      const fractions: TerminalFractions = { from: from.fractions, to: to.fractions };

      return searchSegment(network, from.routes, to.routes, fractions, { startCosts, endCosts });
    };

    // Every stop travelled through, the added ones included
    const travelledStops = [stationSequence[0]];
    const addedVias: AddedVia[] = [];

    /**
     * Split a segment that turns round at a junction in two, at the station the
     * train runs on to before it can come back (`turnarounds.ts`). Each half is
     * looked at again, as a leg can turn more than once; `used` keeps it from
     * being sent to one station twice. A plan already at the via limit is left as
     * it is: the form fills these stations in, and the next search would be refused.
     * `reserved` counts the stations picked further out and not yet in `addedVias`.
     */
    const addTurnStations = async (
      segment: SearchResult,
      fromId: number,
      toId: number,
      previous: SearchResult | undefined,
      isLast: boolean,
      used: Set<number>,
      reserved = 0,
    ): Promise<void> => {
      for (const turnaround of findTurnarounds(segment, network)) {
        if (viaStationIds.length + addedVias.length + reserved >= MAX_VIA_STATIONS) break;
        const station = await findTurnStation(turnaround);
        if (!station) continue;
        const stationId = Number(station.id);
        if (used.has(stationId)) continue;

        const match =
          stations.get(stationId) ??
          (await findRoutesNearStations([stationId], options)).get(stationId)!;
        const there = searchStops(stations.get(fromId)!, match, previous, false);
        const back = there && searchStops(match, stations.get(toId)!, there, isLast);
        if (!back) continue;

        stations.set(stationId, match);
        const usedNow = new Set(used).add(stationId);
        await addTurnStations(there, fromId, stationId, previous, false, usedNow, reserved + 1);
        addedVias.push({ position: travelledStops.length - 2, station });
        await addTurnStations(
          back,
          stationId,
          toId,
          segments[segments.length - 1],
          isLast,
          usedNow,
          reserved,
        );
        return;
      }

      segments.push(segment);
      travelledStops.push(toId);
    };

    for (let i = 0; i < stops.length - 1; i++) {
      const isLast = i === stops.length - 2;
      const previous = segments[segments.length - 1];
      const segment = searchStops(stops[i], stops[i + 1], previous, isLast);
      if (!segment) {
        // The plan's region, from a route its first station is on: the search is
        // over both regions' one graph and never needed to know it before now
        const firstRoute = network.routeInfo.get(stops[0].routes[0]);
        const regionId = firstRoute ? regionOfPoint(firstRoute.startCoord) : null;
        return {
          routes: [],
          totalDistance: 0,
          error: `No path found for segment ${i + 1}. The stations might not be connected by ${searchedLinesLabel(regionId, options)}. Try adding via stations to break up the journey.${closedLinesHint(options)}`,
        };
      }

      const [fromId, toId] = [stationSequence[i], stationSequence[i + 1]];
      await addTurnStations(segment, fromId, toId, previous, isLast, new Set([fromId, toId]));
    }

    const visits = planVisits(segments, travelledStops, stations);
    const { trims, untravelled } = planTrims(visits, network.routeInfo);

    // Get route details, then cut each route down to the stretch travelled
    const [{ routes: pathRoutes, boxes }, stretches] = await Promise.all([
      getRouteDetails(visits.map((visit) => visit.trackId)),
      cutTravelledStretches(trims),
    ]);

    // A route the journey barely enters is not part of it
    const routes = pathRoutes.filter((route) => !untravelled.has(route.track_id));
    if (routes.length === 0) {
      return {
        routes: [],
        totalDistance: 0,
        error: "These stations are too close together on the line to log any track between them",
      };
    }

    for (const route of routes) {
      const stretch = stretches.get(route.track_id);
      if (!stretch) continue;
      route.partial = stretch.geometry;
      route.travelled_length_km = stretch.lengthKm;
    }

    const totalDistance = routes.reduce((sum, r) => sum + r.travelled_length_km, 0);

    return { routes, totalDistance, bounds: planBounds(routes, boxes), addedVias };
  } catch (error) {
    console.error("Error finding route path:", error);
    return {
      routes: [],
      totalDistance: 0,
      error: error instanceof Error ? error.message : "Unknown error",
    };
  }
}

/**
 * The bounds a plan is fitted to when it is shown: the whole routes' box, widened by
 * the stretch actually travelled on each partly covered one, so a plan joining a
 * 300km trunk mid-way fits to the part ridden. Not region-scoped — every route of a
 * plan is reached from its stations, so it never leaves their region. A refused plan
 * has no routes, and so no bounds.
 */
function planBounds(routes: PlannerRoute[], boxes: Map<number, RouteBounds>): RouteBounds | null {
  return unionBounds(
    routes.flatMap((route) =>
      route.partial
        ? route.partial.coordinates.map(([lng, lat]): RouteBounds => [lng, lat, lng, lat])
        : [boxes.get(route.track_id)],
    ),
  );
}

/**
 * A plan as the planner shows it: the path, with the bounds the map fits to. What
 * both transports call — the web's action and the app's `POST /planner`.
 */
export async function planJourney(
  fromStationId: number,
  toStationId: number,
  viaStationIds: number[] = [],
  options: PlannerOptions = {},
): Promise<PathResult & { bounds: RouteBounds | null }> {
  const result = await findRoutePathBetweenStations(
    fromStationId,
    toStationId,
    viaStationIds,
    options,
  );
  return { ...result, bounds: result.bounds ?? null };
}
