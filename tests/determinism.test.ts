// Brief 8 §31.2: a module's names must not depend on which module ran first in the process (tables are built lazily on first use).
// The states of the 5d baseline (money, events, calendars, sky, arms, treasures, books, deities; seeds 1, 42 and 2024) are drawn in a
// fresh process, then again after every other module has been drawn; the two must match byte for byte. Each test file runs in its own process.
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateMoneyNames, MONEY_CULTURES } from "../src/money/engine";
import { generateEventNames } from "../src/events/engine";
import { generateTimeSkyNames } from "../src/timesky/engine";
import { TIME_CULTURES } from "../src/timesky/data";
import { generateThingNames, THING_CULTURES, type ThingModule } from "../src/things/engine";
import { DEITY_CULTURES, generateDeityNames } from "../src/deities/engine";
import { ROUTE_CULTURES } from "../src/routes/engine";
import "../src/lensRosterSources";
import { buildSnapshot as everyOtherModule } from "./helpers/lensSnapshot";

const texts = (r: unknown): string[] => ((r as { names: { text: string }[] }).names ?? []).map((n) => n.text);
function fixtureStates(): Record<string, string[]> {
  const out: Record<string, string[]> = {};
  const put = (key: string, f: () => unknown) => { try { out[key] = texts(f()); } catch (e) { out[key] = [`error: ${String(e)}`]; } };
  for (const seed of [1, 42, 2024]) for (const [label, era] of [["medieval", "MD"], ["modern", "MO"]] as const) {
    for (const c of MONEY_CULTURES) put(`money ${c.key} ${label} ${seed}`, () => generateMoneyNames({ culture: c.key, era, count: 12, seed, people: "real" } as never));
    for (const c of ROUTE_CULTURES) put(`events ${c.key} ${label} ${seed}`, () => generateEventNames({ culture: c.key, era, count: 12, seed, people: "real" } as never));
    for (const [kind, key] of [["month", "calendarNames"], ["festival", "calendarNames"], ["constellation", "skyNames"]] as const) {
      for (const c of TIME_CULTURES) put(`${key} ${c.key} ${kind} ${label} ${seed}`, () => generateTimeSkyNames({ culture: c.key, kind, era, count: 12, seed, people: "real" } as never));
    }
    for (const thing of ["arms", "treasure", "book"] as ThingModule[]) for (const c of THING_CULTURES) put(`${thing} ${c.key} ${label} ${seed}`, () => generateThingNames({ module: thing, culture: c.key, era, count: 12, seed, people: "real" } as never));
    for (const c of DEITY_CULTURES) put(`deity ${c.key} ${label} ${seed}`, () => generateDeityNames({ culture: c.key, era, count: 12, seed } as never));
  }
  return out;
}

test("the 5d fixture states give the same names in a fresh process and after every other module has run", () => {
  const fresh = fixtureStates();
  assert.ok(Object.keys(fresh).length > 1000, "the states cover many cultures");
  everyOtherModule();
  const after = fixtureStates();
  const differ = Object.keys(fresh).filter((k) => JSON.stringify(fresh[k]) !== JSON.stringify(after[k]));
  assert.deepEqual(differ.slice(0, 10), [], `${differ.length} states depend on what ran before them`);
});
