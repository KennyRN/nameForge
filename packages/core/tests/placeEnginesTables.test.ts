// Single tables brief milestone 2: the place engines (and the readers beside them) get their shapes, words and region rows from the tables, through
// packages/core/src/tableData.ts, and no longer import the old place data files. An old file may still be imported where a milestone 3 module reads it (listed below).
import { test } from "node:test";
import assert from "node:assert/strict";
import { readdirSync, readFileSync, statSync } from "node:fs";
import { join } from "node:path";

// Milestone 3, step 3B adds the urban files and north5b.json; 3C the settlement files; 3D the borrowed grammars (place-shapes, colonial-shapes, name-words) and place-shape-words.
const OLD_PLACE_FILES = ["wilds", "waters", "places", "north5a", "route-names", "settlement-vocab", "street-names", "inn-names", "building-names", "monument-names", "north5b", "deity-names", "biomes", "tier6a", "tier6b", "tier6c", "tier6d", "settlement-names", "world-place-names", "inn-signs", "place-shapes", "colonial-shapes", "name-words", "place-shape-words"];
const walk = (dir: string): string[] => readdirSync(dir).flatMap((f) => { const p = join(dir, f); return statSync(p).isDirectory() ? walk(p) : p.endsWith(".ts") ? [p] : []; });

test("no source file imports an old place data file directly", () => {
  const re = new RegExp(`from\\s+["'][^"']*data/(${OLD_PLACE_FILES.join("|")})\\.json["']`);
  const found = [...walk("src"), ...walk("packages/core/src")].filter((f) => re.test(readFileSync(f, "utf8")));
  assert.deepEqual(found, []);
});

test("the table loader is what the place engines import", () => {
  for (const f of ["packages/core/src/wilds/engine.ts", "packages/core/src/waters/engine.ts", "packages/core/src/routes/engine.ts", "packages/core/src/northData.ts", "packages/core/src/settlement/vocab.ts", "packages/core/src/streets/engine.ts", "packages/core/src/inns/engine.ts", "packages/core/src/buildings/engine.ts", "packages/core/src/monuments/engine.ts", "packages/core/src/northData5b.ts", "packages/core/src/deities/engine.ts", "packages/core/src/biomes.ts", "packages/core/src/tier6aData.ts", "packages/core/src/settlement/data.ts", "packages/core/src/world/engine.ts", "packages/core/src/placeShapes.ts", "packages/core/src/colonialShapes.ts", "packages/core/src/names/engine.ts", "packages/core/src/names/coverage.ts", "packages/core/src/places/coverage.ts", "packages/core/src/world/coverage.ts"]) assert.match(readFileSync(f, "utf8"), /from\s+["'][^"']*tableData["']/, f);
});
