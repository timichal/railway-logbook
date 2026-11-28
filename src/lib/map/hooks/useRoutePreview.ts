import { useEffect, useEffectEvent, useState } from "react";
import { actionErrorMessage, unwrap } from "@/lib/actionResult";
import { findRailwayPathFromCoordinates } from "@/lib/adminMapActions";
import type { AdminPathFor } from "@/lib/adminPathSearch";

/** The admin's two picked points: a new route's or scenic line's, or a geometry edit's re-pick. */
export interface CreateFormCoordinates {
  startingCoordinate: [number, number] | null;
  endingCoordinate: [number, number] | null;
}

/** The path found between the two picked points: what the admin map draws and a save stores. */
export interface PathPreview {
  partIds: string[];
  coordinates: [number, number][];
  startCoordinate: [number, number];
  endCoordinate: [number, number];
  hasBacktracking?: boolean;
  /** Measured by the server as a save measures it, so the two agree; null for a path too short to measure. */
  lengthKm: number | null;
}

/**
 * The admin's route preview: searched for as soon as both points are picked, and
 * shown only while they still are.
 *
 * Derived from the points rather than kept beside them, because every way of
 * dropping a point (clearing it, a region switch, selecting a route, a save)
 * has to drop the preview too, and a preview left behind was a path on the map
 * that the form would still save. For the same reason a search whose points
 * changed while it ran is discarded — its answer is for points no longer picked.
 * Points are compared by identity: each click makes a new array.
 *
 * `pathFor` is what is being drawn (`AdminPathFor`): a scenic line searches as its
 * save does, a route keeps off other routes' track but not its own, and keeps a
 * reversal it is marked as making on purpose. A path found for something else
 * (the flag ticked meanwhile, too) is discarded the same way. `scenic`, `trackId`
 * and `intendedBacktracking` are taken apart so that a new object each render
 * doesn't search again.
 *
 * Lives with the page, not the New Route / New Scenic tabs, which unmounts with the mobile drawer.
 */
export function useRoutePreview(
  start: [number, number] | null,
  end: [number, number] | null,
  onError: (message: string) => void,
  pathFor: AdminPathFor,
): PathPreview | null {
  const scenic = pathFor.scenic;
  const trackId = pathFor.scenic ? null : pathFor.trackId;
  const intendedBacktracking = pathFor.scenic ? false : pathFor.intendedBacktracking;
  const [found, setFound] = useState<
    | (PathPreview & { scenic: boolean; trackId: number | null; intendedBacktracking: boolean })
    | null
  >(null);
  const reportError = useEffectEvent(onError);

  useEffect(() => {
    // Dropped rather than only hidden: with a point gone, nothing can make it
    // current again, and the coordinates run to thousands of points.
    if (!start || !end) {
      setFound(null);
      return;
    }
    let cancelled = false;

    findRailwayPathFromCoordinates(
      start,
      end,
      scenic ? { scenic } : { scenic, trackId, intendedBacktracking },
    )
      .then(unwrap)
      .then((result) => {
        if (cancelled) return;
        if (!result) {
          reportError(
            "No path found between the selected coordinates within 222km. Make sure both points are on connected railway parts.",
          );
          return;
        }
        setFound({
          partIds: result.partIds,
          coordinates: result.coordinates,
          startCoordinate: start,
          endCoordinate: end,
          hasBacktracking: result.hasBacktracking,
          lengthKm: result.lengthKm,
          scenic,
          trackId,
          intendedBacktracking,
        });
      })
      .catch((error) => {
        if (cancelled) return;
        console.error("Preview: path search failed:", error);
        reportError(`Error finding a path: ${actionErrorMessage(error)}`);
      });

    return () => {
      cancelled = true;
    };
  }, [start, end, scenic, trackId, intendedBacktracking]);

  return found &&
    found.startCoordinate === start &&
    found.endCoordinate === end &&
    found.scenic === scenic &&
    found.trackId === trackId &&
    found.intendedBacktracking === intendedBacktracking
    ? found
    : null;
}
