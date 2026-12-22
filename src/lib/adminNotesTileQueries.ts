/**
 * The admin notes tile: every note, drafts included.
 *
 * Not a Martin source on purpose: Martin answers anyone who asks, and published
 * under `/tiles` this tile handed
 * the `Works`/`Todo`/`UsageInternal`/`UsageAI` notes — the ones `public_notes_tile` exists
 * to hide — to whoever typed its URL. The SQL function behind it,
 * `admin_notes_tile` (`database/init/02-vector-tiles.sql`), is left out of
 * Martin's config, and its only caller is the admin-checking handler under
 * `src/app/api/tiles/admin_notes`.
 *
 * On a pool of its own, not the app's: a pan over the admin map asks for a dozen
 * tiles at once, and on the shared pool (10 connections) they would queue the
 * admin's own saves behind them. Small, because one person pans this map and a
 * notes tile is light; the route tiles, which needed ten, are Martin's now.
 */

import { ADMIN_USER_ID } from "./adminUser";
import type { TokenClaims } from "./authTokens";
import { createPool } from "./db";
import { currentAccountIdSql, issuedAtParam } from "./sessionQueries";

const tilePool = createPool({ max: 4 });

/**
 * One admin notes tile as MVT bytes; an empty buffer is an empty tile. Null when
 * the claims are not the admin's as the account stands now — a token from before
 * a password change — checked in the same statement, so a tile is one round trip.
 */
export async function adminNotesTile(
  z: number,
  x: number,
  y: number,
  claims: TokenClaims,
): Promise<Buffer | null> {
  const result = await tilePool.query<{ admin_id: number | null; tile: Buffer | null }>(
    `WITH admin AS (SELECT ${currentAccountIdSql("$4", "$5")} AS user_id)
     SELECT admin.user_id AS admin_id,
            CASE WHEN admin.user_id = ${ADMIN_USER_ID} THEN admin_notes_tile($1, $2, $3) END AS tile
     FROM admin`,
    [z, x, y, claims.userId, issuedAtParam(claims)],
  );

  const row = result.rows[0];
  if (row?.admin_id !== ADMIN_USER_ID) return null;
  return row.tile ?? Buffer.alloc(0);
}
