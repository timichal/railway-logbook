#!/usr/bin/env tsx
/**
 * One-off: add `railway_routes.ai_note` (the AI's note on a route it entered) and
 * `railway_routes.hidden` (a route left off the public map), and allow the note type
 * `UsageAI` (the AI's note on track it gave no route).
 *
 * Run it before the app that reads the columns is deployed, since the deploy
 * applies a `02-vector-tiles.sql` that needs `hidden`. Locally, run
 * `npm run applyVectorTiles` after it. Safe to run twice, and to delete once it has
 * run on the server.
 */

import pool from "../lib/db";

async function addRouteAdminColumns() {
  await pool.query(`
    SET lock_timeout = '10s';
    ALTER TABLE railway_routes ADD COLUMN IF NOT EXISTS ai_note TEXT;
    ALTER TABLE railway_routes ALTER COLUMN ai_note SET STORAGE MAIN;
    ALTER TABLE railway_routes ADD COLUMN IF NOT EXISTS hidden BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE admin_notes DROP CONSTRAINT IF EXISTS admin_notes_note_type_check;
    ALTER TABLE admin_notes ADD CONSTRAINT admin_notes_note_type_check
      CHECK (note_type IN ('Usage', 'UsageInternal', 'UsageAI', 'Works', 'Todo'));
  `);
  console.log(
    "✓ railway_routes.ai_note, railway_routes.hidden and the note type UsageAI are there",
  );
}

addRouteAdminColumns()
  .catch((error) => {
    console.error("Script error:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
