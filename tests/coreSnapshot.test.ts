// nameforge-core brief §13.1: every module gives the names, notices, history lines and presets it gave before the generators moved into packages/core.
// The record is taken with CAPTURE_CORE_SNAPSHOT=1 ONLY=coreSnapshot npm test (or with module ids in place of 1, to record only those), and only when a change of output is intended and has been read entry by entry.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, writeFileSync } from "node:fs";
import { record, replay, type Snapshot, SNAPSHOT_SECTIONS } from "./fixtures/coreSnapshot";

const FILE = "packages/core/tests/fixtures/core-snapshot.json";
const capture = process.env.CAPTURE_CORE_SNAPSHOT;
const saved: Snapshot = capture !== "1" && existsSync(FILE) ? (JSON.parse(readFileSync(FILE, "utf8")) as Snapshot) : {};

if (capture) {
  test("core snapshot: record", async () => {
    const out: Snapshot = {};
    const only = capture === "1" ? undefined : capture.split(",");
    for (const section of SNAPSHOT_SECTIONS) out[section] = !only || only.includes(section) ? await record(section, (line) => console.log(line)) : saved[section]!;
    // One state to a line, so a change shows as the states it touches.
    const body = Object.entries(out).map(([section, states]) => `${JSON.stringify(section)}: [\n${states.map((s) => JSON.stringify(s)).join(",\n")}\n]`);
    writeFileSync(FILE, `{\n${body.join(",\n")}\n}\n`);
  });
} else {
  test("core snapshot: every module of the line-up is in the record", () => {
    assert.deepEqual(Object.keys(saved).sort(), [...SNAPSHOT_SECTIONS].sort());
  });
  for (const [section, states] of Object.entries(saved)) {
    test(`core snapshot: ${section}`, async () => {
      const again = await replay(section as (typeof SNAPSHOT_SECTIONS)[number], states);
      for (const [i, s] of states.entries()) assert.deepEqual(JSON.parse(JSON.stringify(again[i])), s, `${section}, state ${i + 1}: ${s.sentence}`);
    });
  }
}
