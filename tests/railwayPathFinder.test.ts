import assert from "node:assert/strict";
import { describe, test } from "node:test";
import { coordinateToKey } from "@/lib/coordinateUtils";
import type { PartNetwork } from "@/scripts/lib/partNetwork";
import { PIECE_ID_BASE, PIECES_PER_WAY } from "@/scripts/lib/partPieces";
import { type PathFinderOptions, RailwayPathFinder } from "@/scripts/lib/railwayPathFinder";

type Coord = [number, number];

/** A finder over the given parts, loaded as `findPathFromCoordinates` would load them. */
function finderOver(
  parts: Record<string, Coord[]>,
  options: PathFinderOptions = {},
): RailwayPathFinder {
  const finder = new RailwayPathFinder({ ...options, quiet: true });
  (finder as unknown as { network: PartNetwork }).network.add(
    Object.entries(parts).map(([id, coordinates]) => ({ id, coordinates })),
  );
  return finder;
}

// A line east from 1 to 9, with two ways round between (0.01, 0) and (0.03, 0)
const start: Coord[] = [
  [0, 0],
  [0.01, 0],
];
const end: Coord[] = [
  [0.03, 0],
  [0.04, 0],
];
const loopOut: Coord[] = [
  [0.01, 0],
  [0.015, 0.01],
  [0.02, 0.012],
];
const loopBack: Coord[] = [
  [0.02, 0.012],
  [0.025, 0.01],
  [0.03, 0],
];
const straightOut: Coord[] = [
  [0.01, 0],
  [0.02, 0],
];
const straightBack: Coord[] = [
  [0.02, 0],
  [0.03, 0],
];

describe("RailwayPathFinder.findPath", () => {
  test("takes the shorter of two ways round, whatever their ids", () => {
    // The loop has the lower ids, so a search that settles ties by id takes it
    const finder = finderOver({
      1: start,
      10: loopOut,
      11: loopBack,
      20: straightOut,
      21: straightBack,
      9: end,
    });
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "20", "21", "9"]);
  });

  test("the same with the ids the other way round", () => {
    const finder = finderOver({
      1: start,
      10: straightOut,
      11: straightBack,
      20: loopOut,
      21: loopBack,
      9: end,
    });
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "10", "11", "9"]);
  });

  test("a shorter way of more parts wins over a long one of fewer", () => {
    const finder = finderOver({
      1: start,
      10: [...loopOut, ...loopBack.slice(1)],
      20: straightOut,
      21: straightBack,
      9: end,
    });
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "20", "21", "9"]);
  });
});

// A reversal shortcut: from 1, heading east into B, part 30 turns straight back
// north-west to P, where 9 carries on west. The way round without the reversal
// carries on east to C and loops back over the top to P.
const B: Coord = [0.01, 0];
const P: Coord = [0.005, 0.002];
const reversal = {
  1: start,
  30: [B, P],
  9: [P, [-0.005, 0.002]] as Coord[],
};
const wayRound = {
  40: [B, [0.02, 0]] as Coord[],
  41: [[0.02, 0], [0.025, 0.002], [0.02, 0.004], [0.01, 0.004], P] as Coord[],
};

describe("RailwayPathFinder.findPath with a reversal", () => {
  test("takes the way round, however much longer, with the reversal to fall back on", () => {
    const [preferred, fallback] = finderOver({ ...reversal, ...wayRound }).findPath("1", "9");
    assert.deepEqual(preferred.partIds, ["1", "40", "41", "9"]);
    assert.equal(preferred.hasBacktracking, false);
    assert.deepEqual(fallback.partIds, ["1", "30", "9"]);
    assert.equal(fallback.hasBacktracking, true);
  });

  test("keeps the reversal when nothing else connects", () => {
    const candidates = finderOver(reversal).findPath("1", "9");
    assert.equal(candidates.length, 1);
    assert.deepEqual(candidates[0].partIds, ["1", "30", "9"]);
    assert.equal(candidates[0].hasBacktracking, true);
  });
});

describe("RailwayPathFinder.findPath from click points", () => {
  // Start part 1 runs from W to E with its click 11m from E. From W a straight
  // part 20 reaches Q; from E a longer, bent part 30 does. Whole, 1 costs the
  // same both ways and 20 wins; travelled from the click, 30 is the shorter.
  const W: Coord = [0, 0];
  const E: Coord = [0.01, 0];
  const Q: Coord = [0.005, 0.01];
  const finder = finderOver({
    1: [W, E],
    20: [W, Q],
    30: [E, [0.012, 0.005], Q],
    9: [Q, [0.005, 0.02]],
  });

  test("charges the start part only for the stretch left from the click", () => {
    const clicks = { start: [0.0099, 0] as Coord, end: [0.005, 0.015] as Coord };
    assert.deepEqual(finder.findPath("1", "9", clicks)[0]?.partIds, ["1", "30", "9"]);
  });

  test("and from the other end of it, the other way", () => {
    const clicks = { start: [0.0001, 0] as Coord, end: [0.005, 0.015] as Coord };
    assert.deepEqual(finder.findPath("1", "9", clicks)[0]?.partIds, ["1", "20", "9"]);
  });
});

describe("RailwayPathFinder.findPath keeping off other routes", () => {
  // The straight way from 1 to 9 is 20 + 21. A gentle way round (30 + 31) is
  // 12% longer, the loop (10 + 11) 66% longer.
  const gentleOut: Coord[] = [
    [0.01, 0],
    [0.02, 0.005],
  ];
  const gentleBack: Coord[] = [
    [0.02, 0.005],
    [0.03, 0],
  ];
  // Route 500 runs along the straight way
  const straightTaken = new Map([
    ["20", [500]],
    ["21", [500]],
  ]);

  test("leaves track another route runs along for a way round up to 50% longer", () => {
    const finder = finderOver(
      { 1: start, 20: straightOut, 21: straightBack, 30: gentleOut, 31: gentleBack, 9: end },
      { avoidOtherRoutes: { trackId: 7, snapshot: straightTaken } },
    );
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "30", "31", "9"]);
  });

  test("but not for one longer than that", () => {
    const finder = finderOver(
      { 1: start, 20: straightOut, 21: straightBack, 10: loopOut, 11: loopBack, 9: end },
      { avoidOtherRoutes: { trackId: 7, snapshot: straightTaken } },
    );
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "20", "21", "9"]);
  });

  test("nor off track the route already shares (a duplicate being split)", () => {
    const shared = new Map([
      ["20", [500, 7]],
      ["21", [500, 7]],
    ]);
    const finder = finderOver(
      { 1: start, 20: straightOut, 21: straightBack, 30: gentleOut, 31: gentleBack, 9: end },
      { avoidOtherRoutes: { trackId: 7, snapshot: shared } },
    );
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "20", "21", "9"]);
  });

  test("never keeps off the route's own track", () => {
    const finder = finderOver(
      { 1: start, 20: straightOut, 21: straightBack, 30: gentleOut, 31: gentleBack, 9: end },
      { avoidOtherRoutes: { trackId: 500, snapshot: straightTaken } },
    );
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "20", "21", "9"]);
  });
});

describe("RailwayPathFinder.findPath with an intended reversal", () => {
  test("keeps the reversal over a way round", () => {
    const candidates = finderOver(
      { ...reversal, ...wayRound },
      { intendedBacktracking: true },
    ).findPath("1", "9");
    assert.equal(candidates.length, 1);
    assert.deepEqual(candidates[0].partIds, ["1", "30", "9"]);
    assert.equal(candidates[0].hasBacktracking, true);
  });
});

describe("RailwayPathFinder.findPath at junctions the import made", () => {
  // Way 7 was cut at M, where branch 8 ends: 1 → piece 7/1 → 8 → 9 turns there.
  // Part 50 is an older way from A to T, 40m longer than that turn.
  const piece = (way: number, firstVertex: number) =>
    String(PIECE_ID_BASE + way * PIECES_PER_WAY + firstVertex);
  const A: Coord = [0, 0];
  const M: Coord = [0.01, 0];
  const T: Coord = [0.01, 0.01];
  const network = (cutWay: [string, string]) => ({
    1: [[-0.01, 0], A] as Coord[],
    [cutWay[0]]: [A, M],
    [cutWay[1]]: [M, [0.02, 0]] as Coord[],
    8: [M, T],
    50: [A, [-0.003, 0.006], T] as Coord[],
    9: [T, [0.01, 0.02]] as Coord[],
  });

  test("turns at a junction the ways already had", () => {
    const finder = finderOver(network(["71", "72"]));
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "71", "8", "9"]);
  });

  test("keeps to the older way when turning at a cut saves under 1km", () => {
    const finder = finderOver(network([piece(7, 1), piece(7, 2)]));
    assert.deepEqual(finder.findPath("1", "9")[0]?.partIds, ["1", "50", "9"]);
  });

  test("doesn't count a ring way's closing node as a cut", () => {
    // Ring way 6 closes on S, where line 5 ends, and was cut at N only
    const S: Coord = [0, 0];
    const N: Coord = [0.01, 0.01];
    const finder = finderOver({
      5: [[-0.01, 0], S],
      [piece(6, 1)]: [S, [0.01, 0], N],
      [piece(6, 3)]: [N, [0, 0.01], S],
      4: [N, [0.02, 0.02]],
    });
    const net = (finder as unknown as { network: PartNetwork }).network;
    const part = (id: string) => net.get(id)!;
    assert.equal(net.isCutJunction(part("5"), part(piece(6, 1)), coordinateToKey(S)), false);
    assert.equal(net.isCutJunction(part("5"), part(piece(6, 3)), coordinateToKey(S)), false);
    assert.equal(net.isCutJunction(part("4"), part(piece(6, 3)), coordinateToKey(N)), true);
  });
});
