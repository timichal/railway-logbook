// node ai-routes/tools/shortTrips.mjs <gtfs dir>
//
// Gives the trips of a joined feed short ids, "<n>:t1" and so on, where <n> is the number of the feed
// they came from, so that appendFeed.mjs still finds them. SNCF's ids are over 100 characters long and
// stand in every line of stop_times.txt, which without this is over what GitHub takes. The number of a
// French train is in trip_headsign, so nothing is lost. Running it again changes nothing.
import fs from "node:fs";

const [dir] = process.argv.slice(2);
if (!dir) throw new Error("shortTrips.mjs <gtfs dir>");

const read = (file) => fs.readFileSync(`${dir}/${file}`, "utf8").trim().split("\n");
// Only the fields up to the id are split, and none of them may be quoted with a comma inside
const at = (head, file) => {
  const i = head.split(",").indexOf("trip_id");
  if (i < 0) throw new Error(`no trip_id in ${file}`);
  return i;
};
const rename = (file, name) => {
  const [head, ...lines] = read(file);
  const i = at(head, file);
  return [
    head,
    ...lines.map((line) => {
      const values = line.split(",");
      if (values.slice(0, i + 1).some((v) => v.startsWith('"') && !v.endsWith('"')))
        throw new Error(`a comma inside quotes before the trip's id: ${line}`);
      values[i] = name(values[i].replaceAll('"', ""));
      return values.join(",");
    }),
  ];
};

const ids = new Map();
const last = new Map();
const [head, ...trips] = read("trips.txt");
const old = trips.map((line) => line.split(",")[at(head, "trips.txt")].replaceAll('"', ""));
for (const id of old) {
  const [, n, k] = id.match(/^(\d+):t(\d+)$/) ?? [];
  if (!n) continue;
  ids.set(id, id);
  last.set(n, Math.max(last.get(n) ?? 0, +k));
}
for (const id of old) {
  if (ids.has(id)) continue;
  const n = id.match(/^(\d+):/)?.[1];
  if (!n) throw new Error(`${id} has no number of a feed before it`);
  last.set(n, (last.get(n) ?? 0) + 1);
  ids.set(id, `${n}:t${last.get(n)}`);
}
const name = (id) => {
  if (!ids.has(id)) throw new Error(`${id} is in stop_times.txt but not in trips.txt`);
  return ids.get(id);
};
const files = ["trips.txt", "stop_times.txt"].map((file) => [file, rename(file, name)]);
for (const [file, lines] of files) fs.writeFileSync(`${dir}/${file}`, `${lines.join("\n")}\n`);
console.log(`${ids.size} trips, ${files[1][1].length - 1} stops`);
