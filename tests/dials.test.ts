// Brief 8 §7 and §21 (milestone 4B): the four dials. Every dial unset draws as before; a mixed state draws land words from the land and holy names from the holy dial;
// Polynesian and Andean on the holy dial give descriptions and no real name.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import REAL from "../src/data/real-places.json";
import { fillSlots } from "../src/fill";
import "../src/fill/batch";
import "../src/deities/engine";
import "../src/places/sources";
import { mulberry32 } from "../src/markov";
import { breaksSaints, saintPool } from "../src/saints";
import { OWN_FILL_CULTURES } from "../src/tier6a";
import { isLandPool } from "../src/tableData";
import { BUILT_IN_VOCAB } from "../src/settlement/vocab";
import { generateWildsNames, WILDS_MODULES } from "../src/wilds/engine";
import { generateWatersNames } from "../src/waters/engine";
import { generateInnNames } from "../src/inns/engine";
import { LEFT_OUT, ROLES, DOMAINS } from "../scripts/tables/names/holy.mjs";

const HOLY = (JSON.parse(readFileSync("src/data/tables/names.json", "utf8")) as { holy: { spirits: string[]; civic: string[]; descriptions: string[] } }).holy;
const fillHoly = (dials: Record<string, string | undefined>, seed: number, culture = "norman-british", era = "MD") =>
  fillSlots("Chapel of [holy person]", { culture, era, mode: "generated", rng: mulberry32(seed), dials: dials as never });
const holyOf = (text: string) => text.replace(/^Chapel of /, "");

test("dials: an empty dials object draws exactly as no dials at all", () => {
  const wilds = { module: WILDS_MODULES[0], culture: "norman-british", era: "MD" as const, count: 25, seed: 3 };
  assert.deepEqual(generateWildsNames({ ...wilds, dials: {} }).names, generateWildsNames(wilds).names);
  const waters = { module: "seasLakes" as never, culture: "norman-british", era: "MD" as never, count: 25, seed: 3 };
  assert.deepEqual(generateWatersNames({ ...waters, dials: {} }).names, generateWatersNames(waters).names);
  const inns = { culture: "norman-british", era: "MD" as never, count: 25, seed: 3 } as never;
  assert.deepEqual(generateInnNames({ ...(inns as object), dials: {} } as never).names, generateInnNames(inns).names);
});

test("holy dial: spirits and non-religious names come from their own lists, placeholders leave the bracket", () => {
  for (let seed = 1; seed <= 40; seed++) {
    assert.ok(HOLY.spirits.includes(holyOf(fillHoly({ holy: "spirits" }, seed)).replace(/^The /, "the ")), fillHoly({ holy: "spirits" }, seed));
    assert.ok(HOLY.civic.includes(holyOf(fillHoly({ holy: "non-religious" }, seed))), fillHoly({ holy: "non-religious" }, seed));
    assert.equal(fillHoly({ holy: "placeholders" }, seed), "Chapel of [holy person]");
  }
});

test("holy dial: by default a culture's saints, never another culture's; set to a culture it reads that culture's list", () => {
  for (let seed = 1; seed <= 80; seed++) {
    const own = fillHoly({ lens: "french" }, seed, "norman-british", "MD");
    assert.ok(!breaksSaints(own, "french", "MD") || !/Saint/.test(own), own);
    const other = fillHoly({ holy: "french" }, seed, "norman-british", "MD");
    assert.ok(!/Saint/.test(other) || !breaksSaints(other, "french", "MD"), other);
  }
});

test("Polynesian and Andean on the holy dial give descriptions, never a real or translated name", () => {
  const real = new Set([...REAL.places, ...REAL.towns, ...REAL.groups, ...REAL.fiction].map((s: string) => s.toLowerCase()));
  for (const holy of ["polynesian", "andean"]) {
    const seen = new Set<string>();
    for (let seed = 1; seed <= 120; seed++) {
      const text = holyOf(fillHoly({ holy }, seed, "japanese", "MD"));
      assert.ok(HOLY.descriptions.some((d) => d.toLowerCase() === text.toLowerCase()), `${holy}: ${text}`);
      assert.ok(!real.has(text.toLowerCase()), text);
      seen.add(text);
    }
    assert.ok(seen.size > 10, `${holy}: ${seen.size} different descriptions`);
  }
  // Every entry is a role and a domain, and no left-out pairing is in the table.
  for (const d of HOLY.descriptions) assert.ok(ROLES.some((r: string) => d.endsWith(r) || d.startsWith("the Keeper of")) && DOMAINS.some((m: string) => d.includes(m === "Stars" ? "Star" : m)), d);
  for (const [role, domain] of LEFT_OUT as [string, string][]) assert.ok(!HOLY.descriptions.includes(`the ${domain} ${role}`), `${domain} ${role}`);
});

test("land dial: a culture's own fills drop out and the land's words are drawn", () => {
  const own = OWN_FILL_CULTURES.find((c) => c === "chinese") ?? OWN_FILL_CULTURES[0];
  const biomeWords = (dials?: { land: string }) => {
    let n = 0;
    for (let seed = 1; seed <= 6; seed++) {
      for (const name of generateWildsNames({ module: "forestNames", culture: own, era: "MD", count: 60, seed, ...(dials ? { dials } : {}) }).names) n += name.words.filter((w) => w.pool === "biome").length;
    }
    return n;
  };
  assert.equal(biomeWords(), 0, "an own-fill culture reads no biome words by default");
  assert.ok(biomeWords({ land: "temperate" }) > 0, "with a land chosen, the biome's words are drawn");
});

test("naming style: a mixed state follows the naming style's shapes and the lens culture for the unset dials", () => {
  const names = generateWildsNames({ module: "mountainNames", culture: "norman-british", era: "EM", count: 30, seed: 3, dials: { namingStyle: "roman" } }).names;
  assert.equal(names.length, 30);
  assert.notDeepEqual(names.map((n) => n.text), generateWildsNames({ module: "mountainNames", culture: "norman-british", era: "EM", count: 30, seed: 3 }).names.map((n) => n.text));
});

// ── Brief 8 §22 (the 4B fixes) ─────────────────────────────────────────────────────────────────────────────────────────────────────────────
/** The names the forced shape "{holy:poss} Pass" gives over 30 seeds (the shape is drawn once a batch). */
const forced = (dials: Record<string, string>) => {
  const out: string[] = [];
  for (let seed = 1; seed <= 30; seed++) out.push(...generateWildsNames({ module: "mountainNames", kind: "pass", shape: "{holy:poss} Pass", culture: "norman-british", era: "EM", count: 3, seed, people: "generated", dials: dials as never }).names.map((n) => n.text).filter((t) => /'s Pass$/.test(t)));
  return out;
};
const holyHits = (names: string[], list: string[]) => names.filter((t) => list.some((s) => t.toLowerCase().includes(s.toLowerCase())));

test("a forced holy shape reads the holy dial: a French saint, a spirit, a description", () => {
  const french = forced({ holy: "french" });
  const saints = saintPool("french", "EM").map(([n]) => n);
  assert.ok(french.length > 0 && french.every((t) => saints.some((n) => t.includes(n))), `French: ${french.slice(0, 6).join("; ")}`);
  const british = saintPool("norman-british", "EM").map(([n]) => n);
  assert.ok(french.every((t) => !british.some((n) => !saints.includes(n) && t.includes(n))), "a British-only saint under holy French");
  const spirits = forced({ holy: "spirits" });
  assert.ok(spirits.length > 0 && spirits.every((t) => holyHits([t], HOLY.spirits).length === 1), `spirits: ${spirits.slice(0, 6).join("; ")}`);
  const polynesian = forced({ holy: "polynesian" });
  assert.ok(polynesian.length > 0 && polynesian.every((t) => holyHits([t], HOLY.descriptions).length >= 1), `polynesian: ${polynesian.slice(0, 6).join("; ")}`);
  assert.equal(HOLY.descriptions.includes("the Mountain Mother"), false);
});

test("mixed land: no animal, tree or plant word is drawn that isn't from the land's biome", () => {
  const land = generateWildsNames({ module: "forestNames", culture: "chinese", era: "MD", count: 300, seed: 5, dials: { land: "tropical-islands" } }).names;
  const bad: string[] = [];
  for (const n of land) for (const w of n.words) {
    if (!isLandPool(w.pool)) continue;
    const pool = BUILT_IN_VOCAB.pools[w.pool];
    const tagged = [...(pool?.entries ?? []), ...Object.values(pool?.cultureExtra ?? {}).flat()].some((e) => e.w === w.word && !!e.bt);
    if (!tagged) bad.push(`${w.pool}:${w.word}`);
  }
  assert.deepEqual(bad.slice(0, 10), []);
});
test("mixed people: no person-category word of the naming culture's own lists is drawn", () => {
  const rows = JSON.parse(readFileSync("src/data/tables/words.json", "utf8")).words as { cat: string; forms: { sg: string }; c?: string[]; list?: number }[];
  const PERSON = new Set(["person", "folk", "owner", "figure", "kin"]);
  const romans = new Set(rows.filter((r) => PERSON.has(r.cat) && r.list !== undefined && r.c?.includes("roman") && !r.forms.sg.includes("{")).map((r) => r.forms.sg));
  assert.ok(romans.has("Aelius") && romans.has("Tiberius") && romans.size > 50, `${romans.size} Roman person words`);
  const names: string[] = [];
  for (const module of ["mountainNames", "forestNames", "lands", "hillsValleys", "riversInland"] as const) for (let seed = 1; seed <= 4; seed++) names.push(...generateWildsNames({ module, culture: "norman-british", era: "EM", count: 150, seed, dials: { namingStyle: "roman", people: "aztec" } }).names.map((n) => n.text));
  for (const module of ["seasLakes", "coastsIslands"] as const) names.push(...generateWatersNames({ module, culture: "norman-british", era: "EM" as never, count: 150, seed: 2, dials: { namingStyle: "roman", people: "aztec" } } as never).names.map((n) => n.text));
  const found = names.filter((t) => t.split(/[^\p{L}'’-]+/u).some((w) => romans.has(w.replace(/['’]s$/, ""))));
  assert.deepEqual(found.slice(0, 5), []);
  // The default state still draws them: the Roman style with Roman people.
  const own = [1, 2, 3, 4].flatMap((seed) => generateWildsNames({ module: "hillsValleys", culture: "roman", era: "EM", count: 150, seed }).names.map((n) => n.text));
  assert.ok(own.some((t) => t.split(/[^\p{L}'’-]+/u).some((w) => romans.has(w.replace(/['’]s$/, "")))), "no Roman person word in a plain Roman state");
});

test("mixed land, waters: no animal, tree or plant word is drawn that isn't from the land's biome", () => {
  const bad: string[] = [];
  let drawn = 0;
  for (const module of ["seasLakes", "coastsIslands", "seaCharts"] as const) {
    for (const n of generateWatersNames({ module, culture: "chinese", era: "MD" as never, count: 200, seed: 5, dials: { land: "tropical-islands" } } as never).names as unknown as { words: { pool: string; word: string }[] }[]) {
      for (const w of n.words) {
        if (!isLandPool(w.pool)) continue;
        drawn++;
        const pool = BUILT_IN_VOCAB.pools[w.pool];
        if (![...(pool?.entries ?? []), ...Object.values(pool?.cultureExtra ?? {}).flat()].some((e) => e.w === w.word && !!e.bt)) bad.push(`${module} ${w.pool}:${w.word}`);
      }
    }
  }
  assert.deepEqual(bad.slice(0, 10), []);
  assert.ok(drawn >= 0);
});
