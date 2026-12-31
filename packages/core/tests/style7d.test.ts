// Batch 7d (style tables brief §3, §6.5, §7): contemporary fantasy, dieselpunk, cyberpunk and post-apocalyptic draw words and whole names of their own; the last three are worlds of their
// own beside the fantastic one; the closed cultures take none of them; the present day's groups stay out of the older worlds; and each culture's newspapers have its own words.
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
import { isMoreWorld, readFantastic, styleFor, worldIn } from "../src/styleLayer";
import { generateRouteNames } from "../src/routes/engine";
import { generateThingNames } from "../src/things/engine";
import { MIX_HALVES } from "../src/tier6a";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";
import { STYLE_WORLDS, worldState } from "./helpers/probeStates";

const STYLES = { "contemporary-fantasy": "cf", dieselpunk: "dp", cyberpunk: "cp", "post-apocalyptic": "pa" } as const;
type Style = keyof typeof STYLES;
const KEYS = Object.keys(STYLES) as Style[];
const POOLS = ["Adj", "Owner", "Folk", "Mark"];
type Entry = { w: string; t?: string[]; sty?: string[]; c?: string[]; k?: string[] };
const listsOf = (file: unknown) => (file as { lists: Record<string, Entry[]> }).lists;
const pools = Object.fromEntries(Object.entries((vocab as unknown as { pools: Record<string, { entries: Entry[] }> }).pools).map(([k, v]) => [k, v.entries]));
const SPECS = probeSpecs();
const offered = (module: string) => probeOfferedCultures(SPECS.find((s) => s.key === module)!).filter((c) => c !== "general");
function draw(module: string, culture: string, world: keyof typeof STYLE_WORLDS, seed: number): string[] {
  const spec = SPECS.find((s) => s.key === module)!;
  return spec.run({ ...spec.state(), [spec.culture]: culture, ...worldState(module, spec.state(), STYLE_WORLDS[world]) }, seed);
}
/** Compound words that one style's lists alone hold: "Neon-Lit", "Bunker Children". */
const ownWords = (style: Style): RegExp => {
  const all = (prefix: string) => ["Adj", "Owner", "Folk"].flatMap((p) => (listsOf(group)[prefix + p] ?? []).map((e) => e.w));
  const others = new Set(["hf", "so", "sf", "st", ...Object.values(STYLES)].filter((p) => p !== STYLES[style]).flatMap(all));
  return new RegExp(`(^|[^A-Za-z-])(?:${all(STYLES[style]).filter((w) => /[- ]/.test(w) && !others.has(w)).join("|")})([^A-Za-z-]|$)`);
};

test("7d: a further world is kept by name, and an era without it reads the fantastic world", () => {
  for (const [world, era] of [["dieselpunk", "MO"], ["post-apocalyptic", "MO"], ["cyberpunk", "NF"], ["post-apocalyptic", "IS"]] as const) {
    assert.ok(isMoreWorld(world));
    assert.equal(readFantastic(world), world);
    assert.equal(worldIn(era, world), world);
    assert.equal(styleFor(era, world), world);
  }
  assert.equal(worldIn("MD", "dieselpunk"), true);
  assert.equal(worldIn("IS", "cyberpunk"), true);
});

test("7d: the shared words are in every file that reads them, tagged with their style and covering the four tones", () => {
  for (const style of KEYS) {
    for (const [name, lists, extra] of [["groups", listsOf(group), []], ["bynames", listsOf(bynames), ["Word"]], ["realms", listsOf(realms), []], ["settlement-vocab", pools, []]] as const) for (const pool of [...POOLS, ...extra]) {
      const entries = lists[STYLES[style] + pool];
      assert.ok(entries?.length >= 24, `${name} ${style} ${pool}: ${entries?.length} words`);
      assert.deepEqual([...new Set(entries.flatMap((e) => e.sty ?? ["none"]))], [style], `${name} ${style} ${pool}`);
      for (const tone of ["grand", "grim", "light", "strange"]) assert.ok(entries.some((e) => e.t?.includes(tone)), `${name} ${style} ${pool} has no ${tone} word`);
    }
  }
});

test("7d: each style draws its own words in every kind of module, and no other world does", () => {
  for (const style of KEYS) {
    const own = ownWords(style);
    // What counts as the style: any word of its shared lists. A byname takes short words in fixed compounds ("the Bomb-Breaker", "Gin-Touched").
    const words = ["Adj", "Owner", "Folk", "Mark"].flatMap((p) => listsOf(group)[STYLES[style] + p].map((e) => e.w)).join("|");
    const drawn = new RegExp(`(^|[^A-Za-z-])(?:(?:${words})([^A-Za-z-]|$)|(?:${listsOf(bynames)[`${STYLES[style]}Word`].map((e) => e.w).join("|")})-(?:Breaker|Touched|Hearted))`);
    const others = (["present-day", "near-future", "steampunk", "high-fantasy", "space-opera", ...KEYS] as (keyof typeof STYLE_WORLDS)[]).filter((w) => w !== style);
    for (const module of ["forestNames", "routeNames", "streetNames", "mysticOrders", "titles", "epithets", "realms", "eventNames", "treasureNames"]) {
      let found = 0;
      for (const culture of ["norman-british", "german", "chinese"].filter((c) => offered(module).includes(c))) for (const seed of [1, 2]) {
        found += draw(module, culture, style, seed).filter((n) => drawn.test(n)).length;
        for (const world of others) assert.deepEqual(draw(module, culture, world, seed).filter((n) => own.test(n)), [], `${module} ${culture} ${style} in ${world} ${seed}`);
      }
      assert.ok(found > 3, `${module}: ${found} names with ${style}'s own words`);
    }
  }
});

test("7d: every group type a further world offers fills a batch, and dieselpunk and the post-apocalyptic world keep the present day's companies out", () => {
  assert.deepEqual([groupSetting("modern", "dieselpunk"), groupSetting("modern", "post-apocalyptic"), groupSetting("scifi", "cyberpunk")], ["DP", "PA", "CP"]);
  for (const family of (group as unknown as { families: { key: string; section: string; types: { key: string; settings: string[] }[] }[] }).families) {
    for (const [setting, genre, world] of [["DP", "modern", "dieselpunk"], ["PA", "modern", "post-apocalyptic"], ["CP", "scifi", "cyberpunk"]] as const) {
      const types = family.types.filter((t) => t.settings.includes(setting));
      assert.equal(types.length > 0, family.section !== "supernaturalCourts", `${family.key} ${setting}`);
      for (const type of types) {
        const names = generateGroupNames({ family: family.key, type: type.key, genre, fantastic: world, people: "invented", count: 12, seed: 7 } as never).names.map((n) => n.name);
        assert.equal(names.length, 12, `${family.key} ${type.key} ${setting}`);
        if (setting !== "CP") assert.deepEqual(names.filter((n) => /Task (?:Force|Group)|Dynamics|Cyber|Logistics|Risk Management/.test(n)), [], `${family.key} ${type.key} ${setting}: words of the present day`);
      }
    }
  }
});

test("7d: a culture closed to fantasy reads each of the four worlds as its era's realistic one", () => {
  for (const style of KEYS) for (const module of ["mysticOrders", "titles", "forestNames", "streetNames", "realms", "bookNames"]) for (const culture of ["polynesian", "andean"].filter((c) => offered(module).includes(c))) {
    assert.deepEqual(draw(module, culture, style, 1), draw(module, culture, style === "cyberpunk" ? "near-future" : "present-day", 1), `${module} ${culture} ${style}`);
  }
});

test("7d §6.5: each culture's newspapers have its own words outside the English-language cultures, and Mercury is a British, American and Roman paper", () => {
  const ENGLISH = ["general", "anglo-saxon", "norman-british", "celtic", "welsh", "scottish", "irish", "cornish", "american"];
  const words = pools.thingObject.filter((e) => e.k?.includes("paper"));
  const of = (c: string) => words.filter((e) => e.c?.includes(c)).map((e) => e.w);
  assert.deepEqual(words.find((e) => e.w === "Mercury")!.c!.slice().sort(), [...ENGLISH.filter((c) => c !== "general"), "roman"].sort());
  const owners = new Map<string, string>();
  for (const culture of probeOfferedCultures(SPECS.find((s) => s.key === "bookNames")!)) {
    const own = (MIX_HALVES[culture] ?? [culture]).flatMap(of);
    assert.ok(own.length >= 8, `${culture}: ${own.length} newspaper words`);
    const texts = [1, 2, 3].flatMap((seed) => generateThingNames({ module: "book", culture, era: "MO", kind: "paper", people: "real", count: 12, seed } as never).names.map((n) => n.text));
    assert.ok(texts.length > 20, culture);
    const strange = texts.filter((t) => !own.some((w) => t.includes(w)) && !/Transactions|Proceedings|Capital Gazette|Court Gazette/.test(t));
    assert.deepEqual(strange, [], `${culture}: titles with another culture's words`);
    if (ENGLISH.includes(culture) || MIX_HALVES[culture]) continue;
    for (const w of own) if (w !== "Mercury") { assert.ok(!owners.has(w), `${w}: ${culture} and ${owners.get(w)}`); owners.set(w, culture); }
  }
});

test("7d §3: every module the four styles reach is at its target in the coverage report, and the rest say why not", () => {
  type Cell = { words: number; shapes: number; deferred?: string; notOffered?: string };
  for (const { module, styles } of (coverage as unknown as { modules: { module: string; styles: Record<string, Cell> }[] }).modules) for (const style of KEYS) {
    const cell = styles[style];
    if (cell.notOffered) continue;
    assert.equal(cell.deferred, undefined, `${module} ${style}`);
    assert.ok(cell.words >= 16 && cell.shapes >= 4, `${module} ${style}: ${cell.words} words, ${cell.shapes} shapes`);
  }
});

test("7d: motor roads and railways take each style, so that a modern British route does as often as any other", () => {
  for (const [style, era, world] of [["contemporary-fantasy", "MO", true], ["dieselpunk", "MO", "dieselpunk"], ["post-apocalyptic", "MO", "post-apocalyptic"], ["cyberpunk", "NF", "cyberpunk"]] as const) for (const kind of ["motor", "rail"] as const) {
    const names = [1, 2, 3, 4].flatMap((seed) => generateRouteNames({ culture: "norman-british", kind, era, fantastic: world, count: 12, seed }).names);
    const styled = names.filter((n) => new RegExp(`\\{${STYLES[style]}[A-Z]`).test(n.shape)).length;
    assert.ok(styled >= names.length / 4, `${style} ${kind}: ${styled} of ${names.length} from the style's patterns`);
  }
});
