import type { Client, Pool, PoolClient } from "pg";
import { coordinateToKey } from "../../lib/coordinateUtils";
import { withinMetersSql } from "../../lib/mercatorDistance";
import type { PartCatalog } from "./partCatalog";
import { coordinateDistance, pointToSegmentDistance } from "./partGeometry";
import { isPiece, osmWayIdOfPart, pieceFirstVertex } from "./partPieces";

/** One OSM railway way, as the recalculation pathfinder holds it. */
export interface RailwayPart {
  id: string;
  coordinates: [number, number][];
  startPoint: [number, number];
  endPoint: [number, number];
  /** `coordinateToKey` of the endpoints, which the search compares on every hop. */
  startKey: string;
  endKey: string;
  /**
   * Haversine length (`coordinateDistance`), summed segment by segment from 0 — the same additions in
   * the same order the search used to repeat on every relaxation, so the same
   * number to the bit.
   */
  lengthMeters: number;
  /**
   * The OSM way it comes from (`osmWayIdOfPart`), and whether it is a piece of a
   * way the import cut: worked out once here, since `isCutJunction` compares them
   * on every step of the search.
   */
  wayId: number;
  isPiece: boolean;
}

/**
 * Where searches spend their time, summed over every search a bulk run makes
 * (and so over its workers: with several at once, the sums can exceed the
 * run's wall-clock). Measured to tell what to optimise (RECALC_PERFORMANCE.md).
 *
 * `loadQueryMs` is the wait for the part query: Postgres, the transfer, and
 * whatever the event loop was busy with meanwhile, so it overlaps the other
 * workers' JS. The other three are synchronous, so they are time on the one JS
 * thread that every worker shares, and their sum against the wall-clock is how
 * busy that thread was.
 */
export interface SearchTimings {
  /** Part loads made, one per buffer tried. */
  loads: number;
  loadQueryMs: number;
  /**
   * Building each part and indexing it: from its GeoJSON (`JSON.parse`, `add`),
   * or with a `PartCatalog`, from the catalog.
   */
  loadParseMs: number;
  /** Finding the parts that hold the click points (`partsContaining`). */
  endPartsMs: number;
  /** The searches between those parts, and building the path. */
  searchMs: number;
}

export function emptySearchTimings(): SearchTimings {
  return { loads: 0, loadQueryMs: 0, loadParseMs: 0, endPartsMs: 0, searchMs: 0 };
}

/**
 * The railway parts loaded around a route's click points, and which of them
 * meet: two parts are connected when they share an endpoint coordinate, which is
 * how OSM ways are joined.
 *
 * Loading is additive — a caller may load around a second area on top of an
 * already-populated network — and `clear()` empties it.
 *
 * Given a `PartCatalog` (a bulk run), a load asks Postgres only which parts to
 * load, and takes their geometry from the catalog.
 */
export class PartNetwork {
  constructor(private readonly catalog?: PartCatalog) {}

  private parts: Map<string, RailwayPart> = new Map();
  private coordToPartIds: Map<string, string[]> = new Map();
  /**
   * `connected`'s answers, built on first ask. A part's neighbours depend on
   * every part loaded, not only on itself, and loading is additive — so this
   * cannot be filled in at parse time, and is emptied whenever the loaded set
   * changes.
   */
  private neighbours: Map<string, readonly string[]> = new Map();
  /** `waysCutAt`'s answers, built on first ask and emptied with `neighbours`. */
  private cutWays: Map<string, ReadonlySet<number>> = new Map();

  get(partId: string): RailwayPart | undefined {
    return this.parts.get(partId);
  }

  has(partId: string): boolean {
    return this.parts.has(partId);
  }

  /**
   * Clear all loaded railway parts data
   */
  clear(): void {
    this.parts.clear();
    this.coordToPartIds.clear();
    this.neighbours.clear();
    this.cutWays.clear();
  }

  /**
   * Load every railway part within `bufferMeters` of any of the given coordinates.
   *
   * **One query for all of them**, not one per coordinate. A route's two
   * endpoints are usually closer together than the buffer is wide, so their
   * disks overlap almost entirely — and a second query re-selects, re-encodes as
   * GeoJSON and re-transfers every part in the overlap, only for it to be
   * dropped as a duplicate.
   *
   * `ST_DWithin` against the GIST-indexed `geometry_3857` (`withinMetersSql`,
   * each radius scaled at its own coordinate's latitude) rather than
   * `ST_Intersects` against a materialised `ST_Buffer`: the same set, without
   * building a 32-gon per call and without the round trip back through WGS84.
   *
   * With a catalog the query is the same but for the geometry column, so
   * Postgres still decides which parts load and in what order. That order is
   * text order: `ORDER BY id` binds to the `id::TEXT` output column. It decides
   * the order `partsContaining` returns the end parts in, and so which of two
   * equally short combinations wins.
   */
  async loadAround(
    dbClient: Client | Pool,
    coordinates: [number, number][],
    bufferMeters: number,
    timings?: SearchTimings,
  ): Promise<void> {
    if (coordinates.length === 0) return;

    const queryStart = performance.now();
    const client = await getClient(dbClient);

    try {
      const values: number[] = [];
      const withinAny = coordinates
        .map((coordinate) => {
          const lng = values.push(coordinate[0]);
          const lat = values.push(coordinate[1]);
          const radius = values.push(bufferMeters);
          return withinMetersSql(
            "rp.geometry_3857",
            `ST_Transform(ST_SetSRID(ST_MakePoint($${lng}, $${lat}), 4326), 3857)`,
            `$${radius}`,
            `$${lat}`,
          );
        })
        .join(" OR ");

      const result = await client.query<{ id: string; geometry_json?: string }>(
        `
        SELECT
          id::TEXT as id${this.catalog ? "" : ", ST_AsGeoJSON(geometry) as geometry_json"}
        FROM railway_parts rp
        WHERE rp.geometry_3857 IS NOT NULL
          AND (${withinAny})
        ORDER BY id
      `,
        values,
      );
      const parseStart = performance.now();

      if (this.catalog) {
        this.addFromCatalog(this.catalog, result.rows);
      } else {
        this.addFromGeoJson(result.rows);
      }

      if (timings) {
        timings.loads++;
        timings.loadQueryMs += parseStart - queryStart;
        timings.loadParseMs += performance.now() - parseStart;
      }
    } finally {
      releaseClient(dbClient, client);
    }
  }

  private addFromGeoJson(rows: { id: string; geometry_json?: string }[]): void {
    // A part already loaded is skipped before its GeoJSON is parsed, not after:
    // with additive loading, the overlap with the earlier area is every part in it
    const parts: { id: string; coordinates: [number, number][] }[] = [];
    for (const row of rows) {
      const id = String(row.id);
      if (this.parts.has(id)) continue;
      const geom = JSON.parse(row.geometry_json!);
      if (geom.type === "LineString") parts.push({ id, coordinates: geom.coordinates });
    }
    this.add(parts);
  }

  /** The loaded ids' parts from the catalog, in the order given. */
  private addFromCatalog(catalog: PartCatalog, rows: { id: string }[]): void {
    const parts: RailwayPart[] = [];
    for (const row of rows) {
      const id = String(row.id);
      if (this.parts.has(id)) continue;
      const part = catalog.part(id);
      if (part) parts.push(part);
    }
    this.insert(parts);
  }

  /** Store parts in memory, measured and keyed here (see `insert`). */
  add(parts: { id: string; coordinates: [number, number][] }[]): void {
    this.insert(
      parts
        .filter(({ id, coordinates }) => !this.parts.has(id) && coordinates.length >= 2)
        .map(({ id, coordinates }) => {
          const startPoint = coordinates[0];
          const endPoint = coordinates[coordinates.length - 1];
          return {
            id,
            coordinates,
            startPoint,
            endPoint,
            startKey: coordinateToKey(startPoint),
            endKey: coordinateToKey(endPoint),
            lengthMeters: coordinateDistance(coordinates),
            wayId: osmWayIdOfPart(id),
            isPiece: isPiece(id),
          };
        }),
    );
  }

  /**
   * Store parts and map their endpoints to them, for `connected`: the one way in,
   * whether a part was parsed here (`add`) or taken from a catalog. Skips any
   * already loaded and any with fewer than two coordinates — a part with one has
   * no segment to orient, measure or cut.
   */
  private insert(parts: RailwayPart[]): void {
    let added = false;

    for (const part of parts) {
      const { id, startKey, endKey } = part;
      // The same part can arrive twice (loading is additive). Skipping it here
      // keeps coordToPartIds free of duplicate ids.
      if (this.parts.has(id) || part.coordinates.length < 2) continue;
      this.parts.set(id, part);
      added = true;

      if (!this.coordToPartIds.has(startKey)) {
        this.coordToPartIds.set(startKey, []);
      }
      if (!this.coordToPartIds.has(endKey)) {
        this.coordToPartIds.set(endKey, []);
      }

      this.coordToPartIds.get(startKey)!.push(id);
      if (startKey !== endKey) {
        this.coordToPartIds.get(endKey)!.push(id);
      }
    }

    // A new part is a new neighbour of whatever it touches
    if (added) {
      this.neighbours.clear();
      this.cutWays.clear();
    }
  }

  /**
   * Get all part IDs connected to a given part (sorted deterministically).
   *
   * Cached per part, because the label-correcting search pops the same part
   * many times over. The returned array is shared — callers must not mutate it.
   */
  connected(partId: string): readonly string[] {
    const cached = this.neighbours.get(partId);
    if (cached) return cached;

    const part = this.parts.get(partId);
    if (!part) return [];

    const connected = new Set<string>();

    // Check connections at start coordinate
    for (const id of this.coordToPartIds.get(part.startKey) ?? []) {
      if (id !== partId) connected.add(id);
    }

    // Check connections at end coordinate
    for (const id of this.coordToPartIds.get(part.endKey) ?? []) {
      if (id !== partId) connected.add(id);
    }

    // Sort for deterministic BFS ordering
    const sorted = Array.from(connected).sort((a, b) => parseInt(a, 10) - parseInt(b, 10));
    this.neighbours.set(partId, sorted);
    return sorted;
  }

  /**
   * Whether stepping from one part onto the next at a node turns off a way at a
   * junction the import made by cutting that way there
   * (`splitStagedPartsAtJunctions`): the two come from different OSM ways, and
   * one of those ways was cut at the node. Running on along a cut way, piece to
   * piece, is not such a step, and neither is one between two ways that both end
   * there, which joined before any cutting.
   */
  isCutJunction(from: RailwayPart, to: RailwayPart, nodeKey: string): boolean {
    if (!from.isPiece && !to.isPiece) return false;
    if (from.wayId === to.wayId) return false;
    const cut = this.waysCutAt(nodeKey);
    return cut.has(from.wayId) || cut.has(to.wayId);
  }

  /**
   * The ways cut at a node: those with a loaded piece ending there and a later
   * piece of the same way starting there. Two pieces merely meeting is not
   * enough: a ring way cut elsewhere has its first piece start and its last
   * end at the node it closes on, where it joined other ways before any
   * cutting. A piece whose neighbour lies beyond the load is not seen as cut,
   * which at the search's buffers is only ever far from the click points.
   */
  private waysCutAt(nodeKey: string): ReadonlySet<number> {
    const cached = this.cutWays.get(nodeKey);
    if (cached) return cached;
    // Per way, the first vertex of the earliest piece ending here and of the
    // latest piece starting here
    const endingFrom = new Map<number, number>();
    const startingFrom = new Map<number, number>();
    for (const id of this.coordToPartIds.get(nodeKey) ?? []) {
      const part = this.parts.get(id);
      if (!part?.isPiece) continue;
      const vertex = pieceFirstVertex(id);
      if (part.endKey === nodeKey) {
        endingFrom.set(part.wayId, Math.min(endingFrom.get(part.wayId) ?? Infinity, vertex));
      }
      if (part.startKey === nodeKey) {
        startingFrom.set(part.wayId, Math.max(startingFrom.get(part.wayId) ?? -Infinity, vertex));
      }
    }
    const cut = new Set<number>();
    for (const [way, ending] of endingFrom) {
      if ((startingFrom.get(way) ?? -Infinity) > ending) cut.add(way);
    }
    this.cutWays.set(nodeKey, cut);
    return cut;
  }

  /**
   * Find all railway parts containing a coordinate (within tolerance), in load
   * order. Checks if coordinate lies on any segment, not just vertices.
   */
  partsContaining(coordinate: [number, number], toleranceMeters: number): string[] {
    const matchingParts: string[] = [];

    for (const [partId, part] of this.parts) {
      for (let i = 0; i < part.coordinates.length - 1; i++) {
        const dist = pointToSegmentDistance(
          coordinate,
          part.coordinates[i],
          part.coordinates[i + 1],
        );
        if (dist <= toleranceMeters) {
          matchingParts.push(partId);
          break;
        }
      }
    }

    return matchingParts;
  }
}

/**
 * Get a database client from Pool or Client
 */
async function getClient(dbClient: Client | Pool): Promise<Client | PoolClient> {
  if ("totalCount" in dbClient) {
    return await (dbClient as Pool).connect();
  }
  return dbClient as Client;
}

/**
 * Release client if it was obtained from a Pool
 */
function releaseClient(original: Client | Pool, client: Client | PoolClient): void {
  if ("totalCount" in original && "release" in client) {
    client.release();
  }
}
