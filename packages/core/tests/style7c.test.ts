// Batch 7c (style tables brief §3, §6.3, §7): steampunk draws words and whole names of its own; the group and byname modules have a steam age for it; realms have a steam age, with two
// invented forms in steampunk alone; the closed cultures take none of it; and the realistic steam age is untouched.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import group from "../src/data/group-names.json";
import bynames from "../src/data/bynames.json";
import realms from "../src/data/realms.json";
import vocab from "../../../scripts/tables/source/settlement-vocab.json";
import coverage from "../../../docs/coverage.json";
import { generateGroupNames, groupSetting } from "../src/groups/engine";
import { generateRealmNames, realmHistoryLabel } from "../src/realms/engine";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { STYLE_WORLDS, worldState, type StyleWorld } from "./helpers/probeStates";

const POOLS = ["stAdj", "stOwner", "stFolk", "stMark"];
type Entry = { w: string; t?: string[]; sty?: string[] };
const listsOf = (file: unknown) => (file as { lists: Record<string, Entry[]> }).lists;
const SPECS = probeSpecs();
const offered = (module: string) => probeOfferedCultures(SPECS.find((s) => s.key === module)!).filter((c) => c !== "general");
function draw(module: string, culture: string, world: StyleWorld, seed: number): string[] {
  const spec = SPECS.find((s) => s.key === module)!;
  return spec.run({ ...spec.state(), [spec.culture]: culture, ...worldState(module, spec.state(), world) }, seed);
}
/** Words that only steampunk's lists hold: Gaslit, Tea-Stained, Clockwork Monks. */
const OWN = ["stAdj", "stOwner", "stFolk"].flatMap((p) => listsOf(group)[p].map((e) => e.w)).filter((w) => /[- ]|Gaslit|Galvanic|Aetheric/.test(w));
const steamWords = (names: string[]) => names.filter((n) => OWN.some((w) => new RegExp(`(^|[^A-Za-z-])${w}([^A-Za-z-]|$)`).test(n)));

test("7c: the shared words are in every file that reads them, tagged steampunk and covering the four tones", () => {
  const files = [["groups", listsOf(group), POOLS], ["bynames", listsOf(bynames), [...POOLS, "stWord"]], ["realms", listsOf(realms), POOLS],
    ["settlement-vocab", Object.fromEntries(Object.entries((vocab as unknown as { pools: Record<string, { entries: Entry[] }> }).pools).map(([k, v]) => [k, v.entries])), POOLS]] as const;
  for (const [name, lists, pools] of files) for (const pool of pools) {
    const entries = lists[pool];
    assert.ok(entries?.length >= 24, `${name} ${pool}: ${entries?.length} words`);
    assert.deepEqual([...new Set(entries.flatMap((e) => e.sty ?? ["none"]))], ["steampunk"], `${name} ${pool}`);
    for (const tone of ["grand", "grim", "light", "strange"]) assert.ok(entries.some((e) => e.t?.includes(tone)), `${name} ${pool} has no ${tone} word`);
  }
});

test("7c: steampunk draws its own words in every kind of module, and no other world does", () => {
  for (const module of ["forestNames", "routeNames", "streetNames", "mysticOrders", "titles", "epithets", "realms", "eventNames", "treasureNames", "skyNames"]) {
    let own = 0;
    for (const culture of ["norman-british", "german", "chinese"].filter((c) => offered(module).includes(c))) {
      for (const seed of [1, 2, 3]) {
        own += steamWords(draw(module, culture, STYLE_WORLDS.steampunk, seed)).length;
        for (const world of ["steam-age", "high-fantasy", "space-opera", "realistic"] as const) assert.deepEqual(steamWords(draw(module, culture, STYLE_WORLDS[world], seed)), [], `${module} ${culture} ${world} ${seed}`);
        assert.deepEqual(steamWords(draw(module, culture, { era: "MO", genre: "modern", fantastic: true }, seed)), [], `${module} ${culture} contemporary fantasy ${seed}`);
      }
    }
    assert.ok(own > 5, `${module}: ${own} names with steampunk's own words`);
  }
});

test("7c: the steam genre is steampunk whatever the fantastic switch holds, and every type it offers fills a batch", () => {
  assert.equal(groupSetting("steam", false), "SP");
  assert.equal(groupSetting("steam", true), "SP");
  for (const family of (group as unknown as { families: { key: string; section: string; types: { key: string; settings: string[] }[] }[] }).families) {
    const types = family.types.filter((t) => t.settings.includes("SP"));
    assert.equal(types.length > 0, family.section !== "supernaturalCourts", family.key);
    for (const type of types) {
      const options = { family: family.key, type: type.key, genre: "steam", people: "invented", count: 12, seed: 7 } as const;
      const names = generateGroupNames({ ...options, fantastic: false } as never).names.map((n) => n.name);
      assert.equal(names.length, 12, `${family.key} ${type.key}`);
      assert.deepEqual(names, generateGroupNames({ ...options, fantastic: true } as never).names.map((n) => n.name), `${family.key} ${type.key}`);
      assert.deepEqual(names.filter((n) => /Task (?:Force|Group)|Dynamics|Cyber|Logistics|Risk Management/.test(n)), [], `${family.key} ${type.key}: words of the present day`);
    }
  }
});

test("7c: a culture closed to fantasy reads the steam genre as the real modern world", () => {
  for (const module of ["mysticOrders", "titles", "forestNames", "streetNames", "realms"]) {
    for (const culture of ["polynesian", "andean"].filter((c) => offered(module).includes(c))) {
      for (const seed of [1, 2]) assert.deepEqual(draw(module, culture, STYLE_WORLDS.steampunk, seed), draw(module, culture, STYLE_WORLDS["steam-age"], seed), `${module} ${culture} ${seed}`);
    }
  }
});

test("7c §6.3: realms have a steam age of empires, colonies, republics, federations and chartered companies; the Concert and the Convention are steampunk's alone", () => {
  const forms = (fantastic: boolean, era = "steamAge") => {
    const n = new Map<string, number>();
    for (const seed of [1, 2, 3, 4]) for (const r of generateRealmNames({ culture: "norman-british", era, genre: "modern", fantastic, people: "invented", count: 500, seed }).names) if (r.form) n.set(r.form, (n.get(r.form) ?? 0) + 1);
    return n;
  };
  const [real, punk] = [forms(false), forms(true)];
  for (const form of ["Empire", "Colony", "Protectorate", "Republic", "Federation", "Confederation"]) for (const n of [real, punk]) assert.ok((n.get(form) ?? 0) > 3, `${form}: ${n.get(form)}`);
  for (const form of ["Concert", "Convention"]) {
    assert.ok((punk.get(form) ?? 0) > 3, `${form} in steampunk: ${punk.get(form)}`);
    assert.equal(real.get(form), undefined, `${form} in a realistic steam age`);
    for (const era of ["medieval", "modern", "interstellar"]) assert.equal(forms(true, era).get(form), undefined, `${form} ${era}`);
  }
  for (const form of ["Hegemony", "Orbital Republic", "Free Zone"]) assert.equal(punk.get(form), undefined, form);
  assert.equal(realmHistoryLabel("modern", true, "general", "steamAge"), "realms and polities · steampunk · General · steam age");
});

test("7c §3: every module steampunk reaches is at its target in the coverage report, and the rest say why not", () => {
  type Cell = { words: number; shapes: number; deferred?: string; notOffered?: string };
  const modules = (coverage as unknown as { modules: { module: string; styles: Record<string, Cell> }[] }).modules;
  for (const { module, styles } of modules) {
    const cell = styles.steampunk;
    if (cell.notOffered) continue;
    assert.equal(cell.deferred, undefined, module);
    assert.ok(cell.words >= 16 && cell.shapes >= 4, `${module}: ${cell.words} words, ${cell.shapes} shapes`);
  }
  assert.ok(modules.find((m) => m.module === "supernaturalCourts")?.styles.steampunk.notOffered);
});
