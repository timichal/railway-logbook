/** The notes on a route: how the AI note is put together, and what of NOTES_STYLE.md a script can check. */

const WORDING =
  /—|–|\bfeed\b|\btool\b|\bpath\b|\btags?\b|terminators?|do(es)? not change|judgement|notably|serves? as|\bthin\b|\bpairs?\b|both directions|\bnot \w+ but\b|\b(it is|they are) run by\b|\bit is the\b|;/i;
const FIELD = /^(Ends|Type|Tags|Trains|Unsure|Recheck|Confidence|Track): /;

const MONTH =
  "(?:January|February|March|April|May|June|July|August|September|October|November|December)";
/** Where a small number stays a digit: dates ("1 to 3 May", "1 and 17 May"), measures and names. */
const DIGITS_STAY = new RegExp(
  `\\b\\d+(?:(?:, | and | to )\\d+)* ${MONTH}\\b|\\b\\d+(?:\\.\\d+)? (?:km|m|cm|mm)\\b|\\b(?:line|platform|tunnel)s? \\d+\\b`,
  "gi",
);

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
  const digit = /(?<![\d:.,])\b[1-9]\b(?![:.,]?\d)[^.]{0,15}/.exec(user.replace(DIGITS_STAY, ""));
  if (digit) say(`user: "${digit[0]}", one to nine in words`);
  if (/\bten\b/.test(user)) say("user: ten in words, digits from 10 on");
  // How often is told by level: the counts are in the AI note
  const count =
    /(?:\d+|\b(?:three|four|five|six|seven|eight|nine)) (?:[a-z-]+ )*trains? (?:a day|an hour)/i.exec(
      user,
    );
  if (count) say(`user: "${count[0]}", give the level`);
  if (/(a day|an hour) each way/.test(user)) say('user: "each way" goes without saying');
  if (/frequent/i.test(user)) say('user: "frequent", give the level');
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
