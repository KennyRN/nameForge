// The owner's retagging in the tables no generator writes (settlement-vocab.json) and the real names it takes out (real-places.json). Idempotent.
import { readFileSync, writeFileSync } from "node:fs";
import { REAL } from "./retag.mjs";
import { dataPath } from "../tables/source/index.mjs";

const edit = (file, change) => {
  const url = new URL(`../../${dataPath(file)}`, import.meta.url);
  const next = change(readFileSync(url, "utf8"));
  JSON.parse(next);
  writeFileSync(url, next);
};
// Edited as text, so the file keeps its layout.
edit("settlement-vocab.json", (text) =>
  text
    .replace('{"w": "Dungeon", "h": true}', '{"w": "Dungeon", "e": ["MD", "EM"]}')
    .replace('{"w": "Oubliette", "h": true}', '{"w": "Oubliette", "e": ["MD", "EM"]}')
    .replace('{"w": "Comet", "h": true},', '{"w": "Comet"},'),
);
edit("real-places.json", (text) => {
  const have = new Set(JSON.parse(text).groups);
  const add = [...REAL].filter((n) => !have.has(n));
  return add.length === 0 ? text : text.replace(' "groups": [\n', ` "groups": [\n${add.map((n) => `  ${JSON.stringify(n)},\n`).join("")}`);
});
console.log("hand tables retagged");
