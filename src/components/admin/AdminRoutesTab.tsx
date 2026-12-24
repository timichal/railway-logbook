"use client";

import { type ReactNode, useEffect, useMemo, useRef, useState } from "react";
import AdminList, { usePagedList } from "@/components/admin/AdminList";
import AiEntryForm from "@/components/admin/AiEntryForm";
import RouteEditForm, {
  approveAction,
  BREAKAGE_LABELS,
  type RouteEditAction,
} from "@/components/admin/RouteEditForm";
import { type EditRouteData, NO_ROUTE_SUGGESTIONS } from "@/components/admin/RouteMetadataFields";
import { actionErrorMessage, unwrap } from "@/lib/actionResult";
import { fetchAdminRoutes } from "@/lib/adminReads";
import {
  type AdminRouteDetail,
  type AdminRouteSummary,
  approveAiEntry,
  deleteRailwayRoute,
  duplicateRailwayRoute,
  markRouteInvalid,
  type RouteSuggestions,
  setRouteBreakage,
  updateRailwayRoute,
} from "@/lib/adminRouteActions";
import { isAiEntry, type RouteBreakage, routeBreakage } from "@/lib/aiEntry";
import { useRegion } from "@/lib/regionContext";
import { routeTitle } from "@/lib/shared/map/routeFeature";
import { foldForSearch } from "@/lib/shared/searchText";
import type { RouteBounds } from "@/lib/shared/types";
import { ConfirmDialog, useToast } from "@/lib/toast";
import { compareByEndpoints, compareText } from "@/lib/ui/adminListSort";
import { useSingleFlight } from "@/lib/ui/useSingleFlight";

type RouteFilterKey =
  | "toApprove"
  | "invalid"
  | "underRepair"
  | "osmError"
  | "closed"
  | "hidden"
  | "unintendedBacktracking";

interface RouteFilter {
  key: RouteFilterKey;
  label: string;
  /** What users see of the routes it matches (`is_public`, `closedRoutesFilter`). */
  visibility: string;
  predicate: (route: AdminRouteSummary) => boolean;
  /** Ticked filters sharing a group are OR'd; groups are AND'd. Defaults to the key. */
  group?: string;
}

const ROUTE_FILTERS: RouteFilter[] = [
  // The four invalid filters split the failing routes between them: "to approve" is
  // the AI's entries, whatever else they are marked as, "invalid" the plain worklist,
  // "under repair" the ones parked pending OSM works, "OSM error" the ones to correct in
  // OSM. Ticking all four is how you see every invalid route that still runs. A closed
  // route is in none of the last three:
  // it is no longer recalculated, so there is nothing to fix.
  {
    key: "toApprove",
    label: "To approve",
    visibility: "Not shown until approved, whatever else the route is marked as.",
    predicate: isAiEntry,
    group: "invalid",
  },
  {
    key: "invalid",
    label: "Invalid",
    visibility: "Shown like any other route.",
    predicate: (route) =>
      route.is_valid === false &&
      routeBreakage(route) === null &&
      route.closed !== true &&
      !isAiEntry(route),
    group: "invalid",
  },
  {
    key: "underRepair",
    label: "Under repair",
    visibility: "Shown like any other route, unless it is also Incomplete track.",
    predicate: (route) =>
      route.is_valid === false && route.under_repair === true && !isAiEntry(route),
    group: "invalid",
  },
  {
    key: "osmError",
    label: "OSM error",
    visibility: "Shown like any other route.",
    // The AI's entries too: OSM can be corrected before the route is approved
    predicate: (route) => route.is_valid === false && route.osm_error === true,
    group: "invalid",
  },
  {
    key: "closed",
    label: "Inactive",
    visibility: "Shown only to those who rode it, or with “All inactive lines” on.",
    predicate: (route) => route.closed === true,
  },
  // Always under repair as well. The AI's entries are here too, and in "To approve"
  // until approved
  {
    key: "hidden",
    label: "Incomplete track",
    visibility: "Never shown, not even to those who logged it.",
    predicate: (route) => route.hidden,
  },
  // Invalid and closed routes are left out: their has_backtracking flag is left
  // over from whenever they last recalculated. So are hidden ones, which nobody
  // rides on the public map. Same set as `showBacktracking`.
  {
    key: "unintendedBacktracking",
    label: "Unintended backtracking",
    visibility: "Shown like any other route.",
    predicate: (route) =>
      route.has_backtracking === true &&
      route.intended_backtracking !== true &&
      route.is_valid !== false &&
      route.closed !== true &&
      !route.hidden,
  },
];

const routeKey = (route: AdminRouteSummary) => route.track_id;

function editFormFromRoute(route: AdminRouteDetail): EditRouteData {
  return {
    name: route.name || "",
    other_names: route.other_names,
    from_station: route.from_station,
    to_station: route.to_station,
    description: route.description || "",
    usage_type: route.usage_type,
    usage_tags: route.usage_tags,
    link: route.link || "",
    link_name: route.link_name || "",
    line_class: route.line_class,
    intended_backtracking: route.intended_backtracking,
    closed: route.closed,
    closed_on: route.closed_on ?? "",
    hidden: route.hidden,
  };
}

interface AdminRoutesTabProps {
  selectedRouteId?: number | null;
  /** The selected route's detail, loaded by the page. */
  selectedRoute: AdminRouteDetail | null;
  selectedRouteLoading: boolean;
  /**
   * A write returned the route as stored: it replaces the selected route's detail
   * if that is still this route. Returns whether it did.
   */
  onRouteStored: (route: AdminRouteDetail) => boolean;
  /** `focus` flies the map to the route once it has loaded. */
  onRouteSelect?: (routeId: number | null, options?: { focus?: boolean }) => void;
  /** A route was changed or deleted: the map's route tiles are stale. */
  onRoutesChanged: () => void;
  onEditGeometry: (route: AdminRouteDetail) => void;
  onRouteFocus: (bounds: RouteBounds) => void;
  suggestions?: RouteSuggestions;
  onSuggestionsChanged?: () => void;
  /** Heads the list: the Routes / Scenic switch. */
  toolbar?: ReactNode;
}

export default function AdminRoutesTab({
  selectedRouteId,
  selectedRoute,
  selectedRouteLoading,
  onRouteStored,
  onRouteSelect,
  onRoutesChanged,
  onEditGeometry,
  onRouteFocus,
  suggestions = NO_ROUTE_SUGGESTIONS,
  onSuggestionsChanged,
  toolbar,
}: AdminRoutesTabProps) {
  const region = useRegion();
  const regionId = region.id;
  const { showError, showSuccess } = useToast();
  // One write at a time. The tag names the button's action, for its label, and
  // the route it was started on, so a route selected meanwhile doesn't show it.
  const { busy, running, run } = useSingleFlight<{
    action: RouteEditAction;
    trackId: number;
  }>();

  const [routes, setRoutes] = useState<AdminRouteSummary[]>([]);
  const [listLoading, setListLoading] = useState(false);
  const [searchQuery, setSearchQuery] = useState("");
  const [checkedFilters, setCheckedFilters] = useState<ReadonlySet<RouteFilterKey>>(new Set());
  const [deleteConfirmOpen, setDeleteConfirmOpen] = useState(false);
  const [markInvalidConfirmOpen, setMarkInvalidConfirmOpen] = useState(false);
  const [editForm, setEditForm] = useState<EditRouteData | null>(null);
  // The form is filled once per route loaded, not on every change to its detail:
  // the under-repair toggle and Mark Invalid replace the detail too, and refilling
  // then would throw away edits still in progress.
  const [formRouteId, setFormRouteId] = useState<number | null>(null);
  const loadedRouteId = selectedRoute?.track_id ?? null;
  if (loadedRouteId !== formRouteId) {
    setFormRouteId(loadedRouteId);
    setEditForm(selectedRoute ? editFormFromRoute(selectedRoute) : null);
  }

  // The latest load: the reads are parallel fetches, so after a region switch the
  // previous region's slower list could otherwise land last
  const loadRequestRef = useRef(0);
  const loadRoutes = async () => {
    const request = ++loadRequestRef.current;
    try {
      setListLoading(true);
      const routesData = await fetchAdminRoutes(regionId);
      if (request === loadRequestRef.current) setRoutes(routesData);
    } catch (error) {
      if (request !== loadRequestRef.current) return;
      console.error("Error loading routes:", error);
      showError(`Failed to load routes: ${actionErrorMessage(error)}`);
    } finally {
      if (request === loadRequestRef.current) setListLoading(false);
    }
  };

  // biome-ignore lint/correctness/useExhaustiveDependencies: loadRoutes is redefined every render; regionId is the only thing that should reload the list (plus the initial mount).
  useEffect(() => {
    loadRoutes();
  }, [regionId]);

  // The list arrives unordered (see adminRoutes) and is sorted here, by
  // from/to — or, where the region names its lines, by name first, the ones
  // still unnamed after them. track_id last, so two routes between the same
  // stations (two lines, say) keep their order from one reload to the next.
  const hasRouteNames = region.hasRouteNames;
  const orderedRoutes = useMemo(() => {
    return routes.toSorted((a, b) => {
      if (hasRouteNames) {
        const aName = a.name?.trim();
        const bName = b.name?.trim();
        if (!aName !== !bName) return aName ? -1 : 1;
        if (aName && bName) {
          const byName = compareText(aName, bName);
          if (byName !== 0) return byName;
        }
      }
      return compareByEndpoints(a, b) || a.track_id - b.track_id;
    });
  }, [routes, hasRouteNames]);

  // What the search box matches a route by — its endpoints, and its line names where
  // the region names lines — folded once per load rather than on every keystroke.
  // Folded as the map's search box folds ("chuo" finds "Chūō", "owariseto" "Owari Seto").
  const searchKeys = useMemo(() => {
    const keys = new Map<number, string[]>();
    for (const route of routes) {
      const texts = [route.from_station, route.to_station];
      if (hasRouteNames) {
        if (route.name) texts.push(route.name);
        texts.push(...route.other_names);
      }
      keys.set(route.track_id, texts.map(foldForSearch));
    }
    return keys;
  }, [routes, hasRouteNames]);

  const filteredRoutes = useMemo(() => {
    const groups = new Map<string, RouteFilter["predicate"][]>();
    for (const filter of ROUTE_FILTERS) {
      if (!checkedFilters.has(filter.key)) continue;
      const group = filter.group ?? filter.key;
      groups.set(group, [...(groups.get(group) ?? []), filter.predicate]);
    }
    const ticked = [...groups.values()];
    let filtered = orderedRoutes.filter((route) =>
      ticked.every((predicates) => predicates.some((predicate) => predicate(route))),
    );

    if (searchQuery.trim()) {
      const query = foldForSearch(searchQuery.trim());
      filtered = filtered.filter((route) =>
        searchKeys.get(route.track_id)?.some((key) => key.includes(query)),
      );
    }

    return filtered;
  }, [orderedRoutes, searchKeys, searchQuery, checkedFilters]);

  // Back to page 1 on a new search, filter or region
  const paged = usePagedList(
    filteredRoutes,
    `${regionId}|${searchQuery}|${[...checkedFilters].join()}`,
    routeKey,
    selectedRouteId ?? null,
  );

  const filterCounts = useMemo(
    () => ROUTE_FILTERS.map((filter) => routes.filter(filter.predicate).length),
    [routes],
  );
  const filterOptions = ROUTE_FILTERS.map((filter, i) => ({
    key: filter.key,
    label: filter.label,
    visibility: filter.visibility,
    count: filterCounts[i],
    checked: checkedFilters.has(filter.key),
    onChange: (checked: boolean) =>
      setCheckedFilters((prev) => {
        const next = new Set(prev);
        if (checked) next.add(filter.key);
        else next.delete(filter.key);
        return next;
      }),
  }));

  // Route selection. The page flies the map to a route picked here once it has
  // loaded; one already loaded has nothing to wait for.
  const handleRouteClick = ({ track_id: trackId }: AdminRouteSummary) => {
    if (selectedRoute?.track_id === trackId) {
      onRouteFocus(selectedRoute.bounds);
      return;
    }
    onRouteSelect?.(trackId, { focus: true });
  };

  // What is current when a write comes back, which may be after the admin moved
  // on: delete and duplicate change the selection only if theirs is still the
  // selected route, and a copy joins the list only of the region it was made in.
  const currentRef = useRef({ regionId, selectedRouteId });
  currentRef.current = { regionId, selectedRouteId };

  // A write returns the route as stored, which goes into the list row and, while
  // it is still selected, the detail: no read back, and no reload of the list.
  const storeRoute = (route: AdminRouteDetail) => {
    setRoutes((prev) => prev.map((row) => (row.track_id === route.track_id ? route : row)));
    return onRouteStored(route);
  };

  const saveForm = async (trackId: number, form: EditRouteData) =>
    unwrap(
      await updateRailwayRoute(
        trackId,
        form.name.trim() || null,
        form.other_names,
        form.from_station.trim(),
        form.to_station.trim(),
        form.description || null,
        form.usage_type,
        form.usage_tags,
        form.link || null,
        form.link_name || null,
        form.line_class,
        form.intended_backtracking,
        form.closed,
        form.closed_on || null,
        form.hidden,
      ),
    );

  // Saves what is in the form, then approves. A refused approval (the track has
  // changed) leaves the entry selected with its edits saved. An approved one is
  // unselected, which brings the list back and leaves the map to the next click.
  const handleApprove = (breakage: RouteBreakage | null) => {
    if (!selectedRoute || !editForm) return;
    const trackId = selectedRoute.track_id;
    const form = editForm;

    run(
      "approve route",
      async () => {
        storeRoute(await saveForm(trackId, form));
        onSuggestionsChanged?.();
        let route: AdminRouteDetail;
        try {
          route = unwrap(await approveAiEntry(trackId, breakage));
        } finally {
          // Refused or not, the map has the saved edits to show
          onRoutesChanged();
        }
        storeRoute(route);
        if (currentRef.current.selectedRouteId === trackId) onRouteSelect?.(null);
        showSuccess(
          `${routeLabel(route)} approved${breakage ? ` as ${BREAKAGE_LABELS[breakage]}` : ""}.`,
        );
      },
      { action: approveAction(breakage), trackId },
    );
  };

  // A re-pick makes the entry valid, and so public: what is in the form is
  // saved first, since the form is gone once the New Route tab opens.
  const handleEditEntryGeometry = () => {
    if (!selectedRoute || !editForm) return;
    const trackId = selectedRoute.track_id;
    const form = editForm;

    run(
      "save route",
      async () => {
        const route = await saveForm(trackId, form);
        storeRoute(route);
        onSuggestionsChanged?.();
        onRoutesChanged();
        if (currentRef.current.selectedRouteId === trackId) onEditGeometry(route);
      },
      { action: "save", trackId },
    );
  };

  const handleSaveRoute = () => {
    if (!selectedRoute || !editForm) return;
    const trackId = selectedRoute.track_id;
    const form = editForm;
    const wasClosed = selectedRoute.closed;

    run(
      "update route",
      async () => {
        const route = await saveForm(trackId, form);
        // The form shows what the server stored (trimmed, names deduplicated),
        // unless another route was selected meanwhile, with a form of its own,
        // or the admin typed on while it saved: the fields stay editable, and
        // what was typed since is newer than the save.
        if (storeRoute(route)) {
          setEditForm((current) => (current === form ? editFormFromRoute(route) : current));
        }
        onRoutesChanged();
        // Editing a route may add new tags or names, or drop the last use of one.
        onSuggestionsChanged?.();
        // Reopening recalculates the route, which may find that its line is gone
        if (!wasClosed || route.closed || isAiEntry(route)) {
          showSuccess("Route updated successfully!");
        } else if (route.is_valid === false) {
          showError(`The route is active again, but invalid: ${route.error_message}`);
        } else {
          showSuccess("The route is active again, and was recalculated.");
        }
      },
      { action: "save", trackId },
    );
  };

  const handleSetBreakage = (breakage: RouteBreakage | null) => {
    if (!selectedRoute) return;
    const trackId = selectedRoute.track_id;

    run("mark route", async () => {
      const route = unwrap(await setRouteBreakage(trackId, breakage));
      // An OSM error unticks Incomplete track: in the form too, or the next save would
      // send it back. The rest of the form may hold edits, and stays
      if (storeRoute(route)) {
        setEditForm((current) => current && { ...current, hidden: route.hidden });
      }
      // Repaints the admin map: the mark decides violet or teal vs grey.
      onRoutesChanged();
      showSuccess(
        breakage
          ? `Route marked as ${BREAKAGE_LABELS[breakage]}.`
          : "Route marked as invalid alone.",
      );
    });
  };

  const handleDeleteRoute = () => {
    if (!selectedRoute) return;
    setDeleteConfirmOpen(true);
  };

  const confirmDeleteRoute = () => {
    if (!selectedRoute) return;
    setDeleteConfirmOpen(false);
    const route = selectedRoute;

    run(
      "delete route",
      async () => {
        unwrap(await deleteRailwayRoute(route.track_id));
        setRoutes((prev) => prev.filter((row) => row.track_id !== route.track_id));
        if (currentRef.current.selectedRouteId === route.track_id) onRouteSelect?.(null);
        onRoutesChanged();
        // Deleting a route may have removed the last use of a tag or name.
        onSuggestionsChanged?.();
        showSuccess(`Route "${routeLabel(route)}" has been deleted successfully.`);
      },
      { action: "delete", trackId: route.track_id },
    );
  };

  const handleDuplicateRoute = () => {
    if (!selectedRoute) return;
    const route = selectedRoute;
    const startRegionId = regionId;

    run(
      "duplicate route",
      async () => {
        const copy = unwrap(await duplicateRailwayRoute(route.track_id));
        // A list reloaded meanwhile (a region switch and back) may have it already
        if (currentRef.current.regionId === startRegionId) {
          setRoutes((prev) =>
            prev.some((row) => row.track_id === copy.track_id) ? prev : [...prev, copy],
          );
        }
        // Select the new copy so the admin can immediately edit it.
        if (currentRef.current.selectedRouteId === route.track_id) {
          onRouteSelect?.(copy.track_id);
        }
        onRoutesChanged();
        showSuccess(`Route "${routeLabel(route)}" duplicated successfully.`);
      },
      { action: "duplicate", trackId: route.track_id },
    );
  };

  const confirmMarkInvalid = () => {
    if (!selectedRoute) return;
    setMarkInvalidConfirmOpen(false);
    const trackId = selectedRoute.track_id;

    run(
      "mark route invalid",
      async () => {
        storeRoute(unwrap(await markRouteInvalid(trackId)));
        // Repaints the admin map (grey) and its km counter.
        onRoutesChanged();
        showSuccess("Route marked as invalid.");
      },
      { action: "markInvalid", trackId },
    );
  };

  // How the dialogs and toasts name the route: where lines are named (Japan), two
  // parallel lines between the same stations differ only by their name.
  const routeLabel = (route: AdminRouteDetail) => {
    const { name, endpoints } = routeTitle(route, regionId);
    return name ? `${name} (${endpoints})` : endpoints;
  };

  const handleUnselect = () => {
    onRouteSelect?.(null);
  };

  const aiEntry = selectedRoute && isAiEntry(selectedRoute) ? selectedRoute : null;
  const formDisabled = busy || listLoading;
  const busyAction = running && running.trackId === selectedRoute?.track_id ? running.action : null;

  return (
    <>
      <ConfirmDialog
        isOpen={deleteConfirmOpen}
        title="Delete Railway Route"
        message={
          selectedRoute
            ? `Are you sure you want to delete the route "${routeLabel(selectedRoute)}"?\n\nTrack ID: ${selectedRoute.track_id}\n\nThis action cannot be undone.`
            : ""
        }
        confirmLabel="Delete"
        cancelLabel="Cancel"
        variant="danger"
        onConfirm={confirmDeleteRoute}
        onCancel={() => setDeleteConfirmOpen(false)}
      />

      <ConfirmDialog
        isOpen={markInvalidConfirmOpen}
        title="Mark Route as Invalid"
        message={
          selectedRoute
            ? `Mark the route "${routeLabel(selectedRoute)}" as invalid?

It is no longer recalculated, and becomes valid again only by re-picking its geometry.`
            : ""
        }
        confirmLabel="Mark Invalid"
        cancelLabel="Cancel"
        variant="warning"
        onConfirm={confirmMarkInvalid}
        onCancel={() => setMarkInvalidConfirmOpen(false)}
      />

      {aiEntry && editForm && (
        <div className="h-full flex">
          <AiEntryForm
            key={aiEntry.track_id}
            route={aiEntry}
            form={editForm}
            disabled={formDisabled}
            busyAction={busyAction}
            suggestions={suggestions}
            onFormChange={setEditForm}
            onApprove={handleApprove}
            onSave={handleSaveRoute}
            onDuplicate={handleDuplicateRoute}
            onDelete={handleDeleteRoute}
            onEditGeometry={handleEditEntryGeometry}
            onUnselect={handleUnselect}
          />
        </div>
      )}

      {/* Hidden rather than unmounted under an AI entry, so the list keeps its place */}
      <div className={aiEntry ? "hidden" : "h-full flex"}>
        <AdminList
          toolbar={toolbar}
          filters={filterOptions}
          searchQuery={searchQuery}
          onSearchChange={setSearchQuery}
          searchPlaceholder={
            region.hasRouteNames ? "Search by name, from or to..." : "Search by from or to..."
          }
          noun="route"
          total={routes.length}
          items={paged.items}
          filteredCount={filteredRoutes.length}
          currentPage={paged.currentPage}
          totalPages={paged.totalPages}
          onPageChange={paged.setCurrentPage}
          getKey={routeKey}
          selectedKey={selectedRouteId ?? null}
          onItemClick={handleRouteClick}
          renderItem={(route) => (
            <RouteRow
              route={route}
              hasRouteNames={region.hasRouteNames}
              loading={selectedRouteLoading && selectedRouteId === route.track_id}
            />
          )}
          isLoading={listLoading && !selectedRoute}
          emptyText="No routes in this region yet."
        />

        <RouteEditForm
          selectedRoute={selectedRoute}
          editForm={editForm}
          // With no route loaded the form has no buttons, and only that load matters.
          // The list loading keeps them disabled too: a write patched into the list
          // would be overwritten by the older rows it brings.
          isLoading={selectedRoute ? formDisabled : selectedRouteLoading}
          busyAction={busyAction}
          suggestions={suggestions}
          onEditFormChange={setEditForm}
          onSave={handleSaveRoute}
          onDelete={handleDeleteRoute}
          onDuplicate={handleDuplicateRoute}
          onMarkInvalid={() => setMarkInvalidConfirmOpen(true)}
          onEditGeometry={onEditGeometry}
          onSetBreakage={handleSetBreakage}
          onUnselect={handleUnselect}
        />
      </div>
    </>
  );
}

/**
 * A routes list row. A naming region leads with the line name (and the other lines
 * sharing the route), endpoints beneath; a route still missing its name falls back
 * to the endpoints.
 */
function RouteRow({
  route,
  hasRouteNames,
  loading,
}: {
  route: AdminRouteSummary;
  hasRouteNames: boolean;
  /** The route is selected and its detail is still loading. */
  loading: boolean;
}) {
  return (
    <>
      {hasRouteNames && route.name ? (
        <>
          <div className="font-medium text-sm text-gray-900 truncate">
            {route.name}
            {route.other_names.length > 0 && (
              <span className="font-normal text-gray-500"> + {route.other_names.join(", ")}</span>
            )}
          </div>
          <div className="text-xs text-gray-500 truncate">
            {route.from_station} ⟷ {route.to_station}
          </div>
        </>
      ) : (
        <div className="font-medium text-sm text-gray-900 truncate">
          {route.from_station} ⟷ {route.to_station}
        </div>
      )}
      {loading && <div className="text-xs text-gray-500">Loading…</div>}
    </>
  );
}
