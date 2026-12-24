"use server";

import type { PoolClient } from "pg";
import type { ActionResult } from "./actionResult";
import { findAdminPath } from "./adminPathSearch";
import { type AdminRouteDetail, ROUTE_DETAIL_COLUMNS } from "./adminRouteQueries";
import {
  requiredStations,
  routeClosure,
  routeLineNames,
  routeLink,
  routeUsageTags,
  usageTagsRequiredAt,
} from "./adminValidation";
import { AI_ENTRY, AI_ENTRY_BROKEN, ROUTE_BREAKAGES, type RouteBreakage } from "./aiEntry";
import { asAdmin } from "./authHelpers";
import { coordinatesToWKT, lngLatSql, pointToWKT } from "./coordinateUtils";
import { countriesAt } from "./countryBoundaries";
import pool, { withTransaction } from "./db";
import { ValidationError } from "./errors";
import { lengthMismatchError, lineLengthKmSql, NO_PATH_ERROR } from "./lineLength";
import type { LineClass, UsageType } from "./shared/constants";
import { MAX_TOLERANCE_FRACTION, UNTRAVELLED_NOISE_KM } from "./shared/routeCoverage";
import type { PathResult } from "./shared/types";
import { getStationsNearRoute, refreshStationProximityFor } from "./stationProximity";

export type { AdminRouteDetail, AdminRouteSummary, RouteSuggestions } from "./adminRouteQueries";

/**
 * Interface for route metadata used during creation
 */
export interface SaveRouteData {
  /** Line name, required in regions that name their lines; "" elsewhere. */
  name: string;
  /** The other lines sharing the route (see railway_routes.other_names). */
  other_names: string[];
  from_station: string;
  to_station: string;
  description: string;
  usage_type: UsageType;
  usage_tags: string[];
  link: string;
  /** What the link is shown as; required with a link, "" without one (`routeLink`). */
  link_name: string;
  intended_backtracking: boolean;
  /** Inactive: no train can be ridden on it now (see railway_routes.closed). */
  closed: boolean;
  /** When the service ended, YYYY-MM-DD; "" where not known or not closed. */
  closed_on: string;
}

/**
 * How close to the new geometry a piece of an old stretch has to run to count
 * as the same track. Both geometries are cut from the same OSM ways, so a ride
 * still on the line is ~0m off it; the slack is for a route whose old geometry
 * predates an OSM realignment. Well under the spacing of two separate lines.
 */
const REPROJECT_CORRIDOR_METERS = 20;

/**
 * Move every partial ride's stretch on a route from its current geometry onto
 * `newGeometryWKT`. Call before the new geometry is written — the current one is
 * read from the row.
 *
 * `covered_start`/`covered_end` are fractions along the geometry they were
 * logged against, so a re-picked geometry leaves them pointing at the wrong
 * track. The case that matters is a split: A–C is duplicated and the two copies
 * re-picked as A–B and B–C, so a ride of A–B only, stored as [0, 0.5], would
 * show the first half of B–C as ridden and A–B as half done.
 *
 * So each stretch is cut out of the old line, and what is kept of it is the
 * pieces that run along the new line (within `REPROJECT_CORRIDOR_METERS`) for at
 * least the tolerance the ridden-whole rule already ignores (see
 * routeCoverage.ts). The pieces' ends are located on the new line and their
 * outermost pair becomes the new range. The length floor is what discards a
 * line merely *crossing* the new one, and the sliver a split leaves at its
 * split point — a hand-picked click that won't sit exactly where the ride's
 * station projected. A stretch with no piece left rode none of the new line:
 * that ride is deleted, since it says the user rode track that is now some
 * other route's.
 *
 * Nothing moves when the geometry is re-saved unchanged.
 *
 * On a route that turns back on itself, before or after, a ride that still runs
 * along the new line becomes a whole one instead of being moved: on doubled track
 * a point lies on both legs, and locating it picks one of them arbitrarily, and a
 * partial ride always carries its stretch (`loggedRide`), so one that can't be
 * placed is the route ridden. One that no longer runs along it is deleted, as
 * anywhere. Whole rides are untouched. Logging a ride whole may complete the route
 * for its user, so the geometry editor warns before such a save
 * (`partialRideCount`).
 *
 * On OSM recalculation (`verifyRouteData`) the fractions are kept as they are:
 * there the geometry only shifts, which is what fractions are for.
 */
async function reprojectCoveredRanges(
  client: PoolClient,
  trackId: number,
  newGeometryWKT: string,
  newHasBacktracking: boolean,
): Promise<void> {
  const result = await client.query<{ moved: string; cleared: string; dropped: string }>(
    `
    WITH route AS (
      SELECT
        rr.geometry AS old_geom,
        ng.geom AS new_geom,
        ST_Buffer(ng.geom::geography, $3)::geometry AS corridor,
        -- The ridden-whole tolerance, in km: UNTRAVELLED_NOISE_KM capped at
        -- MAX_TOLERANCE_FRACTION of the route
        LEAST($4::float8, $5::float8 * ST_Length(ng.geom::geography) / 1000) AS min_km,
        rr.has_backtracking OR rr.intended_backtracking OR $6::boolean AS ambiguous
      FROM railway_routes rr
      CROSS JOIN (SELECT ST_GeomFromText($2, 4326) AS geom) ng
      WHERE rr.track_id = $1
        AND NOT ST_OrderingEquals(rr.geometry, ng.geom)
    ),
    rides AS (
      SELECT ulp.id, ST_LineSubstring(r.old_geom, ulp.covered_start, ulp.covered_end) AS stretch
      FROM user_logged_parts ulp
      CROSS JOIN route r
      WHERE ulp.track_id = $1
        AND ulp.partial
        AND ulp.covered_start IS NOT NULL
        AND ulp.covered_end IS NOT NULL
    ),
    extent AS (
      SELECT
        rides.id,
        MIN(LEAST(loc.a, loc.b)) AS lo,
        MAX(GREATEST(loc.a, loc.b)) AS hi
      FROM rides
      CROSS JOIN route r
      CROSS JOIN LATERAL ST_Dump(ST_Intersection(rides.stretch, r.corridor)) piece
      CROSS JOIN LATERAL (
        SELECT
          ST_LineLocatePoint(r.new_geom, ST_StartPoint(piece.geom)) AS a,
          ST_LineLocatePoint(r.new_geom, ST_EndPoint(piece.geom)) AS b
      ) loc
      -- Run on an ambiguous route too: the ends located there are arbitrary, but
      -- whether any piece runs along the new line is not
      WHERE ST_GeometryType(piece.geom) = 'ST_LineString'
        AND ST_Length(piece.geom::geography) / 1000 >= r.min_km
      GROUP BY rides.id
    ),
    judged AS (
      SELECT
        rides.id,
        e.lo,
        e.hi,
        CASE
          WHEN e.id IS NULL THEN 'delete'
          WHEN r.ambiguous THEN 'clear'
          WHEN e.hi > e.lo THEN 'move'
          ELSE 'delete'
        END AS action
      FROM rides
      CROSS JOIN route r
      LEFT JOIN extent e ON e.id = rides.id
    ),
    dropped AS (
      DELETE FROM user_logged_parts
      WHERE id IN (SELECT id FROM judged WHERE action = 'delete')
      RETURNING id
    ),
    changed AS (
      UPDATE user_logged_parts ulp
      SET
        partial = (j.action = 'move'),
        covered_start = CASE WHEN j.action = 'move' THEN j.lo END,
        covered_end = CASE WHEN j.action = 'move' THEN j.hi END
      FROM judged j
      WHERE ulp.id = j.id AND j.action <> 'delete'
      RETURNING j.action
    )
    SELECT
      count(*) FILTER (WHERE action = 'move') AS moved,
      count(*) FILTER (WHERE action = 'clear') AS cleared,
      (SELECT count(*) FROM dropped) AS dropped
    FROM changed
    `,
    [
      trackId,
      newGeometryWKT,
      REPROJECT_CORRIDOR_METERS,
      UNTRAVELLED_NOISE_KM,
      MAX_TOLERANCE_FRACTION,
      newHasBacktracking,
    ],
  );

  const { moved, cleared, dropped } = result.rows[0];
  if (Number(moved) + Number(cleared) + Number(dropped) > 0) {
    console.log(
      `Route ${trackId}: partial rides moved onto the new geometry ${moved}, logged whole (backtracking) ${cleared}, deleted as no longer overlapping ${dropped}`,
    );
  }
}

/**
 * Create a new route OR update existing route geometry. Returns the route as
 * stored, line class included.
 * @param trackId - If provided, updates geometry only. If omitted, creates new route.
 * @param startCoordinate - Exact start coordinate [lng, lat]
 * @param endCoordinate - Exact end coordinate [lng, lat]
 */
export async function saveRailwayRoute(
  routeData: SaveRouteData,
  pathResult: PathResult,
  startCoordinate: [number, number],
  endCoordinate: [number, number],
  trackId?: number,
): Promise<ActionResult<AdminRouteDetail>> {
  return asAdmin(async () => {
    // The write, the line_class reclassification and the station-proximity
    // refresh are one change: a failure between them would leave the route at
    // the default 'branch', or the user map showing stations no route reaches.
    const saved = await withTransaction(async (client) => {
      // The pathfinder's coordinates, already truncated to the click points and merged
      const geometryWKT = coordinatesToWKT(pathResult.coordinates);
      const startPointWKT = pointToWKT(startCoordinate);
      const endPointWKT = pointToWKT(endCoordinate);
      const hasBacktracking = pathResult.hasBacktracking === true;
      const [startCountry, endCountry] = await countriesAt(client, [
        startCoordinate,
        endCoordinate,
      ]);

      let queryStr: string;
      let values: (string | number | string[] | boolean | null)[];

      if (trackId) {
        // The geometry and what follows from it; the metadata is left as it is
        queryStr = `
        UPDATE railway_routes
        SET
          geometry = ST_GeomFromText($1, 4326),
          length_km = ${lineLengthKmSql("$1")},
          start_country = $2,
          end_country = $3,
          starting_coordinate = ST_GeomFromText($4, 4326),
          ending_coordinate = ST_GeomFromText($5, 4326),
          has_backtracking = $6,
          is_valid = TRUE,
          error_message = NULL,
          under_repair = FALSE,
          osm_error = FALSE,
          hidden = FALSE
        WHERE track_id = $7
        RETURNING track_id
      `;

        values = [
          geometryWKT,
          startCountry,
          endCountry,
          startPointWKT,
          endPointWKT,
          hasBacktracking,
          trackId,
        ];
      } else {
        const { from, to } = requiredStations(
          routeData.from_station,
          routeData.to_station,
          "A route",
        );
        // The name is required where the region names its lines, but only the form checks it
        const { name, otherNames } = routeLineNames(routeData.name, routeData.other_names);
        const { link, linkName } = routeLink(routeData.link, routeData.link_name);
        const usageTags = routeUsageTags(routeData.usage_tags, {
          required: usageTagsRequiredAt(startCoordinate),
        });
        // A route can be created closed: one added only for the rides on a line
        // that has already stopped running
        const { closed, closedOn } = routeClosure(routeData.closed, routeData.closed_on);
        queryStr = `
        INSERT INTO railway_routes (
          name, other_names, from_station, to_station, description, usage_type, usage_tags, link,
          link_name, geometry, length_km, start_country, end_country,
          starting_coordinate, ending_coordinate,
          is_valid, intended_backtracking, has_backtracking, closed, closed_on
        ) VALUES (
          $1, $15, $2, $3, $4, $5, $6, $7,
          $16, ST_GeomFromText($8, 4326), ${lineLengthKmSql("$8")}, $9, $10,
          ST_GeomFromText($11, 4326), ST_GeomFromText($12, 4326),
          TRUE, $13, $14, $17, $18
        )
        RETURNING track_id
      `;

        values = [
          name,
          from,
          to,
          routeData.description || null,
          routeData.usage_type,
          usageTags,
          link,
          geometryWKT,
          startCountry,
          endCountry,
          startPointWKT,
          endPointWKT,
          routeData.intended_backtracking,
          hasBacktracking,
          otherNames,
          linkName,
          closed,
          closedOn,
        ];
      }

      // For an edit, the stations along the route's *current* geometry are collected
      // first: the new geometry may run elsewhere, leaving them without a route
      const stationsOnOldGeometry = trackId ? await getStationsNearRoute(client, trackId) : [];

      // Likewise the partial rides: their fractions are positions along the
      // current geometry, so they are moved onto the new one before it is written
      if (trackId) {
        await reprojectCoveredRanges(client, trackId, geometryWKT, hasBacktracking);
      }

      const result = await client.query(queryStr, values);
      if (result.rowCount === 0) {
        // Only an edit can match nothing: the route was deleted since it was opened
        throw new ValidationError(`Route ${trackId} no longer exists`);
      }
      const id: number = result.rows[0].track_id;

      const classifyLineClassSQL = `
      WITH part_lengths AS (
        SELECT
          rp.highspeed,
          rp.usage,
          ST_Length(ST_Intersection(rr.geometry::geography, rp.geometry::geography)) AS len
        FROM railway_routes rr
        JOIN railway_parts rp ON ST_Intersects(rr.geometry, rp.geometry)
        WHERE rr.track_id = $1 AND rp.geometry IS NOT NULL
      ),
      classification AS (
        SELECT
          CASE
            WHEN SUM(CASE WHEN highspeed = TRUE THEN len ELSE 0 END) > SUM(len) * 0.5 THEN 'highspeed'
            WHEN SUM(CASE WHEN usage = 'main' THEN len ELSE 0 END) > SUM(len) * 0.5 THEN 'main'
            ELSE 'branch'
          END AS line_class
        FROM part_lengths
        HAVING SUM(len) > 0
      )
      UPDATE railway_routes
      SET line_class = COALESCE((SELECT line_class FROM classification), 'branch')
      WHERE track_id = $1
    `;

      await client.query(classifyLineClassSQL, [id]);
      // Stations the user map draws follow the routes, so a new or moved route
      // reveals (or hides) the stations along it right away
      await refreshStationProximityFor(client, {
        trackId: id,
        stationIds: stationsOnOldGeometry,
      });

      // Read last, after the reclassification has set the line class
      const stored = await client.query<AdminRouteDetail>(
        `SELECT ${ROUTE_DETAIL_COLUMNS} FROM railway_routes WHERE track_id = $1`,
        [id],
      );
      return stored.rows[0];
    });
    // An update writes the geometry only, so routeData carries no name for it
    console.log(
      trackId
        ? `Updated geometry of railway route ${trackId}`
        : `Saved railway route ${saved.track_id}: ${routeData.name.trim() || `${routeData.from_station} ⟷ ${routeData.to_station}`}`,
    );
    return saved;
  });
}

type ReopenedLine = { start: [number, number]; end: [number, number] } & (
  | { error: string }
  | { error: null; geometryWKT: string; lengthKm: number; hasBacktracking: boolean }
);

/**
 * The line of a closed route that is being reopened, found again from its stored ends
 * and judged as `verifyRouteData` does: recalculation passed it by while it was closed,
 * so its track may have changed since. Null where there is nothing to find: the route
 * isn't closed, or it is invalid, which reopening leaves to the admin's re-pick (or,
 * for an AI entry, to its approval) as recalculation does.
 */
async function findReopenedLine(
  trackId: number,
  intendedBacktracking: boolean,
): Promise<ReopenedLine | null> {
  const stored = await pool.query<{
    start: [number, number];
    end: [number, number];
    length_km: number;
  }>(
    `SELECT ${lngLatSql("starting_coordinate")} AS start, ${lngLatSql("ending_coordinate")} AS end, length_km
     FROM railway_routes WHERE track_id = $1 AND closed AND is_valid`,
    [trackId],
  );
  const route = stored.rows[0];
  if (!route) return null;
  const { start, end } = route;

  const path = await findAdminPath(start, end, { scenic: false, trackId, intendedBacktracking });
  if (!path || path.coordinates.length < 2) return { start, end, error: NO_PATH_ERROR };
  const geometryWKT = coordinatesToWKT(path.coordinates);
  const measured = await pool.query<{ length_km: number }>(
    `SELECT ${lineLengthKmSql("$1")} AS length_km`,
    [geometryWKT],
  );
  const lengthKm = measured.rows[0].length_km;
  const mismatch = lengthMismatchError(route.length_km, lengthKm);
  if (mismatch) return { start, end, error: mismatch };
  return {
    start,
    end,
    error: null,
    geometryWKT,
    lengthKm,
    hasBacktracking: path.hasBacktracking === true,
  };
}

/**
 * Update route metadata (line name, endpoints, description, usage_type, etc.)
 * Validity is left alone, except when a route is reopened: a route is invalid
 * because its geometry is, and only a geometry re-pick can say otherwise.
 *
 * Closing a route (the app calls it inactive) clears `under_repair` and `osm_error`:
 * the table's CHECKs hold them apart. It leaves the geometry and the validity as they are:
 * from then on recalculation passes the route by, so both stay frozen at what they
 * were when it closed. **Reopening it recalculates it** (`findReopenedLine`), and
 * marks it invalid where its line is not found again.
 *
 * `hidden` says that part of the line is made up, as its track is missing in OSM
 * ("Incomplete track"), so it goes only with `under_repair`. It takes the route off
 * the public map with everything counted from it, and the stations only it reached.
 */
export async function updateRailwayRoute(
  trackId: number,
  name: string | null,
  otherNames: string[],
  fromStation: string,
  toStation: string,
  description: string | null,
  usageType: UsageType,
  usageTags: string[],
  link: string | null,
  linkName: string | null,
  lineClass: LineClass,
  intendedBacktracking: boolean,
  closed: boolean,
  closedOn: string | null,
  hidden: boolean,
): Promise<ActionResult<AdminRouteDetail>> {
  return asAdmin(async () => {
    const { from, to } = requiredStations(fromStation, toStation, "A route");
    const lineNames = routeLineNames(name, otherNames);
    const routeLinkValues = routeLink(link, linkName);
    const closure = routeClosure(closed, closedOn);
    // Searched before the transaction: it takes seconds, and the row would stay locked
    const reopened = closure.closed ? null : await findReopenedLine(trackId, intendedBacktracking);
    return withTransaction(async (client) => {
      // Whether a tag is required follows the route's region, read from where it
      // starts rather than from the client. Locked, so a geometry re-pick can't
      // move the start between this check and the write.
      const current = await client.query<{
        start: [number, number];
        end: [number, number];
        hidden: boolean;
        under_repair: boolean;
        is_valid: boolean;
        closed: boolean;
      }>(
        `SELECT ${lngLatSql("starting_coordinate")} AS start, ${lngLatSql("ending_coordinate")} AS end,
                hidden, under_repair, is_valid, closed
         FROM railway_routes WHERE track_id = $1 FOR UPDATE`,
        [trackId],
      );
      const stored = current.rows[0];
      // Deleted since it was opened (another tab, a split finished elsewhere)
      if (!stored) throw new ValidationError("Route not found");
      const tags = routeUsageTags(usageTags, { required: usageTagsRequiredAt(stored.start) });
      if (hidden && (closure.closed || !stored.under_repair)) {
        throw new ValidationError(
          "Only a route under repair can have incomplete track, and not an inactive one",
        );
      }

      let stationsOnOldGeometry: string[] = [];
      const reopening = stored.closed && stored.is_valid && !closure.closed;
      if (reopening) {
        const sameEnds =
          reopened !== null &&
          `${reopened.start}` === `${stored.start}` &&
          `${reopened.end}` === `${stored.end}`;
        if (!sameEnds) throw new ValidationError("The route was changed meanwhile");
        if (reopened.error !== null) {
          await client.query(
            "UPDATE railway_routes SET is_valid = FALSE, error_message = $2 WHERE track_id = $1",
            [trackId, reopened.error],
          );
        } else {
          stationsOnOldGeometry = await getStationsNearRoute(client, trackId);
          await client.query(
            `UPDATE railway_routes
             SET geometry = ST_GeomFromText($2, 4326), length_km = $3, has_backtracking = $4
             WHERE track_id = $1`,
            [trackId, reopened.geometryWKT, reopened.lengthKm, reopened.hasBacktracking],
          );
        }
      }

      // The row is locked, so the update finds it
      const result = await client.query<AdminRouteDetail>(
        `
      UPDATE railway_routes
      SET name = $2, from_station = $3, to_station = $4, description = $5, usage_type = $6, usage_tags = $7,
          link = $8, link_name = $12, line_class = $9, intended_backtracking = $10, other_names = $11,
          closed = $13, closed_on = $14, hidden = $15,
          under_repair = under_repair AND NOT $13, osm_error = osm_error AND NOT $13
      WHERE track_id = $1
      RETURNING ${ROUTE_DETAIL_COLUMNS}
    `,
        [
          trackId,
          lineNames.name,
          from,
          to,
          description,
          usageType,
          tags,
          routeLinkValues.link,
          lineClass,
          intendedBacktracking,
          lineNames.otherNames,
          routeLinkValues.linkName,
          closure.closed,
          closure.closedOn,
          hidden,
        ],
      );
      if (reopening || hidden !== stored.hidden) {
        await refreshStationProximityFor(client, { trackId, stationIds: stationsOnOldGeometry });
      }
      return result.rows[0];
    });
  });
}

/** The breakage as the client sent it, refused unless it is one: every action is an endpoint. */
function requiredBreakage(value: unknown): RouteBreakage | null {
  if (value === null) return null;
  const breakage = ROUTE_BREAKAGES.find((known) => known === value);
  if (!breakage) throw new ValidationError("Not a state a route can be marked with");
  return breakage;
}

/**
 * Say why an invalid route is invalid, or (null) take that back.
 *
 * An invalid route is either genuinely gone (line dismantled, layout rebuilt) or only
 * unroutable because of the state OSM is in. `underRepair` is for works: a bridge being
 * rebuilt, a line switched to construction. `osmError` is for a mistake: the trains run,
 * and OSM lacks the track they use, so those routes are the list of what to correct
 * there. Both drop out of the plain "Invalid" worklist and have a colour of their own on
 * the admin map, while still counting as invalid everywhere else.
 *
 * They qualify invalidity, so neither is ever set on a valid route, and both are cleared
 * the moment a route becomes valid again, which only a geometry re-pick does
 * (recalculation passes invalid routes by). Nor on a closed one, which is frozen as it
 * is. Under repair is not simply taken off a hidden route, whose made-up line it accounts
 * for. An OSM error is always shown, so marking one shows a hidden route.
 */
export async function setRouteBreakage(
  trackId: number,
  value: RouteBreakage | null,
): Promise<ActionResult<AdminRouteDetail>> {
  return asAdmin(async () => {
    const breakage = requiredBreakage(value);
    return withTransaction(async (client) => {
      const result = await client.query<AdminRouteDetail>(
        `
      UPDATE railway_routes
      SET under_repair = $2, osm_error = $3, hidden = hidden AND $2
      WHERE track_id = $1 AND CASE WHEN $2 OR $3 THEN NOT is_valid AND NOT closed ELSE NOT hidden END
      RETURNING ${ROUTE_DETAIL_COLUMNS}
    `,
        [trackId, breakage === "underRepair", breakage === "osmError"],
      );
      const row = result.rows[0];
      if (!row) {
        throw new ValidationError(
          breakage
            ? "Route not found, or it is valid or inactive, and only an invalid route can be marked so"
            : "Route not found, or its track is incomplete: untick that first",
        );
      }
      // It may have been hidden
      if (breakage === "osmError") await refreshStationProximityFor(client, { trackId });
      return row;
    });
  });
}

/**
 * Mark a valid route invalid by hand, so it joins the "Invalid" worklist (e.g.
 * its path still routes but no longer follows the real line).
 *
 * One way only: there is no "mark valid" (`approveAiEntry` takes only what the AI
 * entered). A route becomes valid again the way any invalid one does, by a geometry
 * re-pick; recalculation never looks at it again. A closed route is refused: it is in
 * no "Invalid" worklist, so the mark would do nothing.
 */
export async function markRouteInvalid(trackId: number): Promise<ActionResult<AdminRouteDetail>> {
  return asAdmin(async () => {
    const result = await pool.query<AdminRouteDetail>(
      `
    UPDATE railway_routes
    SET is_valid = FALSE, error_message = 'Marked invalid by admin'
    WHERE track_id = $1 AND is_valid AND NOT closed
    RETURNING ${ROUTE_DETAIL_COLUMNS}
  `,
      [trackId],
    );

    const row = result.rows[0];
    if (!row) {
      throw new ValidationError(
        "Route not found, or it is already invalid or inactive and cannot be marked invalid",
      );
    }
    return row;
  });
}

/**
 * Approve a route the AI entered (`AI_ENTRY`), making it valid.
 *
 * The one way besides a geometry re-pick that an invalid route becomes valid, and
 * it amounts to one: the path is found again from the stored points, since the map
 * may have been imported anew after the route was entered and recalculation passes
 * invalid routes by. Refused where no path is left or its length has changed; the
 * admin then re-picks the geometry. Any other invalid route is refused too.
 *
 * A closed entry is approved on the line it was entered with: a closed route's geometry
 * is frozen, and its track may be gone.
 *
 * With a `value` (`RouteBreakage`) the route is right but its track is broken in OSM, so
 * there is no path to find: it leaves the entries as an invalid route under repair or an
 * OSM error, on the line it was entered with, to be re-picked once OSM is fixed.
 */
export async function approveAiEntry(
  trackId: number,
  value: RouteBreakage | null,
): Promise<ActionResult<AdminRouteDetail>> {
  return asAdmin(async () => {
    const breakage = requiredBreakage(value);
    if (breakage) {
      return withTransaction(async (client) => {
        const result = await client.query<AdminRouteDetail>(
          `UPDATE railway_routes
           SET under_repair = $4, osm_error = $5, hidden = hidden AND $4, error_message = $2
           WHERE track_id = $1 AND NOT is_valid AND NOT closed AND error_message = $3
           RETURNING ${ROUTE_DETAIL_COLUMNS}`,
          [trackId, AI_ENTRY_BROKEN, AI_ENTRY, breakage === "underRepair", breakage === "osmError"],
        );
        if (!result.rows[0]) {
          throw new ValidationError("Route not found, inactive, or not waiting for approval");
        }
        // Public from now on, like an approved one
        await refreshStationProximityFor(client, { trackId });
        return result.rows[0];
      });
    }

    const entry = await pool.query<{
      start: [number, number];
      end: [number, number];
      length_km: number;
      intended_backtracking: boolean;
      closed: boolean;
    }>(
      `SELECT ${lngLatSql("starting_coordinate")} AS start, ${lngLatSql("ending_coordinate")} AS end,
              length_km, intended_backtracking, closed
       FROM railway_routes
       WHERE track_id = $1 AND NOT is_valid AND error_message = $2`,
      [trackId, AI_ENTRY],
    );
    const route = entry.rows[0];
    if (!route) throw new ValidationError("Route not found, or it is not waiting for approval");

    if (route.closed) {
      return withTransaction(async (client) => {
        const result = await client.query<AdminRouteDetail>(
          `UPDATE railway_routes
           SET is_valid = TRUE, error_message = NULL
           WHERE track_id = $1 AND closed AND NOT is_valid AND error_message = $2
           RETURNING ${ROUTE_DETAIL_COLUMNS}`,
          [trackId, AI_ENTRY],
        );
        if (!result.rows[0]) throw new ValidationError("The route was changed meanwhile");
        await refreshStationProximityFor(client, { trackId });
        return result.rows[0];
      });
    }

    const path = await findAdminPath(route.start, route.end, {
      scenic: false,
      trackId,
      intendedBacktracking: route.intended_backtracking,
    });
    if (!path || path.coordinates.length < 2) {
      throw new ValidationError(
        "The track has changed and no path is left. Edit the geometry, or approve it as under repair or as an OSM error.",
      );
    }
    const geometryWKT = coordinatesToWKT(path.coordinates);

    return withTransaction(async (client) => {
      const measured = await client.query<{ length_km: number }>(
        `SELECT ${lineLengthKmSql("$1")} AS length_km`,
        [geometryWKT],
      );
      const lengthKm = measured.rows[0].length_km;
      if (lengthMismatchError(route.length_km, lengthKm)) {
        throw new ValidationError(
          `The track has changed: ${route.length_km.toFixed(2)} km when entered, ${lengthKm.toFixed(2)} km now. Edit the geometry.`,
        );
      }

      const result = await client.query<AdminRouteDetail>(
        `UPDATE railway_routes
         SET geometry = ST_GeomFromText($2, 4326), length_km = $3, has_backtracking = $4,
             is_valid = TRUE, error_message = NULL, under_repair = FALSE,
             osm_error = FALSE, hidden = FALSE
         WHERE track_id = $1 AND NOT is_valid AND NOT closed AND error_message = $5
         RETURNING ${ROUTE_DETAIL_COLUMNS}`,
        [trackId, geometryWKT, lengthKm, path.hasBacktracking === true, AI_ENTRY],
      );
      if (!result.rows[0]) throw new ValidationError("The route was changed meanwhile");
      await refreshStationProximityFor(client, { trackId });
      return result.rows[0];
    });
  });
}

/**
 * Duplicate a railway route, including its user logs.
 *
 * The copy is an exact clone of the original geometry/metadata, except that
 * "[duplicate]" is appended to the from/to station names so the copy is easy to
 * spot (e.g. "Brno" → "Brno [duplicate]"). All user_logged_parts referencing the
 * original route are cloned to point at the new track_id, preserving each
 * journey's partial flag and ridden stretch — the geometry is identical, so the
 * covered fractions still mean the same thing. Runs in a transaction. Returns the
 * new route.
 *
 * Every user's logs are cloned, not just the acting admin's, because duplication
 * is how a route is split: A–C grows a branch at B, so the copy is made and the
 * two are re-pointed at A–B and B–C. Everyone who rode A–C rode both halves, so
 * both copies of their log are correct. A partial ride is carried through the
 * split by the geometry re-pick, which moves its stretch onto each half and
 * deletes it from the half it doesn't reach (`reprojectCoveredRanges`). Finish
 * the split — a duplicate left un-split double-counts.
 */
export async function duplicateRailwayRoute(
  trackId: number,
): Promise<ActionResult<AdminRouteDetail>> {
  return asAdmin(async () => {
    const copy = await withTransaction(async (client) => {
      // Clone the route row (track_id is SERIAL; created_at/updated_at default;
      // the Web Mercator geom columns are repopulated by the INSERT triggers).
      const insertRoute = await client.query<AdminRouteDetail>(
        `
      INSERT INTO railway_routes (
        name, other_names, from_station, to_station, description, ai_note, usage_type, usage_tags, link,
        link_name, line_class, geometry, length_km, start_country, end_country,
        starting_coordinate, ending_coordinate,
        is_valid, error_message, under_repair, osm_error, intended_backtracking, has_backtracking,
        closed, closed_on, hidden
      )
      SELECT
        name, other_names, from_station || ' [duplicate]', to_station || ' [duplicate]', description, ai_note,
        usage_type, usage_tags, link, link_name, line_class, geometry, length_km,
        start_country, end_country, starting_coordinate, ending_coordinate,
        is_valid, error_message, under_repair, osm_error, intended_backtracking, has_backtracking,
        closed, closed_on, hidden
      FROM railway_routes
      WHERE track_id = $1
      RETURNING ${ROUTE_DETAIL_COLUMNS}
      `,
        [trackId],
      );

      if (insertRoute.rows.length === 0) {
        throw new ValidationError(`Route with track_id ${trackId} not found`);
      }

      const route = insertRoute.rows[0];

      // Clone the user logs, remapping track_id to the new route.
      await client.query(
        `
      INSERT INTO user_logged_parts (user_id, journey_id, track_id, partial, covered_start, covered_end, created_at)
      SELECT user_id, journey_id, $2, partial, covered_start, covered_end, created_at
      FROM user_logged_parts
      WHERE track_id = $1
      `,
        [trackId, route.track_id],
      );

      return route;
    });
    console.log("Duplicated railway route", trackId, "→", copy.track_id);
    return copy;
  });
}

/**
 * Delete a railway route
 */
export async function deleteRailwayRoute(trackId: number): Promise<ActionResult<void>> {
  return asAdmin(async () => {
    // As in saveRailwayRoute: the delete and the proximity refresh are one
    // change, and the stations it needs can no longer be found afterwards.
    await withTransaction(async (client) => {
      console.log("Deleting railway route with track_id:", trackId);

      // Collected before the delete — afterwards the geometry is gone and there is
      // no way to find the stations that may have just lost their last route
      const affectedStations = await getStationsNearRoute(client, trackId);

      // Delete from railway_routes table (CASCADE will handle user_trips)
      const deleteQuery = "DELETE FROM railway_routes WHERE track_id = $1";
      const result = await client.query(deleteQuery, [trackId]);

      if (result.rowCount === 0) {
        throw new ValidationError(`Route with track_id ${trackId} not found`);
      }

      await refreshStationProximityFor(client, { stationIds: affectedStations });
    });
    console.log("Successfully deleted railway route:", trackId);
  });
}
