// Single tables brief §2, §3, §4 and §16 (milestone 2): the place engines read the tables of packages/core/src/data/tables/ through this file. It builds, once at load, the
// indexes they draw from: a module's base shapes by feature, a culture's shapes in the order the old files listed them, the vocabulary pools by pool name
// (in the old order), and the region and biome rows by their old keys. A file named below is a source the tables are built from (scripts/tables/source/, §51); the plugin does not read it. Obsidian-free.
// The shapes and words are the compact runtime copies the build writes (scripts/tables/runtime.mjs, brief §20.1); `expandRows` puts each row back as the source table holds it.
import shapesTable from "./data/tables/runtime/shapes.json";
import wordsTable from "./data/tables/runtime/words.json";
import regionsTable from "./data/tables/regions.json";
import tagsTable from "./data/tables/tags.json";
import moduleConfigTable from "./data/tables/module-config.json";
import grammarsTable from "./data/tables/grammars.json";
import lensData from "./data/lens.json";

type Rec = Record<string, unknown>;
type Row = Record<string, number>;
interface ShapeRow extends Rec { p: string; feature: string[]; setting: Record<string, number>; c?: string[]; base?: boolean; rt?: string; bt?: string | string[]; rw?: Rec }
interface WordRow extends Rec { forms: { sg: string; pl?: string }; pool?: string[]; rt?: string; bt?: string | string[]; own?: boolean; fill?: string; setting?: Record<string, number>; c?: string[] }
interface RegionRow { key: string; views: string[]; as?: Record<string, string>; only?: string[]; r: Row }

// The tables are bundled as text (scripts/esbuild-tables.mjs) and parsed when first used; a bundler without that plugin gives objects.
const parse = (t: unknown): any => (typeof t === "string" ? JSON.parse(t) : t); // eslint-disable-line @typescript-eslint/no-explicit-any
// The tag lists and the module settings are small and read at import; the shapes, words and region rows are not.
const TAGS = parse(tagsTable) as { modules: Record<string, Rec & { family: string }>; lists: string[]; biomeDefinitions: unknown; settings: { key: string; module: string }[]; aliases: { pool: string; src?: string; cat?: string }[] };
/* eslint-disable @typescript-eslint/no-explicit-any */
/** Each module family's settings, put together from their three places (§51): the modules' kinds, eras and labels (tags.json), the weights by flag and the homelands (lens.json), and the rest (module-config.json). */
const CONFIG = moduleSettings();
function moduleSettings(): Record<string, Record<string, any>> {
  const out: Record<string, any> = { ...parse(moduleConfigTable) };
  for (const [family, weights] of Object.entries((parse(lensData) as { placeWeights: Record<string, any> }).placeWeights)) {
    if (family === "$comment") continue;
    if (family === "north5a") out[family] = { ...out[family], wilds: { ...weights.wilds, ...out[family].wilds }, waters: { ...weights.waters, ...out[family].waters } };
    else out[family] = { ...out[family], ...weights, modules: {} };
  }
  for (const [key, { family, ...entry }] of Object.entries(TAGS.modules)) {
    // A family with a module list (the wild lands, the place modules, the seas) takes the entry by its name; the others are one module each.
    if (out[family]?.modules) out[family].modules[key] = entry;
    else if (family === "waters.hyper") out.waters = { ...out.waters, hyper: { ...entry, ...out.waters.hyper } };
    else out[family] = { ...entry, ...out[family] };
  }
  return out;
}
/* eslint-enable @typescript-eslint/no-explicit-any */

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

  /** A row with its value in every code of the domain (a missing one reads 1; §16.1 gave the rows that lacked codes explicit zeros). */
  const fullRow = (row: RegionRow, domain: string[]): Row => {
    const out: Row = {};
    for (const c of domain) out[c] = row.r[c] ?? 1;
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
/** A compact runtime table's rows as the source table holds them, without ids (scripts/tables/runtime.mjs writes the form). Values from `dict` are shared between rows. */
export function expandRows(name: "shapes" | "words", table: { dict: Record<string, unknown[]>; defaults: Rec; rows: Rec[] }): Rec[] {
  const { dict, defaults, rows } = table;
  const dflt = Object.entries(defaults);
  return rows.map((r) => {
    const out: Rec = {};
    for (const k in r) {
      const v = r[k];
      if (k === "sg" && name === "words") out.forms = { sg: v };
      else out[k] = dict[k] ? dict[k][v as number] : v;
    }
    for (const [k, v] of dflt) if (!(k in out)) out[k] = v;
    return out;
  });
}
// ── A state's extra settings (brief 8 §6.1 and §24.2, milestone 5A) ─────────────────────────────────────────────────────────────────────────────
// The loader is the selection layer. A state may name up to two extra settings. The main setting stays a hard filter (a shape row is served to a module only when its setting is that
// module's); a row or word that also fits an extra has its weight multiplied by `lens.json` → `settings.extraBoost`, once for each extra it fits. The multiplier is applied where the
// engines read the weight (`w` on a shape, `x` on a word), by an accessor that reads the extras of the batch being drawn. A row that fits no extra has no accessor, and with no extras set
// every weight is the stored one, so a default state draws exactly as before.
const EXTRA_RULES = (lensData as unknown as { settings: { extraBoost: number; maxExtras: number; sourceShareWithExtras: number; signatureShareWithExtras: number; watersSourceShareWithExtras: number; watersSignatureShareWithExtras: number; urbanSignatureShareWithExtras?: number; urbanModules?: string[]; watersModules: string[] } }).settings;
let activeExtras: readonly string[] = [];
/** Whether the batch being drawn is one of the waters modules (seas, coasts, charts), which keep their own two shares (§30.4). */
let activeWaters = false;
/** Engine options may carry the state's extra settings. */
export interface ExtrasOption { extras?: readonly string[] }
/**
 * Runs one batch with the state's extras in force. A call without `extras` inherits the batch that called it (the settlement kit's inns); `extras: []` clears them. Synchronous, and put
 * back afterwards, so a batch never sees another's.
 */
export function withExtras<T>(options: ExtrasOption, run: () => T): T {
  if (options.extras === undefined) return run();
  const next = Array.from(new Set(options.extras)).slice(0, EXTRA_RULES.maxExtras);
  const before = activeExtras, beforeWaters = activeWaters;
  activeExtras = next;
  const module = (options as { module?: string }).module;
  if (module !== undefined) activeWaters = EXTRA_RULES.watersModules.includes(module);
  try { return run(); } finally { activeExtras = before; activeWaters = beforeWaters; }
}
/**
 * Brief 8 §28.4: while any extra is chosen, the share of names a module draws from its borrowed source route (the British grammar, the colonial patterns, settlement names) is multiplied
 * by this; the route cannot lean towards an extra, so it steps back. 1 with no extras, so a default state is untouched.
 */
export const sourceShareFactor = (): number => (activeExtras.length > 0 ? (activeWaters ? EXTRA_RULES.watersSourceShareWithExtras : EXTRA_RULES.sourceShareWithExtras) : 1);
/**
 * Brief 8 §28.2 (milestone 5C, a lever §28 does not name): a culture's signature shapes hold a fixed share of its own-shape draws (0.6 for Norman & British, up to 0.98 in some modules), and a
 * shape written for an extra is one of the plain rest, so the signature share caps the lean. While any extra is chosen the share is multiplied by this; 1 with no extras, and 1 turns it off.
 */
export const signatureShareFactor = (module?: string): number => (activeExtras.length > 0 && module !== undefined && EXTRA_RULES.urbanSignatureShareWithExtras !== undefined && (EXTRA_RULES.urbanModules ?? []).includes(module) ? EXTRA_RULES.urbanSignatureShareWithExtras : activeExtras.length > 0 ? (activeWaters ? EXTRA_RULES.watersSignatureShareWithExtras : EXTRA_RULES.signatureShareWithExtras) : 1);
/** The weight multiplier of a row that also fits the settings `fits`: `extraBoost` for each active extra among them. */
export function extraFactor(fits: readonly string[]): number {
  let f = 1;
  for (const e of activeExtras) if (fits.includes(e)) f *= EXTRA_RULES.extraBoost;
  return f;
}
/** `entry` with its `field` (a weight) multiplied by the batch's extras where the row fits any; an entry that fits none is returned as it is. */
function boosted<T extends Rec>(entry: T, field: "w" | "x", fits: readonly string[], onlyWith?: readonly string[]): T {
  if (fits.length === 0) return entry;
  const base = (entry[field] as number | undefined) ?? 1;
  // §27.4: a shape written for the extras link has no weight at all unless one of its settings is chosen as an extra.
  // A weight the entry did not hold (a word's `x`) is added as a hidden property, so the entry still reads as the old file's.
  const enumerable = field in entry;
  if (onlyWith) Object.defineProperty(entry, field, { get: () => (activeExtras.some((e) => onlyWith.includes(e)) ? base * extraFactor(fits) : 0), enumerable, configurable: true });
  else Object.defineProperty(entry, field, { get: () => base * extraFactor(fits), enumerable, configurable: true });
  return entry;
}
/** The settings of a row besides `main`. */
const otherSettings = (setting: Record<string, number> | undefined, main: string | undefined): string[] => Object.keys(setting ?? {}).filter((k) => k !== main);
/**
 * §26.3 (milestone 5B): the settings a module's extras link offers: those other than the module's main setting that carry at least one shape row the module admits, or one word row of
 * its slots (a pool word with a setting: not counted from milestone 5C, see below). `module` is a wild, place, waters or route module key, or `streets`, `inns`, `buildings`, `monuments`, `sacred` or `settlement`.
 * A culture's own fills (strings in `fills`) are not counted: the boost does not reach them. Read when the sentence is built, once for each module.
 */
const URBAN_LIST_KEY: Record<string, string> = { streets: "streets", inns: "inns", buildings: "buildings", monuments: "monuments", sacred: "deities" };
/** The module keys of the settings and the engines, as the urban lists name them. */
const URBAN_ALIAS: Record<string, string> = { sacredPlaces: "sacred", streetNames: "streets", innNames: "inns", buildingNames: "buildings", monumentNames: "monuments", settlementNames: "settlement" };
const offeredCache = new Map<string, string[]>();
export function offeredExtras(moduleKey: string): string[] {
  const module = moduleKey === "hyperspaceCharts" ? "hyperCharts" : (URBAN_ALIAS[moduleKey] ?? moduleKey);
  const hit = offeredCache.get(module);
  if (hit) return hit;
  const found = new Set<string>();
  const urban = module in URBAN_LIST_KEY || module === "settlement";
  const main = urban ? (module === "sacred" ? "sacred" : "urban") : TAGS.settings.find((s) => s.module === module)?.key;
  const add = (setting: Record<string, number> | undefined, onlyWith?: readonly string[]) => { for (const k of [...Object.keys(setting ?? {}), ...(onlyWith ?? [])]) if (k !== main) found.add(k); };
  for (const r of shapeRows()) {
    if (r.list === undefined) {
      if (!urban && main !== undefined && Object.keys(r.setting)[0] === main) add(r.setting, (r as { onlyWith?: string[] }).onlyWith);
      continue;
    }
    const src = r.src as string;
    if (module === "settlement") { if (src === "settlement" || src === "world") add(r.setting); continue; }
    if (!urban || src === "settlement" || src === "world") continue;
    const path = TAGS.lists[r.list as number].split(":");
    const key = path[0] === "north5b" ? path[1].split(".")[0] : path[0];
    if (key === URBAN_LIST_KEY[module]) add(r.setting, (r as { onlyWith?: string[] }).onlyWith);
  }
  // §27.5: tagged words lean the names while an extra is chosen, but they do not make a module offer one (the words are shared by every module that reads their pool).
  // §27.2: only the neighbours of the main setting are offered.
  const near = main === undefined ? undefined : (TAGS as unknown as { neighbours: Record<string, string[]> }).neighbours[main];
  for (const k of [...found]) if (near && !near.includes(k)) found.delete(k);
  const out = [...found].sort((a, b) => TAGS.settings.findIndex((s) => s.key === a) - TAGS.settings.findIndex((s) => s.key === b));
  offeredCache.set(module, out);
  return out;
}
/**
 * §27.5: the settings a word evokes, by the word as the engines read it (lower case), from the word rows that carry a `setting` and are not a culture's own fills. The slot words of
 * the biome lists are boosted by it while an extra is chosen.
 */
let wordSettingsBuilt: Map<string, string[]> | undefined;
export function wordExtraSettings(word: string): readonly string[] | undefined {
  if (!wordSettingsBuilt) {
    const m = new Map<string, string[]>();
    for (const r of wordRows()) {
      if (r.own || !r.setting || r.list !== undefined) continue;
      const key = r.forms.sg.toLowerCase();
      const have = m.get(key) ?? [];
      for (const k of Object.keys(r.setting)) if (!have.includes(k)) have.push(k);
      m.set(key, have);
    }
    wordSettingsBuilt = m;
  }
  return wordSettingsBuilt.get(word);
}
/** A test seam: changes the rows as they are first expanded (before any engine has read them). */
let rowHook: ((row: Rec, table: "shapes" | "words") => void) | undefined;
export function tagRowsForTest(hook: (row: Rec, table: "shapes" | "words") => void): void {
  if (shapeRowsParsed || wordRowsParsed) throw new Error("tagRowsForTest: the tables were already read.");
  rowHook = hook;
}

let shapeRowsParsed: ShapeRow[] | undefined;
const allShapeRows = (): ShapeRow[] => (shapeRowsParsed ??= tagged(expandRows("shapes", parse(shapesTable)), "shapes") as ShapeRow[]);
// Brief 8 §8.4 (milestone 6): a row with `in` names a thing after the place it is in. Only the contents engine draws those (`anchorShapesFor`); no module's own list ever holds one.
let moduleRows: ShapeRow[] | undefined;
const shapeRows = (): ShapeRow[] => (moduleRows ??= allShapeRows().filter((r) => r.in === undefined));

/** A feature of tags.json, as the contents engine reads it (brief 8 §8). */
export interface FeatureInfo { key: string; main: string; settings: string[]; parent?: string; /** The word after "everything in a". */ one?: string; contains: { feature: string; w: number }[] }
const FEATURES = new Map((TAGS as unknown as { features: FeatureInfo[] }).features.map((f) => [f.key, f]));
export const findFeature = (key: string | undefined): FeatureInfo | undefined => (key === undefined ? undefined : FEATURES.get(key));
/** The features a user can ask for the contents of, in the tables' order. */
export const anchorFeatures = (): FeatureInfo[] => [...FEATURES.values()].filter((f) => f.contains.length > 0);
/** The module a setting is drawn by. */
export const moduleOfSetting = (setting: string): string | undefined => SETTING_MODULE[setting];
export const settingKeys = (): string[] => TAGS.settings.map((s) => s.key);

/** A shape that holds `{anchor}`. `alt` is how it reads when the anchor's name can't stand in front of a word. */
export interface AnchorShape { p: string; alt?: string; w: number; e?: string[]; c?: string[] }
let anchorShapesBuilt: Map<string, AnchorShape[]> | undefined;
/** The shapes that name a `child` after the `anchor` it is in, by feature. */
export function anchorShapesFor(child: string, anchor: string): readonly AnchorShape[] {
  if (!anchorShapesBuilt) {
    anchorShapesBuilt = new Map();
    for (const r of allShapeRows()) for (const a of (r.in as string[] | undefined) ?? []) for (const f of r.feature) {
      const key = `${f}>${a}`;
      const list = anchorShapesBuilt.get(key) ?? [];
      list.push({ p: r.p, w: (r.w as number | undefined) ?? 1, ...(r.alt ? { alt: r.alt as string } : {}), ...(r.e ? { e: r.e as string[] } : {}), ...(r.c ? { c: r.c } : {}) });
      anchorShapesBuilt.set(key, list);
    }
  }
  return anchorShapesBuilt.get(`${child}>${anchor}`) ?? [];
}
const tagged = (rows: Rec[], table: "shapes" | "words"): Rec[] => { if (rowHook) for (const r of rows) rowHook(r, table); return rows; };
let shapesBuilt: ReturnType<typeof buildShapes> | undefined;
const shapesPart = (): ReturnType<typeof buildShapes> => (shapesBuilt ??= buildShapes());
function buildShapes() {
  const { oldTag } = regionsPart();
  const SHAPES = shapeRows().filter((r) => r.list === undefined);
  // ── Shapes ───────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────────

  const ownKeys = new Set(["id", "feature", "setting", "src", "base", "onlyWith"]);
  const oldShape = (row: ShapeRow, module: string): Rec => {
    const out: Rec = {};
    for (const [k, v] of Object.entries(row)) if (!ownKeys.has(k)) out[k] = v;
    if (module === "routeNames") {
      // A route shape's region tag is `r` in the old file (`rt` in the table), and a fixed word's `rw` names one too.
      if (typeof out.rt === "string") { out.r = oldTag("region", out.rt); delete out.rt; }
      if (out.rw && typeof (out.rw as Rec).r === "string") out.rw = { ...(out.rw as Rec), r: oldTag("region", (out.rw as Rec).r as string) };
    } else if (typeof out.rt === "string") out.rt = oldTag("region", out.rt);
    if (out.bt !== undefined) out.bt = oldTag("biome", out.bt as string | string[]);
    // §20.3: the table holds size names; the place engines read the old string of codes.
    if (Array.isArray(out.sz)) out.sz = (out.sz as string[]).map((x) => SIZE_LETTER[x]).join("");
    return out;
  };

  const baseShapes: Record<string, Record<string, Rec[]>> = {};
  const hyperShapes: Record<string, Rec[]> = {};
  const cultureRows: { wilds: Rec[]; waters: Rec[]; routes: Rec[] } = { wilds: [], waters: [], routes: [] };
  for (const row of SHAPES) {
    const kind = row.feature[0];
    // Brief 8 §24.2 and §27.4: a row is served to the module of its first setting, the one it was written for (the main setting is a hard filter); the settings it is tagged with after it are the
    // extras it fits there. Tagging a row with a neighbour never admits it to the neighbour's own module, so a default state draws what it drew.
    for (const main of [Object.keys(row.setting)[0]]) {
      const module = SETTING_MODULE[main];
      if (module === undefined) continue;
      const old = oldShape(row, module);
      const gate = (row as { onlyWith?: string[] }).onlyWith;
      const fits = [...otherSettings(row.setting, main), ...(gate ?? [])];
      if (!row.c || row.base) {
        const one = boosted(old, "w", fits, gate);
        if (module === "hyperCharts") (hyperShapes[kind] ??= []).push(one);
        else ((baseShapes[module] ??= {})[kind] ??= []).push(one);
        continue;
      }
      const family = module === "routeNames" ? cultureRows.routes : WATERS_MODULES.includes(module) ? cultureRows.waters : cultureRows.wilds;
      const { c, ...rest } = old as Rec & { c: string[] };
      // A culture's own shapes: one entry for each culture of the row, with the module and kind the old list carried (the route lists carried only the kind).
      for (const culture of row.c) family.push(boosted(module === "routeNames" ? { ...rest, culture, kind } : { ...rest, culture, module, kind }, "w", fits, gate));
      void c;
    }
  }
  const shapesOfModules = (modules: string[]): Record<string, Record<string, Rec[]>> => Object.fromEntries(modules.map((m) => [m, baseShapes[m] ?? {}]));

  return { baseShapes, hyperShapes, cultureRows };
}
let wordRowsParsed: WordRow[] | undefined;
const wordRows = (): WordRow[] => (wordRowsParsed ??= tagged(expandRows("words", parse(wordsTable)), "words") as WordRow[]);
let wordsBuilt: ReturnType<typeof buildWords> | undefined;
const wordsPart = (): ReturnType<typeof buildWords> => (wordsBuilt ??= buildWords());
function buildWords() {
  const { oldTag } = regionsPart();
  const WORDS = wordRows();
  // ── Words: the vocabulary pools, and the own fills of the 6b–6d cultures ───────────────────────────────────────────────────────────────────

  const wordEntry = (row: WordRow, poolName?: string): Rec => {
    const { forms, id: _id, cat: _cat, pool: _pool, setting: evoked, ...rest } = row as WordRow & { id?: string; cat?: string };
    // Brief 8 §4.4: a direction is one concept with forms; the `directionAdj` pool reads its adjective.
    const adj = poolName === "directionAdj" ? (forms as { adj?: string }).adj : undefined;
    const e: Rec = { w: adj ?? forms.sg };
    if (forms.pl !== undefined && adj === undefined) e.pl = forms.pl;
    if (typeof rest.rt === "string") rest.rt = oldTag("region", rest.rt);
    if (rest.bt !== undefined) rest.bt = oldTag("biome", rest.bt as string | string[]);
    // The settings the word evokes are not part of the old entry: they only boost its weight while an extra is chosen.
    return boosted({ ...e, ...rest }, "x", Object.keys(evoked ?? {}));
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
      if (culture) ((pool.cultureExtra ??= {})[culture] ??= []).push(wordEntry(row, name));
      else pool.entries.push(wordEntry(row, name));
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

/** A value built on first use: call it to read it. For maps and sets that the data builds. */
export const once = <T>(make: () => T): (() => T) => { let value: T | undefined; return () => (value ??= make()); };

/** An array built on first use that reads like the array itself (element and method reads, iteration, `length`). */
export function lazyArray<T>(get: () => readonly T[]): readonly T[] {
  let value: readonly T[] | undefined;
  const real = (): readonly T[] => (value ??= get());
  return new Proxy([] as T[], { get: (_t, k) => { const v = Reflect.get(real(), k); return typeof v === "function" ? v.bind(real()) : v; }, has: (_t, k) => Reflect.has(real(), k), set: () => { throw new Error("The table data is read-only."); } });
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
/**
 * Brief 8 §23.2 (M4): the people words of a world culture's settlement lists: every word whose category is a person category (person, folk, owner, figure, kin) in a list that
 * culture owns. The people dial reads it: a mixed state whose people are not the naming culture's draws none of them.
 */
const PERSON_CATEGORIES = new Set(["person", "folk", "owner", "figure", "kin"]);
const personWordCache = new Map<string, ReadonlySet<string>>();
export function personWords(culture: string): ReadonlySet<string> {
  let set = personWordCache.get(culture);
  if (!set) {
    set = new Set(wordRows().filter((r) => PERSON_CATEGORIES.has((r as { cat?: string }).cat ?? "") && r.list !== undefined && r.c?.includes(culture) && !r.forms.sg.includes("{")).map((r) => r.forms.sg));
    personWordCache.set(culture, set);
  }
  return set;
}

/** Brief 8 (M4 close): the god and holy-thing words of a world culture's lists (category deity or holy), which the holy dial keeps out of a place name when it is set away from the naming culture. */
const holyWordCache = new Map<string, ReadonlySet<string>>();
export function holyWords(culture: string): ReadonlySet<string> {
  let set = holyWordCache.get(culture);
  if (!set) {
    set = new Set(wordRows().filter((r) => ((r as { cat?: string }).cat === "deity" || (r as { cat?: string }).cat === "holy") && r.list !== undefined && r.c?.includes(culture) && !r.forms.sg.includes("{")).map((r) => r.forms.sg));
    holyWordCache.set(culture, set);
  }
  return set;
}

/** Brief 8 §22.3: the word categories whose words come from the land (the land dial) and not by culture tag. */
const LAND_CATEGORIES = new Set(["beast", "bird", "creature", "fish", "tree", "flora", "crop", "livestock"]);
let landPools: Set<string> | undefined;
/** Whether a pool holds land words (animals, trees, plants, crops): the pools whose alias is in a land category. */
export const isLandPool = (pool: string): boolean => (landPools ??= new Set(TAGS.aliases.filter((a) => a.cat && LAND_CATEGORIES.has(a.cat)).map((a) => a.pool))).has(pool);

/**
 * Brief 8 §17.3 (M4): the place words, as a query on the words table: the words of every pool tagged as a place noun pool (the aliases of the north batch: landscape generics,
 * stones and trades), their culture-only extras, and the batch's region tags, capitalised. The people filler reads it to keep an old personal name from reading as a landscape word.
 */
export function placeWordSet(): Set<string> {
  const out = new Set<string>();
  const add = (w: unknown) => { if (typeof w === "string") out.add(w.trim()); };
  for (const name of poolNamesOf("north5a")) {
    const pool = wordsPart().pools[name];
    for (const e of pool.entries ?? []) add(e.w);
    for (const list of Object.values(pool.cultureExtra ?? {})) for (const e of list) add(e.w);
  }
  for (const section of [CONFIG.north5a.wilds, CONFIG.north5a.waters]) for (const tag of section.regionTagKeys as string[]) add(tag.charAt(0).toUpperCase() + tag.slice(1));
  return out;
}
/** `settlement-vocab.json` with the pools of `north5a.json` and `north5b.json` in it: every pool, in the old order. */
export const VOCAB_FILE = file(CONFIG.vocab, { pools: () => poolTable(TAGS.aliases.map((a) => a.pool)) });
/** Tier 6b–6d: a culture's own words by kind. */
export const TIER6B_OWN_FILLS: Record<string, Record<string, string[]>> = lazy(() => wordsPart().fills);

// ── The urban modules (§18.6): the old files without their shape lists, each list put back at its place from the rows of shapes.json ──────────────────
/** The shape lists of the urban files by `list` ("inns:cultureShapes.welsh"), each entry as the old file held it. */
let urbanBuilt: Map<string, Rec[]> | undefined;
const urbanLists = (): Map<string, Rec[]> => {
  if (urbanBuilt) return urbanBuilt;
  const out = new Map<string, Rec[]>();
  for (const r of shapeRows()) {
    if (r.list === undefined || r.src === "settlement" || r.src === "world") continue;
    const list = TAGS.lists[r.list as number];
    const path = list.split(":")[1].split(".");
    const last = path[path.length - 1];
    const field = /^culture(Streets|Squares|Districts)$/.test(last);
    const mapped = path.length > 1 && path[path.length - 2] === "cultureShapes";
    const e: Rec = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === "id" || k === "feature" || k === "setting" || k === "list" || k === "src" || k === "onlyWith") continue;
      if (k === "c" && (field || mapped)) { if (field) e.culture = (v as string[])[0]; continue; }
      e[k] = v;
    }
    let l = out.get(list);
    if (!l) out.set(list, (l = []));
    // Brief 8 §32: a row written for an extra (`onlyWith`) has no weight unless that extra is chosen; the rows of a module's own setting ("sacred") are boosted by the others.
    const gate = (r as { onlyWith?: string[] }).onlyWith;
    const main = Object.keys((r.setting as Record<string, number>) ?? { urban: 1 })[0];
    l.push(boosted(e, "w", [...otherSettings(r.setting as Record<string, number> | undefined, main), ...(gate ?? [])], gate));
  }
  return (urbanBuilt = out);
};
/** One urban file: its configuration, with a getter at the place of each shape list (a null in the skeleton) that reads the list when first used. */
function urbanFile(key: string): Record<string, any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const copy = (v: unknown, path: string[]): unknown => {
    if (Array.isArray(v)) return v.map((x, i) => copy(x, [...path, String(i)]));
    if (v && typeof v === "object") {
      const out: Rec = {};
      for (const [k, x] of Object.entries(v as Rec)) {
        const p = [...path, k];
        if (x === null) {
          let value: Rec[] | undefined;
          Object.defineProperty(out, k, { get: () => (value ??= (urbanLists().get(`${key}:${p.join(".")}`) ?? settlementLists().get(`${key}:${p.join(".")}`)) as Rec[]), enumerable: true, configurable: true });
        } else out[k] = copy(x, p);
      }
      return out;
    }
    return v;
  };
  return copy(CONFIG[key], []) as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}
// eslint-disable-next-line @typescript-eslint/no-explicit-any
const urbanLazy = (key: string): Record<string, any> => lazy(() => urbanFile(key));
/** `street-names.json`, `inn-names.json`, `building-names.json`, `monument-names.json`, and `north5b.json` (its shape lists are rows; its settlement data is still the file's). */
export const STREET_FILE = urbanLazy("streets");
export const INN_FILE = urbanLazy("inns");
export const BUILDING_FILE = urbanLazy("buildings");
export const MONUMENT_FILE = urbanLazy("monuments");
// Its `vocab` is the pools of the batch, which are word rows (the pool table builds them when one is read).
export const NORTH5B_FILE: Record<string, any> = lazy(() => extend(urbanFile("north5b"), {}, { vocab: () => ({ pools: poolTable(poolNamesOf("north5b")) }) })); // eslint-disable-line @typescript-eslint/no-explicit-any
/** `deity-names.json`: the deities module's own data, with the sacred places' shapes (rows with the list `deities:shapes`) after its deity and pantheon shapes. */
function deityFile(): Record<string, any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const f = urbanFile("deities");
  const own = f.shapes as Rec[];
  let value: Rec[] | undefined;
  Object.defineProperty(f, "shapes", { get: () => (value ??= [...own, ...(urbanLists().get("deities:shapes") ?? [])]), enumerable: true, configurable: true });
  return f;
}
export const DEITY_FILE = lazy(deityFile);

// ── Biome definitions (§18.3): the definition of each biome is in tags.json, its word lists are word rows whose pool is "biomes/<id>/<list>" ──────────
/** The first segment of the pool of a biome word row (the other word rows' pools are pool names, name-word categories and place-shape word groups). */
const BIOME_ROOTS = new Set(["biomes", "universal", "universalShort", "spaceBiomes"]);
let biomeListsBuilt: Map<string, unknown[]> | undefined;
const biomeLists = (): Map<string, unknown[]> => {
  if (biomeListsBuilt) return biomeListsBuilt;
  const out = new Map<string, unknown[]>();
  for (const r of wordRows()) {
    const pool = r.pool;
    if (!pool || !BIOME_ROOTS.has(pool[0].split("/")[0])) continue;
    if (pool[0] === "biomes/irregularPlurals") continue;
    const w = r.lc ? r.forms.sg.toLowerCase() : r.forms.sg;
    const item = r.x !== undefined ? [w, r.x] : w;
    for (const path of pool) { let l = out.get(path); if (!l) out.set(path, (l = [])); l.push(item); }
  }
  const irregular: Record<string, string> = {};
  for (const r of wordRows()) if (r.pool?.[0] === "biomes/irregularPlurals") irregular[r.forms.sg.toLowerCase()] = (r.forms.pl as string).toLowerCase();
  out.set("irregularPlurals", [irregular]);
  return (biomeListsBuilt = out);
};
function biomeFile(): Record<string, any> { // eslint-disable-line @typescript-eslint/no-explicit-any
  const copy = (v: unknown, path: string): unknown => {
    if (Array.isArray(v)) return v.map((x, i) => copy(x, `${path}/${x && typeof x === "object" && (x as Rec).id ? (x as Rec).id : i}`));
    if (v && typeof v === "object") {
      const out: Rec = {};
      for (const [k, x] of Object.entries(v as Rec)) {
        const p = path ? `${path}/${k}` : k;
        if (x === null) {
          let value: unknown;
          let done = false;
          Object.defineProperty(out, k, { set: (v) => { done = true; value = v; }, get: () => (done ? value : ((done = true), (value = k === "irregularPlurals" ? biomeLists().get("irregularPlurals")![0] : biomeLists().get(p) ?? []))), enumerable: true, configurable: true });
        } else out[k] = k === "terrains" || (path === "britain" && k === "terrainTags") ? x : copy(x, p);
      }
      return out;
    }
    return v;
  };
  return copy(TAGS.biomeDefinitions, "") as Record<string, any>; // eslint-disable-line @typescript-eslint/no-explicit-any
}
/** `biomes.json`: the definitions of the biomes with their word lists, which are built when one is read. */
export const BIOMES_FILE = lazy(biomeFile);

// ── Settlement templates and size maps (§18.4, step 3C): rebuilt by `list` from the shape rows (templates) and word rows (generics, affixes and list words) ──
const SIZE_LETTER: Record<string, string> = { hamlet: "h", village: "v", town: "t", city: "c", great: "g" };
let settlementBuilt: Map<string, unknown> | undefined;
const settlementLists = (): Map<string, unknown> => {
  if (settlementBuilt) return settlementBuilt;
  const out = new Map<string, unknown>();
  const add = (list: string, key: string, code: string | undefined, item: unknown) => {
    if (code !== undefined) { let m = out.get(list) as Record<string, string> | undefined; if (!m) out.set(list, (m = {})); m[key] = code; }
    else { let a = out.get(list) as unknown[] | undefined; if (!a) out.set(list, (a = [])); a.push(item); }
  };
  const settlement = (r: Rec) => r.list !== undefined && (r.src === "settlement" || r.src === "world");
  for (const r of shapeRows() as Rec[]) {
    if (!settlement(r)) continue;
    const sz = r.sz as string[] | undefined;
    add(TAGS.lists[r.list as number], r.p as string, sz?.map((x) => SIZE_LETTER[x]).join(""), [r.p, r.w]);
  }
  for (const r of wordRows() as unknown as Rec[]) {
    if (r.list === undefined) continue;
    const forms = r.forms as { sg: string; pl?: string };
    const sz = r.sz as string[] | undefined;
    add(TAGS.lists[r.list as number], forms.sg, sz?.map((x) => SIZE_LETTER[x]).join(""), `${forms.sg}${forms.pl !== undefined ? `|${forms.pl}` : ""}${r.nf ? "~" : ""}`);
  }
  return (settlementBuilt = out);
};
// ── §31.4 (5C, group 3): settlement names lean to their neighbour ──
const SETTLEMENT_LEAN = (lensData as unknown as { settings: { settlementLean: { weight: number; generics: Record<string, string[]> } } }).settings.settlementLean;
/** The extras of the batch being drawn. */
export const currentExtras = (): readonly string[] => activeExtras;
/** The weight the shapes written for each chosen extra hold, as a multiple of the rest (lens.json → settings.settlementLean). */
export const settlementLeanWeight = (): number => SETTLEMENT_LEAN.weight;
/** The British and colonial generics that fit the batch's extras; empty with no extras. */
export function settlementLeanGenerics(): ReadonlySet<string> {
  return new Set(activeExtras.flatMap((e) => SETTLEMENT_LEAN.generics[e] ?? []));
}
let leanTemplatesBuilt: { byCulture: Map<string, { p: string; sz: string; onlyWith: string[] }[]>; fits: Map<string, string[]> } | undefined;
const leanTemplates = () => {
  if (leanTemplatesBuilt) return leanTemplatesBuilt;
  const byCulture = new Map<string, { p: string; sz: string; onlyWith: string[] }[]>();
  const fits = new Map<string, string[]>();
  for (const r of shapeRows() as Rec[]) {
    if (r.list === undefined || (r.src !== "world" && r.src !== "settlement")) continue;
    const settings = Object.keys(r.setting as Record<string, number>).filter((k) => k !== "urban");
    if (settings.length === 0) continue;
    const gate = r.onlyWith as string[] | undefined;
    if (gate && TAGS.lists[r.list as number].startsWith("settlement-extras:")) {
      for (const c of (r.c as string[] | undefined) ?? []) {
        let a = byCulture.get(c);
        if (!a) byCulture.set(c, (a = []));
        a.push({ p: r.p as string, sz: ((r.sz as string[] | undefined) ?? []).map((x) => SIZE_LETTER[x]).join(""), onlyWith: gate });
      }
    }
    if (!fits.has(r.p as string)) fits.set(r.p as string, settings);
  }
  return (leanTemplatesBuilt = { byCulture, fits });
};
/** A world culture's templates written for the extras (`settlement-extras:<culture>`): the template, its size codes and the extras it is for. */
export const settlementExtraTemplates = (culture: string): readonly { p: string; sz: string; onlyWith: string[] }[] => leanTemplates().byCulture.get(culture) ?? [];
/** The settings besides urban that a settlement template fits (its tags), by its text. */
export const settlementTemplateFits = (template: string): readonly string[] => leanTemplates().fits.get(template) ?? [];

/** `inn-signs.json`: the signs of the core-depth cultures, by culture and kind. */
export const INN_SIGNS_FILE = urbanLazy("inn-signs");
export const TIER6A_FILE = urbanLazy("tier6a");
export const TIER6B_FILE = urbanLazy("tier6b");
export const TIER6C_FILE = urbanLazy("tier6c");
export const TIER6D_FILE = urbanLazy("tier6d");
export const SETTLEMENT_NAMES_FILE = urbanLazy("settlement-names");
export const WORLD_NAMES_FILE = urbanLazy("world-place-names");

// ── The borrowed grammars (§18.5, step 3D): place-shapes.json, colonial-shapes.json and name-words.json, as grammars.json (without their words and their reference text) plus word rows ──
interface BorrowedWords {
  nameCategories: Record<string, Rec[]>;
  placeAffixForms: Record<string, Rec[]>;
  colonialAffixForms: Record<string, Rec[]>;
  colonialGenerics: Record<string, string[]>;
  prefixForms: Record<string, string>;
  prefixVariantForms: Record<string, { variant: string; prefix: string }>;
  linkingWords: string[];
  shapeWords: { words: Record<string, { words: string[]; plurals: string[] }>; rewrites: Rec[]; variants: Rec[] };
}
let borrowedBuilt: BorrowedWords | undefined;
/** The words of the three files and of place-shape-words.json, from the word rows (their pools: "name-words/<category>", "shapeWord/<generic>", "affixForm/<place|colonial>/<id>" and so on). */
const borrowedWords = (): BorrowedWords => {
  if (borrowedBuilt) return borrowedBuilt;
  const out: BorrowedWords = { nameCategories: {}, placeAffixForms: {}, colonialAffixForms: {}, colonialGenerics: {}, prefixForms: {}, prefixVariantForms: {}, linkingWords: [], shapeWords: { words: {}, rewrites: [], variants: [] } };
  for (const row of wordRows()) {
    const pools = row.pool;
    if (!pools) continue;
    const pool = pools[0];
    const head = pool.charCodeAt(0);
    // The first letters of the pools that matter: n(ame-words), s(hape…), a(ffixForm), c(olonialGeneric), p(refix…), l(inkingWord).
    if (head !== 110 && head !== 115 && head !== 97 && head !== 99 && head !== 112 && head !== 108) continue;
    const f = row.forms as { sg: string; pl?: string; alt?: string[]; trad?: string; tradForms?: string[] };
    if (pool.startsWith("name-words/")) {
      const { forms: _f, cat: _c, pool: _p, setting: _s, ...rest } = row as Rec;
      const e: Rec = { modern: f.sg };
      if (f.pl !== undefined) e.plural = f.pl;
      e.forms = f.alt;
      if (f.trad !== undefined) e.traditional = f.trad;
      if (f.tradForms !== undefined) e.traditionalForms = f.tradForms;
      const entry = { ...e, ...rest };
      for (const p of pools) (out.nameCategories[p.slice(11)] ??= []).push(entry);
    } else if (pool.startsWith("shapeWord/")) {
      const g = pool.slice(10);
      const w = (out.shapeWords.words[g] ??= { words: [], plurals: [] });
      w.words.push(f.sg);
      w.plurals.push(f.pl as string);
    } else if (pool === "shapeRewrite") {
      const rw = row.rw as { generic: string; structure: string; category: string };
      out.shapeWords.rewrites.push({ generic: rw.generic, structure: rw.structure, category: rw.category, word: f.sg, plural: f.pl });
    } else if (pool === "shapeVariant") out.shapeWords.variants.push({ generic: row.of, variant: f.sg, plural: f.pl, regions: row.r });
    else if (pool.startsWith("affixForm/")) {
      const [, which, id] = pool.split("/");
      const form: Rec = { text: f.sg, position: row.pos };
      if (row.slot !== undefined) form.slotCategory = row.slot;
      ((which === "place" ? out.placeAffixForms : out.colonialAffixForms)[id] ??= []).push(form);
    } else if (pool.startsWith("colonialGeneric/")) (out.colonialGenerics[pool.slice(16)] ??= []).push(f.sg);
    else if (pool === "prefixForm") out.prefixForms[row.of as string] = f.sg;
    else if (pool === "prefixVariant") out.prefixVariantForms[row.of as string] = { variant: row.var as string, prefix: f.sg };
    else if (pool === "linkingWord") out.linkingWords.push(f.sg);
  }
  return (borrowedBuilt = out);
};
let grammarsParsed: Record<string, any> | undefined; // eslint-disable-line @typescript-eslint/no-explicit-any
const grammarsPart = (name: string): Record<string, any> => ((grammarsParsed ??= parse(grammarsTable)) as Record<string, Record<string, any>>)[name]; // eslint-disable-line @typescript-eslint/no-explicit-any
/** Brief 8 §21.2: `fills` links a category to its role or word category; the old file format has no such field. */
const withoutFills = (g: Record<string, any>): Record<string, any> => ({ ...g, categories: (g.categories as Rec[]).map(({ fills: _f, ...c }) => c) }); // eslint-disable-line @typescript-eslint/no-explicit-any
/** `place-shapes.json`: the grammar with the affix forms put back (no reference text). */
export const PLACE_SHAPES_FILE: Record<string, any> = lazy(() => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const g = withoutFills(grammarsPart("placeShapes"));
  return { ...g, affixes: (g.affixes as Rec[]).map((a) => ({ ...a, forms: borrowedWords().placeAffixForms[a.id as string] })) };
});
/** `place-shape-words.json`: the shape words, rewrites and variants. */
export const PLACE_SHAPE_WORDS_FILE: Record<string, any> = lazy(() => borrowedWords().shapeWords); // eslint-disable-line @typescript-eslint/no-explicit-any
/** `colonial-shapes.json`: the grammar with the colonial affix forms put back. */
export const COLONIAL_FILE: Record<string, any> = lazy(() => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const g = withoutFills(grammarsPart("colonialShapes"));
  return { ...g, affixTypes: Object.fromEntries(Object.entries(g.affixTypes as Record<string, Rec>).map(([k, a]) => [k, { ...a, forms: borrowedWords().colonialAffixForms[k] }])) };
});
/** `name-words.json`: the category words, the fusion rules, the colonial generics, the prefix forms and the linking words. */
export const NAME_WORDS_FILE: Record<string, any> = lazy(() => { // eslint-disable-line @typescript-eslint/no-explicit-any
  const b = borrowedWords();
  return { categories: b.nameCategories, ...grammarsPart("nameWords"), colonialGenerics: b.colonialGenerics, prefixForms: b.prefixForms, prefixVariantForms: b.prefixVariantForms, linkingWords: b.linkingWords };
});
