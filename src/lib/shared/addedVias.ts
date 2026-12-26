/**
 * The stations the Journey Planner added to a plan (`AddedVia`), as both apps' forms
 * take them in and tell the user about them.
 */

import type { AddedVia, Station } from "./types";

/** The form's via rows with the added stations put in where the plan passes them. */
export function withAddedVias<T>(
  vias: readonly T[],
  added: readonly AddedVia[],
  toRow: (station: Station) => T,
): T[] {
  const rows = [...vias];
  // In order, each position counting the ones before it
  for (const { position, station } of added) rows.splice(position, 0, toRow(station));
  return rows;
}

/** What to tell the user about them, or null when there are none. */
export function addedViasNotice(added: readonly AddedVia[]): string | null {
  if (added.length === 0) return null;
  const names = [...new Set(added.map(({ station }) => station.name))];
  const list =
    names.length === 1 ? names[0] : `${names.slice(0, -1).join(", ")} and ${names.at(-1)}`;
  return `Added via ${list}, as trains can't turn round at a junction. If you changed trains somewhere else, change the via station.`;
}
