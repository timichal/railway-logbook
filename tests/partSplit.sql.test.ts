/**
 * `splitStagedPartsAtJunctions` (`src/scripts/lib/loadRailwayData.ts`): the
 * import cuts a way at each interior vertex that is another way's endpoint, so
 * the pathfinder, which joins parts only at their endpoints, can turn there.
 *
 * Runs in a transaction that is rolled back, on a temp table of its own, so
 * nothing is written. Needs the local database (PostGIS); skipped when it
 * cannot be reached.
 */

import assert from "node:assert/strict";
import { test } from "node:test";
import { Client } from "pg";
import { dbConfig } from "@/lib/dbConfig";
import { splitStagedPartsAtJunctions } from "@/scripts/lib/loadRailwayData";
import { osmWayIdOfPart, PIECE_ID_BASE, PIECES_PER_WAY } from "@/scripts/lib/partPieces";

async function connect(): Promise<Client | null> {
  const client = new Client({ ...dbConfig, connectionTimeoutMillis: 3000 });
  try {
    await client.connect();
    return client;
  } catch {
    return null;
  }
}

const TABLE = "split_test_parts";

const piece = (wayId: number, k: number) => String(PIECE_ID_BASE + wayId * PIECES_PER_WAY + k);

test("ways are cut where another way ends on them, and nowhere else", async (t) => {
  const client = await connect();
  if (!client) {
    t.skip("database not reachable");
    return;
  }

  try {
    await client.query("BEGIN");
    await client.query(
      `CREATE TEMP TABLE ${TABLE} (
         id BIGINT PRIMARY KEY,
         geometry GEOMETRY(LINESTRING, 4326) NOT NULL,
         usage TEXT,
         highspeed BOOLEAN NOT NULL
       ) ON COMMIT DROP`,
    );
    const ways: [number, string, string | null, boolean][] = [
      // A branch (2) starting on the middle of a main line (1)
      [1, "LINESTRING(0 0,1 0,2 0)", "main", true],
      [2, "LINESTRING(1 0,1 1)", "branch", false],
      // Two ways crossing on a shared node, interior to both: a diamond crossing
      [3, "LINESTRING(10 -1,10 0,10 1)", null, false],
      [4, "LINESTRING(9 0,10 0,11 0)", null, false],
      // A balloon loop drawn as one way, ending on its own middle
      [5, "LINESTRING(20 0,21 0,22 0,22 1,21 0)", null, false],
      // A crossing where one line (9, 10) is split and the other (8) runs through
      [8, "LINESTRING(40 0,41 0,42 0)", null, false],
      [9, "LINESTRING(41 -1,41 0)", null, false],
      [10, "LINESTRING(41 0,41 1)", null, false],
      // A ring way whose two ends meet on a line: a loop to turn into
      [11, "LINESTRING(50 0,51 0,52 0)", null, false],
      [12, "LINESTRING(51 0,51 1,52 1,51 0)", null, false],
      // A crossing with one line split (14, 15), the other (13) running through,
      // and a siding (16) ending at it too
      [13, "LINESTRING(60 0,61 0,62 0)", null, false],
      [14, "LINESTRING(61 -1,61 0)", null, false],
      [15, "LINESTRING(61 0,61 1)", null, false],
      [16, "LINESTRING(61 0,61.9 0.1)", null, false],
      // Two crossing lines both running through (17, 18), and a siding (19) ending there
      [17, "LINESTRING(70 -1,70 0,70 1)", null, false],
      [18, "LINESTRING(69 0,70 0,71 0)", null, false],
      [19, "LINESTRING(70 0,70.9 0.1)", null, false],
      // Branches leaving a line (20) on both sides at one node (21 north-east,
      // 22 south-west): a junction, not a crossing
      [20, "LINESTRING(80 0,81 0,82 0)", null, false],
      [21, "LINESTRING(81 0,82 0.1)", null, false],
      [22, "LINESTRING(81 0,80 -0.1)", null, false],
      // A way repeating the vertex another ends on
      [6, "LINESTRING(30 0,31 0,31 0,32 0)", null, false],
      [7, "LINESTRING(31 0,31 1)", null, false],
    ];
    for (const [id, wkt, usage, highspeed] of ways) {
      await client.query(`INSERT INTO ${TABLE} VALUES ($1, ST_GeomFromText($2, 4326), $3, $4)`, [
        id,
        wkt,
        usage,
        highspeed,
      ]);
    }

    const cut = await splitStagedPartsAtJunctions(client, TABLE);
    assert.equal(cut, 5, "ways 1, 5, 6, 11 and 20 are cut");

    const { rows } = await client.query<{
      id: string;
      wkt: string;
      usage: string | null;
      highspeed: boolean;
    }>(`SELECT id::TEXT, ST_AsText(geometry) AS wkt, usage, highspeed FROM ${TABLE} ORDER BY id`);
    const byId = new Map(rows.map((row) => [row.id, row]));

    await t.test("the main line is cut at the branch, keeping its tags", () => {
      assert.equal(byId.has("1"), false);
      assert.deepEqual(byId.get(piece(1, 1)), {
        id: piece(1, 1),
        wkt: "LINESTRING(0 0,1 0)",
        usage: "main",
        highspeed: true,
      });
      assert.equal(byId.get(piece(1, 2))?.wkt, "LINESTRING(1 0,2 0)");
      assert.equal(byId.get("2")?.wkt, "LINESTRING(1 0,1 1)");
    });

    await t.test("a crossing interior to both ways is not cut", () => {
      assert.equal(byId.get("3")?.wkt, "LINESTRING(10 -1,10 0,10 1)");
      assert.equal(byId.get("4")?.wkt, "LINESTRING(9 0,10 0,11 0)");
    });

    await t.test("a crossing with one line split at it is not cut", () => {
      assert.equal(byId.get("8")?.wkt, "LINESTRING(40 0,41 0,42 0)");
    });

    await t.test("a crossing is not cut when a siding also ends at it", () => {
      assert.equal(byId.get("13")?.wkt, "LINESTRING(60 0,61 0,62 0)");
      assert.equal(byId.get("17")?.wkt, "LINESTRING(70 -1,70 0,70 1)");
      assert.equal(byId.get("18")?.wkt, "LINESTRING(69 0,70 0,71 0)");
    });

    await t.test("a line is cut where branches leave it on both sides", () => {
      assert.equal(byId.get(piece(20, 1))?.wkt, "LINESTRING(80 0,81 0)");
      assert.equal(byId.get(piece(20, 2))?.wkt, "LINESTRING(81 0,82 0)");
    });

    await t.test("a line is cut where a ring way's two ends meet it", () => {
      assert.equal(byId.get(piece(11, 1))?.wkt, "LINESTRING(50 0,51 0)");
      assert.equal(byId.get(piece(11, 2))?.wkt, "LINESTRING(51 0,52 0)");
    });

    await t.test("a balloon loop is cut where it meets itself", () => {
      assert.equal(byId.get(piece(5, 1))?.wkt, "LINESTRING(20 0,21 0)");
      assert.equal(byId.get(piece(5, 2))?.wkt, "LINESTRING(21 0,22 0,22 1,21 0)");
    });

    await t.test("a zero-length piece between repeated vertices is dropped", () => {
      assert.equal(byId.get(piece(6, 1))?.wkt, "LINESTRING(30 0,31 0)");
      assert.equal(byId.has(piece(6, 2)), false);
      assert.equal(byId.get(piece(6, 3))?.wkt, "LINESTRING(31 0,32 0)");
    });

    assert.equal(rows.length, 27);

    await t.test("a piece's id leads back to its way", () => {
      assert.equal(osmWayIdOfPart(piece(1585488382, 7)), 1585488382);
      assert.equal(osmWayIdOfPart("1585488382"), 1585488382);
    });
  } finally {
    await client.query("ROLLBACK").catch(() => {});
    await client.end();
  }
});
