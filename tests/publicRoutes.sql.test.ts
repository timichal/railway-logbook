/**
 * `railway_routes.is_public` (`02-vector-tiles.sql`): what anyone but the admin gets
 * to see. It spells `AI_ENTRY` out in SQL, so a change to the mark in `aiEntry.ts`
 * alone would put every unapproved route on the public map.
 *
 * Runs in a transaction that is rolled back. Needs the local database and at least
 * one route; skipped when it cannot be reached.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "pg";
import { AI_ENTRY, AI_ENTRY_BROKEN } from "@/lib/aiEntry";
import { dbConfig } from "@/lib/dbConfig";

test("hidden routes and unapproved AI entries are not public", async (t) => {
  const client = new Client({ ...dbConfig, connectionTimeoutMillis: 3000 });
  try {
    await client.connect();
  } catch {
    t.skip("database not reachable");
    return;
  }

  const isPublic = async (valid: boolean, message: string | null, hidden: boolean) => {
    const { rows } = await client.query<{ is_public: boolean }>(
      `UPDATE railway_routes SET is_valid = $1, error_message = $2, hidden = $3, under_repair = $3, osm_error = FALSE, closed = FALSE, closed_on = NULL
       WHERE track_id = (SELECT min(track_id) FROM railway_routes)
       RETURNING is_public`,
      [valid, message, hidden],
    );
    assert.equal(rows.length, 1, "there is a route to test with");
    return rows[0].is_public;
  };

  try {
    await client.query("BEGIN");
    assert.equal(await isPublic(true, null, false), true, "valid");
    assert.equal(await isPublic(false, "Route recheck", false), true, "invalid");
    assert.equal(await isPublic(false, null, false), true, "invalid without a reason");
    assert.equal(await isPublic(false, AI_ENTRY_BROKEN, false), true, "approved as broken");
    assert.equal(await isPublic(false, AI_ENTRY, false), false, "waiting for approval");
    assert.equal(await isPublic(false, AI_ENTRY_BROKEN, true), false, "hidden");
    // Incomplete track goes only with under repair
    await assert.rejects(
      client.query(
        `UPDATE railway_routes SET hidden = TRUE, under_repair = FALSE
         WHERE track_id = (SELECT min(track_id) FROM railway_routes)`,
      ),
      /railway_routes_hidden_is_under_repair/,
    );
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});
