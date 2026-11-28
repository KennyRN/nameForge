// Brief 6a Part A §2: with the people link on `real`, no module leaves a bracket in a finished name, in any culture it offers,
// kind or era, unless fill.json says why (`stayBracketedFor`). The sweep runs every module's kinds and cultures live.
import "../src/lensRosterSources";
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/fill/batch";
import "../src/places/sources";
import { bracketLabels, labelInfo, stayBracketedReason } from "../src/fill";
import { generateGroupNames, GROUP_FAMILIES, groupSetting, typesInSetting } from "../src/groups/engine";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { stats, sweepBrackets } from "./helpers/bracketSweep";

test("real mode: every bracket label that survives in any module, kind, culture and era is mapped, and stays only where fill.json says so", () => {
  const found = sweepBrackets({ seeds: [3, 11], count: 12 });
  assert.ok([...stats.runs.values()].every((n) => n > 0), "every module ran");
  assert.ok(stats.runs.size >= 30, `a broad sweep: ${stats.runs.size} modules`);
  const loose: string[] = [];
  for (const [label, wheres] of found) {
    assert.ok(labelInfo(label), `[${label}] has a source in fill.json`);
    for (const where of wheres) {
      const [module, culture] = where.split(" ");
      if (!stayBracketedReason({ culture, module })) loose.push(`[${label}] in ${where}`);
    }
  }
  assert.deepEqual(loose.slice(0, 20), [], `${loose.length} brackets survive where nothing says they may`);
});

test("real mode: an event, a realm with a bracket of its own and a short list of blocked names all fill", () => {
  const found = sweepBrackets({ seeds: [3, 11, 6], count: 20, cultures: ["general", "roman", "ethiopian"] });
  for (const label of ["event", "dynasty", "ruler"]) assert.ok(!found.has(label), `[${label}] is filled`);
});

// Second-tier brief §17: the sweep above doesn't visit the group families, so a mystic school's "[teacher]" stayed. Every family and type, every culture a group module offers and every key that maps to Polynesian or Andean.
test("real mode: no group family, type or culture leaves a bracket, Polynesian and Andean included", () => {
  const cultures = new Set<string>(["polynesian", "andean", "hawaiian", "maori", "w-polynesian"]);
  for (const spec of probeSpecs() as any[]) if (spec.key === "mysticOrders") for (const c of probeOfferedCultures(spec as never) as string[]) cultures.add(c);
  const loose = new Set<string>();
  let runs = 0;
  for (const family of GROUP_FAMILIES) for (const culture of cultures) for (const genre of ["fantasy", "modern", "scifi"] as const) for (const type of [undefined, ...typesInSetting(family, groupSetting(genre, false)).map((t) => t.key)]) for (const seed of [1, 2, 3]) {
    let names: { text: string }[];
    // A family a culture or setting doesn't offer throws.
    try { names = generateGroupNames({ family: family.key, type, culture, tradition: culture, genre, people: "real", count: 12, seed }).names; } catch { continue; }
    runs++;
    for (const n of names) for (const label of bracketLabels(n.text)) if (!stayBracketedReason({ culture })) loose.add(`[${label}] ${family.key} ${culture} ${genre}: ${n.text}`);
  }
  assert.ok(runs > 5000, `${runs} runs`);
  assert.deepEqual([...loose].slice(0, 20), [], `${loose.size} brackets survive`);
});

test("real mode: every module leaves no bracket in any Polynesian or Andean name, whichever key asks", () => {
  const loose = new Set<string>();
  const seen = new Set<string>();
  for (const spec of probeSpecs() as any[]) {
    if (spec.key === "peoplesTongues") continue;
    for (const culture of probeOfferedCultures(spec as never) as string[]) {
      if (!["polynesian", "andean", "hawaiian", "maori", "w-polynesian"].includes(culture)) continue;
      seen.add(culture);
      const states: object[] = spec.key === "realms" ? ["ancient", "medieval", "earlyModern", "modern", "nearFuture", "interstellar"].map((era) => ({ era })) : spec.family === "B" ? ["fantasy", "modern", "scifi"].map((genre) => ({ genre })) : ["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((era) => ({ era }));
      for (const extra of states) for (const seed of [1, 2, 3, 4, 5]) {
        let out: string[] = [];
        try { out = spec.run({ ...spec.state(), [spec.culture]: culture, count: 12, people: "real", ...extra }, seed); } catch { continue; }
        for (const text of out) for (const label of bracketLabels(text)) if (!stayBracketedReason({ culture, module: spec.key })) loose.add(`[${label}] ${spec.key} ${culture}: ${text}`);
      }
    }
  }
  assert.equal(seen.size, 5, [...seen].join(", "));
  assert.deepEqual([...loose].slice(0, 20), [], `${loose.size} brackets survive`);
});
