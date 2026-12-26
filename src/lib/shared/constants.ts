/**
 * Railway usage types. The axis is "what is the track for, and who rides it?"
 * (Europe; Japan splits on JR / non-JR instead, see `usageLabels` in regions.ts).
 * Decided in this order:
 * 2 = Special — ordinary track (a main line, a state branch line, freight, an
 *     industrial railway) that passenger trains run over only now and then:
 *     diversions during engineering works, pilgrimages, one-off enthusiast rides
 *     on an obscure line. "You never know until they announce it." Drawn dashed;
 *     revealed by the "Show special services" toggle.
 * 1 = Heritage & tourist — a line given over to tourist traffic, with a heritage
 *     or tourist operation running on it regularly, whoever owns the track
 *     (museum, forest and park railways among them). Also a line whose far end is
 *     only a summit, viewpoint, lake pier, cave or a single hut or hotel (summit
 *     rack railways, funiculars to a viewpoint), even one running daily to a
 *     dependable schedule. Drawn dotted; revealed by the "Show heritage & tourist
 *     lines" toggle.
 * 0 = Regular — the rest: a line into a village, town or resort that people live
 *     in or stay at, rack line or not. A mountain line doing both is split at the
 *     last village. Any frequency counts (even a once-a-day summer-Saturday-only
 *     train); rarity is captured by usage tags, not by this field. Counts toward
 *     stats and the journey planner.
 * Being in the national timetable doesn't decide it (Switzerland lists its summit
 * railways). Running only in summer leans to 1, and running all year with trains
 * for locals leans to 0, but neither decides alone (a regular train extended in
 * summer is 0). Service character (daily, seasonal, weekends-only, winter break)
 * belongs in the usage tags. So types 1 and 2 split on whether the track has been
 * given over to tourist traffic, not on whose it is, whether freight runs, or the
 * kind of train: a one-off enthusiast ride over an obscure state line is 2, a
 * steam train running on a line through the season is 1. Both are "special"
 * (non-regular): excluded from stats and
 * the planner — except where a region counts one as ordinary service
 * (`ordinaryUsageTypes` in regions.ts): Japan's Special is its non-JR lines, which
 * are counted and planned over. Each has its own independent toggle.
 */
/** Under this many characters the station and line search answers with nothing, so no client asks. */
export const MIN_SEARCH_QUERY_LENGTH = 2;
/** How long both apps' search fields wait after a keystroke before asking. */
export const SEARCH_DEBOUNCE_MS = 300;

export const usageOptions = [
  {
    id: 0,
    key: "REGULAR",
    label: "Regular",
    pluralLabel: "Regular lines",
    // Blue
    color: "#2563eb",
    bgColor: "#dbeafe",
    dark: { color: "#93c5fd", bgColor: "#172554" },
  },
  {
    id: 1,
    key: "HERITAGE",
    label: "Heritage & tourist",
    pluralLabel: "Heritage & tourist lines",
    // Purple
    color: "#9333ea",
    bgColor: "#f3e8ff",
    dark: { color: "#d8b4fe", bgColor: "#3b0764" },
  },
  {
    id: 2,
    key: "SPECIAL",
    label: "Special",
    // A special is an occasional service over ordinary track, not a line given
    // over to it, so the set of them is named for the service rather than the line.
    pluralLabel: "Special services",
    // Teal
    color: "#0d9488",
    bgColor: "#ccfbf1",
    dark: { color: "#5eead4", bgColor: "#134e4a" },
  },
] as const;

// Extract the usage type ID as a union type (0 | 1 | 2)
export type UsageType = (typeof usageOptions)[number]["id"];

export const getUsageLabel = (usageType: UsageType): string => {
  const option = usageOptions.find((opt) => opt.id === usageType);
  return option ? option.label : "Unknown";
};

/**
 * The name for a *set* of routes of this type, as the map's layer switches say it
 * ("Heritage & tourist lines"). Held beside the badge label rather than derived
 * from it, because the noun is not the same for every type — see `pluralLabel`
 * on Special. `regionUsagePluralLabel` in regions.ts is the region-aware caller.
 */
export const getUsagePluralLabel = (usageType: UsageType): string => {
  const option = usageOptions.find((opt) => opt.id === usageType);
  return option ? option.pluralLabel : "Unknown";
};

/** A badge's colours: light by default, `dark` on a dark ground. */
export interface BadgeColors {
  color: string;
  bgColor: string;
  dark: { color: string; bgColor: string };
}

export const getUsageBadgeColors = (usageType: UsageType): BadgeColors => {
  const option = usageOptions.find((opt) => opt.id === usageType);
  return option
    ? { color: option.color, bgColor: option.bgColor, dark: option.dark }
    : { color: "#374151", bgColor: "#e5e7eb", dark: { color: "#e5e7eb", bgColor: "#374151" } };
};

/**
 * Line class options (derived from OSM data)
 */
export const lineClassOptions = [
  { id: "highspeed", label: "High-speed" },
  { id: "main", label: "Main" },
  { id: "branch", label: "Branch" },
] as const;

export type LineClass = (typeof lineClassOptions)[number]["id"];

export const getLineClassLabel = (lineClass: LineClass): string => {
  const option = lineClassOptions.find((opt) => opt.id === lineClass);
  return option ? option.label : "Unknown";
};

/**
 * Admin note types. Every note has one — the column is NOT NULL.
 *
 * "Usage" is the published, public-facing type — the only one on the public user
 * map (`public_notes_tile` filters on it in SQL); "UsageInternal" ("Usage
 * (internal)") is an admin-only draft that the admin manually promotes to "Usage"
 * once reviewed. "UsageAI" is the AI's note on track it gave no route: admin-only,
 * written by `ai-routes/tools/lab` alone and read-only in the app.
 */
export const noteTypeOptions = [
  { id: "Usage", label: "Usage", color: "#2563eb" }, // blue
  { id: "UsageInternal", label: "Usage (internal)", color: "#60a5fa" }, // light blue (draft)
  { id: "UsageAI", label: "Usage (AI)", color: "#bfdbfe" }, // pale blue (the AI's)
  { id: "Works", label: "Works", color: "#ea580c" }, // orange
  { id: "Todo", label: "Todo", color: "#9333ea" }, // purple
] as const;

export type NoteType = (typeof noteTypeOptions)[number]["id"];

/** The types the admin writes: all but the AI's. */
export type EditableNoteType = Exclude<NoteType, "UsageAI">;

export const isEditableNoteType = (noteType: NoteType): noteType is EditableNoteType =>
  noteType !== "UsageAI";

export const editableNoteTypeOptions = noteTypeOptions.filter((opt) => isEditableNoteType(opt.id));

const noteTypeById = Object.fromEntries(noteTypeOptions.map((opt) => [opt.id, opt])) as Record<
  NoteType,
  (typeof noteTypeOptions)[number]
>;

export const getNoteTypeColor = (noteType: NoteType): string => noteTypeById[noteType].color;

/** Display label for a note type. */
export const getNoteTypeLabel = (noteType: NoteType): string => noteTypeById[noteType].label;

/**
 * Supported countries for filtering, in the order they are listed: by English name, not by code
 */
export const SUPPORTED_COUNTRIES = [
  { code: "AL", name: "Albania" },
  { code: "AT", name: "Austria" },
  { code: "BE", name: "Belgium" },
  { code: "BA", name: "Bosnia and Herzegovina" },
  { code: "BG", name: "Bulgaria" },
  { code: "HR", name: "Croatia" },
  { code: "CZ", name: "Czechia" },
  { code: "DK", name: "Denmark" },
  { code: "EE", name: "Estonia" },
  { code: "FI", name: "Finland" },
  { code: "FR", name: "France" },
  { code: "DE", name: "Germany" },
  { code: "GR", name: "Greece" },
  { code: "HU", name: "Hungary" },
  { code: "IE", name: "Ireland" },
  { code: "IT", name: "Italy" },
  { code: "XK", name: "Kosovo" },
  { code: "LV", name: "Latvia" },
  { code: "LT", name: "Lithuania" },
  { code: "LU", name: "Luxembourg" },
  { code: "MD", name: "Moldova" },
  { code: "ME", name: "Montenegro" },
  { code: "NL", name: "Netherlands" },
  { code: "MK", name: "North Macedonia" },
  { code: "NO", name: "Norway" },
  { code: "PL", name: "Poland" },
  { code: "PT", name: "Portugal" },
  { code: "RO", name: "Romania" },
  { code: "RS", name: "Serbia" },
  { code: "SK", name: "Slovakia" },
  { code: "SI", name: "Slovenia" },
  { code: "ES", name: "Spain" },
  { code: "SE", name: "Sweden" },
  { code: "CH", name: "Switzerland" },
  { code: "GB", name: "United Kingdom" },
] as const;

/** ISO 3166-1 alpha-2 — the shape of every code the country filter holds. */
const COUNTRY_CODE = /^[A-Z]{2}$/;

/**
 * The country filter as it is stored: upper-cased, deduplicated, and stripped
 * of anything that is not a two-letter code.
 *
 * One definition for both directions — the codes arrive from a query string on
 * a read and from a JSON body on a write, and the columns they are matched
 * against (`start_country`/`end_country`) hold nothing else, so a list that
 * reaches the database unchecked is a filter that silently matches no route.
 *
 * Deliberately not narrowed to `SUPPORTED_COUNTRIES`: a stored code outside
 * that list matches nothing and costs nothing, while pruning against it on
 * every write would quietly edit a user's selection whenever the list changed.
 */
export function normalizeCountryCodes(codes: string[]): string[] {
  const seen = new Set<string>();

  for (const raw of codes) {
    if (typeof raw !== "string") continue;
    const code = raw.trim().toUpperCase();
    if (COUNTRY_CODE.test(code)) seen.add(code);
  }
  return [...seen];
}

/**
 * Most via stations one journey-planner search may carry.
 *
 * The planner needs no session (see `plannerActions.ts`), and each via station
 * is another sequential Dijkstra run over the whole route graph — so an
 * anonymous request must not be able to buy an unbounded number of them. Ten is
 * well past what the form is for, and both ends hold to it: the "+ Add via
 * station" button stops there, `findRoutePathBetweenStations` refuses beyond it
 * whichever transport asked, and the HTTP handler turns that into its own 400.
 */
export const MAX_VIA_STATIONS = 10;
