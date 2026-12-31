// Seas and coasts (docs/seas-and-coasts-brief.md): seas and lakes, coasts and islands, sea charts and
// hyperspace charts, one engine for all four. Follows route names' conventions (shapes with weight,
// era, culture, region and tone tags; shared pools in settlement-vocab.json; culture shapes; series)
// and reuses its places, peoples, kingdoms and capitals, the group engine's weighted draws and tone
// factor, the river and vessel engines, the star draw and the space safeguards. No Obsidian imports.

import { isLandPool, withExtras, type ExtrasOption } from "../tableData";
import { holyOverridden, personGuard, peopleCultureOf, breaksDialRules, holyReaches, withDials, fillDialsOf, type Dials, type FillDials } from "../dials";
import { WordSpread, inWrittenStyle, neutralFolk, PHRASE_AFTER_PREPOSITION } from "../styleFaults";
import { type Fantastic, isFantasticEntry, routePlans, styleAllows, type StyleRoute } from "../styleLayer";
import { withoutFantasy } from "../fantasyGate";
import { breaksSaintsOrStones, saintShapeCultures, saintsAllowed } from "../saints";
import { mendBatch } from "../grammarFix";
import { applySignature, noBracket } from "../north5c";
import { SIX_D_TOWNS, collectiveTitle, hashText } from "../sixD";
import { ENGINE_ALIAS, engineCulture, readCelticView, readsBritishRegionWords, regionsOfCulture, type LensEra } from "../lens";
import { hasEnglishRank, MODULE_BIOME, OWN_FILL_CULTURES } from "../tier6a";
import { isRealTownName } from "../realPlaces";
import { balanceRegion, balanceSignature, weighLegacyKinds, regionSeed, regionWeighted, combeFor, freshNouns, mergeRegionColumns, NORTH, noteNoun, shapesOf, isOwnSig } from "../northData";
import { fillModeOf, fillPeopleBatch } from "../fill/batch";
import { WATERS_FILE as watersData, extend } from "../tableData";
import { type BiomeCatalogue, biomeRoot, biomesRootedIn, BUILT_IN_BIOMES, pluralOf, biomeTitleCase } from "../biomes";
import { deityHooks } from "../deities/hook";
import {
  type GroupPeople,
  type GroupSafeguards,
  type GroupSetting,
  type GroupTone,
  type GroupToneChoice,
  GROUP_TONES,
  groupListWords,
  groupPerson,
  groupPossessive,
  groupSaint,
  hasBannedWord,
  ordinalText,
  pickWeighted,
  repeatsContent,
  toneFactor,
  wordTones,
} from "../groups/engine";
import { mulberry32 } from "../markov";
import { riverFill, type RiverSetting } from "../rivers/engine";
import { NORTH_CULTURES, readsRegions, ROUTE_ERAS, routePlace, routeFolk, routeKingdom, routeSetting, personNames, godNames, countedWords, routeCapitals, routeNorm, breaksRouteWords, BRITISH_CULTURES, type RouteCulture, type RouteEra } from "../routes/engine";
import { hasSpaceBlock } from "../space/safeguards";
import { SPACE_DATA, type ScaleChoice, type SpaceScale } from "../space/scale";
import { dropStarWord, drawStarOfKind, type StarKind } from "../space/stars";
import { BUILT_IN_VOCAB, cultureAllowed, poolEntries, richPlaceX, type VocabEntry, type Vocabulary } from "../settlement/vocab";
import { generateVesselNames } from "../vessels/engine";
import { kindInClass, type PlaceClass } from "../places/classes";
import { biomeForFill, drawKind, sourceFor, type KindSources } from "../places/sources";
import { findColonialCulture } from "../places/colonialCultures";

// ── Data ────────────────────────────────────────────────────────────────────

export type WatersEarthly = "seasLakes" | "coastsIslands" | "seaCharts";
export type WatersModule = WatersEarthly | "hyperspaceCharts";
export const EARTHLY_MODULES: WatersEarthly[] = ["seasLakes", "coastsIslands", "seaCharts"];
export type WatersEra = RouteEra;
/** Place modules split brief §3.1: home shores, newly explored shores, or settled shores. */
export type WatersWhere = "home" | "new" | "settled";
export type HyperMedium = "sea" | "wind" | "both";
export type HyperRegister = "any" | "spacers" | "chart" | "survey";
/** §12.2: the scales hyperspace charts are drawn at (no planetary system). */
export type HyperScale = Exclude<SpaceScale, "Pl">;

export interface WatersShape {
  p: string;
  w: number;
  /** Family (§3.5). */
  f: string;
  of?: boolean;
  e?: WatersEra[];
  c?: string[];
  rt?: string;
  bt?: string;
  t?: GroupTone[];
  /** true: fantastic only; false: realistic only. */
  sty?: string[];
  h?: boolean;
  /** Culture multipliers on the shape ("‹norse› ×5"). */
  cx?: Record<string, number>;
  /** §9.5: weight 0 on British home shores. */
  nb?: boolean;
  /** §9.6: a multiplier on new shores. */
  nx?: number;
}

export interface WatersKind {
  key: string;
  menu: string;
  plural: string;
  weight: number;
  /** Place modules split brief §6: natural, managed or constructed. */
  class?: PlaceClass;
  /** Place modules split brief §8.1: the engines this kind borrows names from (coasts and islands, seas and bays). */
  sources?: KindSources;
}

export interface HyperShape {
  sty?: string[];
  h?: boolean;
  p: string;
  w: number;
  /** Register: s spacers' words, c chart words, v survey words. */
  reg: "s" | "c" | "v";
  m?: "sea" | "wind";
  sc?: HyperScale[];
  t?: GroupTone[];
}

export interface HyperKind {
  key: string;
  menu: string;
  plural: string;
  scales: HyperScale[];
  weight: number;
}

interface WatersData {
  where: Record<string, { home: number; new: number; settled?: number }>;
  regions: string[];
  regionTags: Record<string, Record<string, number>>;
  biomeTags: Record<string, Record<string, number>>;
  cultureMult: Record<string, Record<string, number>>;
  eraMult: Record<string, Record<string, number>>;
  kindMult: { oceanHome: number; lakeHome: number };
  modules: Record<WatersEarthly, { any: string; eras: WatersEra[]; kinds: WatersKind[] }>;
  shapes: Record<WatersEarthly, Record<string, WatersShape[]>>;
  cultureShapes: (WatersShape & { culture: string; module: WatersEarthly; kind: string })[];
  hyper: {
    any: string;
    scaleWeights: Record<HyperScale, number>;
    register: Record<HyperRegister, Record<"s" | "c" | "v", number>>;
    kinds: HyperKind[];
    shapes: Record<string, HyperShape[]>;
  };
  safeguards: { earthly: string[]; hyper: string[] };
  cap: number;
}

const WATERS_BASE = watersData as unknown as WatersData;
/** Northern Europe brief 5a: a table keyed by culture, with a row for each newer culture key that has none of its own (it reads its legacy key's). */
const withAliasRows = <T>(table: Record<string, T>): Record<string, T> => {
  const out = { ...table };
  for (const key of Object.keys(ENGINE_ALIAS)) { const legacy = engineCulture(key); if (!(key in out) && legacy in out) out[key] = out[legacy]; }
  return out;
};
// Single tables brief §17.4: the parts that come from the tables are built when first read, so loading the plugin builds none of them.
export const WATERS_DATA: WatersData = extend(WATERS_BASE, {
  cultureMult: { ...withAliasRows(WATERS_BASE.cultureMult), ...NORTH.waters.cultureMult },
}, {
  cultureShapes: () => [...WATERS_BASE.cultureShapes, ...(NORTH.waters.cultureShapes as unknown as WatersData["cultureShapes"])],
  regionTags: () => mergeRegionColumns(WATERS_BASE.regionTags, NORTH.waters.regionColumns, NORTH.waters.regionTags),
});
export const WATERS_CULTURES: RouteCulture[] = NORTH_CULTURES;
export const findWatersCulture = (key: string | undefined) => WATERS_CULTURES.find((c) => c.key === key) ?? findColonialCulture(key);
export const HYPER_ANY = WATERS_DATA.hyper.any;
export const HYPER_KINDS = WATERS_DATA.hyper.kinds;
export const HYPER_SCALES: HyperScale[] = ["Sy", "Nb", "Se", "Ga"];
export const WATERS_REGISTERS: { id: HyperRegister; text: string; label: string }[] = [
  { id: "any", text: "in any words", label: "any words" },
  { id: "spacers", text: "in spacers' words", label: "spacers' words" },
  { id: "chart", text: "in chart words", label: "chart words" },
  { id: "survey", text: "in survey words", label: "survey words" },
];
export const WATERS_MEDIA: { id: HyperMedium; text: string; label: string }[] = [
  { id: "sea", text: "like the sea", label: "like the sea" },
  { id: "wind", text: "like the wind", label: "like the wind" },
  { id: "both", text: "like the sea or the wind", label: "sea or wind" },
];

/** Whether a culture is one of the three British cultures. */
export const isBritishCulture = (culture: string) => BRITISH_CULTURES.includes(culture);

export const waterKinds = (module: WatersEarthly): WatersKind[] => WATERS_DATA.modules[module].kinds;
export const findWaterKind = (module: WatersEarthly, key: string | undefined) => waterKinds(module).find((k) => k.key === key);
export const waterEras = (module: WatersEarthly): WatersEra[] => WATERS_DATA.modules[module].eras;
export const waterAny = (module: WatersEarthly) => WATERS_DATA.modules[module].any;
export const findHyperKind = (key: string | undefined) => HYPER_KINDS.find((k) => k.key === key);
/** §12.5: the kinds offered at a scale (all of them at scale any). */
export const hyperKindsAt = (scale: ScaleChoice | undefined): HyperKind[] => (!scale || scale === "any" ? HYPER_KINDS : HYPER_KINDS.filter((k) => k.scales.includes(scale as HyperScale)));
export const watersEraLabel = (code: string) => ROUTE_ERAS.find((e) => e.code === code)?.label ?? code;

/** §2.2: the region link shows for the three British cultures on home shores. */
export const showsWatersRegion = (culture: string, where: WatersWhere) => isBritishCulture(culture) && where === "home";
/** Northern Europe brief 5a §4: the region link also shows for the cultures with regions of their own (Scandinavian, German) on home shores. */
export const watersReadsRegion = (culture: string, where: WatersWhere) => readsRegions(culture) && where === "home";

/** §0: the module's fixed-name pool. */
export const FIXED_POOLS: Record<WatersModule, string> = {
  seasLakes: "watersFixed:seas",
  coastsIslands: "watersFixed:coasts",
  seaCharts: "watersFixed:charts",
  hyperspaceCharts: "watersFixed:hyperspace",
};
/** Fixed whole names are drawn as one more kind, at this weight against the kinds' 100. */
const FIXED_WEIGHT = 3;
/** §4: the pools that are plural nouns, for possessives ("Smugglers' Cove"). */
const PLURAL_POOLS = new Set(["coveFolk"]);
/** Hyperspace never reads the realspace space pools (§12.6). */
export const HYPER_FORBIDDEN_POOLS = ["spaceLand", "spacePrefix", "spaceHazard"];

// ── Options and results ─────────────────────────────────────────────────────

export interface WatersOptions {
  /** Brief 8 §7 (M4B): the four dials of a mixed state; unset means the culture. */
  dials?: Dials;
  module: WatersModule;
  culture?: string;
  /** A kind key; undefined is Any. */
  kind?: string;
  /** Place modules split brief §6: with kind Any, only kinds of this class are drawn (whole names have no class); absent is every class. */
  kindClass?: PlaceClass;
  era?: WatersEra;
  where?: WatersWhere;
  fantastic?: Fantastic;
  /** A place-shape region code; undefined is all of Britain. */
  region?: string;
  /** A biome id; undefined is any land. */
  biome?: string;
  /** Wizard retirement brief §5: the biome lists and lookups (a pack can replace a built-in); the built-ins when absent. */
  catalogue?: BiomeCatalogue;
  tone?: GroupToneChoice;
  people?: GroupPeople;
  /** Internal, shared tables brief §14.2: the filler wrapper marks the native source's personal names as old ones. */
  oldNames?: boolean;
  series?: boolean;
  /** Hyperspace only. */
  scale?: ScaleChoice;
  medium?: HyperMedium;
  register?: HyperRegister;
  count: number;
  seed?: number;
  /** Merged safeguard lists (blocks added to the module's own). */
  safeguards?: GroupSafeguards;
  vocab?: Vocabulary;
  /** Tests: only this shape (its pattern). */
  shape?: string;
}

export interface WatersName {
  text: string;
  kind: string;
  shape: string;
  era: WatersEra;
  tones: GroupTone[];
  /** Hyperspace: the scale the name was drawn at. */
  scale?: HyperScale;
  /** Every pool or source word drawn, with its pool (tests). */
  words: { pool: string; word: string }[];
  /** §13: whether the name holds one of the series' anchors. */
  anchored?: boolean;
}

export interface WatersBatch {
  names: WatersName[];
  seed: number;
  notices: string[];
}

// ── Drawing ─────────────────────────────────────────────────────────────────

interface Ctx {
  /** Brief 8 §7 (M4B): the people, holy and land dials of a mixed state. */
  dials?: FillDials;
  /** Style tables brief §2: the route this name takes. */
  route?: StyleRoute;
  rng: () => number;
  module: WatersModule;
  hyper: boolean;
  culture: RouteCulture;
  era: WatersEra;
  setting: GroupSetting;
  fantastic: Fantastic;
  where: WatersWhere;
  /** A British culture on home shores: the region tags apply. */
  homeBritish: boolean;
  /** A culture with regions of its own (not British) on home shores: the region tags apply. */
  homeRegional?: boolean;
  region?: string;
  biome?: string;
  mode: GroupPeople;
  tone: GroupToneChoice;
  catalogue: BiomeCatalogue;
  vocab: Vocabulary;
  scale?: HyperScale;
  shape?: { p: string };
  drawn: Set<GroupTone>;
  words: { pool: string; word: string }[];
  stars: string[];
  /** §13: the series' anchors, and whether this name has taken (or declined) one yet. */
  anchors?: string[];
  anchorDecided: boolean;
  anchored: boolean;
}

const LIGHT_OR_GRIM = (t: readonly string[] | undefined) => !!t && (t.includes("light") || t.includes("grim"));
const pickOne = <T>(items: T[], rng: () => number): T => items[Math.floor(rng() * items.length)];
const MEAN_CACHE = new Map<string, number>();

/** Brief 5b §12.1: with a region chosen, the shapes weighted for it take their share of the draws. */
function balanceByRegion<T extends { shape: object }>(ctx: Ctx, plans: [T, number][]): [T, number][] {
  return ctx.region ? balanceRegion(plans, (plan) => regionWeighted(WATERS_DATA.regionTags, (plan.shape as { rt?: string }).rt, ctx.region)) : plans;
}

/** §3.3: a region tag's multiplier; the mean of its 12 values with no region chosen. */
function regionMult(ctx: Ctx, tag: string | undefined): number {
  if (!tag) return 1;
  const row = WATERS_DATA.regionTags[tag];
  if (!row) return 1;
  // Shared tables brief §13.3: a British dialect word is drawn only for the british culture group and norse.
  const only = NORTH.waters.regionTagFor[tag];
  if (only ? !only.includes(ctx.culture.key) : !readsBritishRegionWords(ctx.culture.key, ctx.era as LensEra)) return 0;
  if (!ctx.homeBritish && !ctx.homeRegional) return 1;
  if (ctx.region) return row[ctx.region] ?? 1;
  if (!ctx.homeBritish) {
    const own = regionsOfCulture(ctx.culture.key);
    return own.length > 0 ? own.reduce((n, code) => n + (row[code] ?? 1), 0) / own.length : 1;
  }
  let mean = MEAN_CACHE.get(tag);
  if (mean === undefined) {
    mean = WATERS_DATA.regions.reduce((n, code) => n + (row[code] ?? 1), 0) / WATERS_DATA.regions.length;
    MEAN_CACHE.set(tag, mean);
  }
  return mean;
}

/** §3.4: a biome tag's multiplier, wherever the biome link shows and a biome is chosen. */
function biomeMult(ctx: Ctx, tag: string | undefined): number {
  if (!tag || ctx.homeBritish || !ctx.biome) return 1;
  return WATERS_DATA.biomeTags[tag]?.[ctx.biome] ?? 1;
}

/** A pool's words here: culture, era, fantastic, tone, region and biome; never light or grim for the sensitive cultures. */
/** Northern Europe brief 5a §11.3: a culture noun is drawn at most twice in a batch. */
function vocabPool(ctx: Ctx, pool: string): [VocabEntry, number][] {
  return freshNouns(ctx.rng, pool, vocabPoolAll(ctx, pool));
}

function vocabPoolAll(ctx: Ctx, pool: string): [VocabEntry, number][] {
  return poolEntries(ctx.vocab, pool, { culture: ctx.culture.key, era: ctx.era, fantastic: ctx.fantastic, route: ctx.route, biome: MODULE_BIOME[ctx.module], noOwn: !!ctx.dials?.land })
    .filter(([e]) => !(ctx.culture.sensitive && LIGHT_OR_GRIM(e.t)))
    // Brief 8 §22.3: with a land chosen, a land word (animal, tree, plant, crop) is drawn only if it is tagged for that biome.
    .filter(([e]) => !(ctx.dials?.land && isLandPool(pool)) || (!!e.bt && biomeMult(ctx, e.bt) >= 1))
    .map(([e, w]): [VocabEntry, number] => [e, w * toneFactor(e.t ?? [], ctx.tone) * regionMult(ctx, e.rt) * biomeMult(ctx, e.bt) * richPlaceX(e, ctx)])
    .filter(([, n]) => n > 0);
}

function drawEntry(ctx: Ctx, pool: string): VocabEntry | undefined {
  const e = pickWeighted(vocabPool(ctx, pool), ctx.rng);
  if (!e) return undefined;
  noteNoun(ctx.rng, pool, e.w);
  for (const t of e.t ?? []) ctx.drawn.add(t);
  ctx.words.push({ pool, word: e.w });
  return e;
}

/** §4: `{god}`: the culture's world gods, else the deities module's titles (never the sensitive cultures). */
function godName(ctx: Ctx): string | undefined {
  // Brief 6d fixes §3: a deity title never owns a place of the five cultures of batch 6d.
  if (ctx.culture.sensitive || SIX_D_TOWNS.has(ctx.culture.key)) return undefined;
  const world = godNames(ctx.culture.key);
  if (world.length > 0) return pickOne(world, ctx.rng);
  const hooks = deityHooks();
  if (!hooks || !hooks.cultureOffered(ctx.culture.key)) return undefined;
  // Brief 6d fixes §3: a collective title ("They Who Walk Beneath") never owns a place.
  const first = hooks.deityTitle({ culture: ctx.culture.key, era: ctx.era, fantastic: ctx.fantastic, tone: ctx.tone, rng: ctx.rng, vocab: ctx.vocab });
  if (!first || !collectiveTitle(first)) return first;
  // A collective title is replaced by a person's name drawn from a stream seeded by the title, so that no draw of the batch's stream moves.
  const people = personNames(peopleCultureOf(ctx.dials, ctx.culture.key));
  return people.length > 0 ? people[hashText(first) % people.length] : undefined;
}

const godAvailable = (ctx: Ctx) => !ctx.culture.sensitive && !SIX_D_TOWNS.has(ctx.culture.key) && (godNames(ctx.culture.key).length > 0 || !!deityHooks()?.cultureOffered(ctx.culture.key));

/** §4: `{river}`: a bare river from the river engine, set by the shore. */
function riverName(ctx: Ctx): string | undefined {
  if (ctx.mode === "placeholders") return "[river]";
  const setting: RiverSetting = ctx.homeBritish ? "british" : ctx.where === "new" ? "new-land" : "established";
  const text = riverFill({ setting, region: ctx.homeBritish ? ctx.region : undefined }, ctx.rng)
    .replace(/\bRiver\b/gi, "")
    .replace(/^the /i, "")
    .replace(/\s+/g, " ")
    .trim();
  return text || undefined;
}

/** §4: the nearest vessel culture for a waters culture. */
const VESSEL_CULTURE: Record<string, string> = { polynesian: "hawaiian" };
/** The ships module's technology for an era. */
const SHIP_TECH: Record<WatersEra, string> = { AN: "T2", MD: "T3", EM: "T4", ST: "T5", MO: "T7", NF: "T7", IS: "T7" };
const SHIP_POOLS = new WeakMap<BiomeCatalogue, Map<string, string[]>>();

/** §4: `{ship}`: one name from the vessel engine (explore vessels), without a prefix. */
function shipName(ctx: Ctx): string | undefined {
  if (ctx.mode === "placeholders") return "[ship]";
  const key = `${ctx.culture.key}|${ctx.era}|${ctx.fantastic}`;
  let pools = SHIP_POOLS.get(ctx.catalogue);
  if (!pools) SHIP_POOLS.set(ctx.catalogue, (pools = new Map()));
  let pool = pools.get(key);
  if (!pool) {
    const genre = ctx.era === "ST" || ctx.era === "MO" ? "modern" : ctx.era === "NF" || ctx.era === "IS" ? "scifi" : "fantasy";
    pool = generateVesselNames({ signature: false,
      module: "ships",
      culture: VESSEL_CULTURE[ctx.culture.key] ?? engineCulture(ctx.culture.key),
      function: "explore",
      technology: SHIP_TECH[ctx.era],
      genre,
      fantastic: ctx.fantastic,
      prefixes: false,
      people: "invented",
      count: 60,
      seed: 1789,
      catalogue: ctx.catalogue,
    })
      .names.map((n) => n.name.replace(/^(the )/i, ""))
      .filter((n) => !n.includes("["));
    pools.set(key, pool);
  }
  return pool.length > 0 ? pickOne(pool, ctx.rng) : undefined;
}

/** §4: a star name at the chosen scale, proper and possessive kinds only, possessives without "Star". */
function starName(ctx: Ctx): string {
  const scale = ctx.scale ?? "Nb";
  const row = SPACE_DATA.stars.kindWeights[scale] ?? SPACE_DATA.stars.kindWeights.any;
  const kinds = (["proper", "possessive"] as StarKind[]).map((k): [StarKind, number] => [k, row[k] ?? 0]).filter(([, w]) => w > 0);
  const draw = (): string => {
    const kind = pickWeighted(kinds, ctx.rng) ?? "proper";
    const proper = () => {
      const words = groupListWords("star", "SF", scale).map(([w, n]): [string, number] => [w, n * toneFactor(wordTones("star", w), ctx.tone)]).filter(([, n]) => n > 0);
      return pickWeighted(words, ctx.rng) ?? "Vega";
    };
    return dropStarWord(drawStarOfKind(kind, ctx.rng, proper, { person: () => groupPerson("SF", false, ctx.rng) }));
  };
  let star = draw();
  for (let i = 0; i < 5 && ctx.stars.includes(star); i++) star = draw();
  return star;
}

/** §13: the first `{town}` or `{star}` of a name takes an anchor 60% of the time. */
function anchored(ctx: Ctx, free: () => string | undefined): string | undefined {
  if (ctx.anchors && !ctx.anchorDecided) {
    ctx.anchorDecided = true;
    if (ctx.rng() < 0.6) {
      ctx.anchored = true;
      return pickOne(ctx.anchors, ctx.rng);
    }
  }
  return free();
}

/** A group-names list word (numbers, space directions), tone-weighted. */
function listWord(ctx: Ctx, list: string): string | undefined {
  const items = groupListWords(list, ctx.setting, ctx.scale ?? "any")
    .filter(([w]) => !(ctx.culture.sensitive && LIGHT_OR_GRIM(wordTones(list, w))))
    .map(([w, n]): [string, number] => [w, n * toneFactor(wordTones(list, w), ctx.tone)])
    .filter(([, n]) => n > 0);
  const w = pickWeighted(items, ctx.rng);
  if (w === undefined) return undefined;
  for (const t of wordTones(list, w)) ctx.drawn.add(t);
  ctx.words.push({ pool: list, word: w });
  return w;
}

const PLACEHOLDER = (name: string) => `[${name}]`;

/** One token's text, before its modifier (§4). */
function token(ctx: Ctx, name: string): VocabEntry | string | undefined {
  const rng = ctx.rng;
  const placeholders = ctx.mode === "placeholders";
  switch (name) {
    case "town": {
      const free = () => (placeholders ? "[place]" : routePlace(ctx.culture.key, ctx.setting, rng, ctx.catalogue, personGuard(ctx.dials, ctx.culture.key, ctx.era)));
      const t = anchored(ctx, free);
      if (t) ctx.words.push({ pool: "town", word: t });
      return t;
    }
    case "star": {
      const t = anchored(ctx, () => starName(ctx));
      if (t) {
        ctx.stars.push(t);
        ctx.words.push({ pool: "star", word: t });
      }
      return t;
    }
    case "spaceDirection":
      return listWord(ctx, "spaceDirection");
    case "number":
      return listWord(ctx, "number");
    case "folk":
      return placeholders ? PLACEHOLDER("folk") : neutralFolk(() => routeFolk(ctx.culture.key, rng, ctx.catalogue), { culture: ctx.culture.key, era: ctx.era, fantastic: ctx.fantastic });
    case "person": {
      if (placeholders) return PLACEHOLDER("person");
      const names = personNames(peopleCultureOf(ctx.dials, ctx.culture.key));
      return names.length > 0 ? pickOne(names, rng) : undefined;
    }
    case "kingdom":
      return placeholders ? PLACEHOLDER("kingdom") : routeKingdom(ctx.culture.key, ctx.era, rng, ctx.catalogue);
    case "holy": {
      const ov = holyOverridden(ctx.dials, ctx.culture.key, rng, "[holy person]", (c) => groupSaint(ctx.setting, rng, c, ctx.era));
      if (ov) return ov.value;
      return placeholders ? "[holy person]" : groupSaint(ctx.setting, rng, ctx.culture.key, ctx.era);
    }
    case "god": {
      const ov = holyOverridden(ctx.dials, ctx.culture.key, rng, "[deity]", (c) => { const g = godNames(c); return g.length > 0 ? pickOne(g, rng) : undefined; });
      if (ov) return ov.value;
      return placeholders ? "[deity]" : godName(ctx);
    }
    case "river":
      return riverName(ctx);
    case "ship":
      return shipName(ctx);
    case "ordinal": {
      const choices: [number, number][] = [];
      for (let n = 1; n <= 99; n++) choices.push([n, n <= 12 ? 3 : n <= 30 ? 1 : 0.2]);
      return ordinalText(pickWeighted(choices, rng)!);
    }
  }
  return drawEntry(ctx, name);
}

/** The special sources a shape's tokens may name; everything else is a pool. */
const SOURCES = new Set(["town", "star", "spaceDirection", "number", "folk", "person", "kingdom", "holy", "god", "river", "ship", "ordinal"]);

/** The title-cased plural of a pool word. */
const plural = (e: VocabEntry) => e.pl ?? biomeTitleCase(pluralOf(e.w.toLowerCase()));

/** Renders a pattern's tokens; undefined when one has nothing to offer. */
function renderPattern(ctx: Ctx, pattern: string): string | undefined {
  ctx.anchorDecided = false;
  ctx.anchored = false;
  let failed = false;
  const out = pattern.replace(/\{([^}]+)\}/g, (_m, raw: string) => {
    if (failed) return "";
    const [name, mod] = raw.split(":");
    const piece = token(ctx, name);
    if (piece === undefined || piece === "") {
      failed = true;
      return "";
    }
    const entry = typeof piece === "string" ? undefined : piece;
    const text = typeof piece === "string" ? piece : piece.w;
    if (mod === "pl") return entry ? plural(entry) : text;
    if (mod === "poss") return groupPossessive(text, PLURAL_POOLS.has(name));
    return text;
  });
  return failed ? undefined : out;
}

// ── Safeguards (§14) ────────────────────────────────────────────────────────

const stripThe = (s: string) => s.replace(/^the /, "");

/** §14: exact phrases, with and without a leading "The". */
function blockSet(hyper: boolean, guards?: GroupSafeguards): Set<string> {
  const phrases = [...(hyper ? WATERS_DATA.safeguards.hyper : WATERS_DATA.safeguards.earthly), ...(guards?.block ?? []), ...(guards?.flagListBlocks ? guards.flag : [])];
  const set = new Set<string>();
  for (const p of phrases) {
    const n = routeNorm(p);
    set.add(n);
    set.add(stripThe(n));
  }
  return set;
}

export function watersBlocked(text: string, hyper: boolean, guards?: GroupSafeguards): boolean {
  const set = blockSet(hyper, guards);
  const n = routeNorm(text);
  return set.has(n) || set.has(stripThe(n));
}

/** A pack word the safeguards drop (blocked whole, or holding a banned word). */
export const watersWordBlocked = (word: string, guards?: GroupSafeguards) => watersBlocked(word, false, guards) || breaksRouteWords(word);

export function defaultWatersSafeguards(): GroupSafeguards {
  return { block: WATERS_DATA.safeguards.earthly, flag: [], flagListBlocks: false };
}

// ── Plans (shapes with their weights) ───────────────────────────────────────

interface Plan {
  kind: string;
  shape: WatersShape | HyperShape;
  /** Fixed whole names from the module's pool. */
  fixed?: boolean;
}

const tokensOf = (p: string) => [...p.matchAll(/\{([^}:]+)/g)].map((m) => m[1]);

/** Whether every token of a shape has something to offer here. */
function tokensLive(ctx: Ctx, p: string): boolean {
  for (const t of tokensOf(p)) {
    if (SOURCES.has(t)) {
      if (t === "god" && ctx.mode === "invented" && !godAvailable(ctx)) return false;
      if (t === "god" && ctx.mode === "placeholders" && ctx.culture.sensitive) return false;
      if (t === "god" && ctx.mode === "placeholders" && godNames(ctx.culture.key).length === 0 && !deityHooks()?.cultureOffered(ctx.culture.key)) return false;
      if (t === "person" && ctx.mode === "invented" && personNames(peopleCultureOf(ctx.dials, ctx.culture.key)).length === 0) return false;
      if (t === "holy" && !holyReaches(ctx.culture.key, ctx.era, ctx.dials)) return false;
      continue;
    }
    if (vocabPool(ctx, t).length === 0) return false;
  }
  return true;
}

/** §3.3, §3.5: an earthly shape's weight here (0 when it can't be drawn). */
function earthlyWeight(ctx: Ctx, s: WatersShape, hardOnly = false): number {
  const c = ctx.culture;
  if (s.e && !s.e.includes(ctx.era)) return 0;
  if (!cultureAllowed(saintShapeCultures(s.p, s.c), c.key, ctx.era)) return 0;
  if (!styleAllows(s, ctx)) return 0;
  const british = isBritishCulture(c.key);
  // §3.3: home-British shapes are live for the British cultures on home shores only.
  if (s.c?.includes("british") && s.rt && british && ctx.where !== "home") return 0;
  if (s.nb && ctx.homeBritish) return 0;
  if (c.sensitive && (isFantasticEntry(s) || LIGHT_OR_GRIM(s.t))) return 0;
  if (!tokensLive(ctx, s.p)) return 0;
  if (hardOnly) return s.w;
  const cm = WATERS_DATA.cultureMult[c.key] ?? {};
  const family = (cm[s.f] ?? 1) * (s.of ? cm.of ?? 1 : 1);
  const where = WATERS_DATA.where[s.f]?.[ctx.where] ?? 1;
  const era = WATERS_DATA.eraMult[s.f]?.[ctx.era] ?? 1;
  const extra = (s.cx?.[c.key] ?? 1) * (ctx.where !== "home" ? s.nx ?? 1 : 1);
  return s.w * family * where * era * extra * regionMult(ctx, s.rt) * biomeMult(ctx, s.bt) * toneFactor(s.t ?? [], ctx.tone);
}

/** §12.3: a hyperspace shape's weight here. */
function hyperWeight(ctx: Ctx, s: HyperShape, register: HyperRegister, medium: HyperMedium): number {
  const c = ctx.culture;
  if (s.sc && ctx.scale && !s.sc.includes(ctx.scale)) return 0;
  if (s.m && medium !== "both" && s.m !== medium) return 0;
  if (c.sensitive && LIGHT_OR_GRIM(s.t)) return 0;
  if (!tokensLive(ctx, s.p)) return 0;
  const cm = WATERS_DATA.cultureMult[c.key] ?? {};
  let family = 1;
  if (s.p.includes("{person")) family *= cm.per ?? 1;
  if (s.p.includes("{god")) family *= cm.god ?? 1;
  if (s.p.includes("{folk")) family *= cm.ppl ?? 1;
  if (s.p.includes("{holy")) family *= cm.sai ?? 1;
  return s.w * WATERS_DATA.hyper.register[register][s.reg] * family * toneFactor(s.t ?? [], ctx.tone);
}

// ── Batches ─────────────────────────────────────────────────────────────────

const SERIES_MODULES = new Set<WatersModule>(["coastsIslands", "seaCharts", "hyperspaceCharts"]);
/** Whether a module offers the series link (§0). */
export const watersHasSeries = (module: WatersModule) => SERIES_MODULES.has(module);

/** Brief 6d fixes §3: the finished batch, its grammar mended. The batch is drawn first, unmended, so that mending moves no draw, no acceptance check and no other name. */
/** Brief 8 §28 (milestone 5C) test seam, as wildsHooks.onPlans: the weights of the shapes a name is drawn from, "kind|pattern", the weight, whether it is the culture's signature shape, and whether it is region-bound. */
export const watersHooks: { onPlans?: (plans: [string, number, boolean, boolean][]) => void } = {};

export function generateWatersNames(options: WatersOptions & ExtrasOption): WatersBatch {
  return withExtras(options, () => mendBatch(generateWatersNamesUnmended(withoutFantasy(options))));
}

/** §7: a batch of unique names for one of the four modules. */
function generateWatersNamesUnmended(options: WatersOptions): WatersBatch {
  options = withDials(options);
  // Northern Europe brief 5a §3.1: a stored Celtic state with a nation's region reads as that nation.
  if (options.culture === "celtic" && options.region && options.region !== "all") options = { ...options, ...readCelticView("celtic", options.region) };
  // Shared tables brief §6: `real` and `generated` run as placeholders, then the filler names people.
  const fillMode = fillModeOf(options.people);
  if (fillMode) return fillPeopleBatch(generateWatersNamesUnmended({ ...options, people: "placeholders", oldNames: true }), fillMode, { culture: options.culture, era: options.era, fantastic: options.fantastic, region: options.region, biome: biomeForFill(options.biome, options.where, options.culture), series: options.series, personAsFounder: !!options.era && ["ST", "MO", "NF", "IS"].includes(options.era), ...fillDialsOf(options) });
  const seed = options.seed !== undefined && Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
  let rng = mulberry32(seed);
  const notices: string[] = [];
  const module = options.module;
  const hyper = module === "hyperspaceCharts";
  const culture = findWatersCulture(options.culture) ?? findWatersCulture(hyper ? "general" : "norman-british")!;
  const earthlyModule = hyper ? undefined : (module);
  const eras = earthlyModule ? waterEras(earthlyModule) : (["IS"] as WatersEra[]);
  const era: WatersEra = eras.includes(options.era as WatersEra) ? options.era! : hyper ? "IS" : "MD";
  const where: WatersWhere = !hyper && (options.where === "new" || options.where === "settled") ? options.where : "home";
  const fantastic = !hyper && (options.fantastic ?? false);
  const homeBritish = !hyper && isBritishCulture(culture.key) && where === "home";
  const homeRegional = !homeBritish && !hyper && watersReadsRegion(culture.key, where);
  const region = (homeBritish || homeRegional) && options.region && options.region !== "all" ? options.region : undefined;
  // Brief 5b §12.1: a chosen region draws from its own stream.
  if (region) rng = mulberry32(regionSeed(seed, region, module));
  // The biome tags are keyed by the 12 built-ins: a pack uses the one it replaces or descends from.
  const biomes = options.catalogue ?? BUILT_IN_BIOMES;
  const chosenBiome = !homeBritish && !hyper && options.biome ? biomesRootedIn(biomes).find((b) => b.id === options.biome || b.custom?.path === options.biome) : undefined;
  const biome = chosenBiome ? biomeRoot(biomes, chosenBiome) : undefined;
  const medium: HyperMedium = options.medium === "wind" || options.medium === "both" ? options.medium : "sea";
  const register: HyperRegister = WATERS_REGISTERS.some((r) => r.id === options.register) ? options.register! : "any";
  const mode: GroupPeople = options.people ?? "placeholders";
  const count = Math.max(0, Math.floor(options.count));
  const block = blockSet(hyper, options.safeguards);
  const chosenScale: HyperScale | undefined = hyper && HYPER_SCALES.includes(options.scale as HyperScale) ? (options.scale as HyperScale) : undefined;

  const newCtx = (scale?: HyperScale): Ctx => ({
    rng,
    module,
    hyper,
    culture,
    era,
    setting: hyper ? "SF" : routeSetting(era, fantastic),
    fantastic,
    where,
    homeBritish,
    homeRegional,
    region,
    biome,
    mode,
    tone: options.tone ?? "any",
    dials: fillDialsOf(options).dials,
    vocab: options.vocab ?? BUILT_IN_VOCAB,
    catalogue: options.catalogue ?? BUILT_IN_BIOMES,
    scale,
    drawn: new Set(),
    words: [],
    stars: [],
    anchorDecided: false,
    anchored: false,
  });

  /** The live plans of each kind (per scale in hyperspace), made once. */
  const planCache = new Map<string, Map<string, [Plan, number][]>>();
  const plansAt = (scale: HyperScale | undefined): Map<string, [Plan, number][]> => {
    const key = scale ?? "-";
    let plans = planCache.get(key);
    if (plans) return plans;
    plans = new Map();
    const ctx = newCtx(scale);
    if (earthlyModule) {
      for (const kind of waterKinds(earthlyModule)) {
        const shapes = [...(WATERS_DATA.shapes[earthlyModule][kind.key] ?? []), ...shapesOf(WATERS_DATA.cultureShapes.filter((s) => s.module === earthlyModule && s.kind === kind.key), culture.key)];
        const live = shapes
          .filter((s) => !options.shape || s.p === options.shape)
          .map((s): [Plan, number] => [{ kind: kind.key, shape: s }, earthlyWeight(ctx, s)])
          .filter(([, w]) => w > 0);
        if (live.length > 0) plans.set(kind.key, ctx.where === "home" ? balanceByRegion(ctx, balanceSignature(live, (plan) => isOwnSig(plan.shape, culture.key), (plan) => !!(plan.shape as { rt?: string }).rt, culture.key)) : live);
      }
    } else {
      for (const kind of hyperKindsAt(scale)) {
        const live = (WATERS_DATA.hyper.shapes[kind.key] ?? [])
          .filter((s) => !options.shape || s.p === options.shape)
          .map((s): [Plan, number] => [{ kind: kind.key, shape: s }, hyperWeight(ctx, s, register, medium)])
          .filter(([, w]) => w > 0);
        if (live.length > 0) plans.set(kind.key, live);
      }
    }
    planCache.set(key, plans);
    return plans;
  };

  const fixedLive = (): boolean => {
    if (options.shape) return false;
    return vocabPool(newCtx(chosenScale), FIXED_POOLS[module]).length > 0;
  };
  const chosenKind = options.kind ? (hyper ? findHyperKind(options.kind) : findWaterKind(earthlyModule!, options.kind)) : undefined;
  if (options.kind && !chosenKind) notices.push(`Kind “${options.kind}” isn't offered here.`);
  const withFixed = fixedLive();

  /** Whether a kind's source can give a name in this state. */
  const sourceReaches = (s: KindSources) => !!s.delegate || sourceFor(s, { where, culture: culture.key }) !== undefined;

  /** §3.3: kind weights with kind Any, before the home-British multipliers. */
  const kindWeights = (plans: Map<string, [Plan, number][]>, scale?: HyperScale): [string, number][] => {
    const base: [string, number][] = [];
    const kinds = earthlyModule ? waterKinds(earthlyModule) : hyperKindsAt(scale);
    for (const k of kinds) {
      // A kind with sources but no live shape of its own is in the draw only where a source applies, so a state no source reaches draws exactly as it always has.
      const sources = (k as WatersKind).sources;
      if (!plans.has(k.key) && !(sources && sourceReaches(sources))) continue;
      if (!kindInClass(k as { class?: string }, options.kindClass)) continue;
      let w = k.weight;
      if (homeBritish && earthlyModule === "seasLakes") {
        if (k.key === "ocean") w *= WATERS_DATA.kindMult.oceanHome;
        if (k.key === "lake") w *= WATERS_DATA.kindMult.lakeHome;
      }
      base.push([k.key, w]);
    }
    return weighLegacyKinds(base, (kind) => (plans.get(kind) ?? []).some(([p]) => isOwnSig(p.shape, culture.key)), culture.key);
  };

  /** §7: when no kind is live, the module's untagged shapes. */
  const fallbackPlans = (): [Plan, number][] => {
    if (!earthlyModule) return [];
    const ctx = newCtx();
    return Object.entries(WATERS_DATA.shapes[earthlyModule]).filter(([kind]) => kindInClass(findWaterKind(earthlyModule, kind) ?? {}, options.kindClass)).flatMap(([kind, shapes]) =>
      shapes.filter((s) => !s.rt && !s.bt).map((s): [Plan, number] => [{ kind, shape: s }, earthlyWeight(ctx, s, true)]).filter(([, w]) => w > 0),
    );
  };

  // §13: two anchors, from places or stars.
  let anchors: string[] | undefined;
  if (options.series && watersHasSeries(module)) {
    const ctx = newCtx(chosenScale);
    const found: string[] = [];
    for (let i = 0; i < 40 && found.length < 2; i++) {
      const value = hyper ? starName({ ...ctx, scale: chosenScale ?? drawHyperScale() }) : mode === "placeholders" ? undefined : routePlace(culture.key, ctx.setting, rng, ctx.catalogue, personGuard(fillDialsOf(options).dials, culture.key, era));
      if (value && !found.includes(value)) found.push(value);
      if (!hyper && mode === "placeholders") break;
    }
    if (found.length === 2) anchors = found;
    else if (!hyper && mode === "placeholders") notices.push("A series needs invented places to share.");
  }

  function drawHyperScale(): HyperScale {
    const items = HYPER_SCALES.map((s): [HyperScale, number] => [s, WATERS_DATA.hyper.scaleWeights[s]]);
    return pickWeighted(items, rng)!;
  }

  const acceptable = (text: string): boolean => {
    const counted = countedWords(text);
    if (counted.length === 0 || counted.length > WATERS_DATA.cap) return false;
    if (repeatsContent(counted)) return false;
    const n = routeNorm(text);
    if (block.has(n) || block.has(stripThe(n))) return false;
    if (breaksRouteWords(text) || hasBannedWord(text) || breaksDialRules(text, culture.key, era, fillDialsOf(options).dials)) return false;
    if (hyper && hasSpaceBlock(text)) return false;
    // Brief 5b §12.3: a name that is a real town ("South Bath") is drawn again.
    if (!hyper && isRealTownName(text)) return false;
    if (OWN_FILL_CULTURES.includes(culture.key) && hasEnglishRank(text)) return false;
    if (inWrittenStyle({ era, fantastic }) && PHRASE_AFTER_PREPOSITION.test(text)) return false;
    return true;
  };

  /** One name from a kind's own live plans (the 20 tries the module has always made), or undefined. */
  const drawOwn = (list: [Plan, number][] | undefined, scale: HyperScale | undefined, anchors: string[] | undefined): WatersName | undefined => {
    if (!list || list.length === 0) return undefined;
    for (let i = 0; i < 20; i++) {
      const ctx = newCtx(scale);
      ctx.anchors = anchors;
      ctx.drawn = new Set();
      ctx.words = [];
      ctx.stars = [];
      const routed = routePlans(list, (p) => p.shape, { era, fantastic, culture: culture.key }, rng);
      ctx.route = routed.route;
      watersHooks.onPlans?.(routed.list.map(([p, w]) => [`${p.kind}|${p.shape.p}`, w, isOwnSig(p.shape, culture.key), !!(p.shape as { rt?: string }).rt] as [string, number, boolean, boolean]));
      const plan = pickWeighted(routed.list, rng);
      if (!plan) break;
      ctx.shape = plan.shape;
      const raw = renderPattern(ctx, plan.shape.p);
      if (!raw) continue;
      const text = routeCapitals(raw);
      if (!acceptable(text)) continue;
      const tones = new Set<GroupTone>([...(plan.shape.t ?? []), ...ctx.drawn]);
      return { text, kind: plan.kind, shape: plan.shape.p, era, tones: GROUP_TONES.filter((t) => tones.has(t)), ...(scale ? { scale } : {}), words: ctx.words, ...(anchors ? { anchored: ctx.anchored } : {}) };
    }
    return undefined;
  };

  const oneName = (): WatersName | undefined => {
    // Hyperspace: a scale for the name, from the chosen kind's scales when a kind is chosen.
    let scale: HyperScale | undefined;
    if (hyper) {
      if (chosenScale) scale = chosenScale;
      else if (chosenKind) {
        const allowed = (chosenKind as HyperKind).scales;
        const items = allowed.map((s): [HyperScale, number] => [s, WATERS_DATA.hyper.scaleWeights[s]]);
        scale = pickWeighted(items, rng);
      } else scale = drawHyperScale();
    }
    const plans = plansAt(scale);
    for (let round = 0; round < 2; round++) {
      let kindKey: string | undefined;
      let fixed = false;
      if (chosenKind) kindKey = chosenKind.key;
      else {
        const weights = kindWeights(plans, scale);
        if (withFixed && !options.kindClass) weights.push(["fixed", FIXED_WEIGHT]);
        kindKey = pickWeighted(weights, rng);
        fixed = kindKey === "fixed";
      }
      // Place modules split brief §8.1: a kind with sources first picks where the name comes from (packages/core/src/places/sources.ts), wherever one applies; a series, a fixed name and every state no source reaches take the path below untouched.
      const sourced = !fixed && earthlyModule && kindKey && !(options.series && watersHasSeries(module)) ? findWaterKind(earthlyModule, kindKey)?.sources : undefined;
      if (sourced && kindKey && sourceReaches(sourced)) {
        let own: WatersName | undefined;
        const text = drawKind(sourced, { where, culture: culture.key, region, people: mode, series: false, oldNames: options.oldNames, rng }, () => {
          own = drawOwn(plans.get(kindKey!), scale, anchors);
          return own?.text;
        });
        if (text !== undefined) {
          if (own && (own as WatersName).text === text) return own;
          if (acceptable(text)) return { text, kind: kindKey, shape: "source", era, tones: [], words: [] };
        }
        if (chosenKind) return undefined;
        continue;
      }
      let list: [Plan, number][] | undefined = fixed ? [] : kindKey ? plans.get(kindKey) : undefined;
      if (!fixed && (!list || list.length === 0)) {
        if (chosenKind) return undefined;
        const fallback = fallbackPlans();
        if (fallback.length === 0) return undefined;
        list = fallback;
        kindKey = undefined;
      }
      for (let i = 0; i < 20; i++) {
        const ctx = newCtx(scale);
        ctx.anchors = anchors;
        ctx.drawn = new Set();
        ctx.words = [];
        ctx.stars = [];
        let raw: string | undefined;
        let plan: Plan | undefined;
        if (fixed) {
          const e = drawEntry(ctx, FIXED_POOLS[module]);
          raw = e?.w;
          plan = { kind: "fixed", shape: { p: "fixed", w: 0, f: "fixed" }, fixed: true };
        } else {
          const routed = routePlans(list!, (p) => p.shape, { era, fantastic, culture: culture.key }, rng);
          ctx.route = routed.route;
          watersHooks.onPlans?.(routed.list.map(([p, w]) => [`${p.kind}|${p.shape.p}`, w, isOwnSig(p.shape, culture.key), !!(p.shape as { rt?: string }).rt] as [string, number, boolean, boolean]));
          plan = pickWeighted(routed.list, rng);
          if (!plan) break;
          ctx.shape = plan.shape;
          raw = renderPattern(ctx, plan.shape.p);
        }
        if (!raw || !plan) continue;
        const text = routeCapitals(raw);
        if (!acceptable(text)) continue;
        const tones = new Set<GroupTone>([...(plan.shape.t ?? []), ...ctx.drawn]);
        return {
          text,
          kind: plan.kind,
          shape: plan.shape.p,
          era,
          tones: GROUP_TONES.filter((t) => tones.has(t)),
          ...(scale ? { scale } : {}),
          words: ctx.words,
          ...(anchors ? { anchored: ctx.anchored } : {}),
        };
      }
    }
    return undefined;
  };

  const seen = new Set<string>();
  const spread = new WordSpread(count, { era, fantastic });
  const names: WatersName[] = [];
  for (let attempt = 0; attempt < count * 50 && names.length < count; attempt++) {
    const name = oneName();
    if (!name) {
      // Nothing live at all: stop rather than spin.
      if (attempt > 200 && names.length === 0) break;
      continue;
    }
    name.text = combeFor(name.text, culture.key, region);
    const key = name.text.toLowerCase();
    if (seen.has(key) || !spread.take(name.text)) continue;
    seen.add(key);
    names.push(name);
  }
  if (names.length < count) notices.push(`Only ${names.length} names could be generated.`);
  // Style tables batch 7b: a hyperspace chart takes the culture's own frames for their share, by kind; a series and the tests' pattern keep their own draw.
  if (hyper && !options.series && !options.shape) {
    const frames = { allowed: (text: string) => acceptable(text) && (mode !== "invented" || noBracket(text)), ctxOf: (n: WatersName) => ({ eras: [era], fantastic, kind: n.kind }) };
    return { names: applySignature(names, "hyperspaceCharts", culture.key, seed, frames), seed, notices };
  }
  return { names, seed, notices };
}
