// Brief 8 §26.3 (milestone 5B): before the tagging pass (5C) no shape row or pool word carries a second setting, so no module offers the extras link and every default sentence reads as it did.
import { test } from "node:test";
import assert from "node:assert/strict";
import { offeredExtras } from "../src/tableData";
import { wildsSentence, defaultWildsState } from "../src/wilds/sentence";

test("today no module offers an extra setting", () => {
  for (const m of ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames", "seasLakes", "coastsIslands", "seaCharts", "hyperCharts", "lands", "riversInland", "hillsValleys", "farmland", "starsSpace", "routeNames", "streets", "inns", "buildings", "monuments", "sacred", "settlement"]) {
    assert.deepEqual(offeredExtras(m), [], m);
  }
  const text = wildsSentence(defaultWildsState("mountainNames"), "mountainNames").map((s) => (typeof s === "string" ? s : s.text)).join("");
  assert.doesNotMatch(text, /by /);
});
