import { buildShapes } from "./shapes/build.mjs";
import { buildPoolWords } from "./words/pools.mjs";
import { OTHER_SOURCES } from "./words/others.mjs";
import { readJson } from "./lib.mjs";
const shapes = buildShapes().rows;
const words = [...buildPoolWords().rows, ...Object.values(OTHER_SOURCES).flatMap((s) => s.rows())];
const census = (rows, keys) => { const out = {}; for (const r of rows) for (const k of keys) for (const v of [].concat(r[k] ?? [])) if (typeof v === "string") (out[k] ??= new Set()).add(v); return out; };
const keysOf = (rows) => { const s = {}; for (const r of rows) for (const k of Object.keys(r)) s[k] = (s[k] ?? 0) + 1; return s; };
console.log("SHAPE keys", JSON.stringify(keysOf(shapes)));
console.log("WORD keys", JSON.stringify(keysOf(words)));
const lens = readJson("packages/core/src/data/lens.json");
const canon = {
  e: new Set(lens.eras.map((e) => e.code)), sty: new Set(lens.styles.map((s) => s.key)), t: new Set(lens.tones.map((t) => t.key)),
};
const cult = new Set(["general", ...lens.cultures.flatMap((c) => [c.key, ...(c.keys ?? [])]), ...Object.keys(lens.cultureGroups), ...Object.keys(lens.legacy ?? {}), ...Object.keys(lens.mappings ?? {})]);
for (const [name, rows] of [["shapes", shapes], ["words", words]]) {
  const c = census(rows, ["e", "sty", "t", "c", "sc", "th", "g", "v", "k", "s", "fn"]);
  for (const k of Object.keys(c)) {
    const all = [...c[k]];
    if (canon[k]) console.log(name, k, "not canonical:", all.filter((v) => !canon[k].has(v)).join(","));
    else if (k === "c") console.log(name, "c not in lens:", all.map((v) => v.replace(/^!/, "")).filter((v) => !cult.has(v)).join(","));
    else console.log(name, k, all.slice(0, 40).join(","));
  }
}
