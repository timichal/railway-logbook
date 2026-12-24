/**
 * The length in kilometres of a WGS84 line given as WKT, measured on the
 * ellipsoid (`::geography`). Every stored `length_km` — a route or scenic line
 * saved or recalculated — and the admin preview's length go through this one
 * expression, so the length shown before a save is the length the save stores.
 * A spherical (haversine) sum reads Japanese east-west lines ~0.2% short.
 *
 * `wktSql` is a SQL expression (a `$n` placeholder) interpolated as is — never
 * pass user input.
 */
export function lineLengthKmSql(wktSql: string): string {
  return `ST_Length(ST_GeomFromText(${wktSql}, 4326)::geography) / 1000`;
}

/** The error message of a route or scenic line whose stored ends no longer have a path. */
export const NO_PATH_ERROR = "No path found between starting and ending coordinates";

/**
 * What is wrong with a line found again from its stored ends, judged by its length:
 * more than 0.1 km AND more than 1% off the stored one is another path. Null when it
 * is the same line. A stored length that can't be compared with (NULL or 0) accepts
 * the new one, which backfills it.
 */
export function lengthMismatchError(storedKm: number, foundKm: number): string | null {
  if (!Number.isFinite(storedKm) || storedKm <= 0) return null;
  const diff = Math.abs(foundKm - storedKm);
  const percent = (diff / storedKm) * 100;
  if (diff <= 0.1 || percent <= 1) return null;
  return `Distance mismatch: original ${storedKm.toFixed(2)} km, recalculated ${foundKm.toFixed(2)} km (diff: ${diff.toFixed(2)} km, ${percent.toFixed(1)}%)`;
}
