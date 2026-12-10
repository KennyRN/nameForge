// Single tables brief §18.5 (M3 step 3D): the borrowed British and colonial grammars. `place-shapes.json`, `colonial-shapes.json` and `name-words.json` build names from
// categories, tiers, structures and contexts, so they stay grammars: `src/data/tables/grammars.json` holds them without their words (affix forms, colonial generics,
// prefix forms, linking words: word rows, `grammarWords` below; the category words and the shape words were rows already) and without their reference-only text
// (examples, senses, source elements: `scripts/tables/reference/`). The old files are rebuilt from the three parts by `oldFilesFromParts`, which the parity test runs.
import { readJson } from "../lib.mjs";
import { catOfPool } from "../words/cats.mjs";

/** The keys whose values are reference text only: no engine reads them (checked against src/placeShapes.ts, src/colonialShapes.ts and src/names/). */
export const REFERENCE_KEYS = new Set(["sense", "sourceElements", "examples", "covers", "semanticForm", "frequency", "notes", "section"]);

/** A value without its reference keys, and the reference keys on their own in the same shape (arrays aligned by index, null where there is nothing). */
export function stripReference(v) {
  if (Array.isArray(v)) {
    const parts = v.map(stripReference);
    const ref = parts.some((p) => p.ref !== undefined) ? parts.map((p) => p.ref ?? null) : undefined;
    return { grammar: parts.map((p) => p.grammar), ref };
  }
  if (v && typeof v === "object") {
    const grammar = {};
    const ref = {};
    for (const [k, x] of Object.entries(v)) {
      if (REFERENCE_KEYS.has(k)) { ref[k] = x; continue; }
      const p = stripReference(x);
      grammar[k] = p.grammar;
      if (p.ref !== undefined) ref[k] = p.ref;
    }
    return { grammar, ref: Object.keys(ref).length ? ref : undefined };
  }
  return { grammar: v, ref: undefined };
}
/** The inverse of `stripReference`. */
export function putReference(g, r) {
  if (r === undefined || r === null) return g;
  if (Array.isArray(g)) return g.map((x, i) => putReference(x, r[i]));
  if (g && typeof g === "object") {
    const out = {};
    for (const k of new Set([...Object.keys(g), ...Object.keys(r)])) out[k] = REFERENCE_KEYS.has(k) ? r[k] : putReference(g[k], r[k]);
    return out;
  }
  return g;
}

const PARTS = {
  placeShapes: { file: "place-shapes", drop: [] },
  colonialShapes: { file: "colonial-shapes", drop: [] },
  nameWords: { file: "name-words", drop: ["categories", "colonialGenerics", "prefixForms", "prefixVariantForms", "linkingWords"] },
};
const oldFile = (name) => { const { $comment: _c, version: _v, ...rest } = readJson(`src/data/${PARTS[name].file}.json`); return rest; };

/**
 * Brief 8 §21.2: what each grammar category is filled from: a role of `names.json` (`{ role }`), or a word category of `tags.json` (`{ cat }`). A test checks that every category is linked.
 * The old files have no such field, so `oldFilesFromParts` and the loader leave it out again.
 */
export const FILLS = {
  placeShapes: {
    "personal-name": { role: "person" }, "folk-group": { role: "folk" }, "status-or-role": { cat: "figure" }, "ethnic-or-cultural-group": { role: "folk" },
    "saint-or-holy-person": { role: "holy person" }, deity: { role: "deity" }, "supernatural-being": { cat: "monster" },
    "domestic-animal": { cat: "livestock" }, "wild-animal": { cat: "beast" }, bird: { cat: "bird" }, "fish-and-other-creatures": { cat: "creature" },
    tree: { cat: "tree" }, "wild-plant": { cat: "flora" }, crop: { cat: "crop" },
    "river-or-stream-name": { role: "river" }, landform: { cat: "land generic" }, "water-or-wetland-feature": { cat: "water generic" }, "soil-or-ground": { cat: "land generic" },
    "built-feature": { cat: "built generic" }, "earlier-or-district-name": { role: "earlier or district name" },
    colour: { cat: "colour" }, size: { cat: "quality" }, age: { cat: "quality" }, "position-or-direction": { cat: "direction" }, shape: { cat: "quality" }, "quality-or-condition": { cat: "quality" }, number: { cat: "number" },
    activity: { cat: "work" }, produce: { cat: "goods" }, "religious-association": { cat: "sacred" }, "assembly-or-law": { cat: "event" }, season: { cat: "season" },
    "empty-slot": { none: true },
  },
  colonialShapes: {
    "monarch-ruler-or-dynasty": { role: "monarch" }, "royal-woman": { role: "royal woman" }, "honorific-title": { cat: "figure" }, "official-patron-or-sponsor": { role: "official" },
    "commander-or-conqueror": { role: "commander" }, "explorer-or-founder": { role: "explorer" }, "settler-group": { role: "folk" },
    "native-place-name": { role: "place" }, "native-people-or-tribe": { role: "tribal name" }, "calendar-date-or-feast": { cat: "time" },
    "colonial-deity": { role: "colonial deity" }, "local-deity": { role: "local deity" }, "homeland-place-name": { role: "homeland place name" },
    "classical-biblical-or-legendary-name": { role: "hero" }, ship: { role: "ship" }, "event-or-incident": { role: "event" },
    "emotion-or-aspiration": { cat: "quality" }, "imperial-claim": { cat: "fixed" }, resource: { cat: "goods" }, "distance-or-survey-mark": { cat: "number" },
  },
};
/** The grammars as the old files held them, without the words that are rows: the place-shapes affixes lose their `forms` and the colonial `affixTypes` theirs. */
function grammarOf(name) {
  const f = oldFile(name);
  for (const k of PARTS[name].drop) delete f[k];
  if (name === "placeShapes") f.affixes = f.affixes.map(({ forms: _f, ...a }) => a);
  if (name === "colonialShapes") f.affixTypes = Object.fromEntries(Object.entries(f.affixTypes).map(([k, { forms: _f, ...a }]) => [k, a]));
  if (FILLS[name]) f.categories = f.categories.map((c) => {
    if (!FILLS[name][c.id]) throw new Error(`grammar category ${name}/${c.id} has no fills link (brief 8 §21.2)`);
    return { ...c, fills: FILLS[name][c.id] };
  });
  return f;
}

/** `grammars.json` (the grammar of the three files) and the reference text (one object for each file). */
export function buildGrammars() {
  const grammars = {};
  const reference = {};
  for (const name of Object.keys(PARTS)) {
    const { grammar, ref } = stripReference(grammarOf(name));
    grammars[name] = grammar;
    reference[name] = ref ?? {};
  }
  return { grammars: { $comment: "Single tables brief §18.5 (M3 step 3D). Generated by npm run tables from scripts/tables/grammar/. Do not edit by hand. The borrowed British and colonial grammars and the name-words fusion rules: categories, tiers, groups, structures, word orders, contexts, traditions. Their words are rows in words.json; their reference text is in scripts/tables/reference/.", ...grammars }, reference };
}

// ── The words of the three files that are not in the word rows already ─────────────────────────────────────────────────────────────────────────

const slotOf = (f) => (f.slotCategory !== undefined ? { slot: f.slotCategory } : {});
/** What the rows hold, in the shape the old files hold it. */
const oldWords = () => {
  const p = readJson("src/data/place-shapes.json"), c = readJson("src/data/colonial-shapes.json"), w = readJson("src/data/name-words.json");
  return {
    placeAffixForms: Object.fromEntries(p.affixes.map((a) => [a.id, a.forms])),
    colonialAffixForms: Object.fromEntries(Object.entries(c.affixTypes).map(([k, a]) => [k, a.forms])),
    colonialGenerics: w.colonialGenerics,
    prefixForms: w.prefixForms,
    prefixVariantForms: w.prefixVariantForms,
    linkingWords: w.linkingWords,
  };
};
/**
 * §21.1 and §24.4 (milestone 5A): the part of the colonial generator a colonial word belongs to, where the grammar says. A generic id is listed in the groups of colonial-shapes.json,
 * as a plain string (both parts) or with the parts it serves; the parts it serves anywhere are the union. Part 2 only is `colonial2`, part 2a only `colonial2a`, and a word the grammar
 * does not tie to one part (both parts, and every affix, prefix and linking word) is `colonial`.
 */
function genericParts() {
  const use = new Map();
  for (const g of readJson("src/data/colonial-shapes.json").groups) for (const e of g.generics) {
    const id = typeof e === "string" ? e : e.id;
    const parts = typeof e === "string" ? ["2", "2a"] : e.parts;
    use.set(id, new Set([...(use.get(id) ?? []), ...parts]));
  }
  return use;
}
const colonialSrc = (parts) => (parts && parts.size === 1 ? (parts.has("2") ? "colonial2" : "colonial2a") : "colonial");

export const grammarWords = {
  name: "borrowed grammars: affix forms, colonial generics, prefix forms, linking words",
  before: () => { const o = oldWords(); return Object.values(o.placeAffixForms).flat().length + Object.values(o.colonialAffixForms).flat().length + Object.values(o.colonialGenerics).flat().length + Object.keys(o.prefixForms).length + Object.keys(o.prefixVariantForms).length + o.linkingWords.length; },
  rows: () => {
    const o = oldWords();
    const rows = [];
    const from = "borrowed-grammars";
    for (const [id, forms] of Object.entries(o.placeAffixForms)) for (const f of forms) rows.push({ cat: catOfPool(`affixForm/place/${id}`), forms: { sg: f.text }, pool: [`affixForm/place/${id}`], pos: f.position, ...slotOf(f), src: "british", from });
    for (const [id, forms] of Object.entries(o.colonialAffixForms)) for (const f of forms) rows.push({ cat: catOfPool(`affixForm/colonial/${id}`), forms: { sg: f.text }, pool: [`affixForm/colonial/${id}`], pos: f.position, ...slotOf(f), src: "colonial", from });
    const parts = genericParts();
    for (const [id, list] of Object.entries(o.colonialGenerics)) for (const w of list) rows.push({ cat: "generic", forms: { sg: w }, pool: [`colonialGeneric/${id}`], src: colonialSrc(parts.get(id)), from });
    for (const [id, prefix] of Object.entries(o.prefixForms)) rows.push({ cat: catOfPool("prefixForm"), forms: { sg: prefix }, pool: ["prefixForm"], of: id, src: "colonial", from });
    for (const [id, v] of Object.entries(o.prefixVariantForms)) rows.push({ cat: catOfPool("prefixVariant"), forms: { sg: v.prefix }, pool: ["prefixVariant"], of: id, var: v.variant, src: "colonial", from });
    for (const w of o.linkingWords) rows.push({ cat: catOfPool("linkingWord"), forms: { sg: w }, pool: ["linkingWord"], src: "colonial", from });
    return rows;
  },
  old: oldWords,
  fromRows: (rows) => wordsFromRows(rows),
};
/** The old lists from the rows (the loader does the same in TypeScript). */
export function wordsFromRows(rows) {
  const out = { placeAffixForms: {}, colonialAffixForms: {}, colonialGenerics: {}, prefixForms: {}, prefixVariantForms: {}, linkingWords: [] };
  for (const r of rows) {
    if (!r.pool) continue;
    const pool = r.pool[0];
    if (pool.startsWith("affixForm/")) {
      const [, which, id] = pool.split("/");
      const f = { text: r.forms.sg, position: r.pos };
      if (r.slot !== undefined) f.slotCategory = r.slot;
      ((which === "place" ? out.placeAffixForms : out.colonialAffixForms)[id] ??= []).push(f);
    } else if (pool.startsWith("colonialGeneric/")) (out.colonialGenerics[pool.slice(16)] ??= []).push(r.forms.sg);
    else if (pool === "prefixForm") out.prefixForms[r.of] = r.forms.sg;
    else if (pool === "prefixVariant") out.prefixVariantForms[r.of] = { variant: r.var, prefix: r.forms.sg };
    else if (pool === "linkingWord") out.linkingWords.push(r.forms.sg);
  }
  return out;
}

/** The three old files rebuilt from `grammars.json`, the reference text, the word rows and the category words (for the parity test). */
export function oldFilesFromParts(grammars, reference, rows, categories) {
  const w = wordsFromRows(rows);
  const place = putReference(grammars.placeShapes, reference.placeShapes);
  place.affixes = place.affixes.map((a) => ({ ...a, forms: w.placeAffixForms[a.id] }));
  const noFills = (g) => ({ ...g, categories: g.categories.map(({ fills: _f, ...c }) => c) });
  Object.assign(place, noFills(place));
  const colonial = noFills(putReference(grammars.colonialShapes, reference.colonialShapes));
  colonial.affixTypes = Object.fromEntries(Object.entries(colonial.affixTypes).map(([k, a]) => [k, { ...a, forms: w.colonialAffixForms[k] }]));
  const names = putReference(grammars.nameWords, reference.nameWords);
  return { placeShapes: place, colonialShapes: colonial, nameWords: { categories, ...names, colonialGenerics: w.colonialGenerics, prefixForms: w.prefixForms, prefixVariantForms: w.prefixVariantForms, linkingWords: w.linkingWords } };
}
/** The three old files as they are, without `$comment` and `version`. */
export const oldFiles = () => ({ placeShapes: oldFile("placeShapes"), colonialShapes: oldFile("colonialShapes"), nameWords: oldFile("nameWords") });
