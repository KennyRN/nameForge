// Single tables brief §4.3 (M1): the word sources that are not vocabulary pools. Each source reads its old file, gives its rows, and rebuilds the old lists from the rows.
// Rows from these sources carry `from`. A source's rows are written in its own order, so each owner's list keeps its old order (see `collapse`).
import { collapse, expand, readJson } from "../lib.mjs";
import { grammarWords } from "../grammar/build.mjs";
import { catOfPool } from "./cats.mjs";

const title = (s) => s.replace(/(^|[ -])([a-z])/g, (_m, a, b) => a + b.toUpperCase());
const ordered = (obj) => Object.entries(obj);

// ── Own fills of the 6b–6d cultures ("Oak@ft": a word and the landscapes it is drawn in) ─────────────────────────────────────────────────

/** The module biome letters of src/tier6a.ts `MODULE_BIOME` (s serves seas and charts), as settings. */
const LETTER_SETTING = { d: "desert", f: "forest", g: "grassland", w: "wetland", m: "moor", t: "mountain", c: "coast", s: "sea", a: "farmland" };
const SETTING_LETTER = Object.fromEntries(Object.entries(LETTER_SETTING).map(([l, s]) => [s, l]));
const FILL_CAT = { trees: "tree", plants: "flora", birds: "bird", beasts: "beast", water: "creature" };
const FILL_FILES = ["tier6b", "tier6c", "tier6d"];

const oldFills = () => Object.fromEntries(FILL_FILES.map((f) => [f, readJson(`src/data/${f}.json`).fills ?? {}]));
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
  /** { "file|culture|kind": [raw, ...] } */
  old: () => { const out = {}; for (const [file, fills] of Object.entries(oldFills())) for (const [culture, kinds] of Object.entries(fills)) for (const [kind, list] of Object.entries(kinds)) out[`${file}|${culture}|${kind}`] = list; return out; },
  fromRows: (rows) => {
    const lists = expand(rows.filter((r) => r.own).map((r) => ({ entry: r, owners: r.c, group: `${r.from}|${r.fill}` })));
    const out = {};
    for (const [k, list] of lists) {
      const [culture, group] = k.split("\u0001");
      const [file, kind] = group.split("|");
      out[`${file}|${culture}|${kind}`] = list.map((r) => (r.setting ? `${r.forms.sg}@${Object.keys(r.setting).map((s) => SETTING_LETTER[s]).join("")}` : r.forms.sg));
    }
    return out;
  },
};

// ── biomes.json word lists, and its irregular plurals ──────────────────────────────────────────────────────────────────────────────────────

const BIOME_CAT = { wildAnimals: "beast", birds: "bird", creatures: "creature", trees: "tree", plants: "flora", crops: "crop", livestock: "livestock", lifeways: "folk", sacred: "sacred", materials: "material", ground: "substance", resources: "material", seasons: "season" };
const isStrList = (a) => a.length > 0 && a.every((x) => typeof x === "string");
const isTupleList = (a) => a.length > 0 && a.every((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && typeof x[1] === "number");
/** Every non-empty word list of biomes.json: { poolPath: { tuple, items } }; the path names the biome by id. */
function oldBiomeLists() {
  const b = readJson("src/data/biomes.json");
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
  return walk(readJson("src/data/biomes.json"), "");
}
const biomeCat = (path) => {
  const parts = path.split("/");
  const leaf = parts[parts.length - 1];
  if (BIOME_CAT[leaf]) return BIOME_CAT[leaf];
  return parts.includes("water") ? "water generic" : "land generic";
};
export const biomes = {
  name: "biomes.json word lists",
  before: () => Object.values(oldBiomeLists()).reduce((n, l) => n + l.items.length, 0) + Object.keys(readJson("src/data/biomes.json").irregularPlurals).length,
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
    for (const [k, v] of Object.entries(readJson("src/data/biomes.json").irregularPlurals)) rows.push({ cat: catOfPool("biomes/irregularPlurals"), forms: { sg: title(k), pl: title(v) }, lc: true, pool: ["biomes/irregularPlurals"], from: "biomes" });
    return rows;
  },
  old: () => ({ lists: Object.fromEntries(Object.entries(oldBiomeLists()).map(([p, l]) => [p, l.items])), irregular: readJson("src/data/biomes.json").irregularPlurals }),
  fromRows: (rows) => {
    const mine = rows.filter((r) => r.from === "biomes");
    const irregular = {};
    for (const r of mine.filter((r) => r.pool[0] === "biomes/irregularPlurals")) irregular[r.forms.sg.toLowerCase()] = r.forms.pl.toLowerCase();
    const lists = expand(mine.filter((r) => r.pool[0] !== "biomes/irregularPlurals").map((r) => ({ entry: r, owners: r.pool, group: "" })));
    const out = {};
    for (const [k, list] of lists) {
      const path = k.split("\u0001")[0];
      out[path] = list.map((r) => { const w = r.lc ? r.forms.sg.toLowerCase() : r.forms.sg; return r.x !== undefined ? [w, r.x] : w; });
    }
    return { lists: out, irregular };
  },
};

// ── name-words.json categories ────────────────────────────────────────────────────────────────────────────────────────────────────────────

const NAME_CAT = { "domestic-animal": "livestock", "wild-animal": "beast", bird: "bird", "fish-and-other-creatures": "creature", tree: "tree", "wild-plant": "flora", crop: "crop", colour: "colour", size: "quality", age: "quality", "position-or-direction": "direction", shape: "quality", "quality-or-condition": "quality", number: "number", landform: "land generic", "water-or-wetland-feature": "water generic", "soil-or-ground": "substance", "built-feature": "built generic", activity: "trade", produce: "goods", "religious-association": "sacred", season: "season", "supernatural-being": "monster", resource: "material", "ethnic-or-cultural-group": "folk", "settler-group": "folk", "status-or-role": "figure", ship: "object", "assembly-or-law": "place", "emotion-or-aspiration": "ideal", "event-or-incident": "event", "calendar-date-or-feast": "festival", "imperial-claim": "ideal", "classical-biblical-or-legendary-name": "place", "honorific-title": "title", "distance-or-survey-mark": "number" };
export const nameWords = {
  name: "name-words.json categories",
  before: () => Object.values(readJson("src/data/name-words.json").categories).reduce((n, l) => n + l.length, 0),
  rows: () => {
    const items = [];
    for (const [cat, list] of Object.entries(readJson("src/data/name-words.json").categories)) for (const e of list) {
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
  old: () => readJson("src/data/name-words.json").categories,
  fromRows: (rows) => {
    const lists = expand(rows.filter((r) => r.from === "name-words").map((r) => ({ entry: r, owners: r.pool, group: "" })));
    const out = {};
    for (const [k, list] of lists) {
      out[k.split("\u0001")[0].replace("name-words/", "")] = list.map((r) => {
        const { forms, id: _i, cat: _c, pool: _p, from: _f, setting: _s, ...rest } = r;
        const e = { modern: forms.sg };
        if (forms.pl !== undefined) e.plural = forms.pl;
        e.forms = forms.alt;
        if (forms.trad !== undefined) e.traditional = forms.trad;
        if (forms.tradForms !== undefined) e.traditionalForms = forms.tradForms;
        return { ...e, ...rest };
      });
    }
    return out;
  },
};

// ── place-shape-words.json ────────────────────────────────────────────────────────────────────────────────────────────────────────────────

export const shapeWords = {
  name: "place-shape-words.json",
  before: () => { const p = readJson("src/data/place-shape-words.json"); return Object.values(p.words).reduce((n, w) => n + w.words.length, 0) + p.rewrites.length + p.variants.length; },
  rows: () => {
    const p = readJson("src/data/place-shape-words.json");
    const rows = [];
    for (const [generic, v] of Object.entries(p.words)) {
      if (v.words.length !== v.plurals.length) throw new Error(`place-shape-words ${generic}: words and plurals differ in length`);
      v.words.forEach((w, i) => rows.push({ cat: "generic", forms: { sg: w, pl: v.plurals[i] }, pool: [`shapeWord/${generic}`], from: "place-shape-words" }));
    }
    for (const r of p.rewrites) rows.push({ cat: "generic", forms: { sg: r.word, pl: r.plural }, pool: ["shapeRewrite"], rw: { generic: r.generic, structure: r.structure, category: r.category }, from: "place-shape-words" });
    for (const r of p.variants) rows.push({ cat: "generic", forms: { sg: r.variant, pl: r.plural }, pool: ["shapeVariant"], of: r.generic, r: r.regions, from: "place-shape-words" });
    return rows;
  },
  old: () => { const p = readJson("src/data/place-shape-words.json"); return { words: p.words, rewrites: p.rewrites, variants: p.variants }; },
  fromRows: (rows) => {
    const mine = rows.filter((r) => r.from === "place-shape-words");
    const words = {};
    for (const r of mine.filter((r) => r.pool[0].startsWith("shapeWord/"))) { const g = r.pool[0].slice(10); (words[g] ??= { words: [], plurals: [] }).words.push(r.forms.sg); words[g].plurals.push(r.forms.pl); }
    return {
      words,
      rewrites: mine.filter((r) => r.pool[0] === "shapeRewrite").map((r) => ({ generic: r.rw.generic, structure: r.rw.structure, category: r.rw.category, word: r.forms.sg, plural: r.forms.pl })),
      variants: mine.filter((r) => r.pool[0] === "shapeVariant").map((r) => ({ generic: r.of, variant: r.forms.sg, plural: r.forms.pl, regions: r.r })),
    };
  },
};

// ── The world settlement lists ("Ox|Oxen" gives an irregular plural; a trailing "~" marks a word that never fuses) ───────────────────────────

const WORLD_FILES = [["world-place-names", (j) => j.cultures], ["north5b", (j) => j.settlement.cultures], ["tier6a", (j) => j.settlement.cultures], ["tier6b", (j) => j.settlement.cultures], ["tier6c", (j) => j.settlement.cultures ?? []], ["tier6d", (j) => j.settlement.cultures ?? []]];
const LIST_CAT = { domestic: "livestock", wild: "beast", bird: "bird", tree: "tree", plant: "flora", adj: "quality", colour: "colour", size: "quality", animal: "beast", name: "person", god: "deity", holy: "sacred", church: "built generic", water: "water generic", hill: "land generic", field: "land generic", castle: "built generic", craft: "trade", town: "built generic", river: "water generic", valley: "land generic", farm: "built generic", spring: "water generic", chapel: "built generic", mine: "built generic", mead: "land generic", saint: "holy", fort: "built generic", han: "built generic", bazaar: "built generic", mosque: "built generic", baths: "built generic", pasture: "land generic", steppe: "land generic", spec: "word", gen: "generic" };
const oldWorldLists = () => { const out = {}; for (const [f, get] of WORLD_FILES) for (const c of get(readJson(`src/data/${f}.json`))) for (const [kind, list] of Object.entries(c.lists ?? {})) out[`${f}|${c.id}|${kind}`] = list; return out; };
function wordOf(s) {
  const nf = s.endsWith("~");
  const t = nf ? s.slice(0, -1) : s;
  const i = t.indexOf("|");
  const forms = i < 0 ? { sg: t } : { sg: t.slice(0, i), pl: t.slice(i + 1) };
  return { forms, nf };
}
export const world = {
  name: "world settlement lists",
  before: () => Object.values(oldWorldLists()).reduce((n, l) => n + l.length, 0),
  rows: () => {
    const items = [];
    for (const [k, list] of Object.entries(oldWorldLists())) {
      const [f, culture, kind] = k.split("|");
      for (const s of list) {
        const { forms, nf } = wordOf(s);
        const entry = { cat: LIST_CAT[kind] ?? "word", forms };
        if (nf) entry.nf = true;
        items.push({ owner: culture, group: `${f}|${kind}`, entry });
      }
    }
    return collapse(items).map(({ entry, owners, group }) => { const [f, kind] = group.split("|"); return { ...entry, c: owners, list: kind, from: f }; });
  },
  old: oldWorldLists,
  fromRows: (rows) => {
    const lists = expand(rows.filter((r) => r.list !== undefined).map((r) => ({ entry: r, owners: r.c, group: `${r.from}|${r.list}` })));
    const out = {};
    for (const [k, list] of lists) {
      const [culture, group] = k.split("\u0001");
      const [f, kind] = group.split("|");
      out[`${f}|${culture}|${kind}`] = list.map((r) => `${r.forms.sg}${r.forms.pl !== undefined ? `|${r.forms.pl}` : ""}${r.nf ? "~" : ""}`);
    }
    return out;
  },
};
void ordered;
// The world settlement lists are rows of step 3C (scripts/tables/settlement/), with every other list and size map of the settlement files.
export const OTHER_SOURCES = { fills, biomes, nameWords, shapeWords, grammarWords };
