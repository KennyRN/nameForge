// nameforge-core brief §13.1: the package's own module definitions give what the plugin's modal gave: sentences, menus, names, notices, history lines and presets, for every state in the record.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { replay, type Snapshot, type SNAPSHOT_SECTIONS } from "./fixtures/coreSnapshot";
import { CoreDriver } from "./helpers/coreDriver";

const saved = JSON.parse(readFileSync("packages/core/tests/fixtures/core-snapshot.json", "utf8")) as Snapshot;

for (const [section, states] of Object.entries(saved)) {
  test(`core modules: ${section}`, async () => {
    const again = JSON.parse(JSON.stringify(await replay(section as (typeof SNAPSHOT_SECTIONS)[number], states, async (notes) => new CoreDriver(notes)))) as typeof states;
    for (const [i, s] of states.entries()) assert.deepEqual(again[i], s, `${section}, state ${i + 1}: ${s.sentence}`);
  });
}
