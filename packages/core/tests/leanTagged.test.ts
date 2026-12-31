// Brief 8 §28.2, §28.3 and §28.7 (milestone 5C): the lean, measured, for every module the tagging pass has covered. At kind Any and at each target kind (the three main kinds and every kind
// with at least 20 shapes), over seeds 1 to 100, for Norman & British and for Celtic (the second-tier culture whose signature share leaves a shape room to lean): with one extra at least 45% of
// names come from a shape that fits it, and with two extras at least 60% fit one or the other. The names of a settlement and of a kind delegated whole to another engine (rivers) are not counted:
// no shape of the module makes them. Defaults are checked by the baselines.
import { test } from "node:test";
import assert from "node:assert/strict";
import { MODULES, SECOND_CULTURE, WATER_KINDS } from "../../../scripts/tables/tagging/evokers.mjs";
import { targetKinds } from "../../../scripts/tables/tagging/share.mjs";
import { offeredExtras } from "../src/tableData";
import { lean, outsideKinds, range } from "./helpers/lean";

const SEEDS = range(1, 100);
const ONE = 0.45, TWO = 0.6;
// §33.3: extras lean most names, not all: no cell passes 85%. Two kinds are exempt: a water kind with the river as an extra (a stream or a lake is a river name by nature), and a sea chart's roads (a roadstead is a sea name by nature); no weight of ours moves them.
const CEILING = 0.85;
const inherent = (kind: string | undefined, extras: string[], module = "") => !!kind && ((WATER_KINDS.has(kind) && extras.includes("river")) || (module === "seaCharts" && kind === "roads"));
const CULTURES = ["norman-british", SECOND_CULTURE];

for (const [module, { setting }] of Object.entries(MODULES)) {
  test(`the lean of ${module}: 45% with one extra, 60% with two (and at most 85%), at kind Any and at every target kind`, () => {
    const offers = offeredExtras(module);
    assert.ok(offers.length >= 2, `${module} offers extras`);
    const kinds = (targetKinds(module) as string[]).filter((k) => !outsideKinds().has(`${module}|${k}`));
    const misses: string[] = [];
    const check = (culture: string, kind: string | undefined, extras: string[], need: number) => {
      const got = lean({ module, setting, culture, ...(kind ? { kind } : {}), extras, seeds: SEEDS });
      if (got < need) misses.push(`${culture} ${kind ?? "any"} by ${extras.join("+")}: ${(got * 100).toFixed(0)}% (needs ${need * 100}%)`);
      if (got > CEILING && !inherent(kind, extras, module)) misses.push(`${culture} ${kind ?? "any"} by ${extras.join("+")}: ${(got * 100).toFixed(0)}% (at most ${CEILING * 100}%)`);
    };
    for (const culture of CULTURES) {
      for (const e of offers) check(culture, undefined, [e], ONE);
      check(culture, undefined, offers.slice(0, 2), TWO);
      check(culture, undefined, offers.slice(-2), TWO);
      kinds.forEach((k, i) => {
        check(culture, k, [offers[i % offers.length]], ONE);
        check(culture, k, [offers[i % offers.length], offers[(i + 1) % offers.length]], TWO);
      });
    }
    assert.deepEqual(misses, []);
  });
}
