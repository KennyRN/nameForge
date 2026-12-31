// Single tables brief §10.2: a batch's region tag never shares a key with a base region tag. The German "crag" tag did, and so
// replaced the base tag's weights for every culture (audit §3.1).
import { test } from "node:test";
import assert from "node:assert/strict";
import { NORTH } from "../src/northData";
import wilds from "../../../scripts/tables/source/wilds.json";
import waters from "../../../scripts/tables/source/waters.json";

test("no key in regionTagFor is also a base region tag", () => {
  const clashes: string[] = [];
  for (const [name, group, base] of [["wilds", NORTH.wilds, wilds], ["waters", NORTH.waters, waters]] as const) {
    const baseTags = new Set(Object.keys((base as { regionTags: object }).regionTags));
    for (const key of Object.keys(group.regionTagFor)) if (baseTags.has(key)) clashes.push(`${name}: ${key}`);
  }
  assert.deepEqual(clashes, []);
});
