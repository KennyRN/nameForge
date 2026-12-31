// Brief 8 §29.6 (milestone 5C): the cultures stay distinct while extras are chosen. For every tagged module, with one extra and with two, no non-sibling pair of cultures shares more than 30% of
// its names, and no sibling pair more than 60%, over seeds 1-100 (medieval, home, ten names a seed). Beside packages/core/tests/leanTagged.test.ts: the lean may not be bought with the culture.
// desertNames is not measured, as in packages/core/tests/distinctness.test.ts (lens.json distinctness.excludedModules): its cultures share one English landscape even with no extras (76% at defaults).
import test from "node:test";
import assert from "node:assert/strict";
import lens from "../src/data/lens.json";
import { MODULES } from "../../../scripts/tables/tagging/evokers.mjs";
import { offeredExtras } from "../src/tableData";
import { overlapsWith } from "./helpers/overlapExtras";
import { range } from "./helpers/lean";

const excluded = (lens as unknown as { distinctness: { excludedModules: string[] } }).distinctness.excludedModules;
const SEEDS = range(1, 100);
const NON_SIBLING = 30, SIBLING = 60;

for (const module of Object.keys(MODULES).filter((m) => !excluded.includes(m))) {
  test(`${module}: with one extra and with two, non-sibling cultures share at most ${NON_SIBLING}% of their names, siblings ${SIBLING}%`, () => {
    const offers = offeredExtras(module);
    const states: string[][] = [[offers[0]], [offers[0], offers.includes("river") && offers[0] !== "river" ? "river" : offers[1]]];
    const over: string[] = [];
    for (const extras of states) {
      for (const p of overlapsWith(module, extras, SEEDS)) {
        if (p.overlap > (p.sibling ? SIBLING : NON_SIBLING)) over.push(`${extras.join("+")}: ${p.a}/${p.b} ${p.overlap}%${p.sibling ? " (siblings)" : ""}`);
      }
    }
    assert.deepEqual(over, []);
  });
}
