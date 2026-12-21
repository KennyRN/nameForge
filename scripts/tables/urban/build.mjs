// Single tables brief §18.6 (milestone 3, step 3B): the urban shape lists (streets and districts, inns and taverns, buildings and landmarks, monuments and statues)
// and the four urban sections of north5b.json become shape rows, one row for each entry in its old order. A list's place in its old file is the row's `list`
// ("inns:cultureShapes.welsh"). What remains of each file (the words, kinds, sizes and multipliers) is module configuration (§18.2) and is kept in
// config-urban.json with each shape list left as a null, so the loader can put the rebuilt list back at its path.
import { ids, readJson, slug } from "../lib.mjs";

/** The old files with a shape list, and the feature each one names. A north5b section is named for its module. */
export const URBAN_FILES = [
  { key: "streets", file: "street-names", feature: "street" },
  { key: "inns", file: "inn-names", feature: "inn" },
  { key: "buildings", file: "building-names", feature: "building" },
  { key: "monuments", file: "monument-names", feature: "monument" },
  { key: "north5b", file: "north5b", feature: null },
];
const N5B_FEATURE = { streets: "street", inns: "inn", buildings: "building", monuments: "monument" };
/** The lists whose entries name their culture in a `culture` field (the row's `c` carries it); every other list's culture, if any, is the last segment of its path. */
export const CULTURE_FIELD = /^culture(Streets|Squares|Districts)$/;

/**
 * §19.1 (milestone 5A): a row's `kind` or `kinds` (tavern, chapel, mill, fort and so on) are features. A kind that is already a feature of another setting (the moor's stone, the
 * wetland's water, the farmland's works) takes its parent's name in front, so the two stay apart.
 */
const KIND_CLASH = new Set(["stone", "water", "works"]);
export const kindFeature = (parent, kind) => (kind === parent || !KIND_CLASH.has(kind) ? kind : `${parent}-${kind}`);
/** A row's features: its kinds' features, or the file's own feature where it names no kind. */
export const featuresOf = (parent, e) => {
  const kinds = e.kinds ?? (e.kind ? [e.kind] : []);
  return kinds.length ? [...new Set(kinds.map((k) => kindFeature(parent, k)))] : [parent];
};

const isList = (v) => Array.isArray(v) && v.length > 0 && v.every((x) => x && typeof x === "object" && !Array.isArray(x) && typeof x.p === "string");

/** A copy of `value` with every shape list a null, and the lists found: { path: [segments], entries }. */
function strip(value, path, found) {
  if (isList(value)) { found.push({ path, entries: value }); return null; }
  if (Array.isArray(value)) return value.map((x, i) => strip(x, [...path, String(i)], found));
  if (value && typeof value === "object") return Object.fromEntries(Object.entries(value).map(([k, x]) => [k, strip(x, [...path, k], found)]));
  return value;
}

/** Sacred places (§18.6): the `place` shapes of deity-names.json. The deities module keeps the rest of the file (its deity and pantheon shapes, domains and lists) as its own data. */
const isPlace = (e) => e.kind === "place";

/** The skeletons (the old files without their shape lists) and the rows. */
export function buildUrban() {
  const nextId = ids();
  const skeletons = {};
  const rows = [];
  /** Each kind feature and the feature it is a kind of. */
  const parents = {};
  {
    const d = readJson("src/data/deity-names.json");
    skeletons.deities = { ...d, shapes: d.shapes.filter((e) => !isPlace(e)) };
    for (const e of d.shapes.filter(isPlace)) {
      const row = { id: nextId(`deities.sacred.${slug(e.p)}`), p: e.p, feature: ["sacred"], setting: { sacred: 1 }, list: "deities:shapes" };
      for (const [k, v] of Object.entries(e)) if (k !== "p") row[k] = v;
      row.src = "own";
      row.from = "deities:shapes";
      rows.push(row);
    }
  }
  for (const { key, file, feature } of URBAN_FILES) {
    const found = [];
    skeletons[key] = strip(readJson(`src/data/${file}.json`), [], found);
    for (const { path, entries } of found) {
      const f = feature ?? N5B_FEATURE[path[0]];
      if (!f) throw new Error(`no feature for ${key}:${path.join(".")}`);
      const last = path[path.length - 1];
      const field = CULTURE_FIELD.test(last);
      const mapped = path.length > 1 && /^culture(Shapes)$/.test(path[path.length - 2]);
      const list = `${key}:${path.join(".")}`;
      for (const e of entries) {
        if (field !== ("culture" in e)) throw new Error(`${list}: culture field mismatch at ${e.p}`);
        if ((field || mapped) && "c" in e) throw new Error(`${list}: an entry with a c of its own in a culture list`);
        const feature = featuresOf(f, e);
        for (const g of feature) if (g !== f && !(g in parents)) parents[g] = f;
        const row = { id: nextId(`${key}.${slug(path.join("-"))}.${slug(e.p)}`), p: e.p, feature, setting: { urban: 1 }, list };
        if (field) row.c = [e.culture]; else if (mapped) row.c = [last];
        for (const [k, v] of Object.entries(e)) if (k !== "p" && k !== "culture") row[k] = v;
        row.src = "own";
        row.from = list;
        rows.push(row);
      }
    }
  }
  return { rows, skeletons, parents };
}

/** The old files' shape lists rebuilt from the rows, by `list`: { list: entries }. */
export function listsFromUrbanRows(rows) {
  const out = new Map();
  for (const r of rows) {
    if (r.list === undefined || r.src === "settlement" || r.src === "world" || r.from === "tagging/new") continue;
    const e = {};
    const path = r.list.split(":")[1].split(".");
    const field = CULTURE_FIELD.test(path[path.length - 1]);
    const mapped = path.length > 1 && path[path.length - 2] === "cultureShapes";
    for (const [k, v] of Object.entries(r)) {
      if (["id", "feature", "setting", "list", "src", "from"].includes(k)) continue;
      if (k === "c" && (field || mapped)) { if (field) e.culture = v[0]; continue; }
      e[k] = v;
    }
    if (!out.has(r.list)) out.set(r.list, []);
    out.get(r.list).push(e);
  }
  return out;
}

/** The old lists, as read from the old files. */
export function oldUrbanLists() {
  const out = new Map();
  for (const { key, file } of URBAN_FILES) {
    const found = [];
    strip(readJson(`src/data/${file}.json`), [], found);
    for (const { path, entries } of found) out.set(`${key}:${path.join(".")}`, entries);
  }
  out.set("deities:shapes", readJson("src/data/deity-names.json").shapes.filter(isPlace));
  return out;
}
