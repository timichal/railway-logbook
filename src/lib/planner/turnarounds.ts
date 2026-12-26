/**
 * Where a plan turns round at a junction, and the station it has to run on to.
 *
 * Two lines can meet at a point that is no station ("Staňkov [junction]"), with the
 * station a few km further on, along the one route that covers both lines from
 * there. A journey from one line to the other changes trains, or reverses, at that
 * station, but the search goes from route to route at the junction itself and
 * leaves the stretch to the station out. No train can turn there, so the planner
 * sends such a journey on to the station and back, by adding it as a via
 * (`findRoutePathBetweenStations`).
 *
 * Pure: `findTurnStation` (`stations.ts`) reads the stations.
 */

import { UNTRAVELLED_NOISE_KM } from "../shared/routeCoverage";
import { foldForSearch } from "../shared/searchText";
import { type EndpointSide, getEndpointCoord, oppositeSide, type RouteNetwork } from "./routeGraph";
import { doublesBackAt, isBacktrackingAt, resolveEntry, type SearchResult } from "./routeSearch";

/** A point where a plan leaves one route and doubles back along another. */
export interface Turnaround {
  arriving: number;
  leaving: number;
  /**
   * The routes a train could carry on along from there and come back by, without
   * doubling back at the point itself, each with the end it has there.
   */
  onward: { trackId: number; side: EndpointSide }[];
}

/** A station along an onward route. */
export interface TurnCandidate {
  name: string;
  /** How far along the route it is from the turning point. */
  km: number;
  /** How far it is from the route's track, in metres. */
  distance: number;
}

/** How far on to look for the station. Past this, the plan is left as it is. */
export const MAX_TURN_KM = 10;

/** How far off the track the station a junction is named after may be, in metres. */
export const NAMED_STATION_METERS = 500;

/** The same for any other station, which must not be one on a line nearby. */
const OTHER_STATION_METERS = 100;

const JUNCTION_SUFFIX = /\s*\[[^\]]*junction\]$/;

/** The turnarounds of one segment's path, in the order travelled. */
export function findTurnarounds(segment: SearchResult, network: RouteNetwork): Turnaround[] {
  const { graph, routeInfo } = network;
  const { path, sides } = segment;
  const turnarounds: Turnaround[] = [];

  for (let i = 0; i < path.length - 1; i++) {
    if (!doublesBackAt(segment, i, routeInfo)) continue;
    const arriving = routeInfo.get(path[i])!;
    const leaving = routeInfo.get(path[i + 1])!;
    const arrivingSide = sides[i]!;
    const leavingSide = oppositeSide(sides[i + 1]!);
    const point = getEndpointCoord(arriving, arrivingSide);

    const onward = graph.getNeighbors(arriving.track_id).flatMap((trackId) => {
      const info = routeInfo.get(trackId);
      if (!info || trackId === leaving.track_id) return [];
      const entry = resolveEntry(info, point);
      if (!entry) return [];
      const side = oppositeSide(entry.exitSide);
      const runsThrough =
        !isBacktrackingAt(arriving, arrivingSide, info, side) &&
        !isBacktrackingAt(info, side, leaving, leavingSide);
      return runsThrough ? [{ trackId, side }] : [];
    });
    turnarounds.push({ arriving: arriving.track_id, leaving: leaving.track_id, onward });
  }

  return turnarounds;
}

/**
 * The station a train turning between two routes runs on to, out of those along the
 * onward routes, or null where the plan stands as it is.
 *
 * `arriving` and `leaving` are the two routes' From and To labels. Only a point both
 * call a junction counts: a line may well turn round at a station. The station the
 * junction is named after comes first, since the nearest is often a halt on the way
 * to it; one that lies behind the train, on the line it came by, is not among the
 * candidates, and the next station on is taken instead. A station at the point
 * itself is where the train turns, so there is nothing to add.
 */
export function pickTurnStation<T extends TurnCandidate>(
  arriving: string[],
  leaving: string[],
  candidates: T[],
): T | null {
  const names = arriving
    .filter((label) => JUNCTION_SUFFIX.test(label) && leaving.includes(label))
    .map((label) => foldForSearch(label.replace(JUNCTION_SUFFIX, "")));
  if (names.length === 0) return null;

  const nearest = (stations: T[]) =>
    stations.reduce<T | null>((best, s) => (best === null || s.km < best.km ? s : best), null);
  const station =
    nearest(
      candidates.filter(
        (s) => s.distance <= NAMED_STATION_METERS && names.includes(foldForSearch(s.name)),
      ),
    ) ?? nearest(candidates.filter((s) => s.distance <= OTHER_STATION_METERS));

  return station && station.km >= UNTRAVELLED_NOISE_KM && station.km <= MAX_TURN_KM
    ? station
    : null;
}
