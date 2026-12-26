import type * as maplibregl from "maplibre-gl";
import { useCallback, useEffect, useRef, useState } from "react";
import { iconMarkup } from "@/components/ui/Icon";
import { actionErrorMessage } from "@/lib/actionResult";
import { COLORS } from "@/lib/map";
import { mapLibre } from "@/lib/map/maplibre";
import { routeDetailsAsync } from "@/lib/map/routeDetails";
import { getCoveredStretchesFor, getRouteStops } from "@/lib/publicReads";
import { selectionFromDetails } from "@/lib/selectedRoutes";
import { haversineDistance } from "@/lib/shared/geoUtils";
import type { RegionId } from "@/lib/shared/regions";
import {
  endStretch,
  isWholeRoute,
  type PickedStretch,
  type StretchClick,
  type StretchStart,
  startStretch,
} from "@/lib/shared/routeStops";
import type { SelectedRoute } from "@/lib/shared/types";
import { useToast } from "@/lib/toast";

/** The picked stretch as a selected route, or the route whole where it is all of it. */
async function selectedStretch(
  stretch: PickedStretch,
  region: RegionId,
): Promise<SelectedRoute | null> {
  const { trackId, from, to } = stretch;
  const [details, [covered]] = await Promise.all([
    routeDetailsAsync(trackId, region),
    getCoveredStretchesFor([
      { track_id: trackId, covered_start: from.fraction, covered_end: to.fraction },
    ]),
  ]);
  if (!details || !covered) return null;

  const route = selectionFromDetails(details);
  if (isWholeRoute(stretch, details.length_km)) return route;
  const meters = covered.coordinates.reduce(
    (sum, point, i, line) => (i === 0 ? 0 : sum + haversineDistance(line[i - 1], point)),
    0,
  );
  return {
    ...route,
    partial: true,
    covered,
    travelled_length_km: meters / 1000,
    stretch_ends: [from.name, to.name],
  };
}

/** The mark on a stretch's first end: what to do next, and a × to call it off. */
function startMark(name: string, touch: boolean, onRight: boolean, cancel: () => void) {
  const element = document.createElement("div");
  // Clicks go through it, to the line underneath, but for the ×
  element.className = `pointer-events-none flex items-center gap-1.5 text-xs text-fg ${
    onRight ? "" : "flex-row-reverse"
  }`;
  const dot = document.createElement("span");
  dot.className = "h-3.5 w-3.5 shrink-0 rounded-full border-2 border-white shadow";
  dot.style.backgroundColor = COLORS.highlight.view;
  const label = document.createElement("span");
  label.className =
    "flex w-max max-w-[45vw] items-center rounded bg-surface pr-1.5 shadow sm:max-w-none";
  const close = document.createElement("button");
  close.type = "button";
  close.className = "pointer-events-auto shrink-0 cursor-pointer p-1.5";
  close.setAttribute("aria-label", "Cancel");
  close.innerHTML = iconMarkup("close");
  close.addEventListener("click", (event) => {
    // The map would take it for a click on what lies under the mark
    event.stopPropagation();
    cancel();
  });
  const text = document.createElement("span");
  text.textContent = `From ${name}: ${touch ? "tap" : "Shift+click"} the other end`;
  label.append(close, text);
  element.append(dot, label);
  return element;
}

/**
 * Picking part of a line on the map: Shift+click at one end of the stretch, then at
 * the other (`routeStops.ts`); by touch, the route sheet's button and then a tap.
 * Returns the click's handler, whether a stretch is started, and `cancel`.
 *
 * The first end is marked on the map until the second is picked. The mark's × and
 * Escape call it off, and so does anything that leaves the Route Logger (`active`)
 * or the region.
 */
export function useStretchPick(
  map: React.RefObject<maplibregl.Map | null>,
  /** Puts the mark on a freshly built map (a scheme change). */
  mapLoaded: boolean,
  {
    active,
    region,
    onPick,
  }: { active: boolean; region: RegionId; onPick: (route: SelectedRoute) => void },
) {
  const { showError } = useToast();
  const [start, setStart] = useState<(StretchStart & { touch: boolean }) | null>(null);
  const startRef = useRef<typeof start>(null);
  // The first end's stops on their way: the clicks after it wait for them, in order
  const loading = useRef<Promise<void> | null>(null);
  // Counts the picks called off, whose waiting clicks are dropped
  const calledOff = useRef(0);
  // Counts the times the tab or the region was left. Only that drops a stretch
  // with both ends picked: its mark is gone, so a loss would go unseen
  const left = useRef(0);

  const update = useCallback((next: typeof startRef.current) => {
    startRef.current = next;
    setStart(next);
  }, []);

  const cancel = useCallback(() => {
    calledOff.current++;
    loading.current = null;
    update(null);
  }, [update]);

  // biome-ignore lint/correctness/useExhaustiveDependencies: leaving the tab or the region is the trigger.
  useEffect(
    () => () => {
      left.current++;
      cancel();
    },
    [active, region, cancel],
  );

  const handleStretchClick = useCallback(
    async (click: StretchClick, touch: boolean) => {
      const fail = (error: unknown) => {
        console.error("Error picking part of a line:", error);
        showError(actionErrorMessage(error, "Couldn't pick that part of the line"));
      };

      const pick = calledOff.current;
      while (loading.current) await loading.current;
      if (pick !== calledOff.current) return;

      const picked = startRef.current && endStretch(startRef.current, click);
      if (picked === "same") {
        update(null);
        return;
      }
      if (picked) {
        update(null);
        const visit = left.current;
        try {
          const route = await selectedStretch(picked, region);
          if (route && visit === left.current) onPick(route);
        } catch (error) {
          if (visit === left.current) fail(error);
        }
        return;
      }

      // Bare map: whatever was started stands. So it does by touch on any other
      // line, since there the route was chosen in its sheet and a tap often misses.
      if (click.trackIds.length === 0 || (touch && startRef.current)) return;
      const load = async () => {
        try {
          const routes = await getRouteStops(click.trackIds);
          if (pick !== calledOff.current) return;
          const next = startStretch(click, routes);
          update(next && { ...next, touch });
          loading.current = null;
        } catch (error) {
          if (pick !== calledOff.current) return;
          // With no first end, the clicks waiting for it mean nothing
          cancel();
          fail(error);
        }
      };
      loading.current = load();
      await loading.current;
    },
    [region, onPick, update, cancel, showError],
  );

  const stretchStarted = useCallback(
    () => startRef.current !== null || loading.current !== null,
    [],
  );

  // From the first click on, not only once its mark is there
  useEffect(() => {
    const handleKey = (event: KeyboardEvent) => {
      if (event.key === "Escape" && stretchStarted()) cancel();
    };
    window.addEventListener("keydown", handleKey);
    return () => window.removeEventListener("keydown", handleKey);
  }, [stretchStarted, cancel]);

  useEffect(() => {
    const m = map.current;
    if (!start || !m || !mapLoaded) return;

    const { from } = start.candidates[0];
    // The label goes to the side of the stop with more room
    const onRight = m.project(from.coordinates).x < m.getContainer().clientWidth / 2;
    const { Marker } = mapLibre();
    // Anchored so the dot, 14px across, sits on the stop itself
    const marker = new Marker({
      element: startMark(from.name, start.touch, onRight, cancel),
      anchor: onRight ? "left" : "right",
      offset: [onRight ? -7 : 7, 0],
    })
      .setLngLat(from.coordinates)
      .addTo(m);
    return () => {
      marker.remove();
    };
  }, [map, mapLoaded, start, cancel]);

  return { handleStretchClick, stretchStarted, cancelStretch: cancel };
}
