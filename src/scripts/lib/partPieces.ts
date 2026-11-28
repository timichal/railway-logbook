/**
 * The import cuts OSM ways at their junctions (`splitStagedPartsAtJunctions`,
 * `loadRailwayData.ts`), and each piece gets
 * `PIECE_ID_BASE + way id × PIECES_PER_WAY + v`, v being the way's vertex the
 * piece starts at (1-based). Numbered by vertex rather than by count, so a
 * junction added or removed elsewhere on the way leaves the other pieces' ids
 * alone, and the import rewrites only the pieces that really changed.
 *
 * OSM caps a way at 2000 nodes, so v is below `PIECES_PER_WAY`. Way ids are
 * around 1.5e9, so pieces never collide with an uncut way, and the ids stay
 * positive (MVT feature ids must be, and the parts tile uses them for MapLibre
 * feature state) and below 2^53 (a JS number holds them exactly) until way ids
 * pass 4e12.
 */
export const PIECE_ID_BASE = 1_000_000_000_000_000;
export const PIECES_PER_WAY = 2000;

/** The OSM way a part comes from: its own id, or the way it was cut from. */
export function osmWayIdOfPart(partId: string | number): number {
  const id = Number(partId);
  return id >= PIECE_ID_BASE ? Math.floor((id - PIECE_ID_BASE) / PIECES_PER_WAY) : id;
}

/** Whether a part is a piece of a way the import cut. */
export function isPiece(partId: string | number): boolean {
  return Number(partId) >= PIECE_ID_BASE;
}

/** The vertex of its way a piece starts at, which orders a way's pieces along it. */
export function pieceFirstVertex(partId: string | number): number {
  return (Number(partId) - PIECE_ID_BASE) % PIECES_PER_WAY;
}
