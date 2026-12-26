import type { RouteDetails, SelectedRoute } from "@/lib/shared/types";

/**
 * Where the mobile sheet's summary bar scrolls to in the Route Logger: the new
 * journey's fields while one is missing, its button once they are filled, or the
 * edit form while a saved journey is edited.
 */
export const NEW_JOURNEY_FORM_ID = "new-journey-form";

/** The stations a Journey Planner search ran between, by name — what a journey is usually called. */
export interface PlannedStops {
  from: string;
  via: string[];
  to: string;
}

/** A plan added to the selection, with the routes it actually added. */
export interface PlannedLeg {
  stops: PlannedStops;
  trackIds: number[];
}

/**
 * A route picked on the map, ridden whole. Never like its earlier rides: inheriting
 * how it was ridden would mark a fresh selection partial just because the route was
 * ridden in part once before.
 */
export function selectionFromDetails(details: RouteDetails): SelectedRoute {
  return {
    track_id: details.track_id,
    name: details.name ?? null,
    from_station: details.from_station,
    to_station: details.to_station,
    description: details.description ?? "",
    usage_types: "",
    link: details.link ?? null,
    date: null,
    journey_name: null,
    partial: null,
    length_km: details.length_km,
  };
}

/**
 * How much of a selected route the journey will log: the stretch measured on a
 * partial ride (by the Journey Planner, or as picked on the map), otherwise the
 * whole line.
 */
export function loggedLengthKm(route: SelectedRoute): number {
  return route.partial && route.travelled_length_km != null
    ? route.travelled_length_km
    : route.length_km;
}

/** The selection's total, as the journey will log it. */
export function selectionLengthKm(routes: SelectedRoute[]): number {
  return routes.reduce((sum, route) => sum + loggedLengthKm(route), 0);
}

/** "A to B via C" — the shape of the name field's placeholder. */
function nameFromStops(stops: string[]): string | null {
  // Consecutive repeats are one stop: where one planned leg ends and the next begins
  const seq = stops.filter((name, i) => name && name !== stops[i - 1]);
  if (seq.length < 2) return null;
  const from = seq[0];
  const to = seq[seq.length - 1];
  const via = seq.slice(1, -1);
  const base = from === to ? `${from} round trip` : `${from} to ${to}`;
  return via.length > 0 ? `${base} via ${via.join(", ")}` : base;
}

/** Where the ride over a route starts and ends: its stretch's ends, or the route's own. */
function rideEnds(route: SelectedRoute): [string, string] {
  return (route.partial && route.stretch_ends) || [route.from_station, route.to_station];
}

/**
 * The two ends of the selection, when its routes form one chain: the station names
 * that end an odd number of rides. The end on the first route picked goes first,
 * since that is usually where the clicking started. A loop or a branching selection
 * has no two ends.
 */
function selectionEnds(routes: SelectedRoute[]): string[] | null {
  if (routes.length === 0) return null;
  const counts = new Map<string, number>();
  for (const route of routes) {
    for (const name of rideEnds(route)) {
      counts.set(name, (counts.get(name) ?? 0) + 1);
    }
  }
  const ends = [...counts].filter(([, count]) => count % 2 === 1).map(([name]) => name);
  if (ends.length !== 2) return null;
  const first = rideEnds(routes[0]);
  const onFirst = (name: string) => first.includes(name);
  return !onFirst(ends[0]) && onFirst(ends[1]) ? [ends[1], ends[0]] : ends;
}

/**
 * A name to offer for the journey. The planner's stations are the better source —
 * the real stops, where the selection only knows the routes' endpoints, which may lie
 * past where the train was boarded — so a plan counts while any route it added is
 * still selected. Otherwise, the selection's own two ends.
 */
export function suggestJourneyName(legs: PlannedLeg[], routes: SelectedRoute[]): string | null {
  const selected = new Set(routes.map((route) => route.track_id));
  const live = legs.filter((leg) => leg.trackIds.some((id) => selected.has(id)));
  const planned = nameFromStops(live.flatMap(({ stops }) => [stops.from, ...stops.via, stops.to]));
  if (planned) return planned;
  const ends = selectionEnds(routes);
  return ends ? nameFromStops(ends) : null;
}
