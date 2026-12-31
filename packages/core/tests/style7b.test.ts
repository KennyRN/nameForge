// Batch 7b (style tables brief §5.2, §5.3, §6.2, §6.2a, §7): the future's two styles, space opera (a fantastic future world) and science fiction (a plain one, tagged `realistic`),
// draw words and whole names of their own; the closed cultures read the same in both; and a craft's or weapon's name made only of shared words is given by two cultures.
import { test } from "node:test";
import assert from "node:assert/strict";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import group from "../src/data/group-names.json";
import bynames from "../src/data/bynames.json";
import realms from "../src/data/realms.json";
import vocab from "../../../scripts/tables/source/settlement-vocab.json";
import north7b from "../src/data/north7b.json";
import coverage from "../../../docs/coverage.json";
import { generatePeopleRows } from "../src/peoples/engine";
import { givesShared } from "../src/sharedNames";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { STYLE_WORLDS, type StyleWorld } from "./helpers/probeStates";

const POOLS = { so: ["soAdj", "soOwner", "soFolk", "soMark"], sf: ["sfAdj", "sfOwner", "sfFolk", "sfMark", "sfCode"] };
type Entry = { w: string; t?: string[]; sty?: string[] };
const listsOf = (file: unknown) => (file as { lists: Record<string, Entry[]> }).lists;
const SPECS = probeSpecs();

function draw(module: string, culture: string, world: StyleWorld, seed: number): string[] {
  const spec = SPECS.find((s) => s.key === module)!;
  const base = spec.state();
  const era = module === "realms" ? "interstellar" : world.era;
  return spec.run({ ...base, [spec.culture]: culture, era, fantastic: world.fantastic, ...("genre" in base ? { genre: world.genre } : {}) }, seed);
}
const offered = (module: string) => probeOfferedCultures(SPECS.find((s) => s.key === module)!).filter((c) => c !== "general");

test("7b: the shared words are in every file that reads them, each tagged with its one style and covering the four tones", () => {
  for (const [name, lists] of [["groups", listsOf(group)], ["bynames", listsOf(bynames)], ["realms", listsOf(realms)], ["settlement-vocab", Object.fromEntries(Object.entries((vocab as unknown as { pools: Record<string, { entries: Entry[] }> }).pools).map(([k, v]) => [k, v.entries]))]] as const) {
    for (const [prefix, pools] of Object.entries(POOLS)) {
      for (const pool of pools) {
        const entries = lists[pool];
        assert.ok(entries?.length >= 24, `${name} ${pool}: ${entries?.length} words`);
        assert.deepEqual([...new Set(entries.flatMap((e) => e.sty ?? ["none"]))], [prefix === "so" ? "space-opera" : "realistic"], `${name} ${pool}`);
        if (pool !== "sfCode") for (const tone of ["grand", "grim", "light", "strange"]) assert.ok(entries.some((e) => e.t?.includes(tone)), `${name} ${pool} has no ${tone} word`);
      }
    }
  }
});

test("7b: neither world draws the other's words", () => {
  const words = (pools: string[]) => pools.filter((p) => p !== "sfCode").flatMap((p) => listsOf(group)[p].map((e) => e.w));
  const so = words(POOLS.so);
  const sf = words(POOLS.sf);
  // Whole words that only one of the two worlds has, and that no culture's own list holds: Star-Crowned, Swashbuckling; Prefabricated, Over-Budget.
  const only = (mine: string[], other: string[]) => mine.filter((w) => w.includes("-") && !other.includes(w));
  const has = (names: string[], list: string[]) => names.filter((n) => list.some((w) => new RegExp(`(^|[^A-Za-z-])${w}([^A-Za-z-]|$)`).test(n)));
  let drawn = 0;
  for (const module of ["adventureCompanies", "forestNames", "routeNames", "streetNames", "treasureNames", "titles", "eventNames"]) {
    for (const culture of ["norman-british", "german", "chinese"].filter((c) => offered(module).includes(c))) {
      for (const seed of [1, 2, 3]) {
        const opera = draw(module, culture, STYLE_WORLDS["space-opera"], seed);
        const plain = draw(module, culture, STYLE_WORLDS.realistic, seed);
        assert.deepEqual(has(opera, only(sf, so)), [], `${module} ${culture} ${seed}: science fiction words in space opera`);
        assert.deepEqual(has(plain, only(so, sf)), [], `${module} ${culture} ${seed}: space opera words in science fiction`);
        drawn += has(opera, only(so, sf)).length + has(plain, only(sf, so)).length;
      }
    }
  }
  assert.ok(drawn > 20, `the two worlds' own words are drawn (${drawn} names)`);
});

test("7b: cultures whose fantasy routes are closed read the same in both future worlds", () => {
  for (const module of ["forestNames", "streetNames", "armsNames", "titles", "mysticOrders"]) {
    for (const culture of ["polynesian", "andean"].filter((c) => offered(module).includes(c))) {
      for (const seed of [1, 2]) assert.deepEqual(draw(module, culture, STYLE_WORLDS["space-opera"], seed), draw(module, culture, STYLE_WORLDS.realistic, seed), `${module} ${culture} ${seed}`);
    }
  }
});

test("7b §6.2a: a future people is never named for high fantasy's creatures, and an earlier one still may be", () => {
  const FANTASY = /\b(Dragon|Fey|Elf|Mountain Giants|Tree-Speakers)\b/;
  const names = Array.from({ length: 40 }, (_, i) => `Realm ${i}`);
  const rows = (era: "MD" | "IS") =>
    ["english", "welsh", "scottish", "irish", "cornish", "norse", "scandinavian", "german"].flatMap((culture) => [1, 2, 3, 4].flatMap((seed) => generatePeopleRows({ names, culture, era, seed } as unknown as Parameters<typeof generatePeopleRows>[0]).rows.map((r) => `${r.people} / ${r.language}`)));
  assert.deepEqual(rows("IS").filter((r) => FANTASY.test(r)), []);
  assert.ok(rows("MD").some((r) => FANTASY.test(r)), "the earlier eras keep them");
});

test("7b: supernatural courts are offered in neither future world, and the report says so", () => {
  const cell = (coverage as unknown as { modules: { module: string; styles: Record<string, { notOffered?: string }> }[] }).modules.find((m) => m.module === "supernaturalCourts")?.styles["space-opera"];
  assert.ok(cell?.notOffered, "space opera reads not offered");
});

test("7b §3: every core culture has at least twelve words and four frames of its own in the three future modules", () => {
  const modules = (north7b as unknown as { modules: Record<string, { cultures: Record<string, { n: string[][]; f: unknown[] }> }> }).modules;
  for (const module of ["starsSpace", "hyperspaceCharts", "spacecraft"]) {
    const cultures = Object.entries(modules[module].cultures);
    assert.ok(cultures.length >= 40, `${module}: ${cultures.length} cultures`);
    const thin = cultures.filter(([, v]) => new Set(v.n.flat()).size < 12 || v.f.length < 4).map(([c]) => c);
    assert.deepEqual(thin, [], module);
  }
});

test("7b §6.2: a shared name is given by two cultures, its owners first, and by General", () => {
  const roster = ["general", "english", "german", "french", "chinese", "korean", "maya"];
  for (const name of ["Endeavour", "The Hawk", "Beast-Bane", "Last Resort", "Dauntless"]) {
    assert.equal(roster.filter((c) => c !== "general" && givesShared(name, c, roster)).length, 2, name);
    assert.ok(givesShared(name, "general", roster));
  }
  assert.deepEqual(roster.filter((c) => givesShared("Bear", c, roster, ["german", "korean"])), ["general", "german", "korean"]);
  assert.ok(givesShared("Endeavour", "a culture outside the roster", roster));
});

/** Of all names drawn at seeds 1 to 3, the most (percent) that more than two cultures may give at the same seed. Before 7b: ships 28, aircraft 34, land vehicles 31, spacecraft 45, arms 26. */
const REPEATED: Record<string, number> = { ships: 13, aircraft: 14, landVehicles: 10, spacecraft: 16, armsNames: 12 };
test("7b §6.2: few craft and arms names are given by more than two cultures at one seed", () => {
  for (const [module, most] of Object.entries(REPEATED)) {
    const spec = SPECS.find((s) => s.key === module)!;
    let total = 0;
    let repeated = 0;
    for (const seed of [1, 2, 3]) {
      const by = new Map<string, number>();
      for (const culture of offered(module)) {
        const names = spec.run({ ...spec.state(), [spec.culture]: culture }, seed);
        total += names.length;
        for (const n of new Set(names)) by.set(n, (by.get(n) ?? 0) + 1);
      }
      for (const n of by.values()) if (n > 2) repeated += n;
    }
    assert.ok((100 * repeated) / total <= most, `${module}: ${Math.round((1000 * repeated) / total) / 10}% of names from more than two cultures, over ${most}%`);
  }
});
