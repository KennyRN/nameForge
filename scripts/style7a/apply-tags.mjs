// Batch 7a-1 Part C: puts the sorting table's style tags into the data: every `"h": true` becomes `"sty": [...]`, by the rules of rules.mjs. Edited as text, so each file keeps
// its layout. Idempotent; the generators that write these files run it last.
import { readFileSync, readdirSync, writeFileSync } from "node:fs";
import { sort } from "./rules.mjs";

const DATA = new URL("../../src/data/", import.meta.url);
let total = 0;
for (const f of readdirSync(DATA).filter((f) => f.endsWith(".json")).sort()) {
  const url = new URL(f, DATA);
  const text = readFileSync(url, "utf8");
  const found = [];
  const walk = (o) => {
    if (!o || typeof o !== "object") return;
    for (const [k, v] of Object.entries(o)) {
      if (k === "h" && v === true) found.push(spaceShapes.has(o) ? ["space-opera"] : sort(o).tags);
      else walk(v);
    }
  };
  const data = JSON.parse(text);
  // The owner's decision, batch 7a-1: stars and space has only future eras, so its fantastic shapes are space opera's.
  const spaceShapes = new Set(f === "places.json" ? Object.values(data.shapes.starsSpace).flat() : []);
  walk(data);
  if (found.length === 0) continue;
  const gap = /"h": true/.test(text) ? " " : "";
  let i = 0;
  const next = text.replace(/"h":\s*true/g, () => `"sty":${gap}[${found[i++].map((t) => JSON.stringify(t)).join(`,${gap}`)}]`);
  if (i !== found.length) throw new Error(`${f}: ${i} marks in the text, ${found.length} in the data`);
  JSON.parse(next);
  writeFileSync(url, next);
  total += i;
}
console.log(total, "entries tagged");
