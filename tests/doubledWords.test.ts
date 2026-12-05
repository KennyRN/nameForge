// Brief 8 follow-up: no module gives a name with a doubled word ("The The's Hoopoe"), in any culture it offers, with real or generated people, in the default state and in high fantasy.
// The same pattern runs in `npm run check sweep`; this is its test.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";

const DOUBLED = /\b([\p{L}']+) \1\b/iu;
/** Doubled words that are right: a reduplicated name (none yet). */
const RIGHT = new Set<string>([]);

test("no module gives a name with a doubled word", () => {
  const found: string[] = [];
  let checked = 0;
  for (const spec of probeSpecs()) {
    for (const culture of probeOfferedCultures(spec)) {
      for (const people of ["real", "generated"]) {
        for (const fantastic of [false, true]) {
          if (fantastic && (spec.family === "B" || spec.key === "realms")) continue;
          const base: Record<string, unknown> = { ...spec.state(), [spec.culture]: culture, ...(fantastic ? { era: "MD", fantastic: true } : {}) };
          if (!("people" in base) && people === "generated") continue;
          const state = "people" in base ? { ...base, people } : base;
          for (const seed of [1, 2, 3]) {
            for (const name of spec.run(state, seed)) {
              checked++;
              const m = name.match(DOUBLED);
              if (m && !RIGHT.has(m[0].toLowerCase())) found.push(`${spec.key}/${culture}/${people}${fantastic ? "/fantasy" : ""}/s${seed}: ${name}`);
            }
          }
        }
      }
    }
  }
  assert.ok(checked > 10000, `only ${checked} names checked`);
  assert.deepEqual([...new Set(found)].slice(0, 10), []);
});
