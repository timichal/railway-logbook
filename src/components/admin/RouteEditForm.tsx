"use client";

import RouteMetadataFields, {
  type EditRouteData,
  routeMetadataIncomplete,
} from "@/components/admin/RouteMetadataFields";
import Icon from "@/components/ui/Icon";
import type { AdminRouteDetail, RouteSuggestions } from "@/lib/adminRouteActions";
import { ROUTE_BREAKAGES, type RouteBreakage, routeBreakage } from "@/lib/aiEntry";
import { useRegion } from "@/lib/regionContext";
import { btn } from "@/lib/ui/buttonStyles";

/** What the form is busy with: each button names its own action while it runs. */
export type RouteEditAction =
  | "save"
  | "delete"
  | "duplicate"
  | "markInvalid"
  | "approve"
  | "approveUnderRepair"
  | "approveOsmError";

export const approveAction = (breakage: RouteBreakage | null): RouteEditAction => {
  if (breakage === null) return "approve";
  return breakage === "underRepair" ? "approveUnderRepair" : "approveOsmError";
};

export const BREAKAGE_LABELS: Record<RouteBreakage, string> = {
  underRepair: "under repair",
  osmError: "OSM error",
};

/** The alert's colours by why the route is invalid; red where nothing says. */
const ALERT_STYLES = {
  none: {
    box: "bg-red-50 border-red-200",
    icon: "text-red-400",
    heading: "text-red-800",
    text: "text-red-700",
  },
  underRepair: {
    box: "bg-violet-50 border-violet-200",
    icon: "text-violet-400",
    heading: "text-violet-800",
    text: "text-violet-700",
  },
  osmError: {
    box: "bg-teal-50 border-teal-200",
    icon: "text-teal-500",
    heading: "text-teal-800",
    text: "text-teal-700",
  },
} as const;
const ALERT_HEADINGS = {
  none: "Invalid Route",
  underRepair: "Under Repair",
  osmError: "OSM Error",
} as const;

interface RouteEditFormProps {
  selectedRoute: AdminRouteDetail | null;
  editForm: EditRouteData | null;
  isLoading: boolean;
  busyAction: RouteEditAction | null;
  suggestions: RouteSuggestions;
  onEditFormChange: (form: EditRouteData) => void;
  onSave: () => void;
  onDelete: () => void;
  onDuplicate: () => void;
  onMarkInvalid: () => void;
  onEditGeometry: (route: AdminRouteDetail) => void;
  /** Says why the route is invalid, or takes that back (null). */
  onSetBreakage: (breakage: RouteBreakage | null) => void;
  onUnselect: () => void;
}

export default function RouteEditForm({
  selectedRoute,
  editForm,
  isLoading,
  busyAction,
  suggestions,
  onEditFormChange,
  onSave,
  onDelete,
  onDuplicate,
  onMarkInvalid,
  onEditGeometry,
  onSetBreakage,
  onUnselect,
}: RouteEditFormProps) {
  const region = useRegion();
  const breakage = selectedRoute && routeBreakage(selectedRoute);
  const alert = ALERT_STYLES[breakage ?? "none"];
  // As stored, not as ticked in the form: what the route is until Save
  const closed = selectedRoute?.closed === true;
  const incomplete = !editForm || routeMetadataIncomplete(editForm, region);

  if (!selectedRoute) {
    return (
      <div
        style={{ width: "250px" }}
        className="overflow-y-auto flex-shrink-0 p-4 text-center text-gray-500"
      >
        {isLoading ? "Loading route…" : "Select a route to edit"}
      </div>
    );
  }

  if (!editForm) {
    return null;
  }

  return (
    <div style={{ width: "250px" }} className="overflow-y-auto flex-shrink-0">
      <div className="p-4">
        {/* Header */}
        <div className="mb-4 flex justify-between items-center">
          <h4 className="font-semibold text-gray-900">Edit Route</h4>
          <button type="button" onClick={onUnselect} className={btn("outline", "sm")}>
            Unselect
          </button>
        </div>

        <div className="space-y-4">
          {/* A closed route is never recalculated, so an invalid one has nothing to
              fix and can't be under repair: it says why its geometry stays put */}
          {closed && (
            <div className="border rounded-md p-3 bg-gray-50 border-gray-200">
              <h3 className="text-sm font-medium text-gray-800">Inactive line</h3>
              <p className="mt-1 text-xs text-gray-600">
                {editForm.closed || selectedRoute.is_valid === false
                  ? "Not recalculated: the geometry stays as it is."
                  : "Saving makes it active again and recalculates it. If its line isn't found, it becomes invalid."}
                {selectedRoute.is_valid === false && " It was invalid when last checked."}
              </p>
            </div>
          )}

          {/* Invalid Route Alert, in the colour of why it is invalid */}
          {selectedRoute.is_valid === false && !closed && (
            <div className={`border rounded-md p-3 ${alert.box}`}>
              <div className="flex items-start">
                <div className="flex-shrink-0">
                  <Icon name="errorCircle" className={`h-5 w-5 ${alert.icon}`} />
                </div>
                <div className="ml-3">
                  <h3 className={`text-sm font-medium ${alert.heading}`}>
                    {ALERT_HEADINGS[breakage ?? "none"]}
                  </h3>
                  {selectedRoute.error_message && (
                    <p className={`mt-2 font-mono text-xs ${alert.text}`}>
                      {selectedRoute.error_message}
                    </p>
                  )}
                </div>
              </div>
              <div className="mt-3 space-y-2">
                {ROUTE_BREAKAGES.map((option) => {
                  const marked = option === breakage;
                  // Made-up track says the route is under repair, until it is unticked
                  const held = marked && selectedRoute.hidden;
                  return (
                    <button
                      key={option}
                      type="button"
                      onClick={() => onSetBreakage(marked ? null : option)}
                      disabled={isLoading || held}
                      title={held ? "Untick Incomplete track first" : undefined}
                      className={`${btn(option === "underRepair" ? "repair" : "osmError", "md")} w-full`}
                    >
                      {marked ? "Unmark as" : "Mark as"} {BREAKAGE_LABELS[option]}
                    </button>
                  );
                })}
              </div>
            </div>
          )}

          <RouteMetadataFields
            value={editForm}
            onChange={onEditFormChange}
            idPrefix="edit"
            layout="narrow"
            withLineClass
            withSwap
            underRepair={selectedRoute.under_repair}
            aiNote={selectedRoute.ai_note}
            suggestions={suggestions}
          />

          {/* Action Buttons */}
          <div className="pt-4 border-t border-gray-200 space-y-2">
            <button
              type="button"
              onClick={onSave}
              disabled={isLoading || incomplete}
              className={`${btn("primary", "md")} w-full`}
            >
              {busyAction === "save" ? "Saving..." : "Save Metadata"}
            </button>

            <button
              type="button"
              onClick={() => onEditGeometry(selectedRoute)}
              disabled={isLoading}
              className={`${btn("success", "md")} w-full`}
            >
              Edit Route Geometry
            </button>

            <button
              type="button"
              onClick={onDelete}
              disabled={isLoading}
              className={`${btn("danger", "md")} w-full`}
            >
              {busyAction === "delete" ? "Deleting..." : "Delete Route"}
            </button>

            <button
              type="button"
              onClick={onDuplicate}
              disabled={isLoading}
              className={`${btn("neutral", "md")} w-full`}
            >
              {busyAction === "duplicate" ? "Duplicating..." : "Duplicate Route"}
            </button>

            {/* One way: a route becomes valid again only by a geometry re-pick, since
                recalculation passes invalid routes by. Not on a closed one, which is in
                no "Invalid" worklist. */}
            {selectedRoute.is_valid !== false && !closed && (
              <button
                type="button"
                onClick={onMarkInvalid}
                disabled={isLoading}
                className={`${btn("warning", "md")} w-full`}
              >
                {busyAction === "markInvalid" ? "Marking..." : "Mark Route as Invalid"}
              </button>
            )}
          </div>
        </div>
      </div>
    </div>
  );
}
