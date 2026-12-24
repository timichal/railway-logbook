/**
 * What to correct in OSM for the routes marked "OSM error", as `lab osm` prints it. It only
 * reads OSM. **Nothing here may ever write to it**: OSM lets no AI edit its database without
 * the procedure for automated edits, so the admin checks each correction and saves it in the
 * editor, on their own account.
 *
 *   lab osm [<text>|<way id>] ["comment"]   the ways named in the AI notes of those routes
 *
 * <text> is found in a route's stations or its AI note, a way id needs no route. The comment
 * goes into the editor link, for the changeset.
 */
import type { Pool } from "pg";

type Tags = Record<string, string>;
interface Way {
  id: number;
  version: number;
  timestamp: string;
  changeset: number;
  visible?: boolean;
  nodes?: number[];
  tags?: Tags;
}

const API = "https://api.openstreetmap.org/api/0.6";
const IN_USE = new Set(["rail", "narrow_gauge", "light_rail"]);
const inUse = (tags: Tags | undefined) => IN_USE.has(tags?.railway ?? "");
/** Tags that only say the track isn't there yet, and go once it is. */
const LIFECYCLE = /^(construction|proposed|opening_date|construction:.*|proposed:.*)$/;
/** What a piece of track has in common with the next one, as a rule. */
const SHARED = [
  "railway",
  "usage",
  "service",
  "ref",
  "operator",
  "operator:short",
  "electrified",
  "voltage",
  "frequency",
  "gauge",
  "maxspeed",
  "railway:track_ref",
  "railway:track_class",
  "workrules",
];

/** Null where OSM has no such thing (any more). */
async function read(path: string): Promise<any> {
  const answer = await fetch(API + path, {
    headers: { "User-Agent": "read-only-osm-check/1.0" },
    signal: AbortSignal.timeout(30_000),
  });
  if (answer.status === 404 || answer.status === 410) return null;
  if (!answer.ok) throw new Error(`OSM answered ${answer.status} to ${path}`);
  return answer.json();
}

export interface Correction {
  set: Tags;
  remove: string[];
  /** Tags whose value changed since the track was last in use: [key, then, now]. */
  changed: [string, string, string][];
}

/**
 * The tags that make `now` a track in use again. `before` is the way when it last was one:
 * what was dropped since comes back, and what was changed is left as it is, to be checked.
 * Without `before` the track is new, and its `construction:` tags say what it will be.
 */
export function correction(now: Tags, before: Tags | null): Correction {
  const set: Tags = {};
  const changed: Correction["changed"] = [];
  const remove = Object.keys(now).filter((key) => LIFECYCLE.test(key));
  if (before) {
    set.railway = before.railway;
    for (const [key, value] of Object.entries(before)) {
      if (LIFECYCLE.test(key) || key === "railway") continue;
      if (!(key in now)) set[key] = value;
      else if (now[key] !== value) changed.push([key, value, now[key]]);
    }
  } else {
    for (const key of remove) {
      const planned = /^(?:construction|proposed):(.+)$/.exec(key)?.[1];
      if (planned && !(planned in now)) set[planned] = now[key];
    }
    const planned = [
      now.construction,
      now["construction:railway"],
      now.proposed,
      now["proposed:railway"],
    ];
    set.railway = planned.find((value) => IN_USE.has(value ?? "")) ?? "rail";
  }
  return { set, remove, changed };
}

/** The live tracks that go on from each end of a way. */
async function neighbours(way: Way): Promise<Way[][]> {
  const ends = [way.nodes?.[0], way.nodes?.at(-1)];
  return Promise.all(
    ends.map(async (node) => {
      const ways: Way[] = (await read(`/node/${node}/ways.json`))?.elements ?? [];
      return ways.filter((other) => other.id !== way.id && inUse(other.tags));
    }),
  );
}

async function describe(id: string, comment: string | undefined): Promise<string> {
  const out = [`\nhttps://www.openstreetmap.org/way/${id}`];
  const versions: Way[] | undefined = (await read(`/way/${id}/history.json`))?.elements;
  const now = versions?.at(-1);
  if (!versions || !now) return [...out, "  no such way"].join("\n");
  if (now.visible === false) {
    out.push(`  deleted on ${now.timestamp.slice(0, 10)}, changeset ${now.changeset}`);
    return out.join("\n");
  }
  const tags = now.tags ?? {};
  if (inUse(tags)) {
    out.push(
      `  railway=${tags.railway} since version ${now.version} or before: corrected. Bring new map data, then re-pick the route.`,
    );
    return out.join("\n");
  }

  const at = versions.findLastIndex((version) => inUse(version.tags));
  const before = at < 0 ? null : versions[at];
  // The edit that took it out of use, or the one that drew it
  const edit = versions[at + 1];
  const [changeset, ends] = await Promise.all([
    read(`/changeset/${edit.changeset}.json`),
    neighbours(now),
  ]);
  const said: Tags = changeset?.changeset?.tags ?? {};
  out.push(
    `  railway=${tags.railway ?? "(none)"} since ${edit.timestamp.slice(0, 10)}, last edited ${now.timestamp.slice(0, 10)}`,
    `  changeset https://www.openstreetmap.org/changeset/${edit.changeset}: ${said.comment ?? "(no comment)"}`,
  );
  if (said.source) out.push(`  its source: ${said.source}`);
  if (!before)
    out.push("  NEW TRACK, never in use in OSM: only once a source says that trains use it");
  if (before && `${before.nodes}` !== `${now.nodes}`)
    out.push("  its line was changed since it was in use: check where it runs");

  const { set, remove, changed } = correction(tags, before?.tags ?? null);
  out.push("  set:");
  for (const [key, value] of Object.entries(set))
    out.push(`    ${key}=${value}${key in tags ? `   (now ${tags[key]})` : ""}`);
  if (remove.length) out.push("  remove:", ...remove.map((key) => `    ${key}=${tags[key]}`));
  if (changed.length)
    out.push(
      "  changed since it was in use, check:",
      ...changed.map(([key, then, value]) => `    ${key}: was ${then}, now ${value}`),
    );

  const fixed: Tags = { ...tags, ...set };
  for (const key of remove) delete fixed[key];
  for (const [i, ways] of ends.entries()) {
    const end = i === 0 ? "first" : "last";
    if (!ways.length) {
      out.push(`  NO LIVE TRACK at its ${end} end: correcting this way alone doesn't join it`);
      continue;
    }
    // A siding that parts there says little of a main track, where that goes on too
    const alike = ways.filter((other) => other.tags?.service === fixed.service);
    for (const other of alike.length ? alike : ways) {
      const differs = SHARED.filter((key) => (other.tags?.[key] ?? "") !== (fixed[key] ?? ""));
      const list = differs.map(
        (key) => `${key} ${other.tags?.[key] ?? "(none)"}, here ${fixed[key] ?? "(none)"}`,
      );
      out.push(
        `  goes on at its ${end} end as way ${other.id}: ${list.length ? list.join("; ") : "same tags"}`,
      );
    }
  }
  const link = new URLSearchParams(comment ? { comment } : {});
  out.push(
    `  edit: https://www.openstreetmap.org/edit?editor=id&way=${id}${comment ? `#${link}` : ""}`,
  );
  return out.join("\n");
}

export async function showOsmErrors(pool: Pool, what = "", comment?: string): Promise<void> {
  if (/^\d+$/.test(what)) {
    console.log(await describe(what, comment));
    return;
  }
  const { rows } = await pool.query<{ route: string; ai_note: string | null }>(
    `SELECT from_station || ' - ' || to_station AS route, ai_note FROM railway_routes
     WHERE osm_error AND position(search_key($1) IN search_key(concat_ws(' ', from_station, to_station, ai_note))) > 0
     ORDER BY from_station, to_station`,
    [what],
  );
  if (!rows.length) console.log("(none)");
  for (const { route, ai_note } of rows) {
    const note = (ai_note ?? "").split(/^Sources:/m)[0];
    console.log(`\n=== ${route}\n${/^Unsure: .*/m.exec(note)?.[0] ?? ""}`);
    const ways = [...note.matchAll(/openstreetmap\.org\/way\/(\d+)/g)].map((match) => match[1]);
    if (!ways.length) console.log("No OSM way in its AI note.");
    for (const way of new Set(ways)) console.log(await describe(way, comment));
  }
}
