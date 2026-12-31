// Brief 7a-1, the owner's retagging: a word marked as folklore stays fantastic wherever a list is built, the mixes' short lists included; the new folklore words are no real or famous
// fictional name; and no real animal stays folklore in streets, inns, buildings or monuments.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import NORTH5A from "../../../scripts/tables/source/north5a.json";
import NORTH5B from "../../../scripts/tables/source/north5b.json";
import { containsRealGroup, FICTION_NAMES, isRealGroup, isRealPlace } from "../src/realPlaces";
import { animalEras, ANIMALS, ORDINARY, REAL } from "../../../scripts/style7a/retag.mjs";
import { FOLKLORE_5A, FOLKLORE_5B } from "../../../scripts/style7a/folklore.mjs";

type Entry = { w: string; c?: string[]; sty?: string[] };
const pools = (data: unknown): [string, Entry[]][] => Object.entries((data as { vocab: { pools: Record<string, { entries: Entry[] }> } }).vocab.pools).map(([k, v]) => [k, v.entries]);
const MARKED = new Set(
  ["scripts/north5b/content-a.mjs", "scripts/north5b/content-b.mjs", ...["6a", "6b", "6c", "6d"].map((b) => `scripts/tier${b}/north5b-content.mjs`)]
    .flatMap((f) => [...readFileSync(f, "utf8").matchAll(/(?<=[|"])([^|"\n]+)!(?=[|"])/g)].map((m) => m[1])),
);

test("a marked folklore word is fantastic everywhere, so none reaches a mix's realistic output", () => {
  assert.ok(MARKED.size > 200, `${MARKED.size} marked words`);
  const bad: string[] = [];
  // Another culture may use the same words for a real thing (a Dutch "Hidden Church"), so the rule is read for the mixes.
  const MIXES = ["celtic", "iberian", "greek-byzantine", "steppe", "arabic-persian"];
  for (const [pool, entries] of pools(NORTH5B)) for (const e of entries) if (MARKED.has(e.w) && !e.sty && e.c?.some((c) => MIXES.includes(c))) bad.push(`${pool} ${e.c}: ${e.w}`);
  // The 5a lists carry their marks as flags: a mix may not hold as realistic a word that is fantastic in the same list for anyone.
  for (const [pool, entries] of pools(NORTH5A)) {
    const fantastic = new Set(entries.filter((e) => e.sty).map((e) => e.w));
    for (const e of entries) if (!e.sty && fantastic.has(e.w) && e.c?.some((c) => ["celtic", "iberian", "greek-byzantine", "steppe", "arabic-persian"].includes(c))) bad.push(`${pool} ${e.c}: ${e.w}`);
  }
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length} folklore words reach realistic output`);
});

test("ordinary words and real animals are not fantastic, and a removed real name is gone", () => {
  for (const [pool, entries] of pools(NORTH5B)) for (const e of entries) assert.ok(!(e.sty && (ANIMALS.has(e.w) || ORDINARY.has(e.w))), `${pool}: ${e.w}`);
  // §: real animals are ordinary in every module, landscape, routes and sacred places included.
  for (const [pool, entries] of [...pools(NORTH5A), ...pools(NORTH5B)]) for (const e of entries) assert.ok(!(e.sty && animalEras(e.w)), `${pool}: ${e.w}`);
  for (const w of ["Wolf Peak", "Fox Hill", "Raven's Road", "Jaguar Warrior Bay"]) assert.ok(animalEras(w), w);
  for (const w of ["Fox Spirit Peak", "Serpent King", "Wolf Mother", "Sea Serpent Bay", "Wind Horse", "Blue Wolf", "Grey Wolf", "Nine-Tailed Fox"]) assert.ok(!animalEras(w), w);
  for (const [pool, entries] of [...pools(NORTH5A), ...pools(NORTH5B)]) for (const e of entries) assert.ok(!REAL.has(e.w), `${pool}: ${e.w}`);
});

test("the new folklore words are marked, fantastic in the tables, and no real or fictional name", () => {
  const fiction = new Set(FICTION_NAMES.map((n) => n.toLowerCase()));
  for (const [table, data] of [[FOLKLORE_5A, NORTH5A], [FOLKLORE_5B, NORTH5B]] as const) {
    const byPool = new Map(pools(data));
    for (const [pool, byCulture] of Object.entries(table as Record<string, Record<string, string[]>>)) for (const [culture, words] of Object.entries(byCulture)) for (const marked of words) {
      assert.ok(marked.endsWith("!"), marked);
      const w = marked.slice(0, -1);
      assert.ok(byPool.get(pool)!.some((e) => e.w === w && e.sty && e.c?.includes(culture)), `${pool} ${culture}: ${w}`);
      assert.ok(!isRealGroup(w) && !containsRealGroup(w) && !isRealPlace(w) && !fiction.has(w.toLowerCase()), w);
    }
  }
});
