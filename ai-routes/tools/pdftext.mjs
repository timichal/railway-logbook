// Rough PDF text: node pdftext.mjs file.pdf   (Flate streams, ToUnicode maps, object streams)
import fs from "node:fs";
import zlib from "node:zlib";

const b = fs.readFileSync(process.argv[2]),
  s = b.toString("latin1"),
  obj = new Map();
const inflate = (x) => {
  try {
    return zlib.inflateSync(x, { finishFlush: zlib.constants.Z_SYNC_FLUSH }).toString("latin1");
  } catch {
    return "";
  }
};
for (const m of s.matchAll(/(\d+) 0 obj([\s\S]*?)endobj/g)) {
  const i = m[2].indexOf("stream"),
    h = i < 0 ? m[2] : m[2].slice(0, i);
  let d = "";
  if (i >= 0) {
    const st = m.index + m[0].indexOf("stream") + 6 + (m[2][i + 6] === "\r" ? 2 : 1),
      e = s.indexOf("endstream", st);
    d = /FlateDecode/.test(h) ? inflate(b.subarray(st, e)) : s.slice(st, e);
  }
  obj.set(+m[1], { h, d });
}
for (const o of [...obj.values()])
  if (/\/ObjStm/.test(o.h)) {
    const n = +/\/N (\d+)/.exec(o.h)[1],
      f = +/\/First (\d+)/.exec(o.h)[1],
      p = o.d.slice(0, f).trim().split(/\s+/).map(Number);
    for (let i = 0; i < n; i++)
      if (!obj.has(p[2 * i]))
        obj.set(p[2 * i], {
          h: o.d.slice(f + p[2 * i + 1], i + 1 < n ? f + p[2 * i + 3] : undefined),
          d: "",
        });
  }
const u = (h) =>
  h
    .match(/.{4}/g)
    .map((x) => String.fromCharCode(parseInt(x, 16)))
    .join("");
const cmap = (t) => {
  const m = new Map();
  for (const q of t.matchAll(/beginbfchar([\s\S]*?)endbfchar/g))
    for (const l of q[1].matchAll(/<(\w+)>\s*<(\w+)>/g)) m.set(parseInt(l[1], 16), u(l[2]));
  for (const q of t.matchAll(/beginbfrange([\s\S]*?)endbfrange/g)) {
    for (const l of q[1].matchAll(/<(\w+)>\s*<(\w+)>\s*<(\w+)>/g))
      for (
        let a = parseInt(l[1], 16), z = parseInt(l[2], 16), c = parseInt(l[3], 16), i = 0;
        a + i <= z;
        i++
      )
        m.set(a + i, String.fromCharCode(c + i));
    for (const l of q[1].matchAll(/<(\w+)>\s*<\w+>\s*\[([^\]]*)\]/g))
      [...l[2].matchAll(/<(\w+)>/g)].forEach((x, i) => m.set(parseInt(l[1], 16) + i, u(x[1])));
  }
  return m;
};
const deref = (h, k) => {
  const r = new RegExp("/" + k + "\\s*(\\d+) 0 R").exec(h);
  if (r) return obj.get(+r[1])?.h || "";
  const i = h.indexOf("/" + k);
  if (i < 0) return "";
  let d = 0,
    j = h.indexOf("<<", i);
  const a = j;
  for (; j < h.length; j++) {
    if (h.startsWith("<<", j)) {
      d++;
      j++;
    } else if (h.startsWith(">>", j)) {
      d--;
      j++;
      if (!d) break;
    }
  }
  return h.slice(a, j + 1);
};
let pg = 0;
for (const o of obj.values()) {
  if (!/\/Type\s*\/Page\b/.test(o.h)) continue;
  console.log(`\n--- page ${++pg}`);
  const F = {};
  for (const m of deref(deref(o.h, "Resources") || o.h, "Font").matchAll(
    /\/([\w+.-]+)\s+(\d+) 0 R/g,
  )) {
    const f = obj.get(+m[2])?.h || "",
      t = /ToUnicode (\d+)/.exec(f);
    F[m[1]] = { m: t ? cmap(obj.get(+t[1])?.d || "") : null, w: /Type0/.test(f) ? 2 : 1 };
  }
  let f,
    t = "",
    y = null;
  const dec = (x) => {
    const c = [...x].map((q) => q.charCodeAt(0));
    let r = "";
    for (let i = 0; i < c.length; i += f?.w || 1) {
      const k = f?.w === 2 ? c[i] * 256 + c[i + 1] : c[i];
      r += f?.m?.get(k) ?? (f?.w === 2 ? "" : String.fromCharCode(k));
    }
    return r;
  };
  const str = (x) =>
    x[0] === "<"
      ? dec(Buffer.from(x.slice(1, -1).replace(/\s/g, ""), "hex").toString("latin1"))
      : dec(
          x
            .slice(1, -1)
            .replace(/\\(\d{1,3}|.)/g, (_, e) =>
              /^\d/.test(e)
                ? String.fromCharCode(parseInt(e, 8))
                : ({ n: "\n", r: "\r", t: "\t" }[e] ?? e),
            ),
        );
  const C = /\/Contents\s*(\[[^\]]*\]|\d+ 0 R)/.exec(o.h)?.[1] || "";
  const c = [...C.matchAll(/(\d+) 0 R/g)].map((m) => obj.get(+m[1])?.d || "").join("\n");
  for (const m of c.matchAll(
    /\/([\w+.-]+)\s+[\d.]+\s+Tf|(\[(?:\((?:\\.|[^\\)])*\)|<[^>]*>|[^\]])*\])\s*TJ|(\((?:\\.|[^\\)])*\)|<[0-9A-Fa-f\s]+>)\s*Tj|([-\d.]+)\s+([-\d.]+)\s+T[dD]|[-\d.]+\s+[-\d.]+\s+[-\d.]+\s+[-\d.]+\s+([-\d.]+)\s+([-\d.]+)\s+Tm|T\*/g,
  )) {
    if (m[1]) f = F[m[1]];
    else if (m[2])
      for (const p of m[2].matchAll(/\((?:\\.|[^\\)])*\)|<[^>]*>|-?[\d.]+/g))
        t += /^[(<]/.test(p[0]) ? str(p[0]) : +p[0] < -200 ? " " : "";
    else if (m[3]) t += str(m[3]);
    else if (m[4] !== undefined) t += +m[5] ? "\n" : " ";
    else if (m[6] !== undefined) {
      t += y !== null && Math.abs(y - m[7]) < 2 ? " " : "\n";
      y = +m[7];
    } else t += "\n";
  }
  console.log(t.replace(/ +/g, " ").replace(/\n\s*\n+/g, "\n"));
}
