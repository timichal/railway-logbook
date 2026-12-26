/**
 * The places a ride over part of a route can start or end at, and how two of them
 * picked on the map become the stretch ridden.
 *
 * Picking is two points. One point on the map is often on several routes (three of
 * them end at a junction), and it can't say which was meant. So the first point
 * keeps every route under it, and the second settles it: the route under both.
 */

import { haversineDistance } from "./geoUtils";
import { UNTRAVELLED_NOISE_KM } from "./routeCoverage";
import { foldForSearch } from "./searchText";

type Point = [number, number];

/**
 * Two stops of a route nearer than this along it are one place: OSM often has a
 * station more than once, or two operators' side by side (Toyama and
 * Dentetsu-Toyama). Stops a train runs between are further apart, trams' included.
 */
const SAME_PLACE_KM = 0.1;

/** A station along a route, or one of the route's two ends. */
export interface RouteStop {
  /** Null for a route's end that is at no station. */
  stationId: string | null;
  name: string;
  /** Where it sits along the route, in `ST_LineLocatePoint` space. */
  fraction: number;
  /** The point on the route's own line, not the station's. */
  coordinates: Point;
}

/** A route's stops, its two ends included. */
export interface RouteStops {
  track_id: number;
  length_km: number;
  stops: RouteStop[];
}

/** One click: where it was, and what was under it, topmost first. */
export interface StretchClick {
  point: Point;
  trackIds: number[];
  /** The station clicked, where one was. */
  stationId: string | null;
}

/** A stretch's first end: the stop picked on each of the routes under the click. */
export interface StretchStart {
  candidates: (RouteStops & { from: RouteStop })[];
}

/** The stretch between two stops of a route, `from` before `to` along its line. */
export interface PickedStretch {
  trackId: number;
  from: RouteStop;
  to: RouteStop;
}

/** The stop meant by a click: the station clicked, otherwise the nearest one. */
function stopAt(stops: RouteStop[], { point, stationId }: StretchClick): RouteStop | null {
  const clicked = stationId && stops.find((stop) => stop.stationId === stationId);
  if (clicked) return clicked;
  let nearest: RouteStop | null = null;
  let distance = Infinity;
  for (const stop of stops) {
    const d = haversineDistance(point, stop.coordinates);
    if (d < distance) {
      nearest = stop;
      distance = d;
    }
  }
  return nearest;
}

/** What the first click picked, given the stops of the routes under it, or null. */
export function startStretch(click: StretchClick, routes: RouteStops[]): StretchStart | null {
  const candidates = click.trackIds.flatMap((trackId) => {
    const route = routes.find((r) => r.track_id === trackId);
    const from = route && stopAt(route.stops, click);
    return from ? [{ ...route, from }] : [];
  });
  return candidates.length > 0 ? { candidates } : null;
}

/**
 * What the second click makes of the first: the stretch between them; "same" where
 * it is on the same route but at the same place, which is taken as calling it off;
 * or null where no route is under both, so the click starts afresh.
 */
export function endStretch(
  start: StretchStart,
  click: StretchClick,
): PickedStretch | "same" | null {
  const under = (route: RouteStops) =>
    click.trackIds.includes(route.track_id) ||
    (click.stationId !== null && route.stops.some((stop) => stop.stationId === click.stationId));

  const shared = start.candidates.filter(under);
  for (const { track_id: trackId, length_km, stops, from } of shared) {
    const to = stopAt(stops, click);
    if (!to || Math.abs(to.fraction - from.fraction) * length_km < SAME_PLACE_KM) continue;
    return from.fraction < to.fraction ? { trackId, from, to } : { trackId, from: to, to: from };
  }
  return shared.length > 0 ? "same" : null;
}

/** Whether a stretch leaves so little of the route out that it is ridden whole. */
export function isWholeRoute({ from, to }: PickedStretch, lengthKm: number): boolean {
  return lengthKm * (1 - (to.fraction - from.fraction)) < UNTRAVELLED_NOISE_KM;
}

/**
 * A route's stops from its two ends and the stations along it. The station at an
 * end is one stop with it, so that picking the two is picking one place: at the
 * end's point, and by the route's own label, which may be spelled otherwise
 * ("Rīga"), so a stretch from there joins the routes that end there. A junction
 * is no station's end, however near one is.
 */
export function mergeStops(
  [first, last]: [RouteStop, RouteStop],
  stations: RouteStop[],
  lengthKm: number,
): RouteStop[] {
  const along = [...stations];
  const withStation = (end: RouteStop): RouteStop => {
    if (end.name.endsWith("junction]")) return end;
    const distance = (stop: RouteStop) => Math.abs(stop.fraction - end.fraction) * lengthKm;
    const near = along
      .filter((stop) => distance(stop) < UNTRAVELLED_NOISE_KM)
      .sort((a, b) => distance(a) - distance(b));
    const label = foldForSearch(end.name);
    const station = near.find((stop) => foldForSearch(stop.name) === label) ?? near[0];
    if (!station) return end;
    along.splice(along.indexOf(station), 1);
    return { ...end, stationId: station.stationId };
  };
  const ends = [withStation(first), withStation(last)];
  return [ends[0], ...along, ends[1]];
}

/**
 * The names of a route's first and last point. Which end a label sits at is not
 * stored, so it is read off the stations nearby: `near` is the names of those by
 * the first and by the last point. From stands first where they don't say.
 */
export function routeEndNames(
  fromStation: string,
  toStation: string,
  near: { first: string[]; last: string[] },
): [string, string] {
  const at = (names: string[], label: string) =>
    names.some((name) => foldForSearch(name) === foldForSearch(label)) ? 1 : 0;
  const asStored = at(near.first, fromStation) + at(near.last, toStation);
  const swapped = at(near.first, toStation) + at(near.last, fromStation);
  return swapped > asStored ? [toStation, fromStation] : [fromStation, toStation];
}
