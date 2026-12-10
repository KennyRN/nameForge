// Single tables brief §4.3 (M1): the vocabulary pools (settlement-vocab.json, north5a.json and north5b.json `vocab.pools`) as word rows.
// A word stored in several pools becomes one row with a `pool` list. A cultureExtra list is the pool name with "@culture" after it.
import { collapse, expand, ids, readJson, slug } from "../lib.mjs";
import { catOfPool } from "./cats.mjs";
import { buildRegions } from "../regions/build.mjs";

export const POOL_SOURCES = [
  ["settlement-vocab", () => readJson("src/data/settlement-vocab.json").pools],
  ["north5a", () => readJson("src/data/north5a.json").vocab.pools],
  ["north5b", () => readJson("src/data/north5b.json").vocab.pools],
];

/** The pools as `SETTLEMENT_VOCAB.pools` holds them, and which file each came from. */
export function oldPools() {
  const pools = {};
  const source = {};
  for (const [name, read] of POOL_SOURCES) for (const [p, v] of Object.entries(read())) { if (pools[p]) throw new Error(`pool ${p} in two sources`); pools[p] = v; source[p] = name; }
  return { pools, source };
}

/** Which old region views read each pool: the pool names that shapes name in a `{pool}` slot, by the module's view (and `beastPools`). */
function poolViews() {
  const W = readJson("src/data/wilds.json"), T = readJson("src/data/waters.json"), P = readJson("src/data/places.json"), R = readJson("src/data/route-names.json"), N = readJson("src/data/north5a.json");
  const out = new Map();
  const note = (view, text) => { for (const m of String(text).matchAll(/\{([A-Za-z0-9:]+?)(?::[a-z]+)?\}/g)) { if (!out.has(m[1])) out.set(m[1], new Set()); out.get(m[1]).add(view); } };
  const scan = (view, o) => { if (typeof o === "string") return; if (Array.isArray(o)) o.forEach((x) => scan(view, x)); else if (o && typeof o === "object") { if (typeof o.p === "string") note(view, o.p); for (const v of Object.values(o)) scan(view, v); } };
  scan("wilds", W.shapes); scan("wilds", W.cultureShapes); scan("places", P.shapes); scan("places", P.cultureShapes); scan("waters", T.shapes); scan("waters", T.hyper); scan("waters", T.cultureShapes); scan("routes", R.shapes); scan("routes", R.cultureShapes);
  for (const s of N.wilds.cultureShapes) note(["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"].includes(s.module) ? "places" : "wilds", s.p);
  for (const s of N.waters.cultureShapes) note("waters", s.p);
  for (const s of N.routes.cultureShapes) note("routes", s.p);
  for (const v of Object.values(W.beastPools ?? {})) { if (!out.has(v)) out.set(v, new Set()); out.get(v).add("wilds"); }
  for (const v of Object.values(P.beastPools ?? {})) { if (!out.has(v)) out.set(v, new Set()); out.get(v).add("places"); }
  return out;
}
const VIEW_ORDER = ["wilds", "places", "waters", "routes"];
let KEYS;
const keys = () => (KEYS ??= (() => {
  const { keyMap } = buildRegions();
  const back = { region: {}, biome: {} };
  for (const kind of ["region", "biome"]) for (const m of Object.values(keyMap[kind])) for (const [o, n] of Object.entries(m)) back[kind][n] = o;
  return { keyMap, back, views: poolViews(), ambiguous: [] };
})());
/** A word's `rt` or `bt` as a unique key: the key of the view that reads its pool (a pool read by two views that disagree gets the first view's key, and is listed). */
function mapTag(kind, pool, tag) {
  const K = keys();
  const views = [...(K.views.get(pool.split("@")[0]) ?? new Set(["wilds"]))].sort((a, b) => VIEW_ORDER.indexOf(a) - VIEW_ORDER.indexOf(b));
  const picked = views.map((v) => K.keyMap[kind][v]?.[tag]).filter((x) => x !== undefined);
  const distinct = [...new Set(picked)];
  // Brief §16.2: a word read by land and sea engines names one tag for each, land first; each engine applies the first that belongs to its own set.
  if (distinct.length > 1) { K.ambiguous.push({ pool, kind, tag, keys: distinct }); return distinct; }
  return distinct[0] ?? tag;
}
export const ambiguousTags = () => keys().ambiguous;
const unmapTag = (kind, key) => {
  if (!Array.isArray(key)) return keys().back[kind][key] ?? key;
  const olds = [...new Set(key.map((k) => keys().back[kind][k] ?? k))];
  if (olds.length !== 1) throw new Error(`tag list ${key} has two old names`);
  return olds[0];
};

/** A pool entry as a row: `w` and `pl` become `forms`. Every other key keeps its name and value. */
export function entryToRow(e, pool) {
  const { w, pl, ...rest } = e;
  const forms = { sg: w };
  if (pl !== undefined) forms.pl = pl;
  if (typeof rest.rt === "string") rest.rt = mapTag("region", pool, rest.rt);
  if (typeof rest.bt === "string") rest.bt = mapTag("biome", pool, rest.bt);
  return { forms, ...rest };
}
export function rowToEntry(row) {
  // `setting` (milestone 5C) says which settings a word evokes; the old pools have no such field.
  const { forms, setting: _setting, ...rest } = row;
  const e = { w: forms.sg };
  if (forms.pl !== undefined) e.pl = forms.pl;
  if (typeof rest.rt === "string") rest.rt = unmapTag("region", rest.rt);
  if (rest.bt !== undefined) rest.bt = unmapTag("biome", rest.bt);
  return { ...e, ...rest };
}
const ROW_ONLY = ["id", "cat", "pool", "forms"];

/**
 * Brief 8 §4.4 (M4D): directions are one concept with forms: "North" holds the adjective "Northern", which the `directionAdj` pool reads. The adjective rows fold into the
 * rows of the same direction, in the order of the `direction` pool, so both pools draw as before.
 */
const ADJ_OF = { North: "Northern", South: "Southern", East: "Eastern", West: "Western" };
function mergeDirections(rows) {
  const adjRows = new Map();
  for (const r of rows) if (r.owners.length === 1 && r.owners[0] === "directionAdj") adjRows.set(r.entry.forms.sg, r);
  const out = [];
  for (const r of rows) {
    if (adjRows.has(r.entry.forms.sg) && r.owners.length === 1 && r.owners[0] === "directionAdj") continue;
    const adj = r.owners.length === 1 && r.owners[0] === "direction" ? ADJ_OF[r.entry.forms.sg] : undefined;
    if (adj && adjRows.has(adj)) {
      const a = adjRows.get(adj);
      if (JSON.stringify({ ...a.entry, forms: 0 }) !== JSON.stringify({ ...r.entry, forms: 0 })) throw new Error(`direction ${r.entry.forms.sg} and ${adj} differ in more than their form`);
      out.push({ ...r, entry: { ...r.entry, forms: { ...r.entry.forms, adj } }, owners: [...r.owners, "directionAdj"] });
    } else out.push(r);
  }
  return out;
}

export function buildPoolWords() {
  const { pools, source } = oldPools();
  const items = [];
  let count = 0;
  for (const [pool, v] of Object.entries(pools)) {
    for (const k of Object.keys(v)) if (k !== "entries" && k !== "cultureExtra") throw new Error(`pool ${pool} has ${k}`);
    const cat = catOfPool(pool);
    for (const e of v.entries) { items.push({ owner: pool, group: cat, entry: entryToRow(e, pool) }); count++; }
    for (const [culture, list] of Object.entries(v.cultureExtra ?? {})) for (const e of list) { items.push({ owner: `${pool}@${culture}`, group: cat, entry: entryToRow(e, pool) }); count++; }
  }
  const rows = mergeDirections(collapse(items));
  const nextId = ids();
  const out = rows.map(({ entry, owners, group }) => {
    const { forms, ...rest } = entry;
    return { id: nextId(`${slug(forms.sg)}`), cat: group, forms, pool: owners, ...rest };
  });
  const bySource = {};
  for (const [p, v] of Object.entries(pools)) bySource[source[p]] = (bySource[source[p]] ?? 0) + v.entries.length + Object.values(v.cultureExtra ?? {}).reduce((n, l) => n + l.length, 0);
  const rowsBySource = {};
  for (const r of out) { const srcs = new Set(r.pool.map((o) => source[o.split("@")[0]])); const key = [...srcs].join("+"); rowsBySource[key] = (rowsBySource[key] ?? 0) + 1; }
  return { rows: out, count, bySource, rowsBySource, pools, source };
}

/** The pools as `poolEntries` would see them, rebuilt from the rows: { name: { entries, cultureExtra? } }, with the pool names from `poolNames`. */
export function poolsFromRows(rows, poolNames) {
  // A direction's adjective form is the word of the `directionAdj` pool (§4.4).
  rows = rows.flatMap((r) => (r.forms?.adj !== undefined && r.pool.includes("directionAdj") ? [{ ...r, forms: { sg: r.forms.sg }, pool: r.pool.filter((p) => p !== "directionAdj") }, { ...r, forms: { sg: r.forms.adj }, pool: ["directionAdj"] }] : [r]));
  const lists = expand(rows.map((r) => ({ entry: rowToEntry(Object.fromEntries(Object.entries(r).filter(([k]) => !["id", "cat", "pool"].includes(k)))), owners: r.pool, group: "" })));
  const out = {};
  for (const name of poolNames) out[name] = { entries: lists.get(`${name}\u0001`) ?? [] };
  for (const [k, list] of lists) {
    const [owner] = k.split("\u0001");
    if (!owner.includes("@")) continue;
    const [pool, culture] = owner.split("@");
    ((out[pool].cultureExtra ??= {}))[culture] = list;
  }
  return out;
}
void ROW_ONLY;
