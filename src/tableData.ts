// Single tables brief §2, §3, §4 and §16 (milestone 2): the place engines read the tables of src/data/tables/ through this file. It builds, once at load, the
// indexes they draw from: a module's base shapes by feature, a culture's shapes in the order the old files listed them, the vocabulary pools by pool name
// (in the old order), and the region and biome rows by their old keys. The old place files are no longer imported. Obsidian-free.
import shapesTable from "./data/tables/shapes.json";
import wordsTable from "./data/tables/words.json";
import regionsTable from "./data/tables/regions.json";
import tagsTable from "./data/tables/tags.json";
import configTable from "./data/tables/config.json";

type Rec = Record<string, unknown>;
type Row = Record<string, number>;
interface ShapeRow extends Rec { p: string; feature: string[]; setting: Record<string, number>; c?: string[]; base?: boolean; rt?: string; bt?: string | string[]; rw?: Rec }
interface WordRow extends Rec { forms: { sg: string; pl?: string }; pool?: string[]; rt?: string; bt?: string | string[]; own?: boolean; fill?: string; setting?: Record<string, number>; c?: string[] }
interface RegionRow { key: string; views: string[]; as?: Record<string, string>; only?: string[]; r: Row; unset?: string[] }

const SHAPES = shapesTable.shapes as unknown as ShapeRow[];
const WORDS = wordsTable.words as unknown as WordRow[];
const REGIONS = regionsTable as unknown as { regionCodes: string[]; biomeCodes: string[]; regionTags: RegionRow[]; biomeTags: RegionRow[] };
const TAGS = tagsTable as unknown as { settings: { key: string; module: string }[]; aliases: { pool: string }[] };
// The config is copied from the old files, whose shapes the engines cast for themselves.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CONFIG = configTable as unknown as Record<string, Record<string, any>>;

// ── Region and biome rows, by view (the old table each came from) ──────────────────────────────────────────────────────────────────────────

type View = "wilds" | "places" | "waters" | "routes";
const SETTING_MODULE: Record<string, string> = Object.fromEntries(TAGS.settings.map((s) => [s.key, s.module]));
const WATERS_MODULES = ["seasLakes", "coastsIslands", "seaCharts", "hyperCharts"];
const PLACE_MODULES = ["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"];
const viewOfModule = (m: string): View => (WATERS_MODULES.includes(m) ? "waters" : m === "routeNames" ? "routes" : PLACE_MODULES.includes(m) ? "places" : "wilds");

/** A row with its values in every code of the domain but those the old row never had (`unset`: it reads 1 in `regionMult`, and 0 where a region is tested for weight). */
const fullRow = (row: RegionRow, domain: string[]): Row => {
  const out: Row = {};
  for (const c of domain) if (!row.unset?.includes(c)) out[c] = row.r[c] ?? 1;
  return out;
};
const views: { region: Record<View, Record<string, Row>>; biome: Record<View, Record<string, Row>>; only: Record<"wilds" | "waters", Record<string, string[]>> } = {
  region: { wilds: {}, places: {}, waters: {}, routes: {} },
  biome: { wilds: {}, places: {}, waters: {}, routes: {} },
  only: { wilds: {}, waters: {} },
};
/** A tag key as the old tables named it. One new key is one old key, whatever the view. */
const oldKey: { region: Record<string, string>; biome: Record<string, string> } = { region: {}, biome: {} };
for (const [kind, rows, domain] of [["region", REGIONS.regionTags, REGIONS.regionCodes], ["biome", REGIONS.biomeTags, REGIONS.biomeCodes]] as const) {
  for (const row of rows) for (const view of row.views as View[]) {
    const old = row.as?.[view] ?? row.key;
    oldKey[kind][row.key] = old;
    views[kind][view][old] = fullRow(row, domain);
    if (kind === "region" && row.only && view !== "routes") views.only[view === "waters" ? "waters" : "wilds"][old] = row.only;
  }
}
/** The tag of a word or shape as the old tables named it: a list of tags (§16.2) names one old key, so the first will do. */
const oldTag = (kind: "region" | "biome", key: string | string[]): string => oldKey[kind][Array.isArray(key) ? key[0] : key] ?? (Array.isArray(key) ? key[0] : key);
const placesOnly = (kind: "region" | "biome"): Record<string, Row> => Object.fromEntries(Object.entries(views[kind].places).filter(([k]) => !(k in views[kind].wilds)));

// ── Shapes ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

const ownKeys = new Set(["id", "feature", "setting", "src", "base"]);
const oldShape = (row: ShapeRow, module: string): Rec => {
  const out: Rec = {};
  for (const [k, v] of Object.entries(row)) if (!ownKeys.has(k)) out[k] = v;
  if (module === "routeNames") {
    // A route shape's region tag is `r` in the old file (`rt` in the table), and a fixed word's `rw` names one too.
    if (typeof out.rt === "string") { out.r = oldTag("region", out.rt); delete out.rt; }
    if (out.rw && typeof (out.rw as Rec).r === "string") out.rw = { ...(out.rw as Rec), r: oldTag("region", (out.rw as Rec).r as string) };
  } else if (typeof out.rt === "string") out.rt = oldTag("region", out.rt);
  if (out.bt !== undefined) out.bt = oldTag("biome", out.bt as string | string[]);
  return out;
};

const baseShapes: Record<string, Record<string, Rec[]>> = {};
const hyperShapes: Record<string, Rec[]> = {};
const cultureRows: { wilds: Rec[]; waters: Rec[]; routes: Rec[] } = { wilds: [], waters: [], routes: [] };
for (const row of SHAPES) {
  const module = SETTING_MODULE[Object.keys(row.setting)[0]];
  const kind = row.feature[0];
  const old = oldShape(row, module);
  if (!row.c || row.base) {
    if (module === "hyperCharts") (hyperShapes[kind] ??= []).push(old);
    else ((baseShapes[module] ??= {})[kind] ??= []).push(old);
    continue;
  }
  const family = module === "routeNames" ? cultureRows.routes : WATERS_MODULES.includes(module) ? cultureRows.waters : cultureRows.wilds;
  const { c, ...rest } = old as Rec & { c: string[] };
  // A culture's own shapes: one entry for each culture of the row, with the module and kind the old list carried (the route lists carried only the kind).
  for (const culture of row.c) family.push(module === "routeNames" ? { ...rest, culture, kind } : { ...rest, culture, module, kind });
  void c;
}
const shapesOfModules = (modules: string[]): Record<string, Record<string, Rec[]>> => Object.fromEntries(modules.map((m) => [m, baseShapes[m] ?? {}]));

// ── Words: the vocabulary pools, and the own fills of the 6b–6d cultures ───────────────────────────────────────────────────────────────────

const wordEntry = (row: WordRow): Rec => {
  const { forms, id: _id, cat: _cat, pool: _pool, ...rest } = row as WordRow & { id?: string; cat?: string };
  const e: Rec = { w: forms.sg };
  if (forms.pl !== undefined) e.pl = forms.pl;
  if (typeof rest.rt === "string") rest.rt = oldTag("region", rest.rt);
  if (rest.bt !== undefined) rest.bt = oldTag("biome", rest.bt as string | string[]);
  return { ...e, ...rest };
};
export interface TablePool { entries: Rec[]; cultureExtra?: Record<string, Rec[]> }
const pools: Record<string, TablePool> = {};
for (const a of TAGS.aliases) pools[a.pool] = { entries: [] };
for (const row of WORDS) {
  if (!row.pool) continue;
  for (const p of row.pool) {
    const [name, culture] = p.split("@");
    const pool = pools[name];
    if (!pool) continue;
    if (culture) ((pool.cultureExtra ??= {})[culture] ??= []).push(wordEntry(row));
    else pool.entries.push(wordEntry(row));
  }
}
/** Tier 6b–6d: a culture's own words by kind ("Oak@ft": the landscapes it is drawn in, as the module letters). */
const SETTING_LETTER: Record<string, string> = { desert: "d", forest: "f", grassland: "g", wetland: "w", moor: "m", mountain: "t", coast: "c", sea: "s", farmland: "a" };
const fills: Record<string, Record<string, string[]>> = {};
for (const row of WORDS) {
  if (!row.own) continue;
  const raw = row.setting ? `${row.forms.sg}@${Object.keys(row.setting).map((s) => SETTING_LETTER[s]).join("")}` : row.forms.sg;
  for (const culture of row.c ?? []) ((fills[culture] ??= {})[row.fill!] ??= []).push(raw);
}

// ── What the engines import, in the shape the old files had ────────────────────────────────────────────────────────────────────────────────

const WILDS_MODULES = Object.keys(CONFIG.wilds.modules);
const PLACES_MODULES = Object.keys(CONFIG.places.modules);
const WATERS_EARTHLY = Object.keys(CONFIG.waters.modules);

/** An old file's config with the table parts added; the engines cast the rest for themselves. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const file = <T extends object>(config: Record<string, any>, parts: T) => ({ ...config, ...parts }) as Record<string, any> & T;

/** `wilds.json`: the six wild lands. Its culture shapes are in `NORTH_DATA.wilds`, and its region rows are the whole merged table. */
export const WILDS_FILE = file(CONFIG.wilds, { shapes: shapesOfModules(WILDS_MODULES), cultureShapes: [] as Rec[], regionTags: views.region.wilds, biomeTags: views.biome.wilds });
/** `places.json`: the focused place modules; the region and biome rows of its own (the rest are `wilds.json`'s). */
export const PLACES_FILE = file(CONFIG.places, { shapes: shapesOfModules(PLACES_MODULES), cultureShapes: [] as Rec[], regionTags: placesOnly("region"), biomeTags: placesOnly("biome") });
/** `waters.json`: seas and coasts, and the hyperspace charts. */
export const WATERS_FILE = file(CONFIG.waters, {
  shapes: shapesOfModules(WATERS_EARTHLY),
  cultureShapes: [] as Rec[],
  regionTags: views.region.waters,
  biomeTags: views.biome.waters,
  hyper: { ...CONFIG.waters.hyper, shapes: hyperShapes } as Record<string, any> & { shapes: Record<string, Rec[]> },
});
/** `route-names.json`. */
export const ROUTE_FILE = file(CONFIG.routes, { shapes: baseShapes.routeNames ?? {}, cultureShapes: [] as Rec[], regions: views.region.routes });
/** The pools `north5a.json` held (fill/people.ts reads their words), and the batch's own region tags with their rows (the wilds and waters rows are in the files above). */
const northPools = Object.fromEntries(TAGS.aliases.filter((a) => (a as { src?: string }).src === "north5a").map((a) => [a.pool, pools[a.pool]]));
const rowsOf = (keys: string[], view: Record<string, Row>): Record<string, Row> => Object.fromEntries(keys.map((k) => [k, view[k]]));

/** `north5a.json`: every culture's shapes (the engines join them to the old files' own, which are empty here), and its multipliers. The region rows are in the files above. */
export const NORTH_FILE = file(CONFIG.north5a, {
  vocab: { pools: northPools },
  wilds: { ...CONFIG.north5a.wilds, cultureShapes: cultureRows.wilds, regionColumns: {} as Record<string, Row>, regionTags: rowsOf(CONFIG.north5a.wilds.regionTagKeys, views.region.wilds), regionTagFor: views.only.wilds } as Record<string, any>,
  waters: { ...CONFIG.north5a.waters, cultureShapes: cultureRows.waters, regionColumns: {} as Record<string, Row>, regionTags: rowsOf(CONFIG.north5a.waters.regionTagKeys, views.region.waters), regionTagFor: views.only.waters } as Record<string, any>,
  routes: { cultureShapes: cultureRows.routes, regionColumns: {} as Record<string, Row>, regions: {} as Record<string, Row> },
});
/** `settlement-vocab.json` with the pools of `north5a.json` and `north5b.json` in it: every pool, in the old order. */
export const VOCAB_FILE = file(CONFIG.vocab, { pools });
export const TIER6B_OWN_FILLS: Record<string, Record<string, string[]>> = fills;
