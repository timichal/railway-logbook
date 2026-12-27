/**
 * Rides and the routes that aren't public: no ride can be logged on an AI entry
 * waiting for approval, whose text the journey would show, and a ride on a hidden
 * route counts in no trip's or journey's totals, nor in the box the map fits to.
 *
 * Everything runs on one connection, in a transaction that is rolled back: the
 * pool's `query` and `connect` are pointed at it, and the transactions the queries
 * open become savepoints. Needs the local database; skipped when it cannot be
 * reached.
 */

import assert from "node:assert/strict";
import { after, test } from "node:test";
import { Client, type PoolClient } from "pg";
import { AI_ENTRY } from "@/lib/aiEntry";
import pool from "@/lib/db";
import { dbConfig } from "@/lib/dbConfig";
import { NotFoundError } from "@/lib/errors";
import {
  createJourneyForUser,
  journeyWithBoundsForUser,
  saveJourneyEditsForUser,
} from "@/lib/journeyQueries";
import { routeBoundsByIds } from "@/lib/routeQueries";
import { tripsForUser, tripWithBoundsForUser, unassignedJourneysForUser } from "@/lib/tripQueries";

after(() => pool.end());

const AS_SAVEPOINT: Record<string, string> = {
  BEGIN: "SAVEPOINT body",
  COMMIT: "RELEASE SAVEPOINT body",
  ROLLBACK: "ROLLBACK TO SAVEPOINT body",
};

test("rides on routes that are not public", async (t) => {
  const client = new Client({ ...dbConfig, connectionTimeoutMillis: 3000 });
  try {
    await client.connect();
  } catch {
    t.skip("database not reachable");
    return;
  }

  // One at a time: a client takes no second query while one is running
  let last: Promise<unknown> = Promise.resolve();
  const query = (text: string, values?: unknown[]) => {
    const result = last.then(() => client.query(AS_SAVEPOINT[text] ?? text, values));
    last = result.catch(() => {});
    return result;
  };
  t.mock.method(pool, "query", query as unknown as typeof pool.query);
  t.mock.method(
    pool,
    "connect",
    (async () => ({ query, release() {} }) as unknown as PoolClient) as typeof pool.connect,
  );

  // A tenth of a degree eastwards from `lon`, so that each has a box of its own
  const addRoute = async (
    km: number,
    lon: number,
    state: { hidden?: boolean; entry?: boolean },
  ) => {
    const { rows } = await client.query<{ track_id: number }>(
      `INSERT INTO railway_routes
         (from_station, to_station, description, usage_type, geometry, length_km,
          starting_coordinate, ending_coordinate, hidden, under_repair, is_valid, error_message)
       VALUES ('A', 'B', 'secret', 0,
               ST_SetSRID(ST_MakeLine(ST_MakePoint($5, 50), ST_MakePoint($5 + 0.1, 50)), 4326), $1,
               ST_SetSRID(ST_MakePoint($5, 50), 4326), ST_SetSRID(ST_MakePoint($5 + 0.1, 50), 4326),
               $2, $2, $3, $4)
       RETURNING track_id`,
      [
        km,
        state.hidden ?? false,
        !state.entry && !state.hidden,
        state.entry ? AI_ENTRY : null,
        lon,
      ],
    );
    return rows[0].track_id;
  };

  try {
    await client.query("BEGIN");
    const { rows: users } = await client.query<{ id: number }>(
      "INSERT INTO users (email, name) VALUES ('non-public-rides@example.test', 'test') RETURNING id",
    );
    const userId = users[0].id;
    const { rows: trips } = await client.query<{ id: number }>(
      "INSERT INTO user_trips (user_id, name) VALUES ($1, 'Trip') RETURNING id",
      [userId],
    );
    const open = await addRoute(10, 14, {});
    const hidden = await addRoute(40, 16, { hidden: true });
    const entry = await addRoute(70, 18, { entry: true });
    const log = (trackIds: number[], tripId: number | null = null) =>
      createJourneyForUser(
        userId,
        "Journey",
        null,
        "2026-12-01",
        trackIds,
        trackIds.map(() => false),
        tripId,
      );
    const routeNotFound = (error: unknown) =>
      error instanceof NotFoundError && error.message === "Route not found";

    // An entry is refused, and nothing of the journey is written
    await assert.rejects(log([open, entry]), routeNotFound);
    assert.deepEqual(await unassignedJourneysForUser(userId, "europe"), []);

    const alone = await log([open, hidden]);
    await assert.rejects(
      saveJourneyEditsForUser(userId, alone.id, {
        upsert: [{ trackId: entry, partial: false }],
        remove: [open],
      }),
      routeNotFound,
    );

    // The hidden route stays in the journey, and out of its totals
    const opened = await journeyWithBoundsForUser(userId, alone.id, "europe");
    assert.deepEqual(
      opened.routes.map((route) => route.track_id),
      [open, hidden],
    );
    const openBox = await routeBoundsByIds([open], "europe");
    assert.ok(openBox);
    assert.deepEqual(opened.bounds, openBox);
    const [journey] = await unassignedJourneysForUser(userId, "europe");
    assert.equal(journey.route_count, 1);
    assert.equal(journey.total_distance, 10);

    await log([open, hidden], trips[0].id);
    const [trip] = await tripsForUser(userId, "europe");
    assert.equal(trip.route_count, 1);
    assert.equal(trip.total_distance, 10);
    const openedTrip = await tripWithBoundsForUser(userId, trips[0].id, "europe");
    assert.deepEqual(openedTrip.bounds, openBox);

    // Nor does the public read answer where they are
    assert.deepEqual(await routeBoundsByIds([open, hidden, entry], "europe"), openBox);
    assert.equal(await routeBoundsByIds([hidden, entry], null), null);

    // One with nothing but hidden routes is still listed, with nothing to count
    const onlyHidden = await log([hidden]);
    const listed = await unassignedJourneysForUser(userId, "europe");
    const empty = listed.find((item) => item.id === onlyHidden.id);
    assert.equal(empty?.route_count, 0);
    assert.equal(empty?.total_distance, 0);
    assert.equal((await journeyWithBoundsForUser(userId, onlyHidden.id, "europe")).bounds, null);
  } finally {
    await client.query("ROLLBACK");
    await client.end();
  }
});
