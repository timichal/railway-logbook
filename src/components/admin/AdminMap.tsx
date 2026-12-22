"use client";

import type * as maplibregl from "maplibre-gl";
import { useEffect, useEffectEvent, useRef, useState } from "react";
import AdminLayerControls from "@/components/admin/AdminLayerControls";
import { MapPaneStatus } from "@/components/layout/MapLoading";
import MapStationSearch from "@/components/map/MapStationSearch";
import { useIsMobile } from "@/hooks/useIsMobile";
import {
  fetchHiddenRouteDetails,
  fetchRouteAiNotes,
  fetchRouteEndpoints,
  fetchScenicLineEndpoints,
  fetchValidRoutesTotalKm,
  searchAdminMap,
} from "@/lib/adminReads";
import {
  adminNotesTileUrl,
  COLORS,
  createAdminNotesLayer,
  createAdminNotesSource,
  createRailwayPartsLayer,
  createRailwayPartsSource,
  createRailwayRoutesClickLayer,
  createRailwayRoutesSource,
  createRouteEndpointsLayer,
  createRouteLineLayer,
  createScenicEndpointsLayer,
  createScenicLinesLayer,
  createScenicLinesSource,
  createStationLabelsLayer,
  createStationsLayer,
  createStationsSource,
  lineClassColorExpression,
  OPACITIES,
  railwayRoutesTileUrl,
  scenicLinesTileUrl,
} from "@/lib/map";
import { fitCamera } from "@/lib/map/fitCamera";
import { useAdminLayerVisibility } from "@/lib/map/hooks/useAdminLayerVisibility";
import { emptyEndpointsSource, useAdminMapOverlays } from "@/lib/map/hooks/useAdminMapOverlays";
import { useAdminNotesPopup } from "@/lib/map/hooks/useAdminNotesPopup";
import { useLineSearchHighlight } from "@/lib/map/hooks/useLineSearchHighlight";
import { useMapLibre } from "@/lib/map/hooks/useMapLibre";
import type { CreateFormCoordinates, PathPreview } from "@/lib/map/hooks/useRoutePreview";
import { useSourceTileRefresh } from "@/lib/map/hooks/useSourceTileRefresh";
import { setupAdminMapInteractions } from "@/lib/map/interactions/adminMapInteractions";
import { addRouteDetails, loadRouteDetails } from "@/lib/map/routeDetails";
import { useRegionId } from "@/lib/regionContext";
import { type UsageType, usageOptions } from "@/lib/shared/constants";
import {
  OPEN_ROUTES_FILTER,
  ROUTE_CLICK_LAYER_ID,
  ROUTE_LINE_LAYERS,
  routeLineFilter,
  routeLineLayerId,
  SCENIC_ENDPOINTS_LAYER_ID,
  SCENIC_LINES_LAYER_ID,
  scenicLineColor,
} from "@/lib/shared/map/layers";
import {
  closedRouteOpacityExpression,
  getAdminRouteHeritageWidthExpression,
  getAdminRouteWidthExpression,
} from "@/lib/shared/map/utils/userRouteStyling";
import { ZOOM_RANGES } from "@/lib/shared/map/zoomRanges";
import type { GeoJSONFeatureCollection, RouteBounds } from "@/lib/shared/types";
import { useResolvedTheme } from "@/lib/theme";

const ALL_USAGE_TYPES: UsageType[] = usageOptions.map((option) => option.id);
const NO_USAGE_TYPES: UsageType[] = [];
const NO_ENDPOINTS: GeoJSONFeatureCollection = { type: "FeatureCollection", features: [] };

/**
 * Which routes the admin map draws: the closed ones only under "Closed Routes",
 * and the selected route always (one picked from the list must show, closed or
 * not). Null — no filter — when every route is drawn.
 */
function adminClosedFilter(
  showClosed: boolean,
  selectedRouteId: number | null,
): maplibregl.FilterSpecification | null {
  if (showClosed) return null;
  return selectedRouteId === null
    ? OPEN_ROUTES_FILTER
    : ["any", OPEN_ROUTES_FILTER, ["==", ["id"], selectedRouteId]];
}

/**
 * Apply the admin route paint (selected-route highlight + invalid-route grey,
 * violet for the ones flagged under repair, closed and hidden ones faded, but for those
 * under repair) to all three route line layers at once. `line-dasharray` is left untouched, so the dotted/dashed styles baked
 * into the heritage/special factories survive.
 */
function applyAdminRouteLinePaint(m: maplibregl.Map, selectedRouteId: number | null) {
  const trackIdNum = selectedRouteId ?? null;

  // `under_repair` only qualifies an invalid route, so it is asked only inside the
  // invalid branch — which also keeps a stale flag on a valid route from showing.
  // Nested single-condition `case`s rather than an `["all", ...]`, per the house
  // rule for data-driven paint (see src/lib/shared/map/CLAUDE.md).
  const statusColor: maplibregl.ExpressionSpecification = [
    "case",
    ["==", ["get", "is_valid"], false],
    [
      "case",
      ["==", ["get", "under_repair"], true],
      COLORS.railwayRoutes.underRepair,
      COLORS.railwayRoutes.invalid,
    ],
    lineClassColorExpression(COLORS.railwayRoutes.unvisited),
  ];
  const colorExpression: maplibregl.ExpressionSpecification =
    trackIdNum !== null
      ? ["case", ["==", ["id"], trackIdNum], COLORS.railwayRoutes.selected, statusColor]
      : statusColor;

  const widthExpression = getAdminRouteWidthExpression(trackIdNum);
  // Heritage dots' diameter equals the line width, so they use their own width.
  const heritageWidthExpression = getAdminRouteHeritageWidthExpression(trackIdNum);

  // A hidden route is faded as a closed one is. Not one under repair, which usually is
  // hidden too: its violet, faded, is lost on the blue of the parts under it.
  const statusOpacity: maplibregl.ExpressionSpecification = [
    "case",
    ["==", ["get", "under_repair"], true],
    OPACITIES.defaultRoute,
    ["==", ["get", "hidden"], true],
    OPACITIES.closedRoute,
    closedRouteOpacityExpression(OPACITIES.defaultRoute),
  ];
  const opacityExpression: maplibregl.ExpressionSpecification =
    trackIdNum !== null
      ? ["case", ["==", ["id"], trackIdNum], OPACITIES.selectedRoute, statusOpacity]
      : statusOpacity;

  for (const layerId of ROUTE_LINE_LAYERS) {
    if (!m.getLayer(layerId)) continue;
    m.setPaintProperty(layerId, "line-color", colorExpression);
    m.setPaintProperty(
      layerId,
      "line-width",
      layerId === routeLineLayerId(1) ? heritageWidthExpression : widthExpression,
    );
    m.setPaintProperty(layerId, "line-opacity", opacityExpression);
  }
}

interface AdminMapProps {
  className?: string;
  onCoordinateClick?: (coordinate: [number, number]) => void;
  onRouteSelect?: (routeId: number | null) => void;
  /**
   * Passed only while scenic lines can be selected on the map: a click on one
   * selects it (with a From/To popup on hover), a click on nothing unselects it.
   */
  onScenicLineSelect?: (id: number | null) => void;
  selectedRouteId?: number | null;
  /** The selected route's length, from the detail the page loads for the sidebar. */
  selectedRouteLength: number | null;
  previewRoute?: PathPreview | null;
  selectedCoordinates?: CreateFormCoordinates;
  refreshTrigger?: number;
  isEditingGeometry?: boolean;
  /**
   * Scenic lines are worked on (listed in the Routes tab, or drawn in New Scenic):
   * routes are hidden, as while a route's geometry is
   * re-picked, so a click anywhere on the track picks a point - a scenic line rarely
   * starts where a route does, and a route over a part swallows the part's click.
   */
  scenicMode?: boolean;
  selectedScenicLineId?: number | null;
  scenicRefreshTrigger?: number;
  focusBounds?: { bounds: RouteBounds; nonce: number } | null;
  focusCoordinate?: { coordinate: [number, number]; nonce: number } | null;
  notesRefreshTrigger: number;
  onNotesChanged: () => void;
}

export default function AdminMap({
  className = "",
  onCoordinateClick,
  onRouteSelect,
  onScenicLineSelect,
  selectedRouteId,
  selectedRouteLength,
  previewRoute,
  selectedCoordinates,
  refreshTrigger,
  isEditingGeometry,
  scenicMode = false,
  selectedScenicLineId = null,
  scenicRefreshTrigger = 0,
  focusBounds,
  focusCoordinate,
  notesRefreshTrigger,
  onNotesChanged,
}: AdminMapProps) {
  const mapContainer = useRef<HTMLDivElement>(null);
  // The route and note tiles' `v`. Refs, read when the map is built: a refresh
  // points the live source at a new one itself, and a later rebuild (region,
  // scheme) must start from the newest rather than from tiles the browser cached
  // before a save.
  const routesCacheBusterRef = useRef(Date.now());
  const notesCacheBusterRef = useRef(Date.now());
  const scenicCacheBusterRef = useRef(Date.now());
  const hideRoutes = !!isEditingGeometry || scenicMode;
  const [routeEndpoints, setRouteEndpoints] = useState<GeoJSONFeatureCollection | null>(null);
  const [scenicEndpoints, setScenicEndpoints] = useState(NO_ENDPOINTS);
  const [validRoutesTotalKm, setValidRoutesTotalKm] = useState<number | null>(null);
  const isMobile = useIsMobile();
  const regionId = useRegionId();

  const previewLength = previewRoute?.lengthKm ?? null;

  // Store callbacks in refs to avoid map recreation on changes
  const onCoordinateClickRef = useRef(onCoordinateClick);
  const onRouteSelectRef = useRef(onRouteSelect);
  const onScenicLineSelectRef = useRef(onScenicLineSelect);
  onCoordinateClickRef.current = onCoordinateClick;
  onRouteSelectRef.current = onRouteSelect;
  onScenicLineSelectRef.current = onScenicLineSelect;
  const aiNotesRef = useRef<ReadonlyMap<number, string>>(new Map());

  // Initialize map
  // The station dots and their labels are picked against the basemap under them, so
  // they follow the scheme. useMapLibre rebuilds the map when it changes.
  const theme = useResolvedTheme();

  const { map, mapLoaded, mapStatus } = useMapLibre(
    mapContainer,
    {
      region: regionId,
      sources: () => ({
        railway_parts: createRailwayPartsSource(),
        railway_routes: createRailwayRoutesSource({
          cacheBuster: routesCacheBusterRef.current,
          withHidden: true,
        }),
        stations: createStationsSource(),
        admin_notes: createAdminNotesSource(notesCacheBusterRef.current),
        scenic_lines: createScenicLinesSource(scenicCacheBusterRef.current),
        "route-endpoints": emptyEndpointsSource(),
        [SCENIC_ENDPOINTS_LAYER_ID]: emptyEndpointsSource(),
      }),
      layers: () => [
        createRailwayPartsLayer(),
        // Over the parts, so a scenic stretch shows while points are picked on them.
        // It takes clicks only in scenic mode (`onScenicLineSelect`); otherwise
        // they fall through to the parts.
        createScenicLinesLayer({ visible: true, theme }),
        // Regular solid; Heritage (dotted) and Special (dashed) get their own layers
        // so the gaps aren't filled by a solid line underneath. All three always show.
        // Every route at first, closed ones included, as "Closed Routes" starts ticked
        createRouteLineLayer(0),
        createRouteLineLayer(1, { visible: true }),
        createRouteLineLayer(2, { visible: true }),
        createRailwayRoutesClickLayer(),
        createStationsLayer(theme),
        createStationLabelsLayer(theme),
        createAdminNotesLayer(),
        createRouteEndpointsLayer(),
        createScenicEndpointsLayer(),
      ],
      onLoad: (mapInstance) => {
        setupAdminMapInteractions(mapInstance, {
          onCoordinateClickRef,
          onRouteSelectRef,
          onScenicLineSelectRef,
          aiNotesRef,
          region: regionId,
        });
      },
    },
    [regionId],
  );

  // Layer visibility management
  const layerVisibility = useAdminLayerVisibility({ map, mapLoaded, hideRoutes });

  // The admin switches all three route layers together
  const lineHighlight = useLineSearchHighlight(
    map,
    mapLoaded,
    regionId,
    layerVisibility.routesInteractive ? ALL_USAGE_TYPES : NO_USAGE_TYPES,
  );

  // GeoJSON overlay layers (preview route, selected points, route endpoints)
  useAdminMapOverlays(map, mapLoaded, {
    previewRoute,
    selectedCoordinates,
    routeEndpoints,
    scenicEndpoints,
    isEditingGeometry: hideRoutes,
  });

  // Notes popup system
  useAdminNotesPopup({ map, mapLoaded, onNotesChanged });

  // Fetch route endpoints
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshTrigger is an intentional trigger to refetch endpoints on demand.
  useEffect(() => {
    if (!mapLoaded) return;
    let current = true;
    fetchRouteEndpoints(regionId)
      .then((endpoints) => {
        if (current) setRouteEndpoints(endpoints);
      })
      .catch((error) => console.error("Error fetching route endpoints:", error));
    return () => {
      current = false;
    };
  }, [mapLoaded, refreshTrigger, regionId]);

  // Scenic line endpoints, only in scenic mode: there a click on a
  // band selects its line, so its dots are how a point at its end is picked.
  // biome-ignore lint/correctness/useExhaustiveDependencies: scenicRefreshTrigger is an intentional trigger to refetch the endpoints after a save.
  useEffect(() => {
    if (!mapLoaded || !scenicMode) {
      setScenicEndpoints(NO_ENDPOINTS);
      return;
    }
    let current = true;
    fetchScenicLineEndpoints(regionId)
      .then((endpoints) => {
        if (current) setScenicEndpoints(endpoints);
      })
      .catch((error) => console.error("Error fetching scenic line endpoints:", error));
    return () => {
      current = false;
    };
  }, [mapLoaded, scenicMode, scenicRefreshTrigger, regionId]);

  // The routes' AI notes, for their popups. Public route details never carry them
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshTrigger is an intentional trigger to refetch the notes after a save.
  useEffect(() => {
    let current = true;
    fetchRouteAiNotes(regionId)
      .then((notes) => {
        if (current) aiNotesRef.current = new Map(notes.map((n) => [n.track_id, n.note]));
      })
      .catch((error) => console.error("Error fetching the routes' AI notes:", error));
    return () => {
      current = false;
    };
  }, [refreshTrigger, regionId]);

  // The text of the routes the public details leave out, for their popups
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshTrigger is an intentional trigger to refetch the details after a save.
  useEffect(() => {
    let current = true;
    fetchHiddenRouteDetails(regionId)
      .then((rows) => {
        if (current) addRouteDetails(rows);
      })
      .catch((error) => console.error("Error fetching the hidden routes' details:", error));
    return () => {
      current = false;
    };
  }, [refreshTrigger, regionId]);

  // Fetch total km of valid routes (refreshes when routes are saved/deleted)
  // biome-ignore lint/correctness/useExhaustiveDependencies: refreshTrigger is an intentional trigger to refetch the total on demand.
  useEffect(() => {
    let current = true;
    fetchValidRoutesTotalKm(regionId)
      .then((totalKm) => {
        if (current) setValidRoutesTotalKm(totalKm);
      })
      .catch((error) => console.error("Error fetching valid routes total km:", error));
    return () => {
      current = false;
    };
  }, [refreshTrigger, regionId]);

  // Selected route highlighting
  useEffect(() => {
    if (!map.current || !mapLoaded) return;
    applyAdminRouteLinePaint(map.current, selectedRouteId ?? null);
  }, [selectedRouteId, mapLoaded, map]);

  // Closed routes: drawn under "Closed Routes", and the selected one always
  const showClosed = layerVisibility.visible.closed;
  useEffect(() => {
    const m = map.current;
    if (!m || !mapLoaded) return;
    const selected = selectedRouteId ?? null;
    for (const { id: type } of usageOptions) {
      const id = routeLineLayerId(type);
      if (m.getLayer(id)) {
        m.setFilter(id, routeLineFilter(type, adminClosedFilter(showClosed, selected)));
      }
    }
    if (m.getLayer(ROUTE_CLICK_LAYER_ID)) {
      m.setFilter(ROUTE_CLICK_LAYER_ID, adminClosedFilter(showClosed, selected));
    }
  }, [showClosed, selectedRouteId, mapLoaded, map]);

  // Notes: the admin's own and the AI's (`UsageAI`), each under its switch, the AI's
  // only from closer in
  const { notes: showNotes, aiNotes: showAiNotes } = layerVisibility.visible;
  useEffect(() => {
    const m = map.current;
    if (!m || !mapLoaded || !m.getLayer("admin_notes")) return;
    m.setFilter("admin_notes", [
      "match",
      ["get", "note_type"],
      "UsageAI",
      showAiNotes ? [">=", ["zoom"], ZOOM_RANGES.aiNotes.min] : false,
      showNotes,
    ]);
  }, [showNotes, showAiNotes, mapLoaded, map]);

  // Scenic lines: the user map's blue (`scenicLineColor`), grey when invalid, the selected one in the selected-route
  // orange. Nested single-condition `case`s, per the house rule for data-driven paint.
  useEffect(() => {
    const m = map.current;
    if (!m || !mapLoaded || !m.getLayer(SCENIC_LINES_LAYER_ID)) return;
    const statusColor: maplibregl.ExpressionSpecification = [
      "case",
      ["==", ["get", "is_valid"], false],
      COLORS.scenicLineInvalid,
      scenicLineColor(theme),
    ];
    const selected = selectedScenicLineId;
    m.setPaintProperty(
      SCENIC_LINES_LAYER_ID,
      "line-color",
      selected === null
        ? statusColor
        : ["case", ["==", ["id"], selected], COLORS.railwayRoutes.selected, statusColor],
    );
    m.setPaintProperty(
      SCENIC_LINES_LAYER_ID,
      "line-opacity",
      selected === null
        ? OPACITIES.scenicLineAdmin
        : [
            "case",
            ["==", ["id"], selected],
            OPACITIES.scenicLineSelected,
            OPACITIES.scenicLineAdmin,
          ],
    );
  }, [selectedScenicLineId, mapLoaded, map, theme]);

  // The popups' text comes from the route details, not the tile: reloaded with it
  useEffect(() => {
    if (refreshTrigger) void loadRouteDetails(regionId, { reload: true });
  }, [refreshTrigger, regionId]);

  // Refresh the route tiles when routes are saved/deleted, and the note tiles when
  // a note is, from the popup or the Notes tab.
  useSourceTileRefresh({
    map,
    mapLoaded,
    sourceId: "railway_routes",
    signal: refreshTrigger ?? 0,
    cacheBusterRef: routesCacheBusterRef,
    tileUrl: (cacheBuster) => railwayRoutesTileUrl({ cacheBuster, withHidden: true }),
  });
  useSourceTileRefresh({
    map,
    mapLoaded,
    sourceId: "admin_notes",
    signal: notesRefreshTrigger,
    cacheBusterRef: notesCacheBusterRef,
    tileUrl: adminNotesTileUrl,
  });
  useSourceTileRefresh({
    map,
    mapLoaded,
    sourceId: "scenic_lines",
    signal: scenicRefreshTrigger,
    cacheBusterRef: scenicCacheBusterRef,
    tileUrl: scenicLinesTileUrl,
  });

  // Focus on a single coordinate (e.g. admin note clicked in Notes tab)
  useEffect(() => {
    if (!map.current || !mapLoaded || !focusCoordinate) return;
    const m = map.current;
    const targetZoom = Math.max(m.getZoom(), 13);
    m.flyTo({ center: focusCoordinate.coordinate, zoom: targetZoom, duration: 800 });
  }, [focusCoordinate, mapLoaded, map]);

  // Read through an effect event, so crossing the mobile breakpoint doesn't fly again
  const flyToBounds = useEffectEvent((m: maplibregl.Map, bounds: RouteBounds) => {
    m.flyTo({ ...fitCamera(m, bounds, isMobile), duration: 1000 });
  });

  // Fly to a route or scenic line picked from a list
  useEffect(() => {
    if (!map.current || !mapLoaded || !focusBounds || isEditingGeometry) return;
    flyToBounds(map.current, focusBounds.bounds);
  }, [focusBounds, mapLoaded, isEditingGeometry, map]);

  return (
    <div className={`${className} relative`}>
      <div ref={mapContainer} className="w-full h-full" />
      <MapPaneStatus status={mapStatus} />

      <MapStationSearch
        map={map}
        lineHighlight={lineHighlight}
        region={regionId}
        isMobile={isMobile}
        search={searchAdminMap}
        // On a phone the collapsed "Layers" pill holds the top-left corner, and the
        // expanded panel, later in the tree, covers the box while it is open.
        positionClassName={isMobile ? "top-3 left-20 right-14" : undefined}
      >
        {/* Under the search box and its line chip, clear of MapLibre's top-right
            controls. */}
        {(previewLength !== null || selectedRouteLength !== null) && (
          <div className="bg-surface p-3 rounded shadow-lg text-fg">
            <h3 className="font-bold mb-2">Route Length</h3>
            {previewLength !== null && (
              <div className="text-sm">
                Preview: <span className="font-semibold">{previewLength.toFixed(1)} km</span>
              </div>
            )}
            {selectedRouteLength !== null && previewLength === null && (
              <div className="text-sm">
                Selected: <span className="font-semibold">{selectedRouteLength.toFixed(1)} km</span>
              </div>
            )}
          </div>
        )}
      </MapStationSearch>

      <AdminLayerControls
        visible={layerVisibility.visible}
        toggle={layerVisibility.toggle}
        isMobile={isMobile}
      />

      {validRoutesTotalKm !== null && (
        <div
          className={`absolute bg-surface p-3 rounded shadow-lg text-fg z-10 ${
            isMobile ? "bottom-10 left-3 text-xs" : "bottom-10 right-4"
          }`}
        >
          <h3 className={`font-bold mb-1 ${isMobile ? "text-xs" : "text-sm"}`}>Valid routes</h3>
          <div className={`font-semibold ${isMobile ? "text-sm" : "text-lg"}`}>
            {validRoutesTotalKm.toFixed(1)} km
          </div>
        </div>
      )}
    </div>
  );
}
