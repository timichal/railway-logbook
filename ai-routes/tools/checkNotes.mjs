// node ai-routes/tools/checkNotes.mjs [CC …]: the notes in data/routes/<CC>.json against NOTES_STYLE.md, as far as a script can.
import fs from "node:fs";
import { checkNotes } from "./notes.mjs";

const dir = new URL("../data/routes/", import.meta.url);
const asked = process.argv.slice(2);
const files = asked.length
  ? asked.map((code) => `${code}.json`)
  : fs.readdirSync(dir).filter((name) => /^[A-Z]{2}\.json$/.test(name));
let count = 0;
for (const file of files) {
  for (const route of JSON.parse(fs.readFileSync(new URL(file, dir), "utf8"))) {
    // What the admin approved, as under repair too, is theirs to word
    if (route.state !== "entry") continue;
    for (const remark of checkNotes(route.note, route.ai_note)) {
      count++;
      console.log(`${file} ${route.from} - ${route.to}: ${remark}`);
    }
  }
}
console.log(count ? `${count} to fix` : "notes follow the style");
process.exitCode = count ? 1 : 0;
