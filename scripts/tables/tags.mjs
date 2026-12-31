// Single tables brief §2, §3.2 and §4.2 (M1): the closed tag lists. Features come from the kinds of the shape rows, settings from the modules, and the
// canonical eras, styles, tones and cultures from lens.json. Every tag value in the other tables must be in this file (packages/core/tests/tables.test.ts).
import { readJson } from "./lib.mjs";
import { MODULE_SETTING } from "./shapes/build.mjs";
import { CATEGORIES, catOfPool } from "./words/cats.mjs";
import { biomeDefinitions } from "./words/others.mjs";
import { KEY_DOC } from "./keys.mjs";
import { CONTAINS } from "./contents/contains.mjs";

/** A narrower feature and the feature it is a form of (brief §3.2). Each must be a feature of the shapes. */
const PARENTS = { combe: "valley", tarn: "lake", gorge: "valley", ravine: "valley", clough: "valley", cove: "bay", firth: "inlet", fjord: "inlet", spring: "stream", falls: "stream", marsh: "bog", swamp: "marsh", grove: "forest", clearing: "forest", dune: "desert", oasis: "desert" };
/** Where the heaviest base shapes put a feature in a setting that is not its natural home, the home is named here (judgement; milestone 5 reviews it). */
const MAIN_OVERRIDE = { hill: "hill", pool: "river", deep: "chart",
  // Milestone 6 (mode 2 reads the main setting to choose the module that names a child): kinds whose names in their own module come from another engine, so the base lists there are short or empty.
  river: "river", settlement: "farmland" };
/** Milestone 6: kinds with no shape of their own (their module delegates every name), which a place can still contain. */
const DELEGATED = [{ key: "station", main: "space", settings: ["space"], class: "constructed", contains: [] }, { key: "maritime", parent: "building", main: "urban", settings: ["urban"], contains: [] }];
/** §27.2: the settings a setting offers as extras ("by ‹…›"). The link offers a neighbour only once the module has rows tagged with it (§26.3). */
export const NEIGHBOURS = {
  mountain: ["forest", "river", "hill", "moor", "grassland", "desert", "coast"],
  forest: ["river", "hill", "mountain", "wetland", "farmland", "grassland", "coast"],
  desert: ["mountain", "river", "coast", "grassland"],
  moor: ["hill", "river", "wetland", "mountain", "forest", "coast"],
  wetland: ["river", "coast", "forest", "farmland", "moor", "grassland"],
  grassland: ["river", "hill", "forest", "farmland", "desert", "wetland"],
  hill: ["forest", "river", "farmland", "moor", "grassland", "mountain"],
  farmland: ["river", "hill", "forest", "grassland", "wetland", "moor"],
  river: ["mountain", "forest", "hill", "moor", "wetland", "grassland", "farmland", "desert", "urban", "coast"],
  lands: ["mountain", "forest", "desert", "moor", "wetland", "grassland", "river", "coast", "hill", "farmland"],
  sea: ["coast", "river", "mountain", "forest"],
  coast: ["sea", "river", "wetland", "mountain", "forest", "grassland", "moor", "urban"],
  chart: ["sea", "coast"],
  urban: ["river", "coast", "hill", "forest", "farmland", "mountain"],
  route: ["mountain", "forest", "moor", "river", "hill", "coast", "desert", "wetland", "grassland", "farmland"],
  sacred: ["mountain", "forest", "river", "hill", "coast", "moor", "wetland", "desert"],
  space: [],
  hyperspace: [],
};
const SETTING_ORDER = Object.values(MODULE_SETTING);

export function buildTags({ shapes, urban = [], urbanParents = {}, poolSources, regions, roles }) {
  const lens = readJson("packages/core/src/data/lens.json");
  const W = readJson("scripts/tables/source/wilds.json"), T = readJson("scripts/tables/source/waters.json"), P = readJson("scripts/tables/source/places.json"), B = readJson("scripts/tables/source/biomes.json"), V = readJson("scripts/tables/source/settlement-vocab.json");
  // Features: every kind, with the settings it appears in, by total shape weight; the heaviest setting is its default main one.
  const feat = new Map();
  for (const r of shapes) {
    const f = r.feature[0];
    const e = feat.get(f) ?? { key: f, weight: {}, all: {} };
    const s = Object.keys(r.setting)[0];
    // The default main setting is read from the module's own base shapes; a feature with no base shape reads the culture shapes.
    if (r.from.endsWith("/shapes") || r.from === "waters/hyper") e.weight[s] = (e.weight[s] ?? 0) + (r.w ?? 0);
    e.all[s] = (e.all[s] ?? 0) + (r.w ?? 0);
    feat.set(f, e);
  }
  const classes = {};
  for (const D of [W, P, T]) for (const m of Object.values(D.modules)) for (const k of m.kinds ?? []) if (k.class) (classes[k.key] ??= new Set()).add(k.class);
  const features = [...feat.values()].sort((a, b) => a.key.localeCompare(b.key)).map((e) => {
    const settings = Object.keys(e.all).sort((a, b) => SETTING_ORDER.indexOf(a) - SETTING_ORDER.indexOf(b));
    const w = Object.keys(e.weight).length ? e.weight : e.all;
    const main = settings.filter((s) => s in w).reduce((best, s) => (w[s] > w[best] ? s : best), settings.find((s) => s in w));
    const row = { key: e.key };
    if (PARENTS[e.key] && feat.has(PARENTS[e.key])) row.parent = PARENTS[e.key];
    row.main = MAIN_OVERRIDE[e.key] ?? main;
    row.settings = settings.includes(row.main) ? settings : [...settings, row.main].sort((a, b) => SETTING_ORDER.indexOf(a) - SETTING_ORDER.indexOf(b));
    if (classes[e.key]?.size === 1) row.class = [...classes[e.key]][0];
    row.contains = [];
    return row;
  });
  // The urban modules' rows (§18.6): one setting, urban, and a feature each for streets, inns, buildings and monuments.
  // §19.1: each urban row's kind is a feature of its own, with the feature of its file as its parent (e.g. tavern is a kind of inn).
  for (const f of new Set(urban.flatMap((r) => r.feature))) {
    const home = f === "sacred" ? "sacred" : "urban";
    const have = features.find((x) => x.key === f);
    if (have) { if (!have.settings.includes(home)) have.settings.push(home); } else features.push({ key: f, ...(urbanParents[f] ? { parent: urbanParents[f] } : {}), main: home, settings: [home], contains: [] });
  }
  features.push(...DELEGATED);
  features.sort((a, b) => a.key.localeCompare(b.key));
  // §8.2 (milestone 6): what can be inside a feature, and the word for one of it.
  for (const [key, { one, contains }] of Object.entries(CONTAINS)) {
    const row = features.find((f) => f.key === key);
    if (!row) throw new Error(`contains: no feature ${key}`);
    row.one = one;
    row.contains = Object.entries(contains).map(([child, w]) => { if (!features.some((f) => f.key === child)) throw new Error(`contains: ${key} holds unknown ${child}`); return { feature: child, w }; });
  }
  const settings = [...Object.entries(MODULE_SETTING).map(([module, key]) => ({ key, module })), { key: "urban", module: "urbanNames" }, { key: "sacred", module: "sacredPlaces" }];
  const aliases = {};
  for (const [pool, source] of Object.entries(poolSources)) aliases[pool] = { cat: catOfPool(pool), pool, src: source };
  return {
    $comment: "Single tables brief §2 (M1). Generated by npm run tables from scripts/tables/tags.mjs. Do not edit by hand. The closed tag lists: every tag value in the other tables must be here.",
    // §19.4: one line for every key a row may carry (scripts/tables/keys.mjs).
    keys: KEY_DOC,
    settings,
    neighbours: NEIGHBOURS,
    features,
    biomes: [...W.biomes, ...B.spaceBiomes.map((b) => b.id)],
    // §18.3: the definition of each biome (biomes.json without its word lists, each a null that the loader fills from the word rows).
    biomeDefinitions: biomeDefinitions(),
    regionCodes: regions.regionCodes,
    regionTags: regions.regionTags.map((r) => r.key),
    biomeTags: regions.biomeTags.map((r) => r.key),
    eras: lens.eras.map((e) => e.code),
    styles: lens.styles.map((s) => s.key),
    tones: lens.tones.map((t) => t.key),
    scales: ["Pl", "Sy", "Nb", "Se", "Ga"],
    themes: V.themes,
    namingStyles: ["first", "last", "firstB", "lastB"],
    sources: ["own", "british", "colonial", "colonial2", "colonial2a", "world", "river", "settlement"],
    cultures: [...new Set(["general", ...lens.cultures.flatMap((c) => [c.key, ...(c.keys ?? [])]), ...Object.keys(lens.cultureGroups), ...Object.keys(lens.legacy ?? {}), ...Object.keys(lens.mappings ?? {})])],
    roles: roles.map((r) => r.key),
    roleGroups: [...new Set(roles.map((r) => r.group))],
    categories: Object.entries(CATEGORIES).map(([key, parent]) => (parent ? { key, parent } : { key })),
    aliases: Object.entries(aliases).map(([pool, a]) => ({ pool, ...a })),
  };
}
