// Brief 8 §6.1 and §24.2 (milestone 5A): a state's extra settings in the selection layer. The main setting is a hard filter; a row that also fits an extra setting has its weight
// multiplied by lens.json → settings.extraBoost once for each extra it fits; with no extras every weight is the stored one.
import { test } from "node:test";
import assert from "node:assert/strict";
import lens from "../src/data/lens.json";
import { tagRowsForTest, withExtras, extraFactor, sourceShareFactor } from "../src/tableData";

// No row is tagged for an extra yet (the tagging pass is 5C), so the test tags some: every mountain shape for "The {wildColour} Mountains" fits forest, and the fixed
// "{beast} Crag" shape fits forest and river. Done before any engine reads the tables.
const FOREST = "The {wildColour} Mountains";
tagRowsForTest((row, table) => {
  if (table !== "shapes") return;
  const setting = row.setting as Record<string, number>;
  // The compact table shares one setting object between rows, so give this row its own.
  if (row.p === FOREST && setting.mountain) row.setting = { ...setting, farmland: 1 };
});
const { generateWildsNames } = await import("../src/wilds/engine");

const BOOST = (lens as unknown as { settings: { extraBoost: number } }).settings.extraBoost;
const count = (extras: string[] | undefined, module = "mountainNames") => {
  let hits = 0, total = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const batch = generateWildsNames({ module, culture: "general", era: "MD", where: "new", count: 20, seed, ...(extras ? { extras } : {}) } as never);
    for (const n of batch.names as { text: string }[]) { total++; if (/^The \w+ Mountains$/.test(n.text)) hits++; }
  }
  return { hits, total };
};

test("the boost is the lens value, once for each extra a row fits", () => {
  assert.equal(BOOST, 3);
  assert.equal(extraFactor(["forest"]), 1, "outside a state with extras nothing is boosted");
  withExtras({ extras: ["forest"] }, () => {
    assert.equal(extraFactor(["forest"]), BOOST);
    assert.equal(extraFactor(["river"]), 1);
    assert.equal(extraFactor([]), 1);
  });
  withExtras({ extras: ["forest", "river", "desert"] }, () => assert.equal(extraFactor(["forest", "river", "desert"]), BOOST * BOOST, "at most two extras count"));
  withExtras({ extras: ["forest", "river"] }, () => assert.equal(extraFactor(["forest", "river"]), BOOST * BOOST));
  assert.equal(extraFactor(["forest"]), 1, "the scope is put back");
});

test("a call without extras inherits the batch that made it; an empty list clears them", () => {
  withExtras({ extras: ["forest"] }, () => {
    withExtras({}, () => assert.equal(extraFactor(["forest"]), BOOST));
    withExtras({ extras: [] }, () => assert.equal(extraFactor(["forest"]), 1));
  });
});

test("with no extras a state draws exactly as before", () => {
  const plain = count(undefined);
  assert.deepEqual(count([]), plain);
});

test("rows that fit the extra are drawn more often in a forced state", () => {
  const plain = count(undefined);
  const boosted = count(["farmland"]);
  assert.ok(boosted.hits > plain.hits * 1.5, `tagged shape: ${plain.hits} of ${plain.total} without, ${boosted.hits} of ${boosted.total} with the extra`);
  // §28.4: any chosen extra steps the borrowed source route back, so even an extra no row fits changes the draws; the boosted rows still rise with the extra they fit.
  assert.ok(boosted.hits > count(["urban"]).hits, "an extra no row fits does not lean towards the tagged shape");
});

test("the main setting stays a hard filter: an extra admits no row that is not also tagged for the main setting", () => {
  const forest = generateWildsNames({ module: "forestNames", culture: "general", era: "MD", where: "new", count: 20, seed: 1, extras: ["mountain"] } as never);
  for (const n of forest.names as { text: string }[]) assert.ok(!/^The \w+ Mountains$/.test(n.text), n.text);
});

test("while an extra is chosen the borrowed source route steps back by settings.sourceShareWithExtras (§28.4)", () => {
  const step = (lens as unknown as { settings: { sourceShareWithExtras: number } }).settings.sourceShareWithExtras;
  assert.equal(step, 0.25);
  assert.equal(sourceShareFactor(), 1, "no extras: nothing changes");
  withExtras({ extras: ["forest"] }, () => assert.equal(sourceShareFactor(), step));
  withExtras({ extras: [] }, () => assert.equal(sourceShareFactor(), 1));
});
