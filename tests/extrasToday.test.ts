// Brief 8 §26.3 and §27 (milestone 5C): what the extras link offers from the tables as built. Batches 1 and 2 tag ten modules; the modules of later batches still offer nothing, so their
// sentences read as before. Each of the six offers only its neighbours (§27.2).
import { test } from "node:test";
import assert from "node:assert/strict";
import { offeredExtras } from "../src/tableData";
import { wildsSentence, defaultWildsState } from "../src/wilds/sentence";
import tags from "../src/data/tables/tags.json";

const NEIGHBOURS = (JSON.parse(tags as unknown as string) as { neighbours: Record<string, string[]> }).neighbours;
const SIX: Record<string, string> = { mountainNames: "mountain", forestNames: "forest", desertNames: "desert", moorNames: "moor", wetlandNames: "wetland", grasslandNames: "grassland", lands: "lands", riversInland: "river", hillsValleys: "hill", farmland: "farmland" };

test("the tagged modules (batches 1 and 2) offer neighbours, and only neighbours", () => {
  for (const [m, setting] of Object.entries(SIX)) {
    const offered = offeredExtras(m);
    assert.ok(offered.length > 0, `${m} offers a setting`);
    for (const o of offered) assert.ok(NEIGHBOURS[setting].includes(o), `${m} offers ${o}, a neighbour of ${setting}`);
  }
});

test("the modules of later batches offer nothing yet", () => {
  for (const m of ["seasLakes", "coastsIslands", "seaCharts", "hyperCharts", "starsSpace", "routeNames", "streets", "inns", "buildings", "monuments", "sacred", "settlement"]) {
    assert.deepEqual(offeredExtras(m), [], m);
  }
  const text = wildsSentence(defaultWildsState("starsSpace"), "starsSpace").map((s) => (typeof s === "string" ? s : s.text)).join("");
  assert.doesNotMatch(text, /by /);
});
