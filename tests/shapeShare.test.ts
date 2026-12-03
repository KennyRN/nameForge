// Style tables brief §6.4 (batch 7a-2 Part C): over seeds 1 to 40 no single shape gives more than a fifth of a culture's names in any module. Held back: the place and urban modules
// of brief 8 §1.1 (`distinctness.styleHeld`, redone after that brief's milestone 5). The engines keep no record of the shape behind a name, so the shape is read from the output:
// the name with every word seen in under `minShare` of the culture's names masked, so that the frame words that remain are the shape. The count of cells over the limit per module
// is ratcheted in lens.json → `distinctness.shapeShare.over`.
import { test } from "node:test";
import assert from "node:assert/strict";
import lens from "../src/data/lens.json";
import { measureStates } from "./helpers/probeStates";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";

const D = (lens as unknown as { distinctness: { excludedModules: string[]; styleHeld: string[]; shapeShare: { limit: number; seeds: number; minShare: number; over: Record<string, number> } } }).distinctness;
const S = D.shapeShare;

export function shapeBreaches(): Record<string, string[]> {
  const seeds = Array.from({ length: S.seeds }, (_, i) => i + 1);
  const cultures = new Set<string>();
  for (const spec of probeSpecs()) probeOfferedCultures(spec).forEach((c) => cultures.add(c));
  const measured = measureStates([...cultures], seeds, [...D.excludedModules, ...D.styleHeld], "default");
  const out: Record<string, string[]> = {};
  for (const module of Object.keys(measured.offered)) {
    for (const culture of Object.keys(measured.names[module] ?? {})) {
      const names = Object.values(measured.names[module][culture]).flat();
      if (names.length < 100) continue;
      const seen: Record<string, number> = {};
      for (const n of names) for (const w of new Set(n.toLowerCase().split(/\s+/))) seen[w] = (seen[w] ?? 0) + 1;
      const shape = (n: string) => n.toLowerCase().split(/\s+/).map((w) => (seen[w] / names.length >= S.minShare ? w : "_")).join(" ").replace(/(_ )+_/g, "_ _");
      const count: Record<string, number> = {};
      for (const n of names) count[shape(n)] = (count[shape(n)] ?? 0) + 1;
      const [top, n] = Object.entries(count).sort((a, b) => b[1] - a[1])[0];
      if ((100 * n) / names.length > S.limit && /[^_ ]/.test(top)) (out[module] ??= []).push(`${culture} ${Math.round((100 * n) / names.length)}% "${top}"`);
    }
  }
  return out;
}

test("shape share: no module has more cells over the one-fifth limit than the ratchet allows (seeds 1 to 40)", () => {
  const found = shapeBreaches();
  const grown = Object.entries(found).filter(([module, list]) => list.length > (S.over[module] ?? 0));
  if (grown.length > 0) console.log(grown.map(([module, list]) => `${module}: ${list.join(", ")}`).join("\n"));
  assert.deepEqual(grown.map(([module, list]) => `${module} ${list.length} > ${S.over[module] ?? 0}`), []);
});

test("shape share: the limit is a fifth and the held modules are the place and urban ones", () => {
  assert.equal(S.limit, 20);
  assert.equal(S.seeds, 40);
  assert.ok(D.styleHeld.includes("innNames") && !D.styleHeld.includes("deityNames"));
});
