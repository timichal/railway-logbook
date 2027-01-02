/**
 * The local database's routes and notes as files in the data repo, and back: how the work,
 * approvals included, gets from one computer to another.
 *
 *   ai-routes/tools/lab export [--overwrite]  local database → ai-routes/data/routes/<CC>.json
 *   ai-routes/tools/lab load [--discard]      ai-routes/data/routes/*.json → local database
 *
 * A file holds everything but the geometry, which `load` finds again between the end
 * points, on whatever map the database has. The points it runs `through`, one every 2 km
 * or so, tell whether that is the track it ran on, and not the one beside it. Only a
 * closed route, or one approved or entered on broken track, carries its line: a closed
 * one's is frozen, and no path would give the other's.
 *
 * A route whose track this computer's map doesn't have is loaded on whatever line there is,
 * and marked. Until it is given another line, `export` writes back what its file said of
 * the track (`lab_unfound`): the map is at fault, and the next computer's may have it.
 *
 * The admin's own notes (`admin_notes`, all but the AI's, Japan's included) are in
 * `admin-notes.json`, so that a deleted one is gone on the next computer too.
 *
 * `load` replaces every route outside Japan, and all of those notes. It refuses to when the database has changes
 * that were never exported, or rides logged on those routes. `export` refuses to when the
 * files changed since the last export or load: they came from another computer.
 */
import { createHash } from "node:crypto";
import fs from "node:fs";
import type { Pool, PoolClient } from "pg";
import { AI_ENTRY, AI_ENTRY_BROKEN } from "../../src/lib/aiEntry";
import { coordinatesToWKT } from "../../src/lib/coordinateUtils";
import { countriesAt } from "../../src/lib/countryBoundaries";
import { lineLengthKmSql } from "../../src/lib/lineLength";
import {
  BACKTRACKING_THRESHOLD_DEGREES,
  calculateBearing,
  haversineDistance,
  normalizeBearingDifference,
} from "../../src/lib/shared/geoUtils";
import { refreshAllStationProximity } from "../../src/lib/stationProximity";
import { RailwayPathFinder } from "../../src/scripts/lib/railwayPathFinder";

const DIR = new URL("../data/routes/", import.meta.url);
/** Japan's routes stay as they are: the AI's work is Europe. */
export const NOT_JAPAN = "start_country IS DISTINCT FROM 'JP'";
/** A path this far off the length it was entered with is another path. */
const MAX_LENGTH_CHANGE_KM = 0.1;
const MAX_LENGTH_CHANGE_FRACTION = 0.01;

type State = "entry" | "approved" | "under repair" | "osm error" | "invalid";

interface StoredRoute {
  from: string;
  to: string;
  state: State;
  /** Why, where the state is "invalid". */
  reason?: string;
  type: number;
  tags: string[];
  note?: string;
  ai_note?: string;
  link?: string;
  link_name?: string;
  line_class: string;
  hidden?: true;
  /** An entry on broken track, to be approved as under repair. */
  broken?: true;
  /** An entry to be approved as an OSM error. */
  osm_error?: true;
  closed?: true;
  closed_on?: string;
  backtracks?: true;
  km: number;
  start: [number, number];
  end: [number, number];
  through?: [number, number][];
  line?: string;
}

interface TrackNote {
  note: string;
  source: string;
  buffer_m: number;
  /** The track the note is about, simplified. */
  line: string;
}

/** One of the admin's own notes. Its dates go along: the notes tab shows and sorts by them. */
interface AdminNoteEntry {
  type: string;
  text: string;
  source?: string;
  at: [number, number];
  created: string;
  updated: string;
}

/** The admin's own notes. A data repo from before they were kept has no such file. */
const ADMIN_NOTES = "admin-notes.json";
const isRouteFile = (name: string) => /^[A-Z]{2}\.json$/.test(name);

/** The routes that carry their line. */
const WITH_LINE = `(closed OR under_repair OR osm_error OR NOT is_valid AND error_message IS DISTINCT FROM '${AI_ENTRY}')`;

/** Points along a route: every 2 km or so, and near both ends, where tracks run side by side. */
const THROUGH = `(
  SELECT json_agg(json_build_array(round(ST_X(p)::numeric, 6), round(ST_Y(p)::numeric, 6)) ORDER BY f)
  FROM (
    SELECT f, ST_LineInterpolatePoint(geometry, f) AS p
    FROM (
      SELECT i / greatest(2, ceil(length_km::float8 / 2)) AS f
      FROM generate_series(1, greatest(2, ceil(length_km / 2))::int - 1) i
      UNION SELECT 0.3 / length_km::float8 WHERE length_km > 1
      UNION SELECT 1 - 0.3 / length_km::float8 WHERE length_km > 1
    ) fractions
  ) points)`;
/** ~1.5 m, as partRoutes.ts has it: less than the way to the next track. */
const ON_TRACK_DEGREES = 1.5e-5;

/** Where a track note goes on the map: on the track, or at the one point it is about. */
const NOTE_POINT = `CASE WHEN ST_GeometryType(g) = 'ST_LineString'
  THEN ST_LineInterpolatePoint(g, 0.5) ELSE ST_PointOnSurface(g) END`;

/**
 * Brings the notes on the admin map (`admin_notes`, type UsageAI) in line with the track
 * notes in `explained`, which they are made from. A place takes several of those to cover
 * its track (each spur of a yard, for `todo`), all with the same text: the map gets one, on
 * the piece nearest the middle, a line of 2 km or more before a yard at its end (Elne - Le
 * Boulou). Only what changed is written, so a note keeps its id and date.
 */
export async function mirrorTrackNotes(db: Pool | PoolClient): Promise<void> {
  const same = "n.text = w.text AND ST_DWithin(n.coordinate, w.coordinate, 1e-6)";
  await db.query(`
    WITH pieces AS (
      SELECT country, note, source, ${NOTE_POINT} AS p, ST_Length(g) >= 2000 AS is_line FROM explained
    ), places AS (
      SELECT country, note, string_agg(DISTINCT source, E'\\n') AS source,
             ST_Centroid(ST_Collect(p)) AS middle
      FROM pieces GROUP BY country, note
    ), wanted AS (
      SELECT ST_Transform(nearest.p, 4326) AS coordinate,
             note || E'\\n\\nSources:\\n' || source AS text,
             substring(source FROM 'https?://[^\\s<>"]*[^\\s<>".,;:]') AS source
      FROM places, LATERAL (
        SELECT p FROM pieces
        WHERE pieces.country = places.country AND pieces.note = places.note
        ORDER BY is_line DESC, ST_Distance(p, middle), ST_X(p), ST_Y(p) LIMIT 1
      ) nearest
    ), gone AS (
      DELETE FROM admin_notes n WHERE note_type = 'UsageAI'
        AND NOT EXISTS (SELECT 1 FROM wanted w WHERE ${same})
    )
    INSERT INTO admin_notes (coordinate, text, note_type, source)
    SELECT coordinate, text, 'UsageAI', source FROM wanted w
    WHERE NOT EXISTS (SELECT 1 FROM admin_notes n WHERE n.note_type = 'UsageAI' AND ${same})`);
}

/** Per file, its text: one route a line, so a change to one is a one-line diff. */
type Files = Map<string, string>;

const lines = (rows: unknown[]) => `[\n${rows.map((row) => JSON.stringify(row)).join(",\n")}\n]\n`;

/** The text of `admin-notes.json`: written with no notes in it too, as that is a state to carry over. */
export async function renderAdminNotes(db: Pool | PoolClient): Promise<string> {
  const { rows } = await db.query<{ note: AdminNoteEntry }>(`
    SELECT json_strip_nulls(json_build_object('type', note_type, 'text', text, 'source', source,
             'at', json_build_array(ST_X(coordinate), ST_Y(coordinate)),
             'created', created_at, 'updated', updated_at)) AS note
    FROM admin_notes WHERE note_type <> 'UsageAI'
    ORDER BY note_type COLLATE "C", text COLLATE "C", ST_X(coordinate), ST_Y(coordinate), created_at`);
  return lines(rows.map((row) => row.note));
}

export async function replaceAdminNotes(db: PoolClient, notes: AdminNoteEntry[]): Promise<void> {
  await db.query("DELETE FROM admin_notes WHERE note_type <> 'UsageAI'");
  for (const note of notes) {
    await db.query(
      `INSERT INTO admin_notes (coordinate, text, note_type, source, created_at, updated_at)
       VALUES (ST_SetSRID(ST_MakePoint($1, $2), 4326), $3, $4, $5, $6, $7)`,
      [...note.at, note.text, note.type, note.source ?? null, note.created, note.updated],
    );
  }
}

async function render(db: Pool | PoolClient): Promise<Files> {
  const { rows } = await db.query<{ country: string; route: StoredRoute }>(`
    SELECT coalesce(start_country, 'XX') AS country, json_strip_nulls(json_build_object(
      'from', from_station, 'to', to_station,
      'state', CASE WHEN u.route IS NOT NULL THEN u.route->>'state' WHEN is_valid THEN 'approved' WHEN error_message = '${AI_ENTRY}' THEN 'entry'
                    WHEN under_repair THEN 'under repair' WHEN osm_error THEN 'osm error' ELSE 'invalid' END,
      'reason', CASE WHEN u.route IS NULL AND NOT is_valid AND NOT under_repair AND NOT osm_error AND error_message <> '${AI_ENTRY}'
                     THEN error_message END,
      'type', usage_type, 'tags', usage_tags, 'note', description, 'ai_note', ai_note,
      'link', link, 'link_name', link_name, 'line_class', line_class,
      'hidden', nullif(hidden, false),
      'broken', nullif(under_repair AND error_message = '${AI_ENTRY}', false),
      'osm_error', nullif(osm_error AND error_message = '${AI_ENTRY}', false),
      'closed', nullif(closed, false), 'closed_on', closed_on,
      'backtracks', nullif(intended_backtracking, false),
      'km', coalesce((u.route->>'km')::numeric, round(length_km::numeric, 2)),
      'start', json_build_array(ST_X(starting_coordinate), ST_Y(starting_coordinate)),
      'end', json_build_array(ST_X(ending_coordinate), ST_Y(ending_coordinate)),
      'through', CASE WHEN u.route IS NOT NULL THEN u.route->'through'
                      WHEN NOT ${WITH_LINE} THEN ${THROUGH} END,
      'line', CASE WHEN u.route IS NULL AND ${WITH_LINE} THEN ST_AsText(geometry, 6) END
    )) AS route
    FROM railway_routes r
    LEFT JOIN lab_unfound u ON u.track_id = r.track_id AND u.g::bytea = r.geometry::bytea
      AND u.reason = r.error_message AND NOT r.is_valid AND NOT r.under_repair AND NOT r.osm_error AND NOT r.closed
    WHERE ${NOT_JAPAN}
    ORDER BY country, from_station COLLATE "C", to_station COLLATE "C",
             ST_X(starting_coordinate), ST_Y(starting_coordinate), length_km`);
  const notes = await db.query<{ country: string; note: TrackNote }>(`
    SELECT country, json_build_object('note', note, 'source', source, 'buffer_m', buffer_m,
             'line', ST_AsText(ST_Transform(ST_Simplify(g, 20), 4326), 5)) AS note
    FROM explained
    ORDER BY country, note COLLATE "C", ST_AsText(g) COLLATE "C"`);

  const files: Files = new Map();
  const group = <T,>(
    all: ({ country: string } & T)[],
    suffix: string,
    pick: (row: T) => unknown,
  ) => {
    for (const code of new Set(all.map((row) => row.country))) {
      files.set(`${code}${suffix}`, lines(all.filter((row) => row.country === code).map(pick)));
    }
  };
  group(rows, ".json", (row) => row.route);
  group(notes.rows, ".track-notes.json", (row) => row.note);
  files.set(ADMIN_NOTES, await renderAdminNotes(db));
  return files;
}

function digest(files: Files): string {
  const hash = createHash("sha1");
  for (const [name, text] of [...files].sort(([a], [b]) => (a < b ? -1 : 1)))
    hash.update(name + text);
  return hash.digest("hex");
}

const withoutAdminNotes = (files: Files): Files =>
  new Map([...files].filter(([name]) => name !== ADMIN_NOTES));

/**
 * What the database and the files each held at the last export or load. Two hashes: a load
 * can change what it reads (a length on a newer map, a track that is gone), and the files
 * are then not what the database would be written as.
 */
async function markSynced(db: Pool | PoolClient, database: string, files: string): Promise<void> {
  await db.query("DELETE FROM lab_sync");
  await db.query("INSERT INTO lab_sync (hash, files) VALUES ($1, $2)", [database, files]);
}

const filesOnDisk = () => fs.readdirSync(DIR).filter((name) => name.endsWith(".json"));

const readFiles = (): Files =>
  new Map(filesOnDisk().map((name) => [name, fs.readFileSync(new URL(name, DIR), "utf8")]));

async function lastSync(db: Pool): Promise<{ database?: string; files?: string }> {
  // A row from before the second hash was kept: the first one stood for both
  const { rows } = await db.query<{ database: string; files: string }>(
    "SELECT hash AS database, coalesce(files, hash) AS files FROM lab_sync",
  );
  return rows[0] ?? {};
}

export async function exportRoutes(db: Pool, overwrite: boolean): Promise<void> {
  await mirrorTrackNotes(db);
  const files = await render(db);
  if (![...files.keys()].some(isRouteFile)) throw new Error("The database has no routes to export");
  const onDisk = readFiles();
  if (onDisk.size > 0 && digest(onDisk) !== (await lastSync(db)).files && !overwrite) {
    throw new Error(
      "The files in ai-routes/data/routes changed since the last export or load (git pull, say), and this would undo that. " +
        "Load them first, or export --overwrite.",
    );
  }
  for (const name of filesOnDisk()) if (!files.has(name)) fs.unlinkSync(new URL(name, DIR));
  for (const [name, text] of files) fs.writeFileSync(new URL(name, DIR), text);
  await markSynced(db, digest(files), digest(files));
  for (const [name, text] of files) console.log(`${name}: ${JSON.parse(text).length}`);
}

type Leg = { line: [number, number][]; turnsBack: boolean };

/** The path between two points. An error is a failed query, and stops the load. */
async function search(
  db: Pool,
  from: [number, number],
  to: [number, number],
  backtracks: boolean,
): Promise<Leg | null> {
  const path = await new RailwayPathFinder({
    quiet: true,
    intendedBacktracking: backtracks,
  }).findPathFromCoordinates(db, from, to);
  if (!path || path.coordinates.length < 2) return null;
  return {
    line: path.coordinates as [number, number][],
    turnsBack: path.hasBacktracking === true,
  };
}

async function runsThrough(db: Pool, wkt: string, points: [number, number][]): Promise<boolean> {
  const { rows } = await db.query<{ ok: boolean }>(
    `SELECT coalesce(bool_and(ST_DWithin(ST_GeomFromText($1, 4326), ST_SetSRID(ST_MakePoint(x, y), 4326), $4)), true) AS ok
     FROM unnest($2::float8[], $3::float8[]) AS p(x, y)`,
    [wkt, points.map(([x]) => x), points.map(([, y]) => y), ON_TRACK_DEGREES],
  );
  return rows[0].ok;
}

/** Whether the line turns back where one leg goes over into the next: neither leg shows it alone. */
function turnsBackBetween(leg: Leg, next: Leg): boolean {
  // Points on the same spot have no direction
  const apart = (line: [number, number][]) =>
    line.filter((p, i) => i === 0 || haversineDistance(line[i - 1], p) > 0.01);
  const a = apart(leg.line).slice(-2);
  const b = apart(next.line);
  if (a.length < 2 || b.length < 2) return false;
  const turn = normalizeBearingDifference(
    calculateBearing(a[0], a[1]),
    calculateBearing(b[0], b[1]),
  );
  return turn > BACKTRACKING_THRESHOLD_DEGREES;
}

/**
 * A route's line found again: the path between its ends, or where that takes the track
 * beside the one it ran on, the path from one of its points to the next. `moved` when
 * that isn't there any more either, and the first path had to do. `turnsBack` is the
 * route's `has_backtracking`.
 *
 * A point by a switch can be within the pathfinder's 1 m of two tracks, and a leg that ends
 * on the wrong one has to turn back to go on (Kužiai - Šiauliai, on a crossover 300 m from
 * its end). Such a point is passed over: one leg from the point before it, if that leg
 * doesn't turn back and still runs through it.
 */
export async function findLine(
  db: Pool,
  route: Pick<StoredRoute, "start" | "end" | "through" | "backtracks">,
): Promise<{ wkt: string; moved: boolean; turnsBack: boolean } | null> {
  const direct = await search(db, route.start, route.end, route.backtracks === true);
  if (!direct) return null;
  const wkt = coordinatesToWKT(direct.line);
  const through = route.through ?? [];
  if (await runsThrough(db, wkt, through))
    return { wkt, moved: false, turnsBack: direct.turnsBack };

  const stops = [route.start, ...through, route.end];
  /** Each with the stop it starts from. */
  const legs: (Leg & { from: [number, number] })[] = [];
  for (let i = 1; i < stops.length; i++) {
    const from = stops[i - 1];
    const leg = await search(db, from, stops[i], route.backtracks === true);
    if (!leg) return { wkt, moved: true, turnsBack: direct.turnsBack };
    const last = legs.at(-1);
    if (last && !route.backtracks && (leg.turnsBack || turnsBackBetween(last, leg))) {
      const past = await search(db, last.from, stops[i], false);
      const before = legs.at(-2);
      if (
        past &&
        !past.turnsBack &&
        !(before && turnsBackBetween(before, past)) &&
        (await runsThrough(db, coordinatesToWKT(past.line), [from]))
      ) {
        legs[legs.length - 1] = { ...past, from: last.from };
        continue;
      }
    }
    legs.push({ ...leg, from });
  }
  return {
    wkt: coordinatesToWKT(legs.flatMap((leg, i) => leg.line.slice(i ? 1 : 0))),
    moved: false,
    turnsBack: legs.some(
      (leg, i) => leg.turnsBack || (i > 0 && turnsBackBetween(legs[i - 1], leg)),
    ),
  };
}

export async function loadRoutes(db: Pool, discard: boolean): Promise<void> {
  const synced = (await lastSync(db)).database;
  const before = await render(db);
  const files = readFiles();
  if (digest(before) !== synced && !discard) {
    if (digest(withoutAdminNotes(before)) !== synced)
      throw new Error(
        "The database has changes that were never exported. Export them, or load --discard.",
      );
    // Last synced without the admin's notes: by a lab from before they were kept, or from
    // files without them. Files that still have none leave the notes here alone.
    if (files.has(ADMIN_NOTES))
      throw new Error(
        `The routes are all exported, but the admin's own notes in this database never were. load --discard replaces them with the ones in ${ADMIN_NOTES}.`,
      );
  }
  const rides = await db.query<{ n: number }>(
    `SELECT count(*)::int AS n FROM user_logged_parts JOIN railway_routes USING (track_id) WHERE ${NOT_JAPAN}`,
  );
  if (rides.rows[0].n > 0) throw new Error(`${rides.rows[0].n} rides are logged on these routes`);

  const names = [...files.keys()];
  const read = <T,>(name: string) => JSON.parse(files.get(name) as string) as T[];
  const routes = names.filter(isRouteFile).flatMap((n) => read<StoredRoute>(n));
  if (routes.length === 0) throw new Error("ai-routes/data/routes has no routes");

  // Every path first, four at a time; the database is only changed once they are found
  const found: { wkt: string; changed: string | null; moved?: boolean; turnsBack?: boolean }[] = [];
  let next = 0;
  const findNext = async () => {
    while (next < routes.length) {
      const index = next++;
      const route = routes[index];
      if (route.line) {
        found[index] = { wkt: route.line, changed: null };
        continue;
      }
      const again = await findLine(db, route);
      if (!again) {
        found[index] = { wkt: coordinatesToWKT([route.start, route.end]), changed: "no path" };
        continue;
      }
      const { wkt, moved, turnsBack } = again;
      const { rows } = await db.query<{ km: number }>(`SELECT ${lineLengthKmSql("$1")} AS km`, [
        wkt,
      ]);
      const change = Math.abs(rows[0].km - route.km);
      const other = change > MAX_LENGTH_CHANGE_KM && change > route.km * MAX_LENGTH_CHANGE_FRACTION;
      found[index] = {
        wkt,
        moved,
        turnsBack,
        changed: other ? `${route.km} km before, ${rows[0].km.toFixed(2)} km now` : null,
      };
    }
  };
  await Promise.all(Array.from({ length: 4 }, findNext));

  const client = await db.connect();
  try {
    await client.query("BEGIN");
    // The paths took a while: what was saved in the app meanwhile must not be lost unseen
    await client.query(
      "LOCK TABLE railway_routes, explained, admin_notes IN SHARE ROW EXCLUSIVE MODE",
    );
    if (digest(await render(client)) !== digest(before))
      throw new Error("The database was changed during the load. Nothing was loaded.");
    await client.query(`DELETE FROM railway_routes WHERE ${NOT_JAPAN}`);
    await client.query("DELETE FROM explained");
    await client.query("DELETE FROM lab_unfound");
    const countries = await countriesAt(
      client,
      routes.flatMap((route) => [route.start, route.end]),
    );
    for (const [i, route] of routes.entries()) {
      const { wkt, changed, turnsBack } = found[i];
      const entry = route.state === "entry";
      const valid = route.state === "approved" && !changed;
      const reason = entry
        ? AI_ENTRY
        : route.state === "under repair" || route.state === "osm error"
          ? AI_ENTRY_BROKEN
          : changed
            ? `The track has changed: ${changed}`
            : (route.reason ?? null);
      const inserted = await client.query<{ track_id: number }>(
        `INSERT INTO railway_routes (from_station, to_station, usage_type, usage_tags, description,
           ai_note, link, link_name, line_class, hidden, closed, closed_on, intended_backtracking,
           geometry, length_km, starting_coordinate, ending_coordinate, start_country, end_country,
           is_valid, error_message, under_repair, has_backtracking, osm_error)
         VALUES ($1, $2, $3, $4, $5, $6, $7, $8, $9, $10, $11, $12, $13,
           ST_GeomFromText($14, 4326), coalesce($22, ${lineLengthKmSql("$14")}), ST_GeomFromText($15, 4326),
           ST_GeomFromText($16, 4326), $17, $18, $19, $20, $21, $23, $24)
         RETURNING track_id`,
        [
          route.from,
          route.to,
          route.type,
          route.tags,
          route.note ?? null,
          route.ai_note ?? null,
          route.link ?? null,
          route.link_name ?? null,
          route.line_class,
          route.hidden === true,
          route.closed === true,
          route.closed_on ?? null,
          route.backtracks === true,
          wkt,
          `POINT(${route.start.join(" ")})`,
          `POINT(${route.end.join(" ")})`,
          countries[2 * i],
          countries[2 * i + 1],
          valid,
          valid ? null : reason,
          route.state === "under repair" || route.broken === true,
          // The length it was entered with, so that its approval sees the change too
          entry && changed ? route.km : null,
          turnsBack === true,
          route.state === "osm error" || route.osm_error === true,
        ],
      );
      if (changed) {
        await client.query(
          `INSERT INTO lab_unfound (track_id, g, reason, route)
           SELECT track_id, geometry, error_message, $2 FROM railway_routes WHERE track_id = $1`,
          [inserted.rows[0].track_id, JSON.stringify(route)],
        );
      }
    }
    for (const name of names.filter((n) => n.endsWith(".track-notes.json"))) {
      for (const note of read<TrackNote>(name)) {
        await client.query(
          "INSERT INTO explained (country, g, buffer_m, note, source) VALUES ($1, ST_Transform(ST_GeomFromText($2, 4326), 3035), $3, $4, $5)",
          [name.slice(0, 2), note.line, note.buffer_m, note.note, note.source],
        );
      }
    }
    if (files.has(ADMIN_NOTES)) await replaceAdminNotes(client, read<AdminNoteEntry>(ADMIN_NOTES));
    await mirrorTrackNotes(client);
    await refreshAllStationProximity(client);
    const loaded = await render(client);
    // Notes the files don't have are still to be exported
    await markSynced(
      client,
      digest(files.has(ADMIN_NOTES) ? loaded : withoutAdminNotes(loaded)),
      digest(files),
    );
    await client.query("COMMIT");
  } catch (error) {
    await client.query("ROLLBACK");
    throw error;
  } finally {
    client.release();
  }
  console.log(`${routes.length} routes loaded`);
  for (const [i, { changed, moved }] of found.entries()) {
    const name = `${routes[i].from} - ${routes[i].to}`;
    if (changed) console.log(`  track changed: ${name} (${changed})`);
    else if (moved) console.log(`  on another track than before, look at it: ${name}`);
  }
}
