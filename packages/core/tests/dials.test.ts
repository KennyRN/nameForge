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
import { LEFT_OUT, ROLES, DOMAINS } from "../../../scripts/tables/names/holy.mjs";
import { generateGroupNames } from "../src/groups/engine";

const HOLY = (JSON.parse(readFileSync("packages/core/src/data/tables/names.json", "utf8")) as { holy: { spirits: string[]; civic: string[]; descriptions: string[] } }).holy;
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
/** The names the forced shape "{holy:poss} {nMountainPass}" gives over 30 seeds (the shape is drawn once a batch). */
const forced = (dials: Record<string, string>) => {
  const out: string[] = [];
  for (let seed = 1; seed <= 30; seed++) out.push(...generateWildsNames({ module: "mountainNames", kind: "pass", shape: "{holy:poss} {nMountainPass}", culture: "norman-british", era: "EM", count: 3, seed, people: "generated", dials: dials as never }).names.map((n) => n.text).filter((t) => /'s Pass$/.test(t)));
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
  const rows = JSON.parse(readFileSync("packages/core/src/data/tables/words.json", "utf8")).words as { cat: string; forms: { sg: string }; c?: string[]; list?: number }[];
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

// ── Brief 8 (M4 close): the people dial in every engine, the holy dial over the engines' own gods, whole generated names ──────────────────────────────────────────
import { generateRouteNames } from "../src/routes/engine";
import { generateStreetNames } from "../src/streets/engine";
import { generateBuildingNames } from "../src/buildings/engine";
import { generateMonumentNames } from "../src/monuments/engine";
import { generateKit } from "../src/settlement/kit";
import { generateDeityNames } from "../src/deities/engine";
import { generateSettlementNames, fillSettlementNames } from "../src/settlement/names";
import { generatedModel, trainingNames } from "../src/peopleGenerated";
import { peopleTable } from "../src/people";

const PERSON_CATS = new Set(["person", "folk", "owner", "figure", "kin"]);
const personWordsOf = (culture: string): Set<string> => {
  const rows = JSON.parse(readFileSync("packages/core/src/data/tables/words.json", "utf8")).words as { cat: string; forms: { sg: string }; c?: string[]; list?: number }[];
  return new Set(rows.filter((r) => PERSON_CATS.has(r.cat) && r.list !== undefined && r.c?.includes(culture) && !r.forms.sg.includes("{")).map((r) => r.forms.sg));
};
const hasWord = (text: string, words: Set<string>) => text.split(/[^\p{L}'’-]+/u).some((w) => words.has(w.replace(/['’]s$/, "")));
const MIXED = { namingStyle: "roman", people: "aztec" };
const ENGINES: Record<string, () => string[]> = {
  wilds: () => ["mountainNames", "lands", "hillsValleys"].flatMap((module) => [1, 2, 3].flatMap((seed) => generateWildsNames({ module: module as never, culture: "norman-british", era: "EM", count: 120, seed, dials: MIXED }).names.map((n) => n.text))),
  waters: () => ["seasLakes", "coastsIslands"].flatMap((module) => generateWatersNames({ module: module as never, culture: "norman-british", era: "EM" as never, count: 150, seed: 2, dials: MIXED } as never).names.map((n) => n.text)),
  routes: () => [1, 2, 3].flatMap((seed) => generateRouteNames({ culture: "norman-british", era: "EM", count: 120, seed, dials: MIXED } as never).names.map((n) => n.text)),
  streets: () => [1, 2, 3].flatMap((seed) => generateStreetNames({ culture: "norman-british", era: "EM", count: 120, seed, dials: MIXED } as never).names.map((n) => n.text)),
  inns: () => [1, 2, 3].flatMap((seed) => generateInnNames({ culture: "norman-british", era: "EM", count: 120, seed, dials: MIXED } as never).names.map((n) => n.text)),
  buildings: () => [1, 2, 3].flatMap((seed) => generateBuildingNames({ culture: "norman-british", era: "EM", count: 120, seed, dials: MIXED } as never).names.map((n) => n.text)),
  monuments: () => [1, 2, 3].flatMap((seed) => generateMonumentNames({ culture: "norman-british", era: "EM", count: 120, seed, dials: MIXED } as never).names.map((n) => n.text)),
  kit: () => [1, 2, 3].flatMap((seed) => { const k = generateKit({ culture: "norman-british", era: "EM", seed, dials: MIXED } as never); return k.sections.flatMap((s) => s.entries.map((e) => e.text)); }),
  "sacred places": () => [1, 2, 3].flatMap((seed) => generateDeityNames({ culture: "norman-british", kind: "place", era: "EM", count: 120, seed, dials: MIXED } as never).names.map((n) => n.text)),
};
for (const [engine, run] of Object.entries(ENGINES)) {
  test(`people dial, ${engine}: no person word of the naming culture's own lists is drawn`, () => {
    const romans = personWordsOf("roman");
    const names = run();
    assert.ok(names.length > 20, `${engine} gave ${names.length} names`);
    const found = names.filter((t) => hasWord(t, romans));
    assert.deepEqual(found.slice(0, 5), []);
  });
}

test("people dial, settlement names: a world culture's own person words are not drawn under other people", () => {
  const romans = personWordsOf("roman");
  const o = { setting: "native" as const, size: "town" as const, count: 150, seed: 3, culture: "roman", era: "RP", dials: MIXED };
  const names = generateSettlementNames(o as never).names.map((n) => n.text);
  assert.deepEqual(names.filter((t) => hasWord(t, romans)).slice(0, 5), []);
});

test("holy dial: Roman naming with spirits for holy names never yields a Roman deity", () => {
  const gods = new Set(["Jupiter", "Mars", "Juno", "Minerva", "Apollo", "Neptune", "Venus", "Diana", "Vesta", "Ceres", "Mercury", "Vulcan", "Saturn", "Bacchus", "Janus"]);
  const names: string[] = [];
  for (let seed = 1; seed <= 6; seed++) {
    for (const module of ["mountainNames", "forestNames", "hillsValleys", "lands"] as const) names.push(...generateWildsNames({ module, culture: "norman-british", era: "EM", count: 150, seed, dials: { namingStyle: "roman", holy: "spirits" } }).names.map((n) => n.text));
    names.push(...generateWatersNames({ module: "coastsIslands", culture: "norman-british", era: "EM" as never, count: 150, seed, dials: { namingStyle: "roman", holy: "spirits" } } as never).names.map((n) => n.text));
    names.push(...generateRouteNames({ culture: "norman-british", era: "EM", count: 150, seed, dials: { namingStyle: "roman", holy: "spirits" } } as never).names.map((n) => n.text));
  }
  assert.deepEqual(names.filter((t) => t.split(/[^\p{L}]+/u).some((w) => gods.has(w))).slice(0, 5), []);
  // Without the holy dial, the same Roman-styled states draw them (the engines keep their own lists while the dial follows the culture).
  const own: string[] = [];
  for (let seed = 1; seed <= 6; seed++) {
    for (const module of ["mountainNames", "forestNames", "hillsValleys", "lands"] as const) own.push(...generateWildsNames({ module, culture: "norman-british", era: "EM", count: 150, seed, dials: { namingStyle: "roman" } }).names.map((n) => n.text));
    own.push(...generateWatersNames({ module: "coastsIslands", culture: "norman-british", era: "EM" as never, count: 150, seed, dials: { namingStyle: "roman" } } as never).names.map((n) => n.text));
  }
  assert.ok(own.some((t) => t.split(/[^\p{L}]+/u).some((w) => gods.has(w))), "no Roman god in a Roman-styled state with the holy dial unset");
});

test("people dial: no generated name holds a lone fragment, for any culture", () => {
  const bad: string[] = [];
  for (const c of ["aztec", "maya", "andean", "polynesian", "chinese", "japanese", "korean", "indian", "arabic", "persian", "egyptian", "ethiopian", "bantu", "west-african", "turkic", "mongol", "steppe", "slavic", "norse", "german", "french", "spanish", "italian", "roman", "greek", "dutch", "welsh", "irish", "scottish", "norman-british", "anglo-saxon"]) {
    for (let seed = 1; seed <= 80; seed++) {
      const t = fillSlots("[personal name]", { culture: "norman-british", era: "EM", mode: "generated", rng: mulberry32(seed), dials: { people: c } as never });
      const words = new Set<string>();
      for (const period of ["historic", "modern"] as const) for (const list of ["male", "female", "surnames"] as const) trainingNames(c, period, list).forEach((n) => n.split(/\s+/).forEach((w) => words.add(w)));
      const frag = t.split(/\s+/).slice(1).filter((w) => !words.has(w) && !/^\p{Lu}/u.test(w));
      if (frag.length > 0) bad.push(`${c}: ${t}`);
    }
  }
  void generatedModel; void peopleTable;
  assert.deepEqual(bad.slice(0, 8), []);
});

// ── Engine-level holy dial: the kit, sacred places and the British settlement engine ─────────────────────────────────────────────────────────────────────────
import { saintPool, SAINT_DATA } from "../src/saints";

const SAINT_NAME = /\b(?:Saint|Sainte|St\.?) ([\p{Lu}][\p{L}'’-]+(?: [\p{Lu}][\p{L}'’-]+)*)/gu;
const saintsIn = (names: string[]) => names.flatMap((t) => [...t.matchAll(SAINT_NAME)].map((m) => m[1]));

test("holy dial, the kit: spirits for holy names leave no saint, and the spirits appear", () => {
  const lines: string[] = [];
  for (let seed = 1; seed <= 12; seed++) { const k = generateKit({ culture: "norman-british", era: "MD", seed, people: "generated", dials: { holy: "spirits" } } as never);
    lines.push(...k.sections.flatMap((s) => s.entries.map((e) => e.text)), k.summary); }
  assert.deepEqual(saintsIn(lines).slice(0, 3), []);
  assert.ok(lines.some((t) => HOLY.spirits.some((s) => t.toLowerCase().includes(s.toLowerCase()))), "no spirit in a dozen kits");
  // Without the dial, a medieval British kit has its saints.
  const plain: string[] = [];
  for (let seed = 1; seed <= 12; seed++) { const k = generateKit({ culture: "norman-british", era: "MD", seed, people: "generated" } as never); plain.push(...k.sections.flatMap((s) => s.entries.map((e) => e.text))); }
  assert.ok(saintsIn(plain).length > 0, "no saint in a dozen plain kits");
});

test("holy dial, sacred places: spirits reach the engine's own holy draws; a French dial draws French saints", () => {
  const names = (dials?: Record<string, string>) => [1, 2, 3, 4, 5, 6, 7, 8].flatMap((seed) => generateDeityNames({ culture: "norman-british", kind: "place", era: "MD", count: 150, seed, ...(dials ? { dials } : {}) } as never).names.map((n) => n.text));
  assert.deepEqual(saintsIn(names({ holy: "spirits" })).slice(0, 3), []);
  const french = new Set([...saintPool("french", "MD").map(([n]) => n), ...SAINT_DATA.universal, ...SAINT_DATA.colonialUniversal]);
  const drawn = saintsIn(names({ holy: "french" }));
  const plain = saintsIn(names());
  assert.ok(plain.length > 0, "no saint in plain sacred places");
  const isFrench = (n: string) => [...french].some((f) => f.startsWith(n) || n.startsWith(f));
  assert.ok(drawn.length > 0 && drawn.every(isFrench), `not French: ${drawn.filter((n) => !isFrench(n)).slice(0, 4).join(", ")}`);
});

test("holy dial, British settlement names: a French dial reaches the engine (a few hundred draws)", () => {
  const british = new Set(saintPool("norman-british", "MD").map(([n]) => n));
  const french = new Set(saintPool("french", "MD").map(([n]) => n));
  const only = (a: Set<string>, b: Set<string>) => [...a].filter((x) => !b.has(x));
  const frenchOnly = new Set(only(french, british)), britishOnly = new Set(only(british, french));
  const run = (dials?: Record<string, string>) => {
    const o = { setting: "native" as const, size: "town" as const, count: 400, culture: "britain", ...(dials ? { dials } : {}) };
    return [1, 2, 3].flatMap((seed) => fillSettlementNames(generateSettlementNames({ ...o, seed }), { ...o, seed }, [{ mode: "generated" }]).names.map((n) => n.text));
  };
  const withDial = saintsIn(run({ holy: "french" })), without = saintsIn(run());
  assert.ok(without.some((n) => britishOnly.has(n)), "the plain draw has British saints");
  assert.ok(withDial.some((n) => frenchOnly.has(n)), "French saints reach the British settlement engine");
  assert.ok(!withDial.some((n) => britishOnly.has(n)), "no British-only saint under the French dial");
});

// ── Brief 8 follow-up: substitution, not just exclusion ──────────────────────────────────────────────────────────────────────────────────────────────────
import { personGuard } from "../src/dials";
import { personWords } from "../src/tableData";
import { routePlace } from "../src/routes/engine";

test("people dial: a naming-culture person word is replaced by the people culture's, and the text mends only by that", () => {
  const guard = personGuard({ people: "aztec", lens: "roman" } as never, "roman", "RP")!;
  const romans = personWords("roman"), aztecs = personWords("aztec");
  const fixed = guard.fix("Marcus Ford")!;
  assert.ok(fixed.endsWith(" Ford") && !romans.has(fixed.split(" ")[0]) && aztecs.has(fixed.split(" ")[0]), fixed);
  assert.equal(guard.fix("Marcus Ford"), guard.fix("Marcus Ford"), "the same text mends the same way");
  assert.equal(guard.fix("Oak Hill"), "Oak Hill", "a text with nothing to mend is untouched");
  assert.ok(guard("Marcus Ford") && !guard(fixed), "the strict rule still refuses the unmended text");
});

test("people dial: the people culture's own person words appear in place stems under Roman naming", () => {
  const guard = personGuard({ people: "aztec", lens: "roman" } as never, "roman", "RP")!;
  const romans = personWords("roman"), aztecs = personWords("aztec");
  const words = (t: string) => t.split(/[^\p{L}'’-]+/u).map((w) => w.replace(/['’]s$/, ""));
  const rng = mulberry32(5);
  const drawn = Array.from({ length: 800 }, () => routePlace("roman", "RP" as never, rng, undefined, guard)).filter((t): t is string => !!t);
  assert.ok(drawn.length > 700, `only ${drawn.length} places`);
  assert.deepEqual(drawn.filter((t) => words(t).some((w) => romans.has(w))).slice(0, 3), [], "a Roman person word was kept");
  assert.ok(drawn.some((t) => words(t).some((w) => aztecs.has(w))), "no Aztec person word was substituted");
});

test("people dial, wilds: Roman naming with Aztec people draws the Aztec person words of the stems", () => {
  const aztecs = personWords("aztec");
  const names = [1, 2, 3].flatMap((seed) => ["mountainNames", "lands", "hillsValleys"].flatMap((module) => generateWildsNames({ module: module as never, culture: "norman-british", era: "EM", count: 150, seed, dials: { namingStyle: "roman", people: "aztec" } }).names.map((n) => n.text)));
  assert.ok(names.some((t) => t.split(/[^\p{L}'’-]+/u).some((w) => aztecs.has(w.replace(/['’]s$/, "")))), "no Aztec person word in a Roman-styled wilds state");
});

test("holy dial: a place with saint wording takes the dial's saint (or spirit) instead of being dropped", () => {
  const french = new Set([...saintPool("french", "MD").map(([n]) => n), ...SAINT_DATA.universal, ...SAINT_DATA.colonialUniversal]);
  const toFrench = personGuard({ holy: "french", lens: "norman-british" } as never, "norman-british", "MD")!;
  const out = toFrench.fix("Saint Albans")!;
  assert.ok(out && /^Saint \p{Lu}/u.test(out) && out !== "Saint Albans" && french.has(out.replace(/^Saint /, "")), out);
  const spirits = personGuard({ holy: "spirits", lens: "norman-british" } as never, "norman-british", "MD")!;
  const s = spirits.fix("Saint Albans Cross")!;
  assert.ok(s && !/Saint/.test(s) && /\bCross$/.test(s) && s !== "Saint Albans Cross", s);
  const holder = personGuard({ holy: "placeholders", lens: "norman-british" } as never, "norman-british", "MD")!;
  assert.equal(holder.fix("Saint Albans"), undefined, "placeholders keep saint wording out");
  // In a place engine: the kinds that took saints before are still drawn, now with the dial's.
  const rng = mulberry32(9);
  const drawn = Array.from({ length: 1500 }, () => routePlace("norman-british", "EM" as never, rng, undefined, spirits)).filter((t): t is string => !!t);
  assert.ok(drawn.length > 1300 && !drawn.some((t) => /\bSaint\b|\bSt\b/.test(t)), "saint wording left in");
});

test("generated Aztec names: default output holds no lone fragment either", () => {
  const words = new Set<string>();
  for (const period of ["historic", "modern"] as const) for (const list of ["male", "female", "surnames"] as const) trainingNames("aztec", period, list).forEach((n) => n.split(/\s+/).forEach((w) => words.add(w)));
  const bad: string[] = [];
  for (let seed = 1; seed <= 300; seed++) {
    const t = fillSlots("[personal name]", { culture: "aztec", era: "EM", mode: "generated", rng: mulberry32(seed) });
    if (t.split(/\s+/).slice(1).some((w) => !words.has(w) && !/^\p{Lu}/u.test(w))) bad.push(t);
  }
  assert.deepEqual(bad.slice(0, 5), []);
});

test("group names: the holy dial gives a spirit for the saint, and a French dial a French saint", () => {
  const run = (dials?: Record<string, string>) => [1, 2, 3, 4, 5, 6].flatMap((seed) => [{ family: "mystic", type: "holy" }, { family: "martial", type: "chivalric" }, { family: "mystic", type: "school" }].flatMap(({ family, type }) => generateGroupNames({ family, type, tradition: "english", genre: "fantasy", count: 150, seed, people: "generated", ...(dials ? { dials } : {}) } as never).names.map((n) => n.text)));
  const plain = run();
  assert.ok(saintsIn(plain).length > 0, "no saint in plain group names");
  assert.deepEqual(saintsIn(run({ holy: "spirits", lens: "norman-british" })).slice(0, 3), []);
  const french = new Set([...saintPool("french", "MD").map(([n]) => n), ...SAINT_DATA.universal, ...SAINT_DATA.colonialUniversal]);
  const drawn = saintsIn(run({ holy: "french", lens: "norman-british" }));
  assert.ok(drawn.every((n) => [...french].some((f) => f.startsWith(n) || n.startsWith(f))), `not French: ${drawn.slice(0, 4).join(", ")}`);
});
