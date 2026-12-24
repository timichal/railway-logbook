"use client";

import AiNote from "@/components/admin/AiNote";
import TextField, { INPUT, LABEL } from "@/components/admin/TextField";
import IconButton from "@/components/ui/IconButton";
import TagInput from "@/components/ui/TagInput";
import type { RouteSuggestions, SaveRouteData } from "@/lib/adminRouteActions";
import { useRegion } from "@/lib/regionContext";
import { type LineClass, lineClassOptions, type UsageType } from "@/lib/shared/constants";
import { type Region, regionUsageOptions } from "@/lib/shared/regions";
import { foldAccents, foldForSearch } from "@/lib/shared/searchText";
import { EGTRE_SHORTCUT, JUNCTION_SHORTCUT } from "@/lib/textShortcut";
import { btn } from "@/lib/ui/buttonStyles";

/**
 * What the edit form edits: the create form's fields plus the line class, which a
 * new route is given by auto-classification on save rather than by the admin, and
 * whether its track is incomplete.
 */
export type EditRouteData = SaveRouteData & {
  line_class: LineClass;
  /** Part of its line is made up, so it is left off the public map (railway_routes.hidden). */
  hidden: boolean;
};

/** The suggestions before they have loaded (see `routeSuggestions`). */
export const NO_ROUTE_SUGGESTIONS: RouteSuggestions = { tags: [], lineNames: [] };

/**
 * Whether a form's required fields are filled — the endpoints, the name where the
 * region names its lines, the link name where there is a link (`routeLink`), and
 * a usage tag where the region requires one (`routeUsageTags`).
 * Trimmed, as the save trims them: a name of spaces would otherwise enable Save
 * and be stored as an empty string.
 */
export function routeMetadataIncomplete(
  value: SaveRouteData,
  region: Pick<Region, "hasRouteNames" | "requiresUsageTags">,
): boolean {
  return (
    !value.from_station.trim() ||
    !value.to_station.trim() ||
    (region.hasRouteNames && !value.name.trim()) ||
    (!!value.link.trim() && !value.link_name.trim()) ||
    (region.requiresUsageTags && !hasUsageTag(value))
  );
}

const hasUsageTag = (value: SaveRouteData) => value.usage_tags.some((tag) => tag.trim());

const GROUP_LABEL = "block text-sm font-medium text-gray-700 mb-2";
const CHECKBOX = "w-4 h-4 text-blue-600 border-gray-300 rounded focus:ring-2 focus:ring-blue-500";

interface CommonProps {
  /** Prefixes every element id, so the two forms never share one. */
  idPrefix: string;
  /**
   * "wide" lays the radios and checkboxes out in rows (the New Route tab); "narrow"
   * stacks them for the edit form's 250px column. "review" is "wide" with what the
   * admin checks on an AI entry first: the stations, the description, the usage.
   */
  layout: "wide" | "narrow" | "review";
  suggestions: RouteSuggestions;
  /** Adds a button that exchanges From and To (names only: the geometry stays). */
  withSwap?: boolean;
  /** The AI's note on the route, shown to read beside the fields it explains. */
  aiNote?: string | null;
  /** Adds a button beside Usage Tags that adds the Daily tag, which most routes carry. */
  withDailyTag?: boolean;
}

const DAILY_TAG = "Daily";

/**
 * `withLineClass` adds the Line class select and the Incomplete track box, and can only
 * be asked for with a value that carries them: a new route is classified on save, so
 * the create form has none to offer. The box is there only for a route `underRepair`,
 * which the server requires of one with incomplete track.
 */
type RouteMetadataFieldsProps = CommonProps &
  (
    | { withLineClass?: false; value: SaveRouteData; onChange: (value: SaveRouteData) => void }
    | {
        withLineClass: true;
        underRepair: boolean;
        value: EditRouteData;
        onChange: (value: EditRouteData) => void;
      }
  );

/** The route metadata fields shared by the create and edit forms. */
export default function RouteMetadataFields(props: RouteMetadataFieldsProps) {
  const { value, idPrefix, layout, suggestions, withSwap, aiNote, withDailyTag } = props;
  const region = useRegion();
  // Japan calls its usage types JR / non-JR lines; Europe keeps the defaults.
  const usageOptions = regionUsageOptions(region.id);
  const narrow = layout === "narrow";
  const lineClass = props.withLineClass ? props.value.line_class : undefined;
  // A patch spread over the value keeps its variant (a line_class patch comes only
  // from the select, which only the EditRouteData variant renders); the compiler
  // cannot follow that across the union, hence the cast.
  const set = (patch: Partial<EditRouteData>) =>
    props.onChange({ ...props.value, ...patch } as EditRouteData);

  // Spelled as the routes already spell it, so the shortcut never starts a second
  // "daily" beside the stored one; compared as TagInput compares its chips.
  const dailyTag =
    suggestions.tags.find((tag) => foldAccents(tag) === foldAccents(DAILY_TAG)) ?? DAILY_TAG;
  const hasDailyTag = value.usage_tags.some((tag) => foldAccents(tag) === foldAccents(dailyTag));

  const intendedBacktracking = (
    <label className="flex items-center gap-2">
      <input
        type="checkbox"
        checked={value.intended_backtracking}
        onChange={(e) => set({ intended_backtracking: e.target.checked })}
        className={CHECKBOX}
      />
      <span className="text-sm font-medium text-gray-700">Intended backtracking</span>
    </label>
  );

  const hidden = props.withLineClass ? props.value.hidden : undefined;

  // An inactive line (`closed`) keeps its rides but leaves progress, the planner
  // (unless asked) and the map of anyone who never rode it. The day is optional, and
  // goes with the box: unticking it drops the day on save. Not beside Incomplete
  // track, which says the route is under repair
  const closedFields = (
    <div className="space-y-2">
      <label className="flex items-center gap-2">
        <input
          type="checkbox"
          checked={value.closed}
          disabled={hidden === true && !value.closed}
          onChange={(e) => set({ closed: e.target.checked })}
          className={CHECKBOX}
        />
        <span className="text-sm font-medium text-gray-700">Inactive</span>
      </label>
      {value.closed && (
        <TextField
          id={`${idPrefix}-closed-on`}
          label="Last day of service"
          type="date"
          value={value.closed_on}
          onChange={(closed_on) => set({ closed_on })}
        />
      )}
    </div>
  );

  const hiddenField = props.withLineClass && (props.underRepair || hidden) && !value.closed && (
    <label
      className="flex items-center gap-2"
      title="Part of the line is made up, as its track is missing in OSM. Left off the public map. A re-pick of the geometry clears it."
    >
      <input
        type="checkbox"
        checked={hidden === true}
        onChange={(e) => set({ hidden: e.target.checked })}
        className={CHECKBOX}
      />
      <span className="text-sm font-medium text-gray-700">Incomplete track</span>
    </label>
  );

  const lineClassSelect = lineClass !== undefined && (
    <div>
      <label htmlFor={`${idPrefix}-line-class`} className={LABEL}>
        Line class
      </label>
      <select
        id={`${idPrefix}-line-class`}
        value={lineClass}
        onChange={(e) => set({ line_class: e.target.value as LineClass })}
        className="w-full px-2 py-1 border border-gray-300 rounded-md text-sm text-fg"
      >
        {lineClassOptions.map((option) => (
          <option key={option.id} value={option.id}>
            {option.label}
          </option>
        ))}
      </select>
    </div>
  );

  const fromField = (
    <TextField
      id={`${idPrefix}-from`}
      label="From *"
      value={value.from_station}
      onChange={(from_station) => set({ from_station })}
      shortcut={JUNCTION_SHORTCUT}
      placeholder="Starting station"
    />
  );
  const toField = (
    <TextField
      id={`${idPrefix}-to`}
      label="To *"
      value={value.to_station}
      onChange={(to_station) => set({ to_station })}
      shortcut={JUNCTION_SHORTCUT}
      placeholder="Ending station"
      labelAction={
        withSwap && (
          <IconButton
            icon="swapVertical"
            label="Swap From and To"
            title="Swap From and To"
            size="responsive"
            onClick={() => set({ from_station: value.to_station, to_station: value.from_station })}
          />
        )
      }
    />
  );
  const descriptionField = (
    <div>
      <label htmlFor={`${idPrefix}-description`} className={LABEL}>
        Description
      </label>
      <textarea
        id={`${idPrefix}-description`}
        value={value.description}
        onChange={(e) => set({ description: e.target.value })}
        rows={3}
        className={INPUT}
        placeholder="Enter route description"
      />
    </div>
  );
  // Keyed, so that the next route selected starts with its note folded
  const aiNoteText = aiNote && <AiNote key={aiNote} note={aiNote} />;
  const linkFields = (
    <>
      <TextField
        id={`${idPrefix}-link`}
        label="Link (URL)"
        type="url"
        value={value.link}
        onChange={(link) => set({ link })}
        placeholder="https://example.com"
      />
      {/* Shown in place of "Website" wherever the route offers its link — the
          heritage railway's name, say, which then needn't be in the description.
          Required with a link (`routeLink`), off without one, since the save
          drops a name without a link. */}
      <TextField
        id={`${idPrefix}-link-name`}
        label={value.link.trim() ? "Link name *" : "Link name"}
        value={value.link_name}
        onChange={(link_name) => set({ link_name })}
        shortcut={EGTRE_SHORTCUT}
        placeholder="Operator or railway name"
        disabled={!value.link.trim()}
      />
    </>
  );
  const usageFields = (
    <>
      <div>
        <span className={GROUP_LABEL}>Usage Type *</span>
        <div className={narrow ? "space-y-2" : "flex gap-4"}>
          {usageOptions.map((option) => (
            <label key={option.key} className="flex items-center gap-2">
              <input
                type="radio"
                name={`${idPrefix}-usage-type`}
                value={option.id}
                checked={value.usage_type === option.id}
                onChange={(e) => set({ usage_type: Number(e.target.value) as UsageType })}
                className="w-4 h-4 text-blue-600 border-gray-300 focus:ring-2 focus:ring-blue-500"
              />
              <span className="text-sm text-gray-700">{option.label}</span>
            </label>
          ))}
        </div>
      </div>

      <div>
        <div className="flex items-end justify-between gap-2 mb-2">
          <span className="text-sm font-medium text-gray-700">
            {region.requiresUsageTags ? "Usage Tags *" : "Usage Tags"}
          </span>
          {withDailyTag && (
            <button
              type="button"
              onClick={() => set({ usage_tags: [...value.usage_tags, dailyTag] })}
              disabled={hasDailyTag}
              className={btn("softSuccess", "xs")}
            >
              + {dailyTag}
            </button>
          )}
        </div>
        <TagInput
          value={value.usage_tags}
          availableTags={suggestions.tags}
          onChange={(usage_tags) => set({ usage_tags })}
        />
        {/* Save stays off without one; on the edit form this is further down than
            the button, so say why (a route stored before the rule may have none) */}
        {region.requiresUsageTags && !hasUsageTag(value) && (
          <p className="text-xs text-orange-700 mt-1">Add a usage tag to save.</p>
        )}
      </div>
    </>
  );

  return (
    <>
      {/* Line Name — only where the region names its lines (Japan). Also part of:
          the other lines sharing this stretch, whose line search then includes it. */}
      {region.hasRouteNames && (
        <>
          <TextField
            id={`${idPrefix}-name`}
            label="Name *"
            value={value.name}
            onChange={(name) => set({ name })}
            placeholder="Line name"
          />
          <div>
            <span className={GROUP_LABEL}>Also part of</span>
            <TagInput
              value={value.other_names}
              availableTags={suggestions.lineNames}
              exclude={[value.name]}
              fold={foldForSearch}
              onChange={(other_names) => set({ other_names })}
              placeholder="Add a line…"
            />
          </div>
        </>
      )}
      {layout === "review" ? (
        <>
          <div className="grid gap-4 sm:grid-cols-2">
            {fromField}
            {toField}
          </div>
          {descriptionField}
          {usageFields}
          {hiddenField}
          {aiNoteText}
          {linkFields}
        </>
      ) : (
        <>
          {fromField}
          {toField}
          {descriptionField}
          {aiNoteText}
          {linkFields}
          {usageFields}
        </>
      )}

      {narrow ? (
        <>
          {lineClassSelect}
          <div>{intendedBacktracking}</div>
        </>
      ) : (
        <>
          <div>{intendedBacktracking}</div>
          {lineClassSelect}
        </>
      )}
      {closedFields}
      {layout !== "review" && hiddenField}
    </>
  );
}
