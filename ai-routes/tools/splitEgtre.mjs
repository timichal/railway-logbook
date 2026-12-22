// node ai-routes/tools/splitEgtre.mjs: splits every MediaWiki export (*.xml) in ai-routes/data/egtre into pages/<title>.wiki and
// writes index.tsv. A page in several exports is taken from its newest revision.
import fs from "node:fs";
import { fileURLToPath } from "node:url";

const dir = fileURLToPath(new URL("../data/egtre/", import.meta.url));
const un = (s) =>
  s
    .replace(/&lt;/g, "<")
    .replace(/&gt;/g, ">")
    .replace(/&quot;/g, '"')
    .replace(/&#0?39;/g, "'")
    .replace(/&amp;/g, "&");
const pages = new Map();
for (const xml of fs.readdirSync(dir).filter((f) => f.endsWith(".xml"))) {
  for (const [, p] of fs.readFileSync(dir + xml, "utf8").matchAll(/<page>([\s\S]*?)<\/page>/g)) {
    const title = un(/<title>([^<]*)/.exec(p)[1]),
      stamp = /<timestamp>([^<]*)/.exec(p)[1];
    if (pages.has(title) && pages.get(title).stamp >= stamp) continue;
    pages.set(title, { stamp, text: un(/<text[^>]*>([\s\S]*?)<\/text>/.exec(p)?.[1] ?? "") });
  }
}
fs.mkdirSync(dir + "pages", { recursive: true });
const rows = [];
for (const [title, { stamp, text }] of pages) {
  const name = title.replace(" - Lines with Obscure or Sparse passenger services", ""),
    date = stamp.slice(0, 10);
  const url = "https://www.egtre.info/wiki/" + encodeURI(title.replace(/ /g, "_"));
  fs.writeFileSync(
    `${dir}pages/${name.replace(/[/:]/g, "_")}.wiki`,
    `<!-- ${url} | last edited ${date} -->\n${text}\n`,
  );
  rows.push([name, date, text.length, (text.match(/^=+[^=].*=+\s*$/gm) ?? []).length]);
}
fs.writeFileSync(
  dir + "index.tsv",
  "page\tlast_edited\tchars\tsections\n" +
    rows
      .sort()
      .map((r) => r.join("\t"))
      .join("\n") +
    "\n",
);
console.log(rows.length, "pages");
