// Single tables brief §3 (M1): every place shape of the focused modules in one table. A shape stored once per culture becomes one row with a `c` list.
// Each row is tagged with its origin module's setting alone, at weight 1, and with its kind as a feature (§3.2).
import { collapse, ids, readJson, slug } from "../lib.mjs";
import { buildRegions } from "../regions/build.mjs";

/** The setting each module's shapes fit, and the old region view its tags belong to. */
export const MODULE_SETTING = {
  mountainNames: "mountain", forestNames: "forest", desertNames: "desert", moorNames: "moor", wetlandNames: "wetland", grasslandNames: "grassland",
  seasLakes: "sea", coastsIslands: "coast", seaCharts: "chart", hyperCharts: "hyperspace",
  lands: "lands", riversInland: "river", hillsValleys: "hill", farmland: "farmland", starsSpace: "space",
  routeNames: "route",
};
export const SETTING_MODULE = Object.fromEntries(Object.entries(MODULE_SETTING).map(([m, s]) => [s, m]));
const VIEW_OF_MODULE = (m) => (["seasLakes", "coastsIslands", "seaCharts", "hyperCharts"].includes(m) ? "waters" : m === "routeNames" ? "routes" : ["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"].includes(m) ? "places" : "wilds");

/** Cultures a mix draws together (`CELTIC_MIX`, `MIX_HALVES`): their shapes keep their order among one another. */
export const LOOKUP_SETS = [["celtic", "welsh", "scottish", "irish", "cornish"], ["iberian", "spanish", "portuguese"], ["greek-byzantine", "greek", "byzantine"], ["steppe", "turkic", "mongol"], ["arabic-persian", "arabic", "persian"]];

/** The sources: a base list per module and kind, and a flat culture list. `from` names the old file or section. */
export function oldShapeLists() {
  const W = readJson("scripts/tables/source/wilds.json"), T = readJson("scripts/tables/source/waters.json"), P = readJson("scripts/tables/source/places.json"), R = readJson("scripts/tables/source/route-names.json"), N = readJson("scripts/tables/source/north5a.json");
  const lists = [];
  // The entries in the order the old files list them (a culture list interleaves cultures), for the build.
  const stream = [];
  const base = (from, shapes, moduleOf) => {
    for (const [m, kinds] of Object.entries(shapes)) for (const [kind, list] of Object.entries(kinds)) {
      lists.push({ from, module: moduleOf ?? m, kind, owner: "", entries: list });
      for (const entry of list) stream.push({ from, module: moduleOf ?? m, kind, owner: "", entry });
    }
  };
  const cultures = (from, list, moduleOf) => {
    const by = new Map();
    for (const s of list) { stream.push({ from, module: moduleOf ?? s.module, kind: s.kind, owner: s.culture, entry: s }); }
    for (const s of list) { const k = `${moduleOf ?? s.module}|${s.kind}|${s.culture}`; if (!by.has(k)) by.set(k, []); by.get(k).push(s); }
    for (const [k, entries] of by) { const [module, kind, owner] = k.split("|"); lists.push({ from, module, kind, owner, entries }); }
  };
  base("wilds/shapes", W.shapes);
  cultures("wilds/cultureShapes", W.cultureShapes);
  base("waters/shapes", T.shapes);
  base("waters/hyper", { hyperCharts: T.hyper.shapes });
  cultures("waters/cultureShapes", T.cultureShapes);
  base("places/shapes", P.shapes);
  cultures("places/cultureShapes", P.cultureShapes);
  // Route shapes are one list per kind, with no module key.
  for (const [kind, list] of Object.entries(R.shapes)) { lists.push({ from: "routes/shapes", module: "routeNames", kind, owner: "", entries: list }); for (const entry of list) stream.push({ from: "routes/shapes", module: "routeNames", kind, owner: "", entry }); }
  cultures("routes/cultureShapes", R.cultureShapes, "routeNames");
  cultures("north5a/wilds", N.wilds.cultureShapes);
  cultures("north5a/waters", N.waters.cultureShapes);
  cultures("north5a/routes", N.routes.cultureShapes, "routeNames");
  lists.stream = stream;
  return lists;
}

/** The old key of a tag as a table row names it, and back. */
function keyMaps() {
  const { keyMap } = buildRegions();
  const fwd = (kind, view, key) => keyMap[kind][view]?.[key] ?? key;
  const back = {};
  for (const kind of ["region", "biome"]) for (const [view, m] of Object.entries(keyMap[kind])) { const b = (back[`${kind}|${view}`] = {}); for (const [o, n] of Object.entries(m)) b[n] = o; }
  const rev = (kind, view, key) => back[`${kind}|${view}`]?.[key] ?? key;
  return { fwd, rev };
}

/** §20.3 (milestone 5A): the sizes of a place shape are size names, as the settlement rows hold them (the old files wrote a string of codes). */
export const SIZE_NAMES = { h: "hamlet", v: "village", t: "town", c: "city", g: "great" };
const sizesOf = (codes) => [...codes].map((c) => { if (!SIZE_NAMES[c]) throw new Error(`unknown size code ${c}`); return SIZE_NAMES[c]; });

/** A culture list's entries lose `culture` (the row's `c` names it); a route shape's `r` is its region tag (`rt`). Both module and kind are in the row's setting and feature. */
function toRow(list, entry, maps) {
  const view = VIEW_OF_MODULE(list.module);
  const e = { ...entry };
  delete e.culture; delete e.module; delete e.kind;
  if (list.module === "routeNames") {
    if (typeof e.r === "string") { if ("rt" in e) throw new Error("route shape with both r and rt"); e.rt = maps.fwd("region", "routes", e.r); delete e.r; }
    if (e.rw && typeof e.rw === "object" && typeof e.rw.r === "string") e.rw = { ...e.rw, r: maps.fwd("region", "routes", e.rw.r) };
  } else if (typeof e.rt === "string") e.rt = maps.fwd("region", view, e.rt);
  if (typeof e.bt === "string") e.bt = maps.fwd("biome", view, e.bt);
  if (typeof e.sz === "string") e.sz = sizesOf(e.sz);
  return e;
}

export function buildShapes() {
  const lists = oldShapeLists();
  const maps = keyMaps();
  const items = [];
  const meta = new Map();
  for (const l of lists.stream) {
    const group = `${l.from}|${l.module}|${l.kind}`;
    meta.set(group, l);
    items.push({ owner: l.owner, group, entry: toRow(l, l.entry, maps) });
  }
  const rows = collapse(items, (owner) => LOOKUP_SETS.find((set) => set.includes(owner))?.[0] ?? null);
  const nextId = ids();
  const out = rows.map(({ entry, owners, group }) => {
    const l = meta.get(group);
    const setting = MODULE_SETTING[l.module];
    const row = { id: nextId(`${l.from}.${setting}.${l.kind}.${slug(entry.p)}`), p: entry.p, feature: [l.kind], setting: { [setting]: 1 } };
    const named = owners.filter((o) => o !== "");
    // A base-list shape with a `c` of its own (a culture group) is told from a culture's shapes by `base`.
    if (!named.length && "c" in entry) row.base = true;
    if (named.length) {
      if (named.length !== owners.length) throw new Error("a row shared by a culture and by the base list");
      if ("c" in entry) throw new Error(`culture shape with its own c: ${entry.p}`);
      row.c = named;
    }
    for (const [k, v] of Object.entries(entry)) if (k !== "p") row[k] = v;
    row.src = "own";
    row.from = l.from;
    return row;
  });
  const counts = {};
  for (const l of lists) counts[l.from] = (counts[l.from] ?? 0) + l.entries.length;
  const rowCounts = {};
  for (const r of out) rowCounts[r.from] = (rowCounts[r.from] ?? 0) + 1;
  return { rows: out, counts, rowCounts, lists };
}

/** A source whose entries are per culture (a `culture` key in the old list; a `c` list in the table). */
export const isCultureFrom = (from) => from.endsWith("cultureShapes") || from.startsWith("north5a/");


