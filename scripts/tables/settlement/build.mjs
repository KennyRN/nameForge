// Single tables brief §18.4 (milestone 3, step 3C): the settlement templates and size maps of tier6a–d.json, settlement-names.json, world-place-names.json and the
// settlement part of north5b.json. A template with its size codes ("Saint {saint}": "hvtcg") is a shape row with `sz`; a template with a weight is a shape row
// with `w`; a word with size codes (a generic or an affix) is a word row with `sz`; a list word is a word row. `list` is the place of each in its old file
// ("tier6a:settlement.sizes.french.eras.medieval"), and rows follow the old key order. What remains of each file (the cultures' labels and guides, the era maps,
// the Markov corpora, the labels) is module configuration (§18.2), kept in config-urban.json with each extracted list left as a null.
import { ids, readJson, slug } from "../lib.mjs";
import { LIST_KIND_CAT } from "../words/cats.mjs";

export const SETTLEMENT_FILES = ["tier6a", "tier6b", "tier6c", "tier6d", "settlement-names", "world-place-names", "north5b", "inn-signs"];
/** The size codes of a template or a word, and the tags they stand for (§18.4). */
export const SIZE_CODE = { h: "hamlet", v: "village", t: "town", c: "city", g: "great" };
const CODES = /^[hvtcg]+$/;
/** The word lists of the old files hold some words as "Ox|Oxen" (a plural of its own) and "Word~" (never fused). */
export function wordOf(s) {
  const nf = s.endsWith("~");
  const t = nf ? s.slice(0, -1) : s;
  const i = t.indexOf("|");
  return { forms: i < 0 ? { sg: t } : { sg: t.slice(0, i), pl: t.slice(i + 1) }, nf };
}
export const rawOf = (r) => `${r.forms.sg}${r.forms.pl !== undefined ? `|${r.forms.pl}` : ""}${r.nf ? "~" : ""}`;
/** The word categories of the old list kinds (as the world lists were converted in milestone 1). */
// Brief 8 §23.2 (M4): the world lists of people are person categories (and the lists of peoples, gods and holy things their own), so the people and holy dials see them.
const LIST_CAT = { person: "person", emperor: "person", founder: "person", king: "person", lord: "person", monarch: "person", pharaoh: "person", surname: "person", prince: "person", sage: "person", raja: "person", tribe: "folk", people: "folk", ggod: "deity", holyname: "holy", spirit: "holy", colours: "colour", creatures: "creature", descriptions: "quality", objects: "object", persons: "person", places: "place", trades: "trade", domestic: "livestock", wild: "beast", bird: "bird", tree: "tree", plant: "flora", adj: "quality", colour: "colour", size: "quality", animal: "beast", name: "person", god: "deity", holy: "sacred", church: "built generic", water: "water generic", hill: "land generic", field: "land generic", castle: "built generic", craft: "trade", town: "built generic", river: "water generic", valley: "land generic", farm: "built generic", spring: "water generic", chapel: "built generic", mine: "built generic", mead: "land generic", saint: "holy", fort: "built generic", han: "built generic", bazaar: "built generic", mosque: "built generic", baths: "built generic", pasture: "land generic", steppe: "land generic", spec: "word", gen: "generic" };

/** The category of a list kind: the first table's where it names one, else the §24.4 table. */
const listCat = (kind) => (LIST_CAT[kind] && LIST_CAT[kind] !== "word" ? LIST_CAT[kind] : LIST_KIND_CAT[kind] ?? "word");

const isStrs = (a) => a.length > 0 && a.every((x) => typeof x === "string");
const isPairs = (a) => a.length > 0 && a.every((x) => Array.isArray(x) && x.length === 2 && typeof x[0] === "string" && typeof x[1] === "number");
const isSizeMap = (o) => { const v = Object.values(o); return v.length > 0 && v.every((x) => typeof x === "string" && CODES.test(x)); };

/** The file without its lists (each a null) and what was taken out: { path: [segments], type }. `fills` and `vocab` are word rows already (the own fills and the pools). */
function strip(file, json) {
  const found = [];
  const walk = (v, path) => {
    const last = path[path.length - 1], prev = path[path.length - 2];
    if (Array.isArray(v)) {
      if (isPairs(v) && last === "templates") { found.push({ path, type: "pairs", entries: v }); return null; }
      if (isStrs(v) && (prev === "lists" || (file === "inn-signs" && path.length === 3 && path[0] === "cultures"))) { found.push({ path, type: "words", entries: v }); return null; }
      return v.map((x, i) => walk(x, [...path, String(i)]));
    }
    if (v && typeof v === "object") {
      if (isSizeMap(v)) { found.push({ path, type: "sizemap", entries: v }); return null; }
      return Object.fromEntries(Object.entries(v).filter(([k]) => !(path.length <= 1 && (k === "fills" || k === "vocab"))).map(([k, x]) => [k, walk(x, [...path, k])]));
    }
    return v;
  };
  return { skeleton: walk(json, []), found };
}

/** The culture a list belongs to: the id of the nearest culture object (one with a homelandBiome), or the key under sizes, augmentSizes, newEras, world and norseRegions. */
function cultureOf(json, path) {
  let node = json, id;
  for (let i = 0; i < path.length; i++) {
    node = node?.[path[i]];
    if (node && typeof node === "object" && !Array.isArray(node) && typeof node.id === "string" && "homelandBiome" in node) id = node.id;
    if (["sizes", "augmentSizes", "newEras", "world"].includes(path[i]) && path[i + 1] && !/^\d+$/.test(path[i + 1])) id = path[i + 1];
    if (path[i] === "norseRegions") id = "norse";
  }
  return id;
}
/** The era codes an era id stands for, where the file's era map has them. */
function eraCodes(json, culture, path) {
  const map = json.settlement?.eraMap?.[culture];
  if (!map) return undefined;
  const at = path.findIndex((s) => s === "eras" || s === "newEras");
  const era = at >= 0 ? path[at + 1] : undefined;
  const id = era && /^\d+$/.test(era) ? json.settlement?.newEras?.[culture]?.[Number(era)]?.id : era;
  return id && map[id] ? map[id] : undefined;
}

export function buildSettlement() {
  const nextId = ids();
  const shapes = [], words = [], skeletons = {};
  for (const file of SETTLEMENT_FILES) {
    const json = readJson(`src/data/${file}.json`);
    let skeleton;
    let found;
    if (file === "north5b") {
      // The urban lists of north5b.json are rows already (step 3B): take the settlement part alone.
      ({ skeleton, found } = strip(file, { settlement: json.settlement }));
      skeleton = { ...skeleton };
    } else ({ skeleton, found } = strip(file, json));
    skeletons[file] = file === "north5b" ? skeleton : skeleton;
    const src = file === "world-place-names" ? "world" : file === "inn-signs" ? "own" : "settlement";
    const root = file === "north5b" ? { settlement: json.settlement } : json;
    for (const { path, type, entries } of found) {
      const list = `${file}:${path.join(".")}`;
      const culture = cultureOf(root, path);
      const e = eraCodes(root, culture, path);
      const kind = path[path.length - 1];
      const tpl = type === "pairs" || (type === "sizemap" && !["lists", "generics", "affixes"].some((s) => path.includes(s)));
      const base = (idText) => nextId(`${file}.${slug(path.join("-"))}.${slug(idText)}`);
      if (type === "pairs") for (const [p, w] of entries) shapes.push({ id: base(p), p, feature: ["settlement"], setting: { urban: 1 }, ...(culture ? { c: [culture] } : {}), ...(e ? { e } : {}), w, src, list, from: list });
      else if (type === "sizemap" && tpl) for (const [p, code] of Object.entries(entries)) shapes.push({ id: base(p), p, feature: ["settlement"], setting: { urban: 1 }, ...(culture ? { c: [culture] } : {}), ...(e ? { e } : {}), sz: [...code].map((k) => SIZE_CODE[k]), w: 1, src, list, from: list });
      else if (type === "sizemap") {
        const cat = path.includes("generics") ? "generic" : path.includes("affixes") ? "quality" : listCat(kind);
        for (const [w, code] of Object.entries(entries)) words.push({ id: base(w), cat, forms: { sg: w }, ...(culture ? { c: [culture] } : {}), sz: [...code].map((k) => SIZE_CODE[k]), src, list, from: list });
      } else for (const s of entries) {
        const { forms, nf } = wordOf(s);
        words.push({ id: base(forms.sg), cat: listCat(kind), forms, ...(nf ? { nf: true } : {}), ...(culture ? { c: [culture] } : {}), src, list, from: list });
      }
    }
  }
  return { shapes, words, skeletons };
}

const CODE_OF = Object.fromEntries(Object.entries(SIZE_CODE).map(([k, v]) => [v, k]));
/** The old lists rebuilt from the rows: { list: array or object }. */
export function listsFromSettlementRows(shapeRows, wordRows) {
  const out = new Map();
  const push = (list, item, key, code) => {
    if (code !== undefined) { if (!out.has(list)) out.set(list, {}); out.get(list)[key] = code; } else { if (!out.has(list)) out.set(list, []); out.get(list).push(item); }
  };
  for (const r of shapeRows) if (r.list !== undefined && (r.src === "settlement" || r.src === "world")) r.sz ? push(r.list, null, r.p, r.sz.map((s) => CODE_OF[s]).join("")) : push(r.list, [r.p, r.w]);
  for (const r of wordRows) if (r.list !== undefined) r.sz ? push(r.list, null, r.forms.sg, r.sz.map((s) => CODE_OF[s]).join("")) : push(r.list, rawOf(r));
  return out;
}
export function oldSettlementLists() {
  const out = new Map();
  for (const file of SETTLEMENT_FILES) {
    const json = readJson(`src/data/${file}.json`);
    const { found } = strip(file, file === "north5b" ? { settlement: json.settlement } : json);
    for (const { path, entries } of found) out.set(`${file}:${path.join(".")}`, entries);
  }
  return out;
}
