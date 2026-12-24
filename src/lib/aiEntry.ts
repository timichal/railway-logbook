/**
 * A route entered by the AI and not yet approved: an invalid route with this as
 * its `error_message`. The admin approves each one from the map
 * (`approveAiEntry`), or re-picks its geometry, which makes it valid as well.
 *
 * With `under_repair` or `osm_error` it is one whose track is broken in OSM: no path
 * runs between its ends, and its line is drawn across the gap.
 */
export const AI_ENTRY = "AI entry";

/** What an entry approved as under repair or as an OSM error says instead. It stays invalid. */
export const AI_ENTRY_BROKEN = "Track broken in OSM";

/**
 * Why an invalid route is not a worklist item, a column of `railway_routes` each, never
 * both: `underRepair` waits for works to end, `osmError` for a mistake in OSM to be
 * corrected, as its trains run over track OSM doesn't have.
 */
export const ROUTE_BREAKAGES = ["underRepair", "osmError"] as const;
export type RouteBreakage = (typeof ROUTE_BREAKAGES)[number];

export function routeBreakage(route: {
  under_repair: boolean;
  osm_error: boolean;
}): RouteBreakage | null {
  if (route.under_repair) return "underRepair";
  return route.osm_error ? "osmError" : null;
}

export function isAiEntry(route: { is_valid: boolean; error_message: string | null }): boolean {
  return !route.is_valid && route.error_message === AI_ENTRY;
}

/** An AI note without the list of sources that ends it ("Sources:" on its own line). */
export function noteWithoutSources(note: string): string {
  return note.split(/^Sources:\s*$/m)[0].trim();
}

/** A piece of an AI note: plain text, or a web address under a short label. */
export type NotePart = { at: number; text: string; url?: string };

/** An AI note cut at its web addresses, so they can be shown as links. */
export function noteParts(note: string): NotePart[] {
  const parts: NotePart[] = [];
  let at = 0;
  for (const match of note.matchAll(/https?:\/\/[^\s<>"]+/g)) {
    // The punctuation after an address is the note's
    const url = match[0].replace(/[.,;:]+$/, "");
    if (!URL.canParse(url)) continue;
    if (match.index > at) parts.push({ at, text: note.slice(at, match.index) });
    parts.push({ at: match.index, text: linkLabel(url), url });
    at = match.index + url.length;
  }
  if (at < note.length) parts.push({ at, text: note.slice(at) });
  return parts;
}

/** "https://www.cp.pt/a/b.pdf" as "cp.pt/…/b.pdf", so a long address stays short. */
function linkLabel(url: string): string {
  const { hostname, pathname } = new URL(url);
  const parts = pathname.split("/").filter(Boolean);
  const host = hostname.replace(/^www\./, "");
  if (parts.length === 0) return host;
  return `${host}/${parts.length > 1 ? "…/" : ""}${parts.at(-1)}`;
}
