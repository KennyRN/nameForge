// Brief 8 §26 (milestone 5B): the extras link ("by ‹forest› and ‹river›") in every §1.1 module's sentence. It offers the settings, other than the main one, that the module's own rows carry;
// a module with none shows no link; the extras are saved with presets and history; a state without them reads as before.
import { test } from "node:test";
import assert from "node:assert/strict";
import { tagRowsForTest, offeredExtras } from "../src/tableData";

// No row is tagged for an extra setting yet (that is 5C), so the test tags the first shape row of every setting with river (forest for river itself), before any table is read.
const seen = new Set<string>();
tagRowsForTest((row, table) => {
  if (table !== "shapes") return;
  const setting = row.setting as Record<string, number>;
  const main = Object.keys(setting)[0];
  if (main === "farmland") return; // farmland is not in batch 1 (5C): the module that offers nothing
  const key = row.list === undefined ? main : `${main}:${row.list}`;
  if (seen.has(key)) return;
  seen.add(key);
  row.setting = { ...setting, [main === "river" ? "forest" : main === "chart" ? "sea" : "river"]: 1 }; // a neighbour of each setting (§27.2)
});
const { chooseWilds, defaultWildsState, wildsSentence, wildsSentenceText, wildsHistoryLabel } = await import("../src/wilds/sentence");
const { watersSentence, defaultWatersState, chooseWaters } = await import("../src/waters/sentence");
const { routeSentence, DEFAULT_ROUTE_STATE, chooseRoute } = await import("../src/routes/sentence");
const { streetSentence, DEFAULT_STREET_STATE, chooseStreet } = await import("../src/streets/sentence");
const { innSentence, DEFAULT_INN_STATE, chooseInn } = await import("../src/inns/sentence");
const { buildingSentence, DEFAULT_BUILDING_STATE, chooseBuilding } = await import("../src/buildings/sentence");
const { monumentSentence, DEFAULT_MONUMENT_STATE, chooseMonument } = await import("../src/monuments/sentence");
const { kitSentence, DEFAULT_KIT_STATE, chooseKit } = await import("../src/settlement/kitSentence");
const { sacredPlaceSentence, DEFAULT_SACRED_PLACE_STATE, chooseSacredPlace } = await import("../src/deities/sentence");
const { modulePresetContent, parseModulePreset } = await import("../src/presets");
const { chooseMix, extrasOf } = await import("../src/mixSentence");

type Seg = string | { field: string; text: string; current?: string; muted?: boolean; choices: { id: string | undefined; label: string }[] };
const find = (segs: Seg[], field: string) => segs.find((s) => typeof s !== "string" && s.field === field) as Exclude<Seg, string> | undefined;
const textOf = (segs: Seg[]) => segs.map((s) => (typeof s === "string" ? s : s.text)).join("");

interface Mod { name: string; offers: string; sentence: (extras?: string[]) => Seg[]; choose: (extras: string[] | undefined, field: string, id: string | undefined) => string[] | undefined }
const wilds = (m: string): Mod => ({
  name: m, offers: m,
  sentence: (e) => wildsSentence({ ...defaultWildsState(m as never), ...(e ? { extras: e } : {}) }, m as never) as Seg[],
  choose: (e, f, id) => chooseWilds({ ...defaultWildsState(m as never), ...(e ? { extras: e } : {}) }, f as never, id, m as never).extras,
});
const waters = (m: string): Mod => ({
  name: m, offers: m,
  sentence: (e) => watersSentence({ ...defaultWatersState(m as never), ...(e ? { extras: e } : {}) }, m as never) as Seg[],
  choose: (e, f, id) => chooseWaters({ ...defaultWatersState(m as never), ...(e ? { extras: e } : {}) }, f as never, id, m as never).extras,
});
const MODULES: Mod[] = [
  ...["mountainNames", "forestNames", "farmland", "moorNames", "wetlandNames", "grasslandNames", "lands", "riversInland", "hillsValleys", "farmland"].map(wilds),
  ...["seasLakes", "coastsIslands", "seaCharts"].map(waters),
  { name: "routeNames", offers: "routeNames", sentence: (e) => routeSentence({ ...DEFAULT_ROUTE_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseRoute({ ...DEFAULT_ROUTE_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
  { name: "streetNames", offers: "streets", sentence: (e) => streetSentence({ ...DEFAULT_STREET_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseStreet({ ...DEFAULT_STREET_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
  { name: "innNames", offers: "inns", sentence: (e) => innSentence({ ...DEFAULT_INN_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseInn({ ...DEFAULT_INN_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
  { name: "buildingNames", offers: "buildings", sentence: (e) => buildingSentence({ ...DEFAULT_BUILDING_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseBuilding({ ...DEFAULT_BUILDING_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
  { name: "monumentNames", offers: "monuments", sentence: (e) => monumentSentence({ ...DEFAULT_MONUMENT_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseMonument({ ...DEFAULT_MONUMENT_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
  { name: "settlementKit", offers: "settlement", sentence: (e) => kitSentence({ ...DEFAULT_KIT_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseKit({ ...DEFAULT_KIT_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
  { name: "sacredPlaces", offers: "sacred", sentence: (e) => sacredPlaceSentence({ ...DEFAULT_SACRED_PLACE_STATE, ...(e ? { extras: e } : {}) }) as Seg[], choose: (e, f, id) => chooseSacredPlace({ ...DEFAULT_SACRED_PLACE_STATE, ...(e ? { extras: e } : {}) }, f as never, id).extras },
];

test("a module whose rows carry another setting offers the link; one with none shows no link", () => {
  for (const m of MODULES) {
    const offered = offeredExtras(m.offers);
    const link = find(m.sentence(), "extra1");
    if (m.name === "farmland") {
      assert.deepEqual(offered, [], m.name);
      assert.equal(link, undefined, `${m.name} shows no link`);
      assert.equal(find(m.sentence(), "extra2"), undefined);
      continue;
    }
    assert.ok(offered.length > 0, `${m.name} offers a setting`);
    assert.ok(link, `${m.name} shows the link`);
    assert.equal(link!.text, "nothing else", m.name);
    assert.equal(link!.muted, true, `${m.name}: muted while empty`);
    assert.equal(find(m.sentence(), "extra2"), undefined, `${m.name}: no second link yet`);
    assert.deepEqual(link!.choices.slice(1).map((c) => c.id), offered, m.name);
  }
});

test("stars and space have no neighbours, so they offer nothing", () => {
  assert.deepEqual(offeredExtras("starsSpace"), []);
  assert.equal(find(wildsSentence(defaultWildsState("starsSpace"), "starsSpace") as Seg[], "extra1"), undefined);
});

test("the link sits straight after the feature words, and the two links read as the example", () => {
  const text = wildsSentenceText(wildsSentence({ ...defaultWildsState("mountainNames"), extras: ["forest", "river"] }, "mountainNames") as never);
  assert.match(text, /features of any kind, by forest and river, of the .+ era, /);
  assert.match(wildsSentenceText(wildsSentence(defaultWildsState("mountainNames"), "mountainNames") as never), /kind, by nothing else, of the/);
  assert.equal(find(wildsSentence({ ...defaultWildsState("mountainNames"), extras: ["forest"] }, "mountainNames") as Seg[], "extra2")?.text, "nothing else");
});

test("choosing fills the links in turn, and ‹nothing else› clears that extra", () => {
  for (const m of MODULES.filter((x) => x.name !== "farmland")) {
    const [a, b] = offeredExtras(m.offers).length > 1 ? offeredExtras(m.offers) : [offeredExtras(m.offers)[0], "desert"];
    assert.deepEqual(m.choose(undefined, "extra1", a), [a], m.name);
    assert.deepEqual(m.choose([a], "extra2", b), [a, b], m.name);
    assert.deepEqual(m.choose([a, b], "extra1", undefined), [b], `${m.name}: clearing the first moves the second up`);
    assert.deepEqual(m.choose([a, b], "extra2", undefined), [a], m.name);
    assert.equal(m.choose([a], "extra1", undefined), undefined, `${m.name}: clearing the only extra leaves none`);
  }
  assert.deepEqual(chooseMix({ extras: ["river"] }, "extra2", "river").extras, ["river"], "never the same setting twice");
});

test("a preset saved with two extras loads back with both, in every module that has a preset; an older preset has none", () => {
  for (const module of ["route-names", "street-names", "inn-names", "building-names", "monument-names", "settlement-kit", "waters", "deity-names", "mountain-names"]) {
    const extra = module === "waters" ? "watersModule: seasLakes\n" : "";
    const make = (lines: string) => `---\ntype: module-preset\nmodule: ${module}\npackName: P\nsetting: \nculture: general\n${extra}${lines}\n---\n\nbody\n`;
    const pick = (c: string) => { const p = parseModulePreset(c, "P") as Record<string, { extras?: string[] } | undefined>; return p.route ?? p.street ?? p.inn ?? p.building ?? p.monument ?? p.kit ?? p.waters ?? p.deity ?? p.wilds; };
    const preset = pick(make("extras: forest, river"));
    assert.deepEqual(preset?.extras, ["forest", "river"], module);
    assert.deepEqual(pick(modulePresetContent(preset as never))?.extras, ["forest", "river"], `${module} round trip`);
    assert.equal(pick(make(""))?.extras, undefined, `${module}: an older preset has none`);
  }
});

test("history names the extras, and a state with none reads as before", () => {
  const s = chooseWilds(chooseWilds(defaultWildsState("mountainNames"), "extra1", "forest", "mountainNames"), "extra2", "river", "mountainNames");
  assert.match(wildsHistoryLabel("mountainNames", s, "mountains"), /by forest and river/);
  assert.doesNotMatch(wildsHistoryLabel("mountainNames", defaultWildsState("mountainNames"), "mountains"), /by /);
  assert.deepEqual(extrasOf({}), {});
  assert.deepEqual(extrasOf({ extras: ["forest"] }), { extras: ["forest"] });
});
