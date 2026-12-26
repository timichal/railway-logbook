import type * as maplibreglType from "maplibre-gl";
import { iconMarkup } from "@/components/ui/Icon";
import { featuresAt, ROUTE_HIT_LAYERS } from "@/lib/map/featuresAt";
import {
  HIGHLIGHT_LAYER_IDS,
  PARTIAL_HIGHLIGHT_LAYER_IDS,
} from "@/lib/map/hooks/useRouteHighlighting";
import { createMapHover, type FeatureProperties } from "@/lib/map/interactions/mapHover";
import { mapLibre } from "@/lib/map/maplibre";
import {
  loadRouteDetails,
  onRouteDetails,
  routeDetails,
  routeDetailsAsync,
} from "@/lib/map/routeDetails";
import {
  DOUBLE_CLICK_HINT,
  escapeHtml,
  formatRouteBody,
  formatStationBody,
  popupLink,
  safeHref,
} from "@/lib/map/utils/tooltipFormatting";
import { selectionFromDetails } from "@/lib/selectedRoutes";
import { ROUTE_CLICK_LAYER_ID } from "@/lib/shared/map/layers";
import { routeLinkLabel } from "@/lib/shared/map/routeFeature";
import type { RouteRide } from "@/lib/shared/map/routeRides";
import type { RegionId } from "@/lib/shared/regions";
import type { StretchClick } from "@/lib/shared/routeStops";
import type { RouteDetails, SelectedRoute, Station } from "@/lib/shared/types";
import { type ButtonVariant, btn } from "@/lib/ui/buttonStyles";

/** What a tap on a route would do, as the touch sheet's button has to word it. */
interface RouteTapAction {
  /** "Add to selection", "Remove from journey" — whatever the tap is about to do. */
  label: string;
}

export interface UserMapInteractionCallbacks {
  /**
   * Omitted on the read-only shared map (`/shared/<token>`): nothing can be
   * selected there, so a pointer gets the hover popup and a finger gets an info
   * sheet with no action button — but both still get to read the route.
   */
  onRouteClick?: (feature: SelectedRoute) => void;
  onStationClick?: (station: Station | null) => void;
  /**
   * One end of a stretch of a line picked (`useStretchPick`): with a mouse by a
   * Shift+click, by a finger with the sheet's button and then a tap at the other
   * end. No other click handler acts on such a click.
   */
  onStretchClick?: (click: StretchClick, touch: boolean) => void;
  /** Whether a stretch waits for its other end, which the next tap then picks. */
  stretchStarted?: () => boolean;
  /** Region the map is showing — decides how a route's popup is labelled. */
  region: RegionId;
  /**
   * How the touch sheet's action button should read for this route, and null when
   * a tap has nothing to act on (the sidebar is on a tab that ignores route
   * clicks). Only the sheet asks: with a mouse the tap *is* the action, so there
   * is no button to label.
   */
  routeTapAction?: (trackId: number) => RouteTapAction | null;
  /**
   * The map owner's ride on a route (`routeRides.ts`), for the popup's "Most
   * recent" row. The tile carries no rides: it is the same for everyone.
   */
  routeRide?: (trackId: number) => RouteRide | undefined;
}

interface SheetAction {
  label: string;
  variant: ButtonVariant;
  onClick: () => void;
  /** Marks a button that leaves for a website, whose label may be only a name. */
  external?: boolean;
}

/** How far a pressed mouse may move and still be clicking, as MapLibre's `clickTolerance`. */
const CLICK_TOLERANCE_PX = 3;

/** Everything a route is clicked through: its click buffer, and the highlights on top. */
const ROUTE_CLICK_LAYERS = [
  ...PARTIAL_HIGHLIGHT_LAYER_IDS,
  ...ROUTE_HIT_LAYERS,
  ...HIGHLIGHT_LAYER_IDS,
];

/**
 * How long after a touch sheet closes a tap still counts as part of the gesture
 * that closed it. Comfortably over the platforms' ~300ms double-tap window, and
 * short enough that a deliberate second tap is not swallowed.
 */
const SHEET_TAP_GRACE_MS = 400;

/** The room left between a touch sheet and the map's edge, and a finger and its button's. */
const SHEET_EDGE_PX = 8;

/**
 * Setup all map interactions for user map
 *
 * **Hover is a pointer affordance, and a finger has no hover.** iOS synthesizes a
 * `mousemove` on tap, so the popups half-worked on a phone: the popup arrived on
 * the same tap that selected the route, and it told the reader to *double-click*
 * to open a link — an instruction with no meaning on touch, served by a `dblclick`
 * handler whose `preventDefault` cost every route its double-tap-to-zoom.
 *
 * So a tap gets a **sheet** instead: the same title, badges and body, plus buttons
 * for the two things a mouse gets by hovering and double-clicking. The tap no
 * longer acts on the route by itself — the button does, which is also what makes
 * "what does tapping this route do" answerable before committing to it. The hover
 * popups and the double-click stay exactly as they were for a pointer; every
 * handler, and the hover, branches on `lastPointerWasTouch`, tracked from the
 * pointer events that precede whatever MapLibre goes on to synthesize.
 *
 * The callbacks are asked for afresh on every event rather than taken once here,
 * so the handlers are attached once per map: re-attaching them whenever a callback
 * changed (a sidebar tab switch, a journey card opening) took down whatever popup
 * or sheet was open along with the old set.
 */
export function setupUserMapInteractions(
  mapInstance: maplibreglType.Map,
  getCallbacks: () => UserMapInteractionCallbacks,
) {
  // Seeded from the media query so that even a first tap is treated as one, then
  // kept honest by the pointer events themselves — a hybrid laptop goes back to
  // hover popups the moment its mouse moves.
  let lastPointerWasTouch =
    typeof window !== "undefined" && window.matchMedia("(hover: none)").matches;
  const handlePointer = (e: PointerEvent) => {
    lastPointerWasTouch = e.pointerType === "touch";
  };
  const canvasContainer = mapInstance.getCanvasContainer();
  canvasContainer.addEventListener("pointerdown", handlePointer, { passive: true });
  canvasContainer.addEventListener("pointermove", handlePointer, { passive: true });

  /**
   * **A tap in the sheet is not a tap on the map, and the other way round.**
   *
   * The sheet is hung on its own button, so it sits directly over the route it
   * describes, and the two targets overlap on screen even though they do not in
   * the DOM. Everything below enforces the separation by geometry rather than by
   * trusting where a synthesized event says it landed:
   *
   * - a click whose point falls inside the sheet belongs to the sheet, and the map
   *   handlers ignore it outright;
   * - a click outside it is the dismissal, and nothing else — so the sheet cannot
   *   close and immediately reopen in one gesture;
   * - **but never within `SHEET_TAP_GRACE_MS` of the sheet opening.** A tap that
   *   reaches the map more than once (a compatibility click behind a pointer one,
   *   say) would otherwise have its second delivery dismiss what its first had
   *   just opened. A sheet is not dismissed by the gesture that opened it;
   * - for `SHEET_TAP_GRACE_MS` after a sheet closes, a tap is still the tail of the
   *   gesture that closed it and is swallowed too. That is what stops the second
   *   tap of a double tap — the one that pressed the button — from opening the
   *   sheet straight back up;
   * - and double-click zoom is suspended over the same span, so a press in the
   *   sheet followed by a tap on the map cannot be read as a double tap and zoom.
   */
  let openSheet: maplibreglType.Popup | null = null;
  let sheetOpenedAt = Number.NEGATIVE_INFINITY;
  let sheetClosedAt = Number.NEGATIVE_INFINITY;

  let doubleClickZoomSuspended = false;
  let resumeZoomTimer: ReturnType<typeof setTimeout> | null = null;
  const resumeDoubleClickZoom = () => {
    if (!doubleClickZoomSuspended) return;
    doubleClickZoomSuspended = false;
    mapInstance.doubleClickZoom?.enable();
  };
  const suspendDoubleClickZoom = () => {
    if (resumeZoomTimer) {
      clearTimeout(resumeZoomTimer);
      resumeZoomTimer = null;
    }
    if (doubleClickZoomSuspended || !mapInstance.doubleClickZoom?.isEnabled()) return;
    mapInstance.doubleClickZoom.disable();
    doubleClickZoomSuspended = true;
  };

  /**
   * One tap fires every click handler here — the map-wide route one, plus the
   * layer-scoped station and note ones where those were hit — so the verdict is
   * recorded against the DOM event and the rest of them stand down for it.
   */
  let sheetTookEvent: Event | null = null;
  const sheetTookThisClick = (
    e: maplibreglType.MapMouseEvent | maplibreglType.MapLayerMouseEvent,
  ) => {
    if (sheetTookEvent === e.originalEvent) return true;

    let took: boolean;
    if (openSheet) {
      const box = openSheet.getElement()?.getBoundingClientRect();
      const canvas = canvasContainer.getBoundingClientRect();
      // e.point is canvas-relative; the sheet's rect is not.
      const inside =
        !!box &&
        e.point.x >= box.left - canvas.left &&
        e.point.x <= box.right - canvas.left &&
        e.point.y >= box.top - canvas.top &&
        e.point.y <= box.bottom - canvas.top;
      // Inside, the sheet's own listener owns the tap; outside, this is it being
      // dismissed — unless the sheet has only just opened, in which case this is
      // still the gesture that opened it. Either way the map does nothing with it.
      const justOpened = performance.now() - sheetOpenedAt < SHEET_TAP_GRACE_MS;
      if (!inside && !justOpened) openSheet.remove();
      took = true;
    } else {
      took = performance.now() - sheetClosedAt < SHEET_TAP_GRACE_MS;
    }

    if (took) sheetTookEvent = e.originalEvent;
    return took;
  };

  /**
   * The hover popup and cursor (`mapHover.ts`, shared with the admin map). A
   * finger has no hover: on touch they are left alone, so a tap's synthesized
   * `mousemove` can neither open a popup nor take the sheet away. A popup opening
   * for a mouse that moved after a tap takes the sheet's place.
   */
  const hover = createMapHover(mapInstance, {
    enabled: () => !lastPointerWasTouch,
    onShow: () => openSheet?.remove(),
  });

  // The route text isn't in the tile (`routeDetails`): fetched now, so it is here
  // before a pointer is, and a popup opened before it arrived is filled in then.
  void loadRouteDetails(getCallbacks().region);
  const stopDetails = onRouteDetails(hover.refresh);
  let disposed = false;
  /** Every map click, counted: a route click that had to wait is dropped if another came since. */
  let clicks = 0;

  /** Whatever popup is open, the hover popup or the sheet. */
  const removePopup = () => {
    hover.hide();
    openSheet?.remove();
  };

  /**
   * The touch sheet: the same body, plus a column of buttons.
   *
   * **There is no × on it, because every tap ends it.** A tap in the sheet closes
   * it through the listener below, a button having run its action on the way past;
   * a tap outside closes it through `sheetTookThisClick`, which the map's click
   * handlers consult first. One rule, so no press can leave the sheet behind.
   * Both paths close **this** popup, and its `close` event clears `openSheet` if
   * it still points at it.
   *
   * The buttons sit at `sm` and shrink-to-fit rather than at the mobile paths'
   * usual full-width 44pt: this is a popup roughly the width of a phone, and two
   * stacked bars that size read as the point of the sheet rather than as a
   * footnote under the route they describe.
   *
   * **The first button is hung on the tapped point itself**, so the second tap of
   * a double tap presses it without the finger going looking for it — which is
   * what selecting a route is meant to cost. That means anchoring the sheet by
   * something inside it, so it is opened at `center` (one offset solves both axes,
   * unlike the edge anchors) and then measured: the offset that moves the sheet's
   * centre onto its button's centre puts the button on the point. The body ends up
   * above the finger, where it can be read. The buttons are stacked, since one beside
   * the first would be off a phone's screen for any tap in its right half, and near
   * an edge the sheet moves back in as far as the button stays under the finger. A sheet with no action to press keeps
   * the ordinary anchored-with-a-tip popup.
   */
  const openTouchSheet = (
    lngLat: maplibreglType.LngLatLike,
    className: string,
    body: string,
    actions: SheetAction[],
  ) => {
    removePopup();

    const content = document.createElement("div");
    content.className = className;
    content.style.color = "var(--color-fg)";
    content.innerHTML = body;

    let primaryButton: HTMLButtonElement | null = null;
    if (actions.length > 0) {
      const column = document.createElement("div");
      // Centred, so the sheet sits squarely over the point rather than hanging off
      // to one side of it. The first button is the lowest: below the point the others
      // could be behind the sidebar's bottom sheet.
      column.className = "flex flex-col-reverse items-center gap-2 mt-3";
      for (const action of actions) {
        const button = document.createElement("button");
        button.type = "button";
        button.className = btn(action.variant, "sm");
        button.textContent = action.label;
        if (action.external) button.insertAdjacentHTML("beforeend", iconMarkup("externalLink"));
        button.addEventListener("click", action.onClick);
        column.appendChild(button);
        primaryButton ??= button;
      }
      content.appendChild(column);
    }

    const { Popup } = mapLibre();
    const popup = new Popup({
      closeButton: false,
      // Dismissal is `sheetTookThisClick`, not MapLibre's own: its closer is
      // registered on the map during the very click that opens the sheet, and it
      // would race the handlers here over which of them acts on the next tap.
      closeOnClick: false,
      maxWidth: "min(20rem, calc(100vw - 2rem))",
      // Drops the tip a centred sheet has no edge to point from (globals.css).
      className: primaryButton ? "map-touch-sheet-on-point" : undefined,
      anchor: primaryButton ? "center" : undefined,
    })
      .setLngLat(lngLat)
      .setDOMContent(content)
      .addTo(mapInstance);
    openSheet = popup;
    sheetOpenedAt = performance.now();
    suspendDoubleClickZoom();
    popup.on("close", () => {
      if (openSheet !== popup) return;
      openSheet = null;
      sheetClosedAt = performance.now();
      resumeZoomTimer = setTimeout(resumeDoubleClickZoom, SHEET_TAP_GRACE_MS);
    });

    const element = popup.getElement();
    element?.addEventListener("click", () => popup.remove());

    if (primaryButton && element) {
      // Both rects come out of the same transformed space, so their difference is
      // the shift in screen pixels that MapLibre's offset takes: `center` put the
      // sheet's middle on the tapped point, and this moves the sheet until the
      // button's middle is what sits there.
      const sheetBox = element.getBoundingClientRect();
      const buttonBox = primaryButton.getBoundingClientRect();
      const x = sheetBox.left + sheetBox.width / 2 - (buttonBox.left + buttonBox.width / 2);
      const canvas = canvasContainer.getBoundingClientRect();
      const pastLeft = Math.max(0, canvas.left + SHEET_EDGE_PX - (sheetBox.left + x));
      const pastRight = Math.max(0, sheetBox.right + x - (canvas.right - SHEET_EDGE_PX));
      const reach = Math.max(0, buttonBox.width / 2 - SHEET_EDGE_PX);
      popup.setOffset([
        x + Math.min(pastLeft, reach) - Math.min(pastRight, reach),
        sheetBox.top + sheetBox.height / 2 - (buttonBox.top + buttonBox.height / 2),
      ]);
    }
  };

  const openLink = (value: unknown) => {
    if (safeHref(value)) window.open(String(value), "_blank", "noopener,noreferrer");
  };

  /** The route popup's body; the sheet carries a button in place of the link row. */
  const buildRouteBody = (
    trackId: number,
    properties: FeatureProperties,
    details: RouteDetails | undefined,
    { linkRow }: { linkRow: boolean },
  ) => {
    const { region, routeRide } = getCallbacks();
    return formatRouteBody(properties, details, routeRide?.(trackId), region, {
      linkRow,
      linkHint: DOUBLE_CLICK_HINT,
    });
  };

  /** `sourceRow` mirrors `linkRow` above: the sheet gets a button, not a hint. */
  const buildNoteBody = (properties: FeatureProperties, { sourceRow }: { sourceRow: boolean }) => {
    let body = "";
    if (properties.text) {
      body += `<div style="white-space: pre-wrap;">${escapeHtml(properties.text)}</div>`;
    }
    const source = sourceRow ? popupLink(properties.source, "Source", DOUBLE_CLICK_HINT) : "";
    if (source) body += `<div style="margin-top: 6px;">${source}</div>`;
    return body;
  };

  /**
   * The route under a point, through the click buffer and the highlights on top.
   * A highlighted stretch is its own GeoJSON carrying only the route's id, so the
   * route is read from the tile — loaded, since the stretch is on screen, and found
   * even while its usage type is switched off the map, which is when the stretch is
   * the only thing there to tap.
   */
  const routeFeatureAt = (point: maplibreglType.PointLike) => {
    const feature = featuresAt(mapInstance, point, ROUTE_CLICK_LAYERS)[0];
    if (!feature || feature.source === "railway_routes") return feature;
    return mapInstance.querySourceFeatures("railway_routes", {
      sourceLayer: "railway_routes",
      filter: ["==", ["id"], Number(feature.id)],
    })[0];
  };

  /**
   * Whether a click picks the end of a stretch: one with Shift, or a finger's tap
   * while a stretch waits for its other end. Recorded against the DOM event, as
   * `sheetTookThisClick` is: the first handler ends the stretch, and the rest must
   * still stand down.
   */
  let stretchEvent: Event | null = null;
  const picksStretch = (e: maplibreglType.MapMouseEvent) => {
    if (stretchEvent === e.originalEvent) return true;
    const { onStretchClick, stretchStarted } = getCallbacks();
    const picks = lastPointerWasTouch ? !!stretchStarted?.() : e.originalEvent.shiftKey;
    if (!onStretchClick || !picks) return false;
    stretchEvent = e.originalEvent;
    return true;
  };

  /**
   * MapLibre takes every Shift+press for the start of a box zoom (Shift+drag) and
   * swallows the click it ends in, zooming in if the hand moved by a pixel. So a
   * press that was no drag is taken off the box zoom as it is released, before
   * MapLibre hears of it (hence the capture phase), and arrives as a click.
   */
  let shiftPress: { x: number; y: number } | null = null;
  const handleShiftDown = (e: MouseEvent) => {
    const picks = e.button === 0 && e.shiftKey && !!getCallbacks().onStretchClick;
    shiftPress = picks ? { x: e.clientX, y: e.clientY } : null;
  };
  const handleShiftUp = (e: MouseEvent) => {
    if (!shiftPress || e.button !== 0) return;
    const moved = Math.hypot(e.clientX - shiftPress.x, e.clientY - shiftPress.y);
    shiftPress = null;
    if (moved < CLICK_TOLERANCE_PX) mapInstance.boxZoom.reset();
  };
  canvasContainer.addEventListener("mousedown", handleShiftDown);
  window.addEventListener("mouseup", handleShiftUp, { capture: true });

  const handleRouteClick = async (e: maplibreglType.MapMouseEvent) => {
    const click = ++clicks;
    // Map-wide, so this fires for every tap and is where an open sheet is taken
    // away — including a tap on bare map, which the layer-scoped handlers miss.
    if (sheetTookThisClick(e)) return;

    let callbacks = getCallbacks();
    if (picksStretch(e)) {
      const ids = featuresAt(mapInstance, e.point, ROUTE_CLICK_LAYERS).map((f) => Number(f.id));
      const station = featuresAt(mapInstance, e.point, ["stations"])[0];
      callbacks.onStretchClick?.(
        {
          point: e.lngLat.toArray(),
          trackIds: [...new Set(ids)].filter((id) => id > 0),
          stationId: station?.properties?.id != null ? String(station.properties.id) : null,
        },
        lastPointerWasTouch,
      );
      return;
    }
    const { onStationClick } = callbacks;
    const touch = lastPointerWasTouch;

    // With a pointer there is nothing to do here on a read-only map; a finger still
    // gets the sheet, which is the only way to read a route where hover cannot.
    if (!callbacks.onRouteClick && !touch) return;

    // Public notes render on top of everything and have no hover on a phone, so on
    // touch their own sheet takes the tap.
    if (touch && featuresAt(mapInstance, e.point, ["public_notes"]).length > 0) {
      return;
    }

    // A station circle sits on top of the very route it belongs to, and this is a
    // map-wide click while the station handler is layer-scoped, so both fire. The
    // station wins whenever it has something of its own to do — filling a from/to
    // field in the Journey Planner, or (on touch) opening its own sheet.
    if ((onStationClick || touch) && featuresAt(mapInstance, e.point, ["stations"]).length > 0) {
      return;
    }

    const feature = routeFeatureAt(e.point);
    const properties = feature?.properties;
    const trackId = Number(feature?.id);
    if (!properties || !trackId) return;

    // Nearly always here already (fetched as the map loaded). If not, the click
    // waits for them: a selection without the route's name is no use to anyone.
    let details = routeDetails(trackId, callbacks.region);
    if (!details) {
      details = await routeDetailsAsync(trackId, callbacks.region);
      // Over if another click came meanwhile, or the map went. Otherwise what it
      // does is decided now: the sidebar may have moved on since it was made.
      if (!details || disposed || click !== clicks) return;
      callbacks = getCallbacks();
    }
    const { onRouteClick } = callbacks;
    const ride = callbacks.routeRide?.(trackId);

    const route: SelectedRoute = {
      ...selectionFromDetails(details),
      date: ride?.date ?? null,
      journey_name: ride?.journey_name ?? null,
    };

    if (touch) {
      const actions: SheetAction[] = [];
      // No `routeTapAction` supplied means every tap selects, so the button is
      // labelled for the only thing it can do.
      const tapLabel = ({ routeTapAction }: UserMapInteractionCallbacks) =>
        routeTapAction ? (routeTapAction(route.track_id)?.label ?? null) : "Add to selection";
      const label = onRouteClick ? tapLabel(callbacks) : null;
      if (label) {
        actions.push({
          label,
          variant: "primary",
          // The sheet outlives a sidebar tab switch or a journey card opening, either
          // of which changes what a press does. So the press asks again, and acts
          // only if the answer is still what the button says; otherwise the tap just
          // closes the sheet, as every tap in it does.
          onClick: () => {
            const current = getCallbacks();
            if (current.onRouteClick && tapLabel(current) === label) {
              current.onRouteClick(route);
            }
          },
        });
      }
      if (label && callbacks.onStretchClick) {
        const click = { point: e.lngLat.toArray(), trackIds: [trackId], stationId: null };
        actions.push({
          label: "Part of this line",
          variant: "outline",
          // Asked for again at the press, as above: gone if the Route Logger was left
          onClick: () => getCallbacks().onStretchClick?.(click, true),
        });
      }
      const { link } = details;
      if (safeHref(link)) {
        actions.push({
          label: routeLinkLabel(details.link_name),
          variant: "outline",
          external: true,
          onClick: () => openLink(link),
        });
      }
      openTouchSheet(
        e.lngLat,
        "railway-popup",
        buildRouteBody(trackId, properties, details, { linkRow: false }),
        actions,
      );
      return;
    }

    onRouteClick?.(route);
  };

  // Hover and cursor go off the wide click buffer, so the thin visible lines don't
  // make them finicky.
  hover.layer(ROUTE_CLICK_LAYER_ID, {
    buildBody: (properties, feature) => {
      const trackId = Number(feature.id);
      return buildRouteBody(trackId, properties, routeDetails(trackId, getCallbacks().region), {
        linkRow: true,
      });
    },
  });
  hover.layer("stations", { className: "station-popup", buildBody: formatStationBody });
  // Read-only: text + optional source link.
  hover.layer("public_notes", {
    buildBody: (properties) =>
      `<div style="max-width: 260px;">${buildNoteBody(properties, { sourceRow: true })}</div>`,
  });

  // Tap handler for public notes — the touch half of the hover popup above.
  const handleNoteClick = (e: maplibreglType.MapLayerMouseEvent) => {
    if (sheetTookThisClick(e) || picksStretch(e)) return;
    if (!lastPointerWasTouch) return;
    if (!e.features || e.features.length === 0) return;

    const properties = e.features[0].properties;
    if (!properties) return;

    const actions: SheetAction[] = [];
    if (safeHref(properties.source)) {
      actions.push({
        label: "Source",
        variant: "outline",
        external: true,
        onClick: () => openLink(properties.source),
      });
    }
    openTouchSheet(
      e.lngLat,
      "railway-popup",
      buildNoteBody(properties, { sourceRow: false }),
      actions,
    );
  };

  const handleStationClick = (e: maplibreglType.MapLayerMouseEvent) => {
    if (sheetTookThisClick(e) || picksStretch(e)) return;
    if (!e.features || e.features.length === 0) return;

    const feature = e.features[0];
    const properties = feature.properties;
    const geometry = feature.geometry;

    if (!properties) return;

    // On touch this is the only way to read a station's name. The tap still fills
    // the planner field below — a text field is cheap to change, so there is
    // nothing here worth putting behind a button of its own.
    if (lastPointerWasTouch) {
      openTouchSheet(e.lngLat, "station-popup", formatStationBody(properties), []);
    }

    const { onStationClick } = getCallbacks();
    if (!onStationClick || !geometry || geometry.type !== "Point") return;

    if (!properties.id || !properties.name || !geometry.coordinates) return;

    const station: Station = {
      id: properties.id,
      name: properties.name,
      coordinates: geometry.coordinates as [number, number],
    };

    onStationClick(station);
  };

  // Double-click opens a feature's link in a new tab, and prevents the default
  // double-click zoom on routes (a fast select/unselect also fires dblclick).
  const handleDblClick = (e: maplibreglType.MapMouseEvent) => {
    // Touch has the sheet's buttons for this, so there is nothing left to add —
    // and the preventDefault below would cost every route its double-tap-to-zoom.
    if (lastPointerWasTouch) return;
    // Two ends picked in quick succession are not a double-click on a line
    if (picksStretch(e)) {
      e.preventDefault();
      return;
    }

    // Public notes render on top — check them first
    const note = featuresAt(mapInstance, e.point, ["public_notes"])[0];
    if (note) {
      e.preventDefault();
      openLink(note.properties?.source);
      return;
    }

    const route = routeFeatureAt(e.point);
    if (route) {
      e.preventDefault();
      openLink(routeDetails(Number(route.id), getCallbacks().region)?.link);
    }
  };

  // The route click is map-wide, so it works through the highlight layers on top
  // and sees every tap (see `sheetTookThisClick`).
  const subscriptions = [
    mapInstance.on("dblclick", handleDblClick),
    mapInstance.on("click", (e) => {
      handleRouteClick(e).catch((error) => console.error("Route click failed:", error));
    }),
    mapInstance.on("click", "stations", handleStationClick),
    mapInstance.on("click", "public_notes", handleNoteClick),
  ];

  return () => {
    disposed = true;
    stopDetails();
    hover.dispose();
    openSheet?.remove();
    // The sheet's own close handler schedules this; tearing down mid-sheet would
    // otherwise leave double-click zoom off for good.
    if (resumeZoomTimer) clearTimeout(resumeZoomTimer);
    resumeDoubleClickZoom();
    canvasContainer.removeEventListener("pointerdown", handlePointer);
    canvasContainer.removeEventListener("pointermove", handlePointer);
    canvasContainer.removeEventListener("mousedown", handleShiftDown);
    window.removeEventListener("mouseup", handleShiftUp, { capture: true });
    for (const subscription of subscriptions) subscription.unsubscribe();
  };
}
