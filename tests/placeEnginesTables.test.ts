// Single tables brief milestone 2: the place engines (and the readers beside them) get their shapes, words and region rows from the tables, through
// src/tableData.ts, and no longer import the old place data files. An old file may still be imported where a milestone 3 module reads it (listed below).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Milestone 3, step 3B adds the urban files and north5b.json; 3C the settlement files; 3D the borrowed grammars (place-shapes, colonial-shapes, name-words) and place-shape-words.
const OLD_PLACE_FILES = ["wilds", "waters", "places", "north5a", "route-names", "settlement-vocab", "street-names", "inn-names", "building-names", "monument-names", "north5b", "deity-names", "biomes", "tier6a", "tier6b", "tier6c", "tier6d", "settlement-names", "world-place-names", "inn-signs", "place-shapes", "colonial-shapes", "name-words", "place-shape-words"];
const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".ts") ? [p] : []; });

test("no source file imports an old place data file directly", () => {
  const re = new RegExp(`from\\s+["'][^"']*data/(${OLD_PLACE_FILES.join("|")})\\.json["']`);
  const found = walk("src").filter((f) => re.test(readFileSync(f, "utf8")));
  assert.deepEqual(found, []);
});

test("the table loader is what the place engines import", () => {
  for (const f of ["src/wilds/engine.ts", "src/waters/engine.ts", "src/routes/engine.ts", "src/northData.ts", "src/settlement/vocab.ts", "src/streets/engine.ts", "src/inns/engine.ts", "src/buildings/engine.ts", "src/monuments/engine.ts", "src/northData5b.ts", "src/deities/engine.ts", "src/biomes.ts", "src/tier6aData.ts", "src/settlement/data.ts", "src/world/engine.ts", "src/placeShapes.ts", "src/colonialShapes.ts", "src/names/engine.ts", "src/names/coverage.ts", "src/places/coverage.ts", "src/world/coverage.ts"]) assert.match(readFileSync(f, "utf8"), /from\s+["'][^"']*tableData["']/, f);
});
