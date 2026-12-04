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

// The tables are bundled as text (scripts/esbuild-tables.mjs) and parsed when first used; a bundler without that plugin gives objects.
const parse = (t: unknown): any => (typeof t === "string" ? JSON.parse(t) : t); // eslint-disable-line @typescript-eslint/no-explicit-any
// The config and the tag lists are small and read at import (modules, eras, cultures, the names of the pools); the shapes, words and region rows are not.
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const CONFIG = parse(configTable) as Record<string, Record<string, any>>;
const TAGS = parse(tagsTable) as { settings: { key: string; module: string }[]; aliases: { pool: string; src?: string }[] };

// The tables are built in three parts, each when first needed: the region rows (small, and the others read their tag names), the shapes, and the words.
const WATERS_MODULES = ["seasLakes", "coastsIslands", "seaCharts", "hyperCharts"];
const PLACE_MODULES = ["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"];
const SETTING_MODULE: Record<string, string> = Object.fromEntries(TAGS.settings.map((s) => [s.key, s.module]));
let regionsBuilt: ReturnType<typeof buildRegions> | undefined;
const regionsPart = (): ReturnType<typeof buildRegions> => (regionsBuilt ??= buildRegions());
function buildRegions() {
  const REGIONS = parse(regionsTable) as { regionCodes: string[]; biomeCodes: string[]; regionTags: RegionRow[]; biomeTags: RegionRow[] };
  // ── Region and biome rows, by view (the old table each came from) ──────────────────────────────────────────────────────────────────────────

  type View = "wilds" | "places" | "waters" | "routes";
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

  return { views, oldTag, placesOnly };
}
let shapesBuilt: ReturnType<typeof buildShapes> | undefined;
const shapesPart = (): ReturnType<typeof buildShapes> => (shapesBuilt ??= buildShapes());
function buildShapes() {
  const { oldTag } = regionsPart();
  const SHAPES = parse(shapesTable).shapes as ShapeRow[];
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

  return { baseShapes, hyperShapes, cultureRows };
}
let wordsBuilt: ReturnType<typeof buildWords> | undefined;
const wordsPart = (): ReturnType<typeof buildWords> => (wordsBuilt ??= buildWords());
function buildWords() {
  const { oldTag } = regionsPart();
  const WORDS = parse(wordsTable).words as WordRow[];
  // ── Words: the vocabulary pools, and the own fills of the 6b–6d cultures ───────────────────────────────────────────────────────────────────

  const wordEntry = (row: WordRow): Rec => {
    const { forms, id: _id, cat: _cat, pool: _pool, ...rest } = row as WordRow & { id?: string; cat?: string };
    const e: Rec = { w: forms.sg };
    if (forms.pl !== undefined) e.pl = forms.pl;
    if (typeof rest.rt === "string") rest.rt = oldTag("region", rest.rt);
    if (rest.bt !== undefined) rest.bt = oldTag("biome", rest.bt as string | string[]);
    return { ...e, ...rest };
  };
  // (TablePool is declared below)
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

  return { pools, fills };
}

/** An old file's config, with the parts that come from the tables as getters: nothing is parsed or built until one is read. */
// eslint-disable-next-line @typescript-eslint/no-explicit-any
function file<T extends object>(config: Record<string, any>, parts: { [K in keyof T]: () => T[K] }): Record<string, any> & T {
  const out = { ...config };
  for (const [k, make] of Object.entries(parts) as [string, () => unknown][]) {
    let value: unknown;
    let done = false;
    Object.defineProperty(out, k, { get: () => (done ? value : ((done = true), (value = make()))), enumerable: true, configurable: true });
  }
  return out as Record<string, any> & T; // eslint-disable-line @typescript-eslint/no-explicit-any
}
/** An object that has all of `base` (its lazy parts staying lazy), the `eager` values, and `lazyParts` built when first read. The engines assemble their data this way. */
export function extend<T extends object>(base: T, eager: Partial<T>, lazyParts: { [K in keyof T]?: () => T[K] } = {}): T {
  const out = Object.defineProperties({}, Object.getOwnPropertyDescriptors(base)) as T;
  Object.assign(out, eager);
  for (const [k, make] of Object.entries(lazyParts) as [string, () => unknown][]) {
    let value: unknown;
    let done = false;
    Object.defineProperty(out, k, { get: () => (done ? value : ((done = true), (value = make()))), enumerable: true, configurable: true });
  }
  return out;
}
/** A value built on first use that reads like the value itself (property reads, `in`, keys). */
export function lazy<T extends object>(get: () => T): T {
  let value: T | undefined;
  const real = (): T => (value ??= get());
  return new Proxy({} as T, {
    get: (_t, k) => Reflect.get(real(), k),
    has: (_t, k) => Reflect.has(real(), k),
    ownKeys: () => Reflect.ownKeys(real()),
    getOwnPropertyDescriptor: (_t, k) => { const d = Reflect.getOwnPropertyDescriptor(real(), k); return d && { ...d, configurable: true }; },
    set: () => { throw new Error("The table data is read-only."); },
  });
}

export interface TablePool { entries: Record<string, unknown>[]; cultureExtra?: Record<string, Record<string, unknown>[]> }
const WILDS_MODULES = Object.keys(CONFIG.wilds.modules);
const PLACES_MODULES = Object.keys(CONFIG.places.modules);
const WATERS_EARTHLY = Object.keys(CONFIG.waters.modules);
const shapesOfModules = (modules: string[]): Record<string, Record<string, Rec[]>> => Object.fromEntries(modules.map((m) => [m, shapesPart().baseShapes[m] ?? {}]));
const rowsOf = (keys: string[], view: Record<string, Row>): Record<string, Row> => Object.fromEntries(keys.map((k) => [k, view[k]]));
const empty = (): Record<string, Row> => ({});

/** `wilds.json`: the six wild lands. Its culture shapes are in `NORTH_FILE.wilds`, and its region rows are the whole merged table. */
export const WILDS_FILE = file(CONFIG.wilds, { shapes: () => shapesOfModules(WILDS_MODULES), cultureShapes: () => [] as Rec[], regionTags: () => regionsPart().views.region.wilds, biomeTags: () => regionsPart().views.biome.wilds });
/** `places.json`: the focused place modules; the region and biome rows of its own (the rest are `wilds.json`'s). */
export const PLACES_FILE = file(CONFIG.places, { shapes: () => shapesOfModules(PLACES_MODULES), cultureShapes: () => [] as Rec[], regionTags: () => regionsPart().placesOnly("region"), biomeTags: () => regionsPart().placesOnly("biome") });
/** `waters.json`: seas and coasts, and the hyperspace charts. */
export const WATERS_FILE = file(CONFIG.waters, {
  shapes: () => shapesOfModules(WATERS_EARTHLY),
  cultureShapes: () => [] as Rec[],
  regionTags: () => regionsPart().views.region.waters,
  biomeTags: () => regionsPart().views.biome.waters,
  hyper: () => file(CONFIG.waters.hyper, { shapes: () => shapesPart().hyperShapes }),
});
/** `route-names.json`. */
export const ROUTE_FILE = file(CONFIG.routes, { shapes: () => shapesPart().baseShapes.routeNames ?? {}, cultureShapes: () => [] as Rec[], regions: () => regionsPart().views.region.routes });
const northSection = (name: "wilds" | "waters", family: "wilds" | "waters", view: "wilds" | "waters") =>
  file(CONFIG.north5a[name], {
    cultureShapes: () => shapesPart().cultureRows[family],
    regionColumns: empty,
    regionTags: () => rowsOf(CONFIG.north5a[name].regionTagKeys, regionsPart().views.region[view]),
    regionTagFor: () => regionsPart().views.only[view],
  });
/** The pools `north5a.json` held (fill/people.ts reads their words). */
const poolNamesOf = (src: string): string[] => TAGS.aliases.filter((a) => a.src === src).map((a) => a.pool);
/** A pool table that names its pools at once and builds them when one is read. A plain object with a getter for each pool (a Proxy cannot be cloned). */
function poolTable(names: string[]): Record<string, TablePool> {
  const out: Record<string, TablePool> = {};
  for (const n of names) Object.defineProperty(out, n, { get: () => wordsPart().pools[n], enumerable: true, configurable: true });
  return out;
}
/** `north5a.json`: every culture's shapes (the engines join them to the old files' own, which are empty here), and its multipliers. The region rows are in the files above. */
export const NORTH_FILE = file(CONFIG.north5a, {
  vocab: () => ({ pools: poolTable(poolNamesOf("north5a")) }),
  wilds: () => northSection("wilds", "wilds", "wilds"),
  waters: () => northSection("waters", "waters", "waters"),
  routes: () => file({}, { cultureShapes: () => shapesPart().cultureRows.routes, regionColumns: empty, regions: empty }),
});
/** `settlement-vocab.json` with the pools of `north5a.json` and `north5b.json` in it: every pool, in the old order. */
export const VOCAB_FILE = file(CONFIG.vocab, { pools: () => poolTable(TAGS.aliases.map((a) => a.pool)) });
/** Tier 6b–6d: a culture's own words by kind. */
export const TIER6B_OWN_FILLS: Record<string, Record<string, string[]>> = lazy(() => wordsPart().fills);
