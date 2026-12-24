#!/usr/bin/env tsx
/**
 * One-off: add `railway_routes.ai_note` (the AI's note on a route it entered) and
 * `railway_routes.hidden` (part of the line is made up, so it is left off the public map;
 * only on a route under repair) and `railway_routes.osm_error` (its trains run over track
 * OSM has wrong), and allow the note type
 * `UsageAI` (the AI's note on track it gave no route).
 *
 * Run it before the app that reads the columns is deployed, since the deploy
 * applies a `02-vector-tiles.sql` that needs `hidden` and `osm_error`. Locally, run
 * `npm run applyVectorTiles` after it. Safe to run twice, and to delete once it has
 * run on the server.
 */

import pool from "../lib/db";

async function addRouteAdminColumns() {
  // Hidden used to stand for more than incomplete track, and the constraint below refuses
  // those rows. Shown here: what they are now comes with the route files (`lab load`)
  const { rows: columns } = await pool.query(
    `SELECT 1 FROM information_schema.columns
     WHERE table_schema = 'public' AND table_name = 'railway_routes' AND column_name = 'hidden'`,
  );
  if (columns.length > 0) {
    const { rowCount } = await pool.query(
      "UPDATE railway_routes SET hidden = FALSE WHERE hidden AND NOT under_repair",
    );
    if (rowCount) {
      console.log(
        `${rowCount} routes were hidden without being under repair, and are shown now. To get their current state: git -C ai-routes/data pull, then ai-routes/tools/lab load --discard`,
      );
    }
  }
  await pool.query(`
    SET lock_timeout = '10s';
    ALTER TABLE railway_routes ADD COLUMN IF NOT EXISTS ai_note TEXT;
    ALTER TABLE railway_routes ALTER COLUMN ai_note SET STORAGE MAIN;
    ALTER TABLE railway_routes ADD COLUMN IF NOT EXISTS hidden BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE railway_routes DROP CONSTRAINT IF EXISTS railway_routes_hidden_is_under_repair;
    ALTER TABLE railway_routes ADD CONSTRAINT railway_routes_hidden_is_under_repair
      CHECK (NOT hidden OR under_repair);
    ALTER TABLE railway_routes ADD COLUMN IF NOT EXISTS osm_error BOOLEAN NOT NULL DEFAULT FALSE;
    ALTER TABLE railway_routes DROP CONSTRAINT IF EXISTS railway_routes_osm_error_alone;
    ALTER TABLE railway_routes ADD CONSTRAINT railway_routes_osm_error_alone
      CHECK (NOT (osm_error AND (under_repair OR closed)));
    ALTER TABLE admin_notes DROP CONSTRAINT IF EXISTS admin_notes_note_type_check;
    ALTER TABLE admin_notes ADD CONSTRAINT admin_notes_note_type_check
      CHECK (note_type IN ('Usage', 'UsageInternal', 'UsageAI', 'Works', 'Todo'));
  `);
  console.log(
    "✓ railway_routes.ai_note, railway_routes.hidden, railway_routes.osm_error and the note type UsageAI are there",
  );
}

addRouteAdminColumns()
  .catch((error) => {
    console.error("Script error:", error);
    process.exitCode = 1;
  })
  .finally(() => pool.end());
