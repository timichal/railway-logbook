/** The notes on a route: how the AI note is put together, and what of NOTES_STYLE.md a script can check. */

const WORDING =
  /—|–|\bfeed\b|\btool\b|\bpath\b|\btags?\b|terminators?|do(es)? not change|judgement|notably|serves? as|\bthin\b|\bpairs?\b|both directions|\bnot \w+ but\b|;/i;
const FIELD = /^(Ends|Type|Tags|Unsure|Recheck|Confidence|Track): /;

/** The stored AI note: that its track is incomplete, the fields, the confidence, then the sources. */
export function aiNote({ ai_note, under_repair, osm_error, confidence, sources }) {
  const head = [
    under_repair || osm_error ? "Track: missing in OSM, so part of the line is made up." : "",
    ai_note?.trim(),
    `Confidence: ${confidence}.`,
  ];
  const list = sources.map(({ ref, date, says }) => `- ${ref}${date ? ` (${date})` : ""}: ${says}`);
  return `${head.filter(Boolean).join("\n")}\n\nSources:\n${list.join("\n")}`;
}

/** What is wrong with a route's notes, as a list of remarks. */
export function checkNotes(user, ai) {
  const found = [];
  const say = (remark) => found.push(remark);
  if (!user) return ["no user note"];
  if (WORDING.test(user)) say(`user: ${WORDING.exec(user)[0]}`);
  if (!/[^.\s]\.$/.test(user)) say("user: no full stop at the end");
  if (user.split(". ").length > 3) say("user: more than three sentences");
  if (/\b(two|three|four|five|six|seven|eight|nine|ten)\b/.test(user.replace(/two routes/, ""))) {
    say("user: number in words");
  }
  for (const [, count] of user.matchAll(/(\d+)(?: trains)? a day/g)) {
    if (+count > 15) say(`user: ${count} a day, say trains an hour`);
  }
  if (/frequent/i.test(user)) say('user: "frequent", give trains an hour');
  for (const line of (ai ?? "")
    .split(/^Sources:\s*$/m)[0]
    .split("\n")
    .filter(Boolean)) {
    if (!FIELD.test(line)) say(`AI note: field in ${line}`);
    if (!/[^.\s]\.$/.test(line)) say(`AI note: no full stop at the end of ${line}`);
    if (/—|–|do(es)? not change|judgement|;/.test(line)) say(`AI note: wording in ${line}`);
  }
  return found;
}
