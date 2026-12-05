// Brief 8 §21.3 (milestone 4C): the mix switch. Off by default, it opens the dials' clause when mixed; every link defaults to the culture and shows its name muted;
// the switch and dials are saved with presets, and an older state loads as ‹as one culture›.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseWilds, defaultWildsState, wildsSentence, wildsSentenceText, wildsHistoryLabel } from "../src/wilds/sentence";
import { dialsOf } from "../src/mixSentence";
import { modulePresetContent, parseModulePreset } from "../src/presets";

const seg = (state: ReturnType<typeof defaultWildsState>, field: string) => wildsSentence(state, "mountainNames").find((s) => typeof s !== "string" && s.field === field) as Exclude<ReturnType<typeof wildsSentence>[number], string> | undefined;

test("the switch is offered, off by default, and the dials' clause is closed", () => {
  const s = defaultWildsState("mountainNames");
  assert.equal(seg(s, "mix")?.text, "as one culture");
  for (const f of ["mixStyle", "mixPeople", "mixHoly", "mixLand"]) assert.equal(seg(s, f), undefined, f);
  assert.equal(dialsOf(s), undefined);
});

test("mixed: while every dial follows the culture the four clauses are one; opened, each link shows the culture's name muted", () => {
  let s = chooseWilds(defaultWildsState("mountainNames"), "mix", "on", "mountainNames");
  const off = wildsSentenceText(wildsSentence(defaultWildsState("mountainNames"), "mountainNames"));
  const collapsed = wildsSentenceText(wildsSentence(s, "mountainNames"));
  assert.match(collapsed, /, mixed, with everything following Norman & British, of any tone/);
  assert.notEqual(collapsed, off, "the switched-on sentence differs from the all-follow sentence");
  for (const f of ["mixStyle", "mixPeople", "mixHoly", "mixLand"]) assert.equal(seg(s, f), undefined, f);
  s = chooseWilds(s, "mixAll", "split", "mountainNames");
  const text = wildsSentenceText(wildsSentence(s, "mountainNames"));
  assert.match(text, /, mixed, named in the .+ style, for .+ people, with .+ for holy names, in .+ land, of any tone/);
  assert.notEqual(text, collapsed);
  for (const f of ["mixStyle", "mixPeople", "mixHoly", "mixLand"]) assert.equal(seg(s, f)?.muted, true, f);
  s = chooseWilds(s, "mixHoly", "spirits", "mountainNames");
  s = chooseWilds(s, "mixStyle", "roman", "mountainNames");
  assert.equal(seg(s, "mixHoly")?.text, "spirits");
  assert.equal(seg(s, "mixHoly")?.muted, undefined);
  assert.deepEqual(dialsOf(s), { holy: "spirits", namingStyle: "roman" });
  assert.deepEqual(seg(s, "mixHoly")?.choices.slice(-3).map((c) => c.id), ["spirits", "non-religious", "placeholders"]);
  assert.ok(seg(s, "mixPeople")?.choices.some((c) => c.id === "placeholders"));
  // A built-in biome keeps its capital: the land link reads "in Temperate land", as the label is a proper adjective.
  const land = seg(s, "mixLand")!.choices.find((c) => c.id === "temperate")!.label;
  assert.match(land, /^[A-Z]/);
  assert.match(wildsSentenceText(wildsSentence(chooseWilds(s, "mixLand", "temperate", "mountainNames"), "mountainNames")), new RegExp(`in ${land} land`));
  // Setting a dial back to the culture removes it; switching off forgets them.
  s = chooseWilds(s, "mixHoly", undefined, "mountainNames");
  assert.deepEqual(dialsOf(s), { namingStyle: "roman" });
  s = chooseWilds(s, "mix", "off", "mountainNames");
  assert.equal(dialsOf(s), undefined);
  assert.equal(s.mixed, undefined);
});

test("the switch and dials are saved with a preset, and an older preset reads as one culture", () => {
  let s = chooseWilds(defaultWildsState("mountainNames"), "mix", "on", "mountainNames");
  s = chooseWilds(s, "mixLand", "tropical-islands", "mountainNames");
  s = chooseWilds(s, "mixHoly", "polynesian", "mountainNames");
  const content = modulePresetContent({ packName: "Mixed", setting: "", description: "x", wildsModule: "mountainNames", culture: s.culture, wildsKind: "any", era: s.era, where: s.where, fantastic: false, region: "all", biome: "any", tone: "any", people: "real", series: false, mixed: s.mixed, dials: s.dials } as never);
  const back = parseModulePreset(content, "Mixed").wilds!;
  assert.equal(back.mixed, true);
  assert.deepEqual(back.dials, { land: "tropical-islands", holy: "polynesian" });
  const plain = modulePresetContent({ packName: "Plain", setting: "", description: "x", wildsModule: "mountainNames", culture: s.culture, wildsKind: "any", era: s.era, where: s.where, fantastic: false, region: "all", biome: "any", tone: "any", people: "real", series: false } as never);
  assert.ok(!/mix/.test(plain.split("---")[1]));
  const old = parseModulePreset(plain, "Plain").wilds!;
  assert.equal(old.mixed, undefined);
  assert.equal(old.dials, undefined);
});

test("history names a mixed state", () => {
  let s = chooseWilds(defaultWildsState("mountainNames"), "mix", "on", "mountainNames");
  s = chooseWilds(s, "mixHoly", "spirits", "mountainNames");
  assert.match(wildsHistoryLabel("mountainNames", s, "mountains"), /mixed · holy spirits/);
  assert.doesNotMatch(wildsHistoryLabel("mountainNames", defaultWildsState("mountainNames"), "mountains"), /mixed/);
});

// ── Brief 8 §23.5: every §1.1 module offers the switch ──────────────────────────────────────────────────────────────────────────────────────
import { watersSentence, defaultWatersState, chooseWaters } from "../src/waters/sentence";
import { routeSentence, DEFAULT_ROUTE_STATE, chooseRoute } from "../src/routes/sentence";
import { streetSentence, DEFAULT_STREET_STATE, chooseStreet } from "../src/streets/sentence";
import { innSentence, DEFAULT_INN_STATE, chooseInn } from "../src/inns/sentence";
import { buildingSentence, DEFAULT_BUILDING_STATE, chooseBuilding } from "../src/buildings/sentence";
import { monumentSentence, DEFAULT_MONUMENT_STATE, chooseMonument } from "../src/monuments/sentence";
import { kitSentence, DEFAULT_KIT_STATE, chooseKit } from "../src/settlement/kitSentence";
import { sacredPlaceSentence, DEFAULT_SACRED_PLACE_STATE, chooseSacredPlace } from "../src/deities/sentence";

type AnySeg = string | { field: string; text: string; current?: string; muted?: boolean };
const find = (segs: AnySeg[], field: string) => segs.find((s) => typeof s !== "string" && s.field === field) as Exclude<AnySeg, string> | undefined;
const textOf = (segs: AnySeg[]) => segs.map((s) => (typeof s === "string" ? s : s.text)).join("");

const MODULES: { name: string; off: () => AnySeg[]; on: () => AnySeg[]; dialled: () => AnySeg[] }[] = [
  ...(["seasLakes", "coastsIslands", "seaCharts"] as const).map((m) => ({
    name: m,
    off: () => watersSentence(defaultWatersState(m), m) as AnySeg[],
    on: () => watersSentence(chooseWaters(defaultWatersState(m), "mix", "on", m), m) as AnySeg[],
    dialled: () => watersSentence(chooseWaters(chooseWaters(defaultWatersState(m), "mix", "on", m), "mixHoly", "spirits", m), m) as AnySeg[],
  })),
  { name: "routeNames", off: () => routeSentence(DEFAULT_ROUTE_STATE) as AnySeg[], on: () => routeSentence(chooseRoute(DEFAULT_ROUTE_STATE, "mix", "on")) as AnySeg[], dialled: () => routeSentence(chooseRoute(chooseRoute(DEFAULT_ROUTE_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
  { name: "streetNames", off: () => streetSentence(DEFAULT_STREET_STATE) as AnySeg[], on: () => streetSentence(chooseStreet(DEFAULT_STREET_STATE, "mix", "on")) as AnySeg[], dialled: () => streetSentence(chooseStreet(chooseStreet(DEFAULT_STREET_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
  { name: "innNames", off: () => innSentence(DEFAULT_INN_STATE) as AnySeg[], on: () => innSentence(chooseInn(DEFAULT_INN_STATE, "mix", "on")) as AnySeg[], dialled: () => innSentence(chooseInn(chooseInn(DEFAULT_INN_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
  { name: "buildingNames", off: () => buildingSentence(DEFAULT_BUILDING_STATE) as AnySeg[], on: () => buildingSentence(chooseBuilding(DEFAULT_BUILDING_STATE, "mix", "on")) as AnySeg[], dialled: () => buildingSentence(chooseBuilding(chooseBuilding(DEFAULT_BUILDING_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
  { name: "monumentNames", off: () => monumentSentence(DEFAULT_MONUMENT_STATE) as AnySeg[], on: () => monumentSentence(chooseMonument(DEFAULT_MONUMENT_STATE, "mix", "on")) as AnySeg[], dialled: () => monumentSentence(chooseMonument(chooseMonument(DEFAULT_MONUMENT_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
  { name: "settlementKit", off: () => kitSentence(DEFAULT_KIT_STATE) as AnySeg[], on: () => kitSentence(chooseKit(DEFAULT_KIT_STATE, "mix", "on")) as AnySeg[], dialled: () => kitSentence(chooseKit(chooseKit(DEFAULT_KIT_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
  { name: "sacredPlaces", off: () => sacredPlaceSentence(DEFAULT_SACRED_PLACE_STATE) as AnySeg[], on: () => sacredPlaceSentence(chooseSacredPlace(DEFAULT_SACRED_PLACE_STATE, "mix", "on")) as AnySeg[], dialled: () => sacredPlaceSentence(chooseSacredPlace(chooseSacredPlace(DEFAULT_SACRED_PLACE_STATE, "mix", "on"), "mixHoly", "spirits")) as AnySeg[] },
];

test("every module's sentence offers the switch: off by default, the dials' clause opens when mixed", () => {
  for (const m of MODULES) {
    const off = m.off();
    assert.equal(find(off, "mix")?.text, "as one culture", `${m.name} offers the switch`);
    for (const f of ["mixStyle", "mixPeople", "mixHoly", "mixLand"]) assert.equal(find(off, f), undefined, `${m.name} ${f} closed`);
    const on = m.on();
    assert.equal(find(on, "mix")?.text, "mixed", m.name);
    assert.ok(find(on, "mixAll"), `${m.name}: the four clauses are one while every dial follows the culture`);
    assert.match(textOf(on), /mixed, with everything following /, m.name);
    assert.notEqual(textOf(on), textOf(off), `${m.name}: switched on reads differently`);
    const dialled = m.dialled();
    assert.equal(find(dialled, "mixHoly")?.text, "spirits", m.name);
    for (const f of ["mixStyle", "mixPeople", "mixLand"]) assert.equal(find(dialled, f)?.muted, true, `${m.name} ${f} follows the culture`);
    assert.match(textOf(dialled), /mixed, named in the .+ style, for .+ people, with spirits for holy names, in .+ land/, m.name);
  }
});

test("a preset saved mixed loads back mixed, in every module that has a preset", () => {
  const lines = "mix: on\nmixStyle: roman\nmixHoly: spirits\nmixLand: tropical-islands";
  for (const module of ["route-names", "street-names", "inn-names", "building-names", "monument-names", "settlement-kit", "waters", "deity-names", "mountain-names"]) {
    const extra = module === "waters" ? "watersModule: seasLakes\n" : "";
    const content = `---\ntype: module-preset\nmodule: ${module}\npackName: P\nsetting: \nculture: general\n${extra}${lines}\n---\n\nbody\n`;
    const parsed = parseModulePreset(content, "P") as Record<string, { mixed?: boolean; dials?: unknown } | undefined>;
    const preset = parsed.route ?? parsed.street ?? parsed.inn ?? parsed.building ?? parsed.monument ?? parsed.kit ?? parsed.waters ?? parsed.deity ?? parsed.wilds;
    assert.ok(preset, module);
    assert.equal(preset!.mixed, true, module);
    assert.deepEqual(preset!.dials, { namingStyle: "roman", holy: "spirits", land: "tropical-islands" }, module);
    const again = parseModulePreset(modulePresetContent(preset as never), "P") as Record<string, { mixed?: boolean; dials?: unknown } | undefined>;
    const back = again.route ?? again.street ?? again.inn ?? again.building ?? again.monument ?? again.kit ?? again.waters ?? again.deity ?? again.wilds;
    assert.deepEqual(back?.dials, preset!.dials, `${module} round trip`);
  }
});

// ── Settlement names presets: the recipe format carries the switch and dials, optional and defaulting to the culture ───────────────────────────────────────
import { readRecipe, recipeToFrontmatter } from "../src/names/recipe";
import { settlementPresetRecipe } from "../src/names/placeRun";
import { freshSlotSources } from "../src/names/slotSentence";

test("settlement names presets round-trip the switch and dials; an older preset loads as one culture", () => {
  const base = { size: "town", part: undefined, region: undefined, tradition: undefined, context: undefined, biome: undefined, terrain: "any", aliens: false, sources: freshSlotSources("real") } as never;
  const mixed = settlementPresetRecipe({ ...(base as object), mixed: true, dials: { namingStyle: "roman", holy: "french", land: "temperate" } } as never);
  const fm = recipeToFrontmatter(mixed);
  const back = readRecipe(JSON.parse(JSON.stringify(fm)) as Record<string, unknown>).recipe;
  assert.equal(back.shape?.mix, true);
  assert.deepEqual(back.shape?.dials, { namingStyle: "roman", holy: "french", land: "temperate" });
  const colonial = settlementPresetRecipe({ ...(base as object), part: "2", mixed: true, dials: { people: "aztec" } } as never);
  assert.deepEqual(readRecipe(JSON.parse(JSON.stringify(recipeToFrontmatter(colonial)))).recipe.shape?.dials, { people: "aztec" });
  // Not mixed: nothing is written, and a preset without the fields reads as one culture.
  const plain = settlementPresetRecipe(base);
  const written = recipeToFrontmatter(plain);
  assert.ok(!JSON.stringify(written).includes("mix") && !JSON.stringify(written).includes("dials"));
  const old = readRecipe(JSON.parse(JSON.stringify(written))).recipe;
  assert.equal(old.shape?.mix, undefined);
  assert.equal(old.shape?.dials, undefined);
});
