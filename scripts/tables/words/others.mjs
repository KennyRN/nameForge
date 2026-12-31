// Single tables brief §4.3 (M1): the word sources that are not vocabulary pools. Each source reads its old file, gives its rows, and rebuilds the old lists from the rows.
// Rows from these sources carry `from`. A source's rows are written in its own order, so each owner's list keeps its old order (see `collapse`).
import { collapse, readJson } from "../lib.mjs";
import { grammarWords } from "../grammar/build.mjs";
import { catOfPool } from "./cats.mjs";
import { dataPath } from "../source/index.mjs";

const title = (s) => s.replace(/(^|[ -])([a-z])/g, (_m, a, b) => a + b.toUpperCase());

// ── Own fills of the 6b–6d cultures ("Oak@ft": a word and the landscapes it is drawn in) ─────────────────────────────────────────────────

/** The module biome letters of packages/core/src/tier6a.ts `MODULE_BIOME` (s serves seas and charts), as settings. */
const LETTER_SETTING = { d: "desert", f: "forest", g: "grassland", w: "wetland", m: "moor", t: "mountain", c: "coast", s: "sea", a: "farmland" };
const FILL_CAT = { trees: "tree", plants: "flora", birds: "bird", beasts: "beast", water: "creature" };
const FILL_FILES = ["tier6b", "tier6c", "tier6d"];

const oldFills = () => Object.fromEntries(FILL_FILES.map((f) => [f, readJson(dataPath(`${f}.json`)).fills ?? {}]));
function fillItems() {
  const items = [];
  for (const [file, fills] of Object.entries(oldFills())) for (const [culture, kinds] of Object.entries(fills)) for (const [kind, list] of Object.entries(kinds)) for (const raw of list) {
    const i = raw.lastIndexOf("@");
    const w = i < 0 ? raw : raw.slice(0, i);
    const entry = { cat: FILL_CAT[kind], forms: { sg: w }, own: true, fill: kind };
    if (i >= 0) {
      entry.setting = {};
      for (const l of raw.slice(i + 1)) { if (!LETTER_SETTING[l]) throw new Error(`fill ${raw}: letter ${l}`); entry.setting[LETTER_SETTING[l]] = 1; }
    }
    items.push({ owner: culture, group: `${file}|${kind}`, entry });
  }
  return items;
}
export const fills = {
  name: "own fills (tier6b, tier6c, tier6d)",
  before: () => fillItems().length,
  rows: () => collapse(fillItems()).map(({ entry, owners, group }) => ({ ...entry, c: owners, from: group.split("|")[0] })),
};

// ── biomes.json word lists, and its irregular plurals ──────────────────────────────────────────────────────────────────────────────────────

const BIOME_CAT = { wildAnimals: "beast", birds: "bird", creatures: "creature", trees: "tree", plants: "flora", crops: "crop", livestock: "livestock", lifeways: "folk", sacred: "sacred", materials: "material", ground: "substance", resources: "material", seasons: "season" };
const isStrList = (a) => a.length > 0 && a.every((x) => typeof x === "string");
const isTupleList = (a) => a.length > 0 && a.every((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && typeof x[1] === "number");
/** Every non-empty word list of biomes.json: { poolPath: { tuple, items } }; the path names the biome by id. */
function oldBiomeLists() {
  const b = readJson("scripts/tables/source/biomes.json");
  const out = {};
  const walk = (o, path) => {
    if (Array.isArray(o)) {
      if (isStrList(o) || isTupleList(o)) { out[path] = { tuple: !isStrList(o), items: o }; return; }
      o.forEach((x, i) => walk(x, `${path}/${x && typeof x === "object" && x.id ? x.id : i}`));
    } else if (o && typeof o === "object") for (const [k, v] of Object.entries(o)) {
      if (k === "terrains" || k === "irregularPlurals" || (path === "britain" && k === "terrainTags")) continue;
      walk(v, path ? `${path}/${k}` : k);
    }
  };
  walk(b, "");
  return out;
}
/** biomes.json without its word lists and irregular plurals (each a null): the definition of every biome (ids, labels, marks, terrain weights, short words, what each offers). §18.3: it goes into tags.json. */
export function biomeDefinitions() {
  const walk = (o, path) => {
    if (Array.isArray(o)) return isStrList(o) || isTupleList(o) ? null : o.map((x, i) => walk(x, `${path}/${x && typeof x === "object" && x.id ? x.id : i}`));
    if (o && typeof o === "object") {
      const out = {};
      for (const [k, v] of Object.entries(o)) {
        if (k === "terrains" || (path === "britain" && k === "terrainTags")) out[k] = v;
        else out[k] = k === "irregularPlurals" ? null : walk(v, path ? `${path}/${k}` : k);
      }
      return out;
    }
    if (o === null) throw new Error(`biomes.json has a null at ${path}`);
    return o;
  };
  return walk(readJson("scripts/tables/source/biomes.json"), "");
}
const biomeCat = (path) => {
  const parts = path.split("/");
  const leaf = parts[parts.length - 1];
  if (BIOME_CAT[leaf]) return BIOME_CAT[leaf];
  return parts.includes("water") ? "water generic" : "land generic";
};
export const biomes = {
  name: "biomes.json word lists",
  before: () => Object.values(oldBiomeLists()).reduce((n, l) => n + l.items.length, 0) + Object.keys(readJson("scripts/tables/source/biomes.json").irregularPlurals).length,
  rows: () => {
    const items = [];
    for (const [path, { tuple, items: list }] of Object.entries(oldBiomeLists())) {
      for (const raw of list) {
        const w = tuple ? raw[0] : raw;
        // A lower-case word is stored as a Title Case form with `lc`; a word with a capital of its own ("Arctic fox") is stored as it stands.
        const lc = w === w.toLowerCase();
        const entry = { cat: biomeCat(path), forms: { sg: lc ? title(w) : w } };
        if (lc) entry.lc = true;
        if (tuple) entry.x = raw[1];
        items.push({ owner: path, group: entry.cat, entry });
      }
    }
    const rows = collapse(items).map(({ entry, owners }) => ({ ...entry, pool: owners, from: "biomes" }));
    for (const [k, v] of Object.entries(readJson("scripts/tables/source/biomes.json").irregularPlurals)) rows.push({ cat: catOfPool("biomes/irregularPlurals"), forms: { sg: title(k), pl: title(v) }, lc: true, pool: ["biomes/irregularPlurals"], from: "biomes" });
    return rows;
  },
};

// ── name-words.json categories ────────────────────────────────────────────────────────────────────────────────────────────────────────────

const NAME_CAT = { "domestic-animal": "livestock", "wild-animal": "beast", bird: "bird", "fish-and-other-creatures": "creature", tree: "tree", "wild-plant": "flora", crop: "crop", colour: "colour", size: "quality", age: "quality", "position-or-direction": "direction", shape: "quality", "quality-or-condition": "quality", number: "number", landform: "land generic", "water-or-wetland-feature": "water generic", "soil-or-ground": "substance", "built-feature": "built generic", activity: "trade", produce: "goods", "religious-association": "sacred", season: "season", "supernatural-being": "monster", resource: "material", "ethnic-or-cultural-group": "folk", "settler-group": "folk", "status-or-role": "figure", ship: "object", "assembly-or-law": "place", "emotion-or-aspiration": "ideal", "event-or-incident": "event", "calendar-date-or-feast": "festival", "imperial-claim": "ideal", "classical-biblical-or-legendary-name": "place", "honorific-title": "title", "distance-or-survey-mark": "number" };
export const nameWords = {
  name: "name-words.json categories",
  before: () => Object.values(readJson("scripts/tables/source/name-words.json").categories).reduce((n, l) => n + l.length, 0),
  rows: () => {
    const items = [];
    for (const [cat, list] of Object.entries(readJson("scripts/tables/source/name-words.json").categories)) for (const e of list) {
      const { modern, plural, forms, traditional, traditionalForms, ...rest } = e;
      const f = { sg: modern };
      if (plural !== undefined) f.pl = plural;
      f.alt = forms;
      if (traditional !== undefined) f.trad = traditional;
      if (traditionalForms !== undefined) f.tradForms = traditionalForms;
      items.push({ owner: cat, group: "", entry: { cat: NAME_CAT[cat] ?? "word", forms: f, ...rest } });
    }
    return collapse(items).map(({ entry, owners }) => ({ ...entry, pool: owners.map((o) => `name-words/${o}`), from: "name-words" }));
  },
};

// ── place-shape-words.json ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

export const shapeWords = {
  name: "place-shape-words.json",
  before: () => { const p = readJson("scripts/tables/source/place-shape-words.json"); return Object.values(p.words).reduce((n, w) => n + w.words.length, 0) + p.rewrites.length + p.variants.length; },
  rows: () => {
    const p = readJson("scripts/tables/source/place-shape-words.json");
    const rows = [];
    for (const [generic, v] of Object.entries(p.words)) {
      if (v.words.length !== v.plurals.length) throw new Error(`place-shape-words ${generic}: words and plurals differ in length`);
      v.words.forEach((w, i) => rows.push({ cat: "generic", forms: { sg: w, pl: v.plurals[i] }, pool: [`shapeWord/${generic}`], from: "place-shape-words" }));
    }
    for (const r of p.rewrites) rows.push({ cat: "generic", forms: { sg: r.word, pl: r.plural }, pool: ["shapeRewrite"], rw: { generic: r.generic, structure: r.structure, category: r.category }, from: "place-shape-words" });
    for (const r of p.variants) rows.push({ cat: "generic", forms: { sg: r.variant, pl: r.plural }, pool: ["shapeVariant"], of: r.generic, r: r.regions, from: "place-shape-words" });
    return rows;
  },
};


// The settlement files' lists (the world cultures' included) are rows of scripts/tables/settlement/.
export const OTHER_SOURCES = { fills, biomes, nameWords, shapeWords, grammarWords };
