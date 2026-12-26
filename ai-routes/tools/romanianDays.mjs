// node ai-routes/tools/romanianDays.mjs <gtfs dir> <timetable.xml> [<timetable.xml> …] [--write]
//
// Romania's feed puts the weekdays of a train two days too early: Monday to Friday comes out as
// Saturday to Wednesday. This makes its calendar_dates.txt again from the official timetables on
// data.gov.ro ("Mers tren - …", one XML for each operator), where "Zile" is a mask: 1 is Monday,
// 64 is Sunday, and the bits above say nothing about weekdays.
// Trains without any weekday run only when works close a line, on dates nobody publishes: they get
// no days at all. Without --write it only says what would change.
import fs from "node:fs";

const args = process.argv.slice(2),
  write = args.includes("--write"),
  [dir, ...xmls] = args.filter((a) => a !== "--write");
if (!xmls.length)
  throw new Error("romanianDays.mjs <gtfs dir> <timetable.xml> [<timetable.xml> …] [--write]");

const attribute = (tag, name) => tag.match(new RegExp(`\\b${name}="([^"]*)"`))?.[1];
const time = (day) => Date.UTC(+day.slice(0, 4), +day.slice(4, 6) - 1, +day.slice(6));

/** Every train's days, by its number */
const official = new Map();
for (const xml of xmls)
  for (const [train] of fs.readFileSync(xml, "utf8").matchAll(/<Tren [\s\S]*?<\/Tren>/g)) {
    const number = attribute(train, "Numar");
    if (official.has(number)) throw new Error(`train ${number} is in the timetables twice`);
    const days = new Set();
    for (const [entry] of train.matchAll(/<CalendarTren [^>]*>/g)) {
      if (attribute(entry, "Tip") !== "Da") throw new Error(`train ${number}: ${entry}`);
      const mask = +attribute(entry, "Zile");
      for (
        let t = time(attribute(entry, "DeLa"));
        t <= time(attribute(entry, "PinaLa"));
        t += 864e5
      )
        if (mask & (1 << ((new Date(t).getUTCDay() + 6) % 7)))
          days.add(new Date(t).toISOString().slice(0, 10).replaceAll("-", ""));
    }
    official.set(number, days);
  }

const file = `${dir}/calendar_dates.txt`,
  [head, ...lines] = fs.readFileSync(file, "utf8").split(/\r?\n/).filter(Boolean),
  feed = new Map();
for (const line of lines) {
  const [service, date, type] = line.replaceAll('"', "").split(",");
  if (type !== "1") throw new Error(`unexpected line: ${line}`);
  if (!feed.has(service)) feed.set(service, new Set());
  feed.get(service).add(date);
}
const out = [head],
  count = { same: 0, corrected: 0 },
  unknown = [],
  noDays = [];
for (const [service, days] of feed) {
  const number = service.split("-").at(-1),
    right = official.get(number);
  if (!right) unknown.push(number);
  else if (!right.size) noDays.push(number);
  const use = right ?? days;
  if (use.size === days.size && [...use].every((d) => days.has(d))) count.same++;
  else count.corrected++;
  for (const date of [...use].sort()) out.push(`"${service}","${date}","1"`);
}
console.log(count, "left as they were, not in the timetables:", unknown.join() || "none");
console.log("no days left, no weekday in the timetable:", noDays.join() || "none");
if (write) fs.writeFileSync(file, `${out.join("\n")}\n`);
