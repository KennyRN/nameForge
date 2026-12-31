// Style tables brief §7, batch 7a-1 (M0): realistic output, recorded before any style work. Every module and culture the lens knows, every era, the world set to realistic, with the people
// link as the module's default state has it and on `real`, at seeds 1 to 5. The fixture holds one digest a state, since the names themselves run to tens of megabytes; to read the names behind
// a digest, run this file with STYLE7A_SHOW set to part of its key, here and at the M0 commit. Run with CAPTURE_STYLE7A_BASELINE=1 to record. Never edit the fixture to fit new code.
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { createHash } from "node:crypto";
import { readFileSync, writeFileSync } from "node:fs";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";

const FIXTURE = "packages/core/tests/fixtures/style-7a-baseline.json";
const SEEDS = [1, 2, 3, 4, 5];
const REALM_ERAS = ["ancient", "medieval", "earlyModern", "modern", "nearFuture", "interstellar"];
const BANDS = ["fantasy", "modern", "scifi"];
const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];

function buildSnapshot(): Record<string, string> {
  const out: Record<string, string> = {};
  const show = process.env.STYLE7A_SHOW;
  for (const spec of probeSpecs() as any[]) {
    for (const culture of probeOfferedCultures(spec as never) as string[]) {
      const states: [string, object][] = spec.key === "realms" ? REALM_ERAS.map((e) => [e, { era: e }]) : spec.family === "B" ? BANDS.map((g) => [g, { genre: g }]) : ERAS.map((e) => [e, { era: e }]);
      for (const [label, extra] of [["default", {}] as [string, object], ...states]) {
        for (const people of ["as-is", "real"]) {
          const key = `${spec.key} ${culture} ${label} ${people}`;
          const hash = createHash("sha1");
          for (const seed of SEEDS) {
            let result: string;
            try {
              result = JSON.stringify(spec.run({ ...spec.state(), [spec.culture]: culture, ...extra, fantastic: false, ...(people === "real" ? { people } : {}) }, seed));
            } catch (error) {
              result = `error: ${error instanceof Error ? error.message : String(error)}`;
            }
            if (show && key.includes(show)) console.log(key, seed, result);
            hash.update(result).update("\n");
          }
          out[key] = hash.digest("hex").slice(0, 16);
        }
      }
    }
  }
  return out;
}

test("batch 7a baseline: realistic output is byte-identical to M0, in every module, culture and era", () => {
  const now = buildSnapshot();
  if (process.env.CAPTURE_STYLE7A_BASELINE === "1") {
    writeFileSync(FIXTURE, `${JSON.stringify(now, null, 0).replace(/","/g, '",\n"')}\n`);
    return;
  }
  const baseline = JSON.parse(readFileSync(FIXTURE, "utf8")) as Record<string, string>;
  const bad = Object.keys(baseline).filter((key) => now[key] !== baseline[key]);
  assert.ok(Object.keys(baseline).length > 10000, `the baseline covers ${Object.keys(baseline).length} states`);
  assert.deepEqual(bad.slice(0, 20), [], `${bad.length} realistic states changed`);
});
