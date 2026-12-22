// Biomes and terrains (Tribal brief §3, Land brief §2). No Obsidian imports.
//
// A biome is a kit of nature words for one kind of country: land and water by terrain, wildlife,
// plants, crops, livestock, lifeways, sacred features, materials, ground, resources and seasons,
// plus multipliers for which kinds of place get named. It never decides grammar or weighting;
// that is a naming tradition's job. Britain is a biome too, made from the built-in lists.

import { BIOMES_FILE as biomeData } from "./tableData";
import { NAME_WORDS_FILE as nameWordData, lazy, once } from "./tableData";
import terrainData from "./data/terrains.json";
import type { NameWordEntry } from "./names/engine";
import type { SpaceScale } from "./space/scale";

export type BiomeId =
  | "temperate"
  | "moorland"
  | "boreal"
  | "cool-rainforest"
  | "mediterranean"
  | "steppe"
  | "desert"
  | "savannah"
  | "rainforest"
  | "monsoon"
  | "tropical-islands"
  | "highland";
/** Land brief §2.0: the eight built-in terrains. */
export type TerrainId = "plains" | "hills" | "mountains" | "forest" | "coast" | "rivers" | "wetland" | "islands";
/** A TerrainId, a custom terrain id, or "any". */
export type TerrainChoice = string;
export type BiomeList =
  | "wildAnimals"
  | "birds"
  | "creatures"
  | "trees"
  | "plants"
  | "crops"
  | "livestock"
  | "lifeways"
  | "sacred"
  | "materials"
  | "ground"
  | "resources"
  | "seasons";

/** A word and its weight (1 unless the data gives one). */
export type Weighted = [string, number];

export interface ShapeMultipliers {
  groups: Record<string, number>;
  generics: Record<string, number>;
}

export interface Terrain {
  id: string;
  label: string;
  phrase: string;
  shapeMultipliers: ShapeMultipliers;
}

export interface Biome extends Record<BiomeList, Weighted[]> {
  id: string;
  /** The menu label, e.g. "Temperate". */
  label: string;
  /** The sentence phrase, e.g. "the savannah". */
  phrase: string;
  /** The tooltip and guide text. */
  guide: string;
  /** Terrain id (built-in or custom) → weight; 0 or missing means not offered. */
  terrainWeights: Record<string, number>;
  /** Tribal-names phrases by terrain. */
  land: Record<string, Weighted[]>;
  water: Record<string, Weighted[]>;
  /** Land brief §2.3: single words for place-name slots, by terrain. */
  short: { land: Record<string, Weighted[]>; water: Record<string, Weighted[]> };
  shapeMultipliers: ShapeMultipliers;
  /** Full word entries for a list, where they carry more than a word (Britain, pack tables). */
  entries?: Partial<Record<string, NameWordEntry[]>>;
  /** Britain: its landform and water entries' terrains (Land brief §2.2). */
  terrainTags?: Record<string, string[]>;
  /** Custom terrains from a biome pack (Land brief §2.7). */
  customTerrains?: Terrain[];
  /** False drops the universal terrain words (biome packs). */
  universalWords?: boolean;
  /** A user biome pack (Land brief §9). */
  custom?: { path: string; base: string; /** Wizard retirement brief §5.2: the built-in this pack replaces (it then has that built-in's id). */ overrides?: string };
  /** Stellar brief §5.1: a built-in space biome, and the scale it stands for. */
  space?: boolean;
  scale?: SpaceScale;
  /** Biome-pack `//` lines by list: a whole name from that pack when picked (Land brief §9.3). */
  packLines?: Partial<Record<string, { pack: string; weight: number }[]>>;
  /** Pack lines resolved by the host to draw functions (engines never read the vault). */
  packDraws?: Partial<Record<string, { weight: number; draw: (rng: () => number) => string | null }[]>>;
}

interface RawBiome {
  id: string;
  label: string;
  phrase: string;
  guide: string;
  terrainWeights: Record<string, number>;
  land: Record<string, Weighted[]>;
  water: Record<string, Weighted[]>;
  short: { land: Record<string, string[]>; water: Record<string, string[]> };
  shapeMultipliers: ShapeMultipliers;
  ground: string[];
  resources: string[];
  seasons: string[];
  [list: string]: unknown;
}

interface BiomeData {
  spaceBiomes: RawBiome[];
  terrains: TerrainId[];
  universal: Record<TerrainId, { land: string[]; water: string[] }>;
  universalShort: Record<TerrainId, { land: string[]; water: string[] }>;
  biomes: RawBiome[];
  irregularPlurals: Record<string, string>;
  britain: {
    id: string;
    label: string;
    phrase: string;
    guide: string;
    inherits: string;
    builtInLists: Record<string, string>;
    terrainTags: Record<string, string[]>;
  };
}

const BIOME_DATA = biomeData as unknown as BiomeData;
const NAME_WORD_LISTS = lazy(() => (nameWordData as unknown as { categories: Record<string, NameWordEntry[]> }).categories);

/** The eight built-in terrains in order (Land brief §2.0). */
export const TERRAINS: readonly TerrainId[] = BIOME_DATA.terrains;
/** Any terrain, then the eight, with labels, phrases and shape multipliers (Land brief §2.7). */
export const TERRAIN_CHOICES: readonly Terrain[] = (terrainData as unknown as { terrains: Terrain[] }).terrains;

const weighted = (words: string[]): Weighted[] => words.map((w) => [w, 1]);

/** A copy of `base` that keeps its lists lazy (they are built from the tables when first read), with `lazyProps` computed on first read as well. */
function lazyCopy<T extends object>(base: T, lazyProps: Record<string, () => unknown>): T {
  const out = Object.defineProperties({}, Object.getOwnPropertyDescriptors(base)) as T;
  for (const [k, make] of Object.entries(lazyProps)) {
    let value: unknown;
    let done = false;
    Object.defineProperty(out, k, { get: () => (done ? value : ((done = true), (value = make()))), set: (v) => { done = true; value = v; }, enumerable: true, configurable: true });
  }
  return out;
}

function normalise(raw: RawBiome): Biome {
  const short = (side: Record<string, string[]>) => Object.fromEntries(Object.entries(side).map(([t, ws]) => [t, weighted(ws)]));
  return lazyCopy(raw as unknown as Biome, {
    ground: () => weighted(raw.ground),
    resources: () => weighted(raw.resources),
    seasons: () => weighted(raw.seasons),
    short: () => ({ land: short(raw.short.land), water: short(raw.short.water) }),
  });
}

/** The 12 natural biomes in menu order (Land brief §2.0). */
export const BIOMES: readonly Biome[] = BIOME_DATA.biomes.map(normalise);

/** Land brief §2.1: Britain, from the built-in lists, inheriting the rest from temperate. */
export const BRITAIN: Biome = (() => {
  const b = BIOME_DATA.britain;
  const base = BIOMES.find((x) => x.id === b.inherits)!;
  // Britain's lists are the built-in name words, read (and so the tables built) when one is first used, not when the plugin loads.
  const built = once(() => {
    const entries: Record<string, NameWordEntry[]> = {};
    const lists: Partial<Record<BiomeList, Weighted[]>> = {};
    for (const [list, category] of Object.entries(b.builtInLists)) {
      const items = NAME_WORD_LISTS[category] ?? [];
      entries[list] = items;
      if (list !== "shortLand" && list !== "shortWater") lists[list as BiomeList] = items.map((e): Weighted => [e.modern, 1]);
    }
    return { entries, lists };
  });
  // `base` keeps its lists lazy (a spread would read them, and so build the tables, when the plugin loads).
  const britain = lazyCopy(base, {});
  const own = {
    id: b.id,
    label: b.label,
    phrase: b.phrase,
    guide: b.guide,
    shapeMultipliers: { groups: {}, generics: {} },
    terrainTags: b.terrainTags,
  };
  // A list the table gave `base` is read-only (a getter), so each of Britain's own is defined afresh.
  for (const [k, v] of Object.entries(own)) Object.defineProperty(britain, k, { value: v, enumerable: true, writable: true, configurable: true });
  const lazily = (k: string, get: () => unknown) => Object.defineProperty(britain, k, { get, set: (v) => Object.defineProperty(britain, k, { value: v, enumerable: true, writable: true, configurable: true }), enumerable: true, configurable: true });
  lazily("entries", () => built().entries);
  for (const list of Object.keys(b.builtInLists)) if (list !== "shortLand" && list !== "shortWater") lazily(list, () => built().lists[list as BiomeList]);
  return britain;
})();

/** Stellar brief §5.1: the five space biomes, one per scale. They appear only in exploration, expansion,
 * realms and world place names' Interstellar era, never in the general biome menus. */
export const SPACE_BIOMES: readonly Biome[] = BIOME_DATA.spaceBiomes.map(normalise);

export const isSpaceBiome = (biome: Pick<Biome, "space"> | undefined): boolean => !!biome?.space;

/** The built-in space biome for a scale. */
export const spaceBiomeFor = (scale: SpaceScale): Biome => SPACE_BIOMES.find((b) => b.scale === scale)!;

/** Wizard retirement brief §5.1: every biome list and lookup, over the user's biome packs. */
export interface BiomeCatalogue {
  /** Britain and the 12 built-ins, each replaced in place by its override if there is one, then every other custom biome A–Z. */
  all: Biome[];
  /** The five space biomes, each replaced in place by its override if there is one. They stay out of `all`: only the space menus list them. */
  space: Biome[];
  /** A biome by id (a built-in's id finds its override) or by a pack's path; space biomes too. */
  find(id: string | undefined): Biome | undefined;
  /** The built-in a custom biome descends from (its base chain's root), for lists limited to some built-ins. A built-in is its own root. */
  rootOf(biome: Biome): string;
}

/**
 * The one place biome lists and lookups come from. A pack that overrides a built-in (its
 * `custom.overrides` names the built-in's id) takes that built-in's id and place; with no custom
 * biomes the catalogue is exactly the built-ins. Pure: engines take it through their options, and
 * nothing is registered anywhere.
 */
export function biomeCatalogue(custom: readonly Biome[] = []): BiomeCatalogue {
  const overrides = new Map<string, Biome>();
  for (const b of custom) {
    const id = b.custom?.overrides;
    if (id && !overrides.has(id)) overrides.set(id, b);
  }
  const swap = (b: Biome) => overrides.get(b.id) ?? b;
  const claimed = new Set(overrides.values());
  const own = custom.filter((b) => !claimed.has(b)).sort((x, y) => x.label.localeCompare(y.label));
  const all = [swap(BRITAIN), ...BIOMES.map(swap), ...own];
  const space = SPACE_BIOMES.map(swap);
  // A pack is found by its path, or by `pack:{path}` (an id older saved states may hold), even when it replaces a built-in.
  const matches = (id: string) => (b: Biome) => b.id === id || b.custom?.path === id || (!!b.custom && id === `pack:${b.custom.path}`);
  const byPath = new Map(custom.filter((b) => b.custom).map((b) => [b.custom!.path, b]));
  return {
    all,
    space,
    find(id) {
      if (!id) return undefined;
      return all.find(matches(id)) ?? space.find(matches(id));
    },
    rootOf(biome) {
      const seen = new Set<Biome>();
      let current = biome;
      while (current.custom && !seen.has(current)) {
        seen.add(current);
        const next = byPath.get(current.custom.base);
        if (!next) return current.custom.base;
        current = next;
      }
      return current.id;
    },
  };
}

/** The id a menu stores for a biome: a pack's path, except a pack that replaces a built-in, which keeps the built-in's id. */
export const biomeChoiceId = (b: Pick<Biome, "id" | "custom">): string => (b.custom && !b.custom.overrides ? b.custom.path : b.id);

/** Whether a stored id (a built-in's id or a pack's path) names this biome. */
export const biomeMatches = (b: Pick<Biome, "id" | "custom">, id: string | undefined): boolean =>
  !!id && (b.id === id || b.custom?.path === id || (!!b.custom && id === `pack:${b.custom.path}`));

/** Whether a biome is the built-in Britain (a pack that replaces Britain has the same id but is a pack's). */
export const isBuiltInBritain = (biome: Pick<Biome, "id" | "custom"> | undefined): boolean => biome?.id === "britain" && !biome.custom;

/** The built-in a biome's words and weights are keyed by: the one it replaces, else its base chain's root. */
export const biomeRoot = (catalogue: BiomeCatalogue, biome: Biome): string => biome.custom?.overrides ?? catalogue.rootOf(biome);

/** The 12 natural built-ins' ids (Britain and the space biomes aren't among them). */
export const NATURAL_BIOME_IDS: readonly string[] = BIOMES.map((b) => b.id);

/**
 * The catalogue's biomes whose root is one of `ids` (default the 12 natural built-ins): the built-in
 * itself, a pack that replaces it, and any other pack descended from it (wizard retirement brief §5.1).
 */
export function biomesRootedIn(catalogue: BiomeCatalogue, ids: readonly string[] = NATURAL_BIOME_IDS): Biome[] {
  return catalogue.all.filter((b) => ids.includes(biomeRoot(catalogue, b)));
}

/** The built-ins alone: what an engine uses when its host passes no catalogue. */
export const BUILT_IN_BIOMES: BiomeCatalogue = biomeCatalogue([]);

/** Britain, the 12 biomes, then any user biomes: the catalogue's `all`, kept for callers that only want the list. */
export function allBiomes(custom: readonly Biome[] = []): Biome[] {
  return biomeCatalogue(custom).all;
}

/** A biome by id among the built-ins and the given biome packs. Prefer a catalogue where one is at hand. */
export function findBiome(id: string | undefined, custom: readonly Biome[] = []): Biome | undefined {
  return (custom.length > 0 ? biomeCatalogue(custom) : BUILT_IN_BIOMES).find(id);
}

export function biomeWords(biome: Biome, list: BiomeList): Weighted[] {
  return biome[list] ?? [];
}

/** Tribal brief §3.6: universal terrain phrases weigh 1, biome phrases 2 (times any bracketed weight). */
export function terrainWords(biome: Biome, kind: "land" | "water", terrain: string): Weighted[] {
  const universal: Weighted[] =
    biome.universalWords === false ? [] : (BIOME_DATA.universal[terrain as TerrainId]?.[kind] ?? []).map((w) => [w, 1]);
  const own: Weighted[] = (biome[kind][terrain] ?? []).map(([w, n]) => [w, 2 * n]);
  return [...universal, ...own];
}

/** Land brief §2.7: the terrains a biome offers, in order, then its custom terrains. */
export function availableTerrains(biome: Biome): Terrain[] {
  const builtIn = TERRAIN_CHOICES.filter((t) => t.id !== "any" && (biome.terrainWeights[t.id] ?? 0) > 0);
  return [...builtIn, ...(biome.customTerrains ?? []).filter((t) => (biome.terrainWeights[t.id] ?? 0) > 0)];
}

/** Land brief §2.8: a chosen terrain alone, or the biome's weights × the multipliers for Any. */
export function terrainWeights(biome: Biome, choice: TerrainChoice, multipliers: Partial<Record<string, number>> = {}): Record<string, number> {
  if (choice && choice !== "any") return { [choice]: 100 };
  return Object.fromEntries(Object.entries(biome.terrainWeights).map(([t, w]) => [t, w * (multipliers[t] ?? 1)]));
}

export const biomeTitleCase = (word: string) => word.replace(/(^|[\s-])([a-z])/g, (_, sep: string, c: string) => sep + c.toUpperCase());

/** Plural of a lowercase common noun: the irregular table, else ordinary English rules (Tribal brief §3.6).
 * Only the head of a phrase is pluralised: "bird of paradise" → "birds of paradise". */
export function pluralOf(word: string): string {
  const irregular = BIOME_DATA.irregularPlurals[word];
  if (irregular) return irregular;
  const of = word.indexOf(" of ");
  if (of > 0) return pluralOf(word.slice(0, of)) + word.slice(of);
  const space = word.lastIndexOf(" ");
  if (space > 0) {
    const head = word.slice(space + 1);
    const headPlural = BIOME_DATA.irregularPlurals[head];
    if (headPlural) return word.slice(0, space + 1) + headPlural;
  }
  if (/(s|x|z|ch|sh)$/.test(word)) return `${word}es`;
  if (/[^aeiou]y$/.test(word)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

/** A plain word as a name-word entry: English plural, one joining form, never fused. */
export const wordEntry = (word: string): NameWordEntry => ({ modern: word, plural: pluralOf(word), forms: [biomeTitleCase(word)], fuses: "no" });

/** Land brief §2.3, §5.4: short words for a terrain (universal ×1, biome ×2); Britain's are its tagged built-ins. */
export function shortWords(biome: Biome, kind: "land" | "water", terrain: string): [NameWordEntry, number][] {
  if (biome.terrainTags) {
    const list = biome.entries?.[kind === "land" ? "shortLand" : "shortWater"] ?? [];
    return list.filter((e) => biome.terrainTags![e.modern]?.includes(terrain)).map((e): [NameWordEntry, number] => [e, 1]);
  }
  const out = new Map<string, number>();
  if (biome.universalWords !== false) for (const w of BIOME_DATA.universalShort[terrain as TerrainId]?.[kind] ?? []) out.set(w, (out.get(w) ?? 0) + 1);
  for (const [w, n] of biome.short[kind][terrain] ?? []) out.set(w, (out.get(w) ?? 0) + 2 * n);
  return [...out.entries()].map(([w, n]): [NameWordEntry, number] => [wordEntry(w), n]);
}

/** Land brief §2.6: slot category → biome list. */
export const SLOT_LISTS: Record<string, BiomeList> = {
  bird: "birds",
  "wild-animal": "wildAnimals",
  "fish-and-other-creatures": "creatures",
  tree: "trees",
  "wild-plant": "plants",
  "domestic-animal": "livestock",
  crop: "crops",
  "soil-or-ground": "ground",
  resource: "resources",
  season: "seasons",
};
/** The colonial native flora and fauna slots (Tribal brief §19.3). */
export const NATIVE_SLOT_IDS = ["bird", "wild-animal", "fish-and-other-creatures", "tree", "wild-plant"];

/**
 * A biome list as weighted name-word entries for a slot (Land brief §2.6); undefined for slots a
 * biome doesn't fill. Landform and water take a terrain. Britain returns its built-in entries
 * unchanged, weight 1 each, so fusion and traditional forms work as before.
 */
export function biomeEntries(biome: Biome, categoryId: string, terrain?: string): [NameWordEntry, number][] | undefined {
  if (categoryId === "landform" || categoryId === "water-or-wetland-feature") {
    if (!terrain) return undefined;
    return shortWords(biome, categoryId === "landform" ? "land" : "water", terrain);
  }
  const list = SLOT_LISTS[categoryId];
  if (!list) return undefined;
  const full = biome.entries?.[list];
  if (full) return full.map((e): [NameWordEntry, number] => [e, 1]);
  return biome[list].map(([word, weight]) => [wordEntry(word), weight]);
}

/**
 * Land brief §2.8: the biome's and terrain's shape multipliers, key by key; undefined when there
 * is no biome (or Britain) and the terrain is Any, so callers keep their unchanged path.
 */
export function environmentMultipliers(biome: Biome | undefined, terrain: TerrainChoice | undefined): ShapeMultipliers | undefined {
  const t = terrain && terrain !== "any" ? terrain : undefined;
  const plainBiome = !biome || biome.id === "britain";
  if (plainBiome && !t) return undefined;
  const terrainEntry = t ? (TERRAIN_CHOICES.find((x) => x.id === t) ?? biome?.customTerrains?.find((x) => x.id === t)) : undefined;
  const merge = (a: Record<string, number> = {}, b: Record<string, number> = {}) => {
    const out: Record<string, number> = { ...a };
    for (const [k, v] of Object.entries(b)) out[k] = (out[k] ?? 1) * v;
    return out;
  };
  const own = plainBiome ? undefined : biome.shapeMultipliers;
  return {
    groups: merge(own?.groups, terrainEntry?.shapeMultipliers.groups),
    generics: merge(own?.generics, terrainEntry?.shapeMultipliers.generics),
  };
}

/** A weighted draw (one rng call), as the other engines' pickWeighted. */
export function pickWeightedPair<T>(items: readonly [T, number][], rng: () => number): T {
  const total = items.reduce((sum, [, w]) => sum + w, 0);
  let roll = rng() * total;
  for (const [item, w] of items) {
    roll -= w;
    if (roll < 0) return item;
  }
  return items[items.length - 1][0];
}

/** A biome's label inside a sentence or history label: lower case, except "British". */
export function biomeInline(biome: Pick<Biome, "id" | "label">): string {
  return biome.id === BRITAIN.id ? biome.label : biome.label.toLowerCase();
}
