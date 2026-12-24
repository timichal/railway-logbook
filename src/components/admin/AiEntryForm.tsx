"use client";

import {
  approveAction,
  BREAKAGE_LABELS,
  type RouteEditAction,
} from "@/components/admin/RouteEditForm";
import RouteMetadataFields, {
  type EditRouteData,
  routeMetadataIncomplete,
} from "@/components/admin/RouteMetadataFields";
import type { AdminRouteDetail, RouteSuggestions } from "@/lib/adminRouteActions";
import { ROUTE_BREAKAGES, type RouteBreakage, routeBreakage } from "@/lib/aiEntry";
import { useRegion } from "@/lib/regionContext";
import { btn } from "@/lib/ui/buttonStyles";

interface AiEntryFormProps {
  route: AdminRouteDetail;
  form: EditRouteData;
  disabled: boolean;
  busyAction: RouteEditAction | null;
  suggestions: RouteSuggestions;
  onFormChange: (form: EditRouteData) => void;
  /** Saves the form and approves the route: as valid (null), under repair or an OSM error. */
  onApprove: (breakage: RouteBreakage | null) => void;
  onSave: () => void;
  onDuplicate: () => void;
  onDelete: () => void;
  /** Saves the form, then opens the geometry re-pick, which approves the route too. */
  onEditGeometry: () => void;
  onUnselect: () => void;
}

/**
 * A route the AI entered, waiting for approval (`isAiEntry`). It takes the whole
 * tab in place of the list: the admin goes from one to the next on the map, and
 * reads what the route is based on beside the fields it explains.
 */
export default function AiEntryForm({
  route,
  form,
  disabled,
  busyAction,
  suggestions,
  onFormChange,
  onApprove,
  onSave,
  onDuplicate,
  onDelete,
  onEditGeometry,
  onUnselect,
}: AiEntryFormProps) {
  const region = useRegion();
  const incomplete = routeMetadataIncomplete(form, region);
  // The likelier one is the big button: under repair or OSM error where the AI found the
  // track broken, neither of which a closed route can be. As ticked in the form, which
  // is saved before the approval: closing the route there clears the mark
  const proposed = form.closed ? null : routeBreakage(route);
  const others = [null, ...ROUTE_BREAKAGES].filter((option) => option !== proposed);
  const approveButton = (breakage: RouteBreakage | null, className: string) => (
    <button
      key={breakage ?? "valid"}
      type="button"
      onClick={() => onApprove(breakage)}
      disabled={disabled || incomplete}
      className={className}
    >
      {busyAction === approveAction(breakage)
        ? "Approving..."
        : breakage
          ? `Approve as ${BREAKAGE_LABELS[breakage]}`
          : "Approve"}
    </button>
  );
  const proposedStyle =
    proposed === null ? "success" : proposed === "underRepair" ? "repair" : "osmError";

  return (
    <div className="flex-1 min-w-0 flex flex-col overflow-hidden">
      <div className="p-4 border-b border-gray-200 flex-shrink-0 flex items-start justify-between gap-3">
        <div className="min-w-0">
          <h4 className="font-semibold text-gray-900">
            {route.from_station} ⟷ {route.to_station}
          </h4>
          <p className="text-xs text-gray-500">
            AI entry, {Number(route.length_km).toFixed(1)} km
            {route.closed && ", inactive"}
          </p>
        </div>
        <button type="button" onClick={onUnselect} className={btn("outline", "sm")}>
          Unselect
        </button>
      </div>

      <div className="flex-1 overflow-y-auto p-4 space-y-4">
        {route.under_repair && (
          <p className="border rounded-md p-3 text-sm bg-violet-50 border-violet-200 text-violet-800">
            The track is broken in OSM. Approved as under repair, the route keeps the line drawn
            here until you re-pick it.
          </p>
        )}
        {route.osm_error && (
          <p className="border rounded-md p-3 text-sm bg-teal-50 border-teal-200 text-teal-800">
            Trains run, but OSM lacks the track they use. Approved as an OSM error, the route is
            shown to users on the line drawn here, until OSM is corrected and you re-pick it.
          </p>
        )}
        <RouteMetadataFields
          value={form}
          onChange={onFormChange}
          idPrefix="ai-entry"
          layout="review"
          withLineClass
          withSwap
          underRepair={route.under_repair}
          aiNote={route.ai_note}
          suggestions={suggestions}
        />
      </div>

      <div className="p-4 border-t border-gray-200 flex-shrink-0 space-y-2">
        {approveButton(proposed, `${btn(proposedStyle, "md")} w-full`)}
        <div className="flex flex-wrap gap-2">
          <button
            type="button"
            onClick={onEditGeometry}
            disabled={disabled || incomplete}
            className={btn("outline", "sm")}
          >
            Edit geometry
          </button>
          <button
            type="button"
            onClick={onSave}
            disabled={disabled || incomplete}
            className={btn("outline", "sm")}
          >
            {busyAction === "save" ? "Saving..." : "Save without approving"}
          </button>
          <button
            type="button"
            onClick={onDuplicate}
            disabled={disabled}
            className={btn("outline", "sm")}
          >
            {busyAction === "duplicate" ? "Duplicating..." : "Duplicate"}
          </button>
          {!form.closed && others.map((option) => approveButton(option, btn("outline", "sm")))}
          <button
            type="button"
            onClick={onDelete}
            disabled={disabled}
            className={`${btn("softDanger", "sm")} ml-auto`}
          >
            {busyAction === "delete" ? "Deleting..." : "Delete"}
          </button>
        </div>
      </div>
    </div>
  );
}
