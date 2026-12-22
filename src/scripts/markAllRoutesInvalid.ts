#!/usr/bin/env tsx
/**
 * Mark all routes as invalid for rechecking by hand
 *
 * Recalculation passes invalid routes by, so this is a manual recheck of the
 * whole network: each route comes back only through an admin re-pick.
 *
 * This script sets is_valid=false and error_message='Route recheck'
 * for all routes in the database, except the closed ones: recalculation passes
 * those by (their geometry is frozen), so nothing would ever mark them valid again.
 * The AI's entries still waiting for approval keep their own mark (`AI_ENTRY`).
 */

import { AI_ENTRY } from "../lib/aiEntry";
import pool from "../lib/db";

async function markAllRoutesInvalid() {
  const client = await pool.connect();

  try {
    console.log("Marking all routes as invalid for rechecking...");
    console.log("=====================================\n");

    const result = await client.query(
      `
      UPDATE railway_routes
      SET is_valid = FALSE,
          error_message = 'Route recheck'
      WHERE NOT closed
        AND (is_valid = TRUE OR error_message IS NULL OR error_message != 'Route recheck')
        AND (is_valid OR error_message IS DISTINCT FROM $1)
      RETURNING track_id, from_station, to_station;
    `,
      [AI_ENTRY],
    );

    console.log(`✓ Marked ${result.rowCount} routes as invalid\n`);

    if (result.rowCount! > 0) {
      console.log("Updated routes:");
      result.rows.forEach((row, index) => {
        console.log(
          `  ${index + 1}. Track ${row.track_id}: ${row.from_station} ⟷ ${row.to_station}`,
        );
      });
    }

    console.log("\n=====================================");
    console.log("All routes marked for rechecking!");
    console.log("=====================================\n");
  } catch (error) {
    console.error("Error marking routes as invalid:", error);
    throw error;
  } finally {
    client.release();
    await pool.end();
  }
}

// Run script
markAllRoutesInvalid().catch((error) => {
  console.error("Script error:", error);
  process.exit(1);
});
