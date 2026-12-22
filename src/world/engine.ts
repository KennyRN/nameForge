// World place names (first release). No Obsidian imports.
//
// Each culture builds names its own way — its templates and word lists — and writes them in
// modern English: "New Town", "House of Bastet", "Place of Deer". Proper names stay as proper
// names: gods, saints, founders, and rivers or peoples invented by a Markov model trained on the
// culture's own names. All randomness comes from one seeded stream; Markov models take sub-seeds
// from it, as the river engine does.

import { PLURAL_GIVEN_S, pluralApostrophes } from "../grammarFix";
import "../lexiconWiring";
import LENS from "../data/lens.json";
import { breaksSacred, breaksStones, drawSaint, SAINT_WORDING, saintFault } from "../saints";
import { breaksDialRules, personGuard, type PlaceGuard, holyCultureOf, holyListFill, holyReaches, type FillDials } from "../dials";
import { WORLD_NAMES_FILE as worldData, currentExtras, extend, lazyArray, settlementExtraTemplates, settlementLeanWeight, settlementTemplateFits, withExtras, type ExtrasOption } from "../tableData";
import { type Biome, type BiomeCatalogue, biomeTitleCase, biomeWords, BRITAIN, BUILT_IN_BIOMES, pluralOf, shortWords, spaceBiomeFor, terrainWeights } from "../biomes";
import groupData from "../data/group-names.json";
import { MarkovModel, mulberry32 } from "../markov";
import { smoothJoin } from "../names/engine";
import { filterWorldList, sizeAllows, type SizeKey, worldTemplateAllowed } from "../settlement/data";
import { hasSpaceBlock } from "../space/safeguards";
import { drawScale, scaleFilter, SPACE_DATA, spaceDirections, type SpaceScale } from "../space/scale";
import { drawStar } from "../space/stars";
import { NORTH5B } from "../northData5b";
import { TIER6A_DATA } from "../tier6aData";
import { balanceRegion, regionSeed } from "../northData";

// ── Data ────────────────────────────────────────────────────────────────────

export interface MarkovSource {
  corpus: string[];
  min: number;
  max: number;
  /** When set, this many names are drawn once per batch and reused, so a batch reads as one region. */
  batch?: number;
  label?: string;
}

export interface WorldEra {
  id: string;
  label: string;
  guide?: string;
  /** Weighted templates: [template, weight]. */
  templates: [string, number][];
  /** Lists that replace the culture's lists of the same name for this era. */
  lists?: Record<string, string[]>;
  markov?: Record<string, MarkovSource>;
}

export interface WorldCulture {
  id: string;
  label: string;
  guide: string;
  /** Chance a "+" compound is fused into one word (when the join is clean and short enough). */
  fuseChance: number;
  lists: Record<string, string[]>;
  markov?: Record<string, MarkovSource>;
  eras: WorldEra[];
  /** Land brief §7.1: the biome used when a terrain is chosen in Homeland mode. */
  homelandBiome: string;
  /** Northern Europe brief 5b §12.1: a region's own templates and the lists they use, drawn only when the region is chosen (30% of the draws). */
  regions?: Record<string, { templates: [string, number][]; lists: Record<string, string[]> }>;
}

/** Land brief §7.2: a list a biome replaces, with what replaces it and which entries stay. */
export interface BiomeSwap {
  culture: string;
  list: string;
  era?: string;
  /** Biome list (or shortLand/shortWater) → weight; `terrain` fixes the short words' terrain. */
  replacedBy: Record<string, number | string>;
  keep: string[];
}

export interface WorldData {
  version: number;
  labels: Record<string, string>;
  cultures: WorldCulture[];
  biomeSwaps: BiomeSwap[];
}

const WORLD_BASE = worldData as unknown as WorldData;
// Northern Europe brief 5b: Welsh, Scottish, Irish, Cornish, Scandinavian and German settlement names are world cultures of their own, and Norse gains the Scandinavian regions.
/** Brief 6a §5.1: Roman and Slavic gain an era each (before Interstellar), and French, Dutch, Italian, Spanish, Portuguese, Greek and Byzantine are world cultures of their own. */
const withNewEras = (c: WorldCulture): WorldCulture => {
  const more = TIER6A_DATA.settlement.newEras[c.id] as unknown as WorldCulture["eras"] | undefined;
  return more ? { ...c, eras: [...c.eras.slice(0, -1), ...more, c.eras[c.eras.length - 1]] } : c;
};
// `extend` keeps the file's lists lazy: a spread would read them, and so the tables, when the plugin loads.
export const WORLD_DATA: WorldData = extend(WORLD_BASE, {}, {
  labels: () => ({ ...WORLD_BASE.labels, ...NORTH5B.settlement.labels, ...TIER6A_DATA.settlement.labels }),
  cultures: () => [...WORLD_BASE.cultures.map((c) => withNewEras(c.id === "norse" ? { ...c, regions: NORTH5B.settlement.norseRegions } : c)), ...(NORTH5B.settlement.cultures as unknown as WorldCulture[]), ...(TIER6A_DATA.settlement.cultures as unknown as WorldCulture[])],
});
export const WORLD_CULTURES: readonly WorldCulture[] = lazyArray(() => WORLD_DATA.cultures);

export const WORLD_PLACE_NAMES = {
  /** Longest fused compound, in letters (matches the names engine). */
  maxFusedLetters: 13,
  /** Draws before a Markov slot gives up on a new name. */
  markovDraws: 20,
  /** Nested list templates deeper than this are not expanded. */
  maxDepth: 4,
} as const;

export function findCulture(id: string | undefined): WorldCulture {
  return WORLD_CULTURES.find((c) => c.id === id) ?? WORLD_CULTURES[0];
}

/** Land brief §7.2: whether a culture has lists a biome can swap (Egyptian has none). */
export function cultureUsesBiomes(cultureId: string): boolean {
  return WORLD_DATA.biomeSwaps.some((s) => s.culture === cultureId);
}

/** Stellar brief §12.3: the Interstellar era is set in space and always has a Land clause; other eras follow the culture. */
export const INTERSTELLAR_ERA = "interstellar";
export function eraUsesLand(cultureId: string, eraId: string | undefined): boolean {
  return eraId === INTERSTELLAR_ERA || cultureUsesBiomes(cultureId);
}

/** Land brief §7.3: the swaps that describe land and water, the only ones a Homeland terrain uses. */
const LAND_LISTS = new Set(["feature", "water", "peak"]);

/** A biome word as a list entry: "Hornbill|Hornbills", "Deer|Deer" (Land brief §7.3). */
export function biomeListEntry(word: string): string {
  const lowered = word.toLowerCase();
  return `${biomeTitleCase(lowered)}|${biomeTitleCase(pluralOf(lowered))}`;
}

export function findEra(culture: WorldCulture, eraId: string | undefined): WorldEra {
  return culture.eras.find((e) => e.id === eraId) ?? culture.eras[0];
}

// ── Helpers ─────────────────────────────────────────────────────────────────

const pickUniform = <T>(items: readonly T[], rng: () => number): T => items[Math.floor(rng() * items.length)];

function pickWeighted<T>(entries: readonly [T, number][], rng: () => number): T {
  const live = entries.filter(([, w]) => w > 0);
  const total = live.reduce((n, [, w]) => n + w, 0);
  let r = rng() * total;
  for (const [item, w] of live) {
    r -= w;
    if (r < 0) return item;
  }
  return live[live.length - 1][0];
}

const letterCount = (w: string) => Array.from(w.replace(/[^\p{L}]/gu, "")).length;

/** A list entry: "Ox|Oxen" gives an irregular plural; a trailing "~" means it never fuses. */
interface Entry {
  word: string;
  plural?: string;
  noFuse: boolean;
}

function parseEntry(raw: string): Entry {
  const noFuse = raw.endsWith("~");
  const body = noFuse ? raw.slice(0, -1) : raw;
  const [word, plural] = body.split("|");
  return { word, plural, noFuse };
}

/** Regular English plural of the last word: -es after sibilants, -ies after consonant + y. */
export function pluralise(word: string): string {
  if (/(s|x|z|ch|sh)$/i.test(word)) return `${word}es`;
  if (/[^aeiou]y$/i.test(word)) return `${word.slice(0, -1)}ies`;
  return `${word}s`;
}

/** New Hart's Rules: 's throughout, but an apostrophe alone after names ending -es (Hercules'). */
export function possessive(word: string): string {
  if (/'s?$/.test(word)) return word;
  return /es$/.test(word) && /^\p{Lu}/u.test(word) ? `${word}'` : `${word}'s`;
}

// ── Templates ───────────────────────────────────────────────────────────────

type Token = { kind: "slot"; key: string; form?: "pl" | "pos"; markov: boolean; /** Stellar brief §12.5: a space slot, `{@land}`. */ space?: boolean } | { kind: "text"; text: string } | { kind: "fuse" };

const templateCache = new Map<string, Token[]>();

/** "{a}+Ford upon {#river}" → slot, fuse, text, slot. */
export function parseTemplate(template: string): Token[] {
  let tokens = templateCache.get(template);
  if (tokens) return tokens;
  tokens = [];
  for (const m of template.matchAll(/\{([#@]?)([\w-]+)(?::(pl|pos))?\}|\+|[^{+]+/g)) {
    if (m[0] === "+") tokens.push({ kind: "fuse" });
    else if (m[2] !== undefined) {
      tokens.push({ kind: "slot", key: m[2], form: m[3] as "pl" | "pos" | undefined, markov: m[1] === "#", ...(m[1] === "@" ? { space: true } : {}) });
    } else tokens.push({ kind: "text", text: m[0] });
  }
  templateCache.set(template, tokens);
  return tokens;
}

/** One rendered piece: its text, its etymology, and whether it may take part in a fusion. */
interface Piece {
  text: string;
  etym: string;
  fusable: boolean;
}

// ── Markov sources ──────────────────────────────────────────────────────────

const modelCache = new Map<string, MarkovModel>();
function modelFor(source: MarkovSource): MarkovModel {
  const key = source.corpus.join("|");
  let model = modelCache.get(key);
  if (!model) {
    model = MarkovModel.build(source.corpus);
    modelCache.set(key, model);
  }
  return model;
}

const titleWord = (w: string) => w.charAt(0).toUpperCase() + w.slice(1).toLowerCase();

export interface WorldOptions {
  /** Brief 8 §7 (M4B): the people, holy and land dials of a mixed state; absent, every dial is the culture. */
  dials?: FillDials;
  culture: string;
  era?: string;
  /** Land brief §7: a chosen biome (undefined is Homeland) and terrain ("any" by default). */
  biome?: Biome;
  /** Wizard retirement brief §5: the biome lookups (a pack can replace a built-in); the built-ins when absent. */
  catalogue?: BiomeCatalogue;
  terrain?: string;
  faithfulness?: number;
  strictness?: number;
  /** Urban brief §6.2: draw settlement names at a size, from the settlement data's templates and list words. */
  settlement?: { size: SizeKey };
  /** Northern Europe brief 5b: a region code, for a culture that has regions (Scottish, Norse, Scandinavian, German). */
  region?: string;
}

const WORLD_ERA_CODES = (LENS as unknown as { mappings: { eras: { world: Record<string, string[]> } } }).mappings.eras.world;
/** §15: the American mission names are settlement names. */
const MISSION_NAMES = "american";
const namesASaint = (text: string) => /\{(?:saint|holyperson)[}:]/.test(text) || SAINT_WORDING.test(text);

/** Renders names for one culture and era. Holds the batch-level Markov pools. */
export class WorldRenderer {
  readonly culture: WorldCulture;
  readonly era: WorldEra;
  private readonly lists: Record<string, string[]>;
  private readonly saints: boolean;
  private readonly saintEra: string | undefined;
  /** Brief 8 follow-up: the culture's own person words in a name (and its etymology) become the people culture's; undefined where the name cannot be mended. */
  mended(name: WorldName): WorldName | undefined {
    if (!this.avoidOwn) return name;
    const text = this.avoidOwn.fix(name.text);
    return text === undefined ? undefined : text === name.text ? name : { ...name, text, etymology: this.avoidOwn.fix(name.etymology) ?? name.etymology };
  }
  /** Whether a finished name uses saint wording its culture and era may not (brief §16). */
  breaksRules(text: string): boolean {
    // Brief 8 (M4 close): while the people or holy dial is set away from this culture, a name that holds the culture's own people or god words is not drawn.
    if (this.avoidOwn?.(text)) return true;
    if (this.options.dials) return this.culture.id !== MISSION_NAMES ? breaksDialRules(text, this.culture.id, this.saintEra, this.options.dials) : breaksStones(text, this.culture.id);
    return breaksSacred(text, this.culture.id, this.saintEra) || breaksStones(text, this.culture.id) || (this.culture.id !== MISSION_NAMES && SAINT_WORDING.test(text) && (!this.saints || saintFault(text, this.culture.id, this.saintEra) !== undefined));
  }
  /** The culture's lists before any settlement filter: biome swaps weigh their slots against these. */
  private readonly allLists: Record<string, string[]>;
  private readonly templates: [string, number][];
  private readonly markov: Record<string, MarkovSource>;
  private readonly pools = new Map<string, string[]>();
  private readonly notices = new Set<string>();
  /** Stellar brief §12: whether this is the Interstellar era, and the scale and biome of the name being rendered. */
  readonly interstellar: boolean;
  private space: { scale: SpaceScale; biome: Biome; terrain?: string } | undefined;

  private readonly avoidOwn: PlaceGuard | undefined;

  constructor(private readonly options: WorldOptions) {
    this.culture = findCulture(options.culture);
    this.avoidOwn = personGuard(options.dials, options.culture ?? this.culture.id, options.era);
    this.era = findEra(this.culture, options.era);
    this.interstellar = this.era.id === INTERSTELLAR_ERA;
    this.allLists = { ...this.culture.lists, ...(this.era.lists ?? {}) };
    this.lists = { ...this.allLists };
    this.templates = this.era.templates;
    const settlement = options.settlement;
    // Brief 5b §12.1: a chosen region adds its own templates (and lists), which hold the region share of the weight.
    const region = options.region && options.region !== "all" ? this.culture.regions?.[options.region] : undefined;
    if (region) {
      this.allLists = { ...this.allLists, ...region.lists };
      this.lists = { ...this.allLists };
    }
    const withRegion = (base: [string, number][]): [string, number][] => {
      if (!region) return base;
      const plans: [{ t: string; r: boolean }, number][] = [...base.map(([t, w]): [{ t: string; r: boolean }, number] => [{ t, r: false }, w]), ...region.templates.map(([t, w]): [{ t: string; r: boolean }, number] => [{ t, r: true }, w])];
      return balanceRegion(plans, (p) => p.r).map(([p, w]): [string, number] => [p.t, w]);
    };
    // Brief §16: saint wording, named or generic, only where saintEras gives this world era's every lens era to the culture. American mission names are settlement
    // names of their own (§15) and stay.
    const codes = WORLD_ERA_CODES[`${this.culture.id}:${this.era.id}`] ?? [];
    this.saintEra = codes[0];
    this.saints = codes.length > 0 && codes.every((code) => holyReaches(this.culture.id, code, options.dials));
    this.templates = withRegion(this.era.templates);
    if (settlement) {
      // Urban brief §6.2: the era's templates cut to those listed at the size, and each listed list filtered.
      this.templates = withRegion(this.era.templates).filter(([t]) => worldTemplateAllowed(this.culture.id, this.era.id, t, settlement.size));
      if (this.templates.length === 0) throw new Error(`No eligible ${this.culture.label} ${this.era.label} templates at this size`);
      for (const [key, entries] of Object.entries(this.allLists)) {
        const filtered = filterWorldList(this.culture.id, key, entries, settlement.size);
        if (filtered) this.lists[key] = filtered;
      }
    }
    if (!this.saints && this.culture.id !== MISSION_NAMES) {
      this.templates = this.templates.filter(([t]) => !namesASaint(t));
      for (const [key, entries] of Object.entries(this.lists)) this.lists[key] = entries.filter((e) => !namesASaint(e));
    }
    if (settlement && !this.interstellar && currentExtras().length > 0) this.templates = this.leaning(this.templates, settlement.size);
    this.markov = { ...(this.culture.markov ?? {}), ...(this.era.markov ?? {}) };
    // Stellar brief §12.3: an earthly biome has no meaning in space; §12.4: no biome swaps there either.
    if (this.interstellar && options.biome && !options.biome.space) this.notices.add("The Interstellar era is set in space.");
    if (!this.interstellar) this.buildSwaps();
  }

  /**
   * Brief 8 §31.4 (5C, group 3): a settlement's templates while extras are chosen. The templates that fit one (those that already name the neighbour, tagged with its setting, and the
   * culture's templates written for the extras, at the size and with lists the culture has) hold the lean share: `w·k / (1 + w·k)` of the weight for k extras and the lens weight w, so one
   * extra leans half the names and two about two in three, in every culture alike. Where the culture's own fitting templates already hold more, they keep their stored weights.
   */
  private leaning(templates: [string, number][], size: SizeKey): [string, number][] {
    const extras = currentExtras();
    const k = settlementLeanWeight() * extras.length;
    const share = k / (1 + k);
    const has = (t: string) => [...t.matchAll(/\{([a-z0-9#@]+)(?::[a-z]+)?\}/gi)].every(([, key]) => (this.lists[key]?.length ?? 0) > 0);
    const fitting = (t: string) => settlementTemplateFits(t).some((e) => extras.includes(e));
    const added = settlementExtraTemplates(this.culture.id).filter((r) => r.onlyWith.some((e) => extras.includes(e)) && sizeAllows(r.sz, size) && has(r.p));
    const fitWeight = templates.reduce((n, [t, w]) => n + (fitting(t) ? w : 0), 0);
    const rest = templates.reduce((n, [t, w]) => n + (fitting(t) ? 0 : w), 0);
    if (added.length === 0 && fitWeight === 0) return templates;
    if (fitWeight >= share * (fitWeight + rest)) return templates;
    // The fitting templates, old and new, share the lean weight; the old keep their proportions among themselves and the new split the remainder evenly.
    const target = (share * rest) / (1 - share);
    if (added.length === 0) return templates.map(([t, w]): [string, number] => [t, fitting(t) ? (w * target) / fitWeight : w]);
    const each = (target - fitWeight) / added.length;
    return [...templates, ...added.map((r): [string, number] => [r.p, each])];
  }

  /** Stellar brief §12.3: a scale for one name (drawn before its template), and that scale's biome. */
  private drawSpace(rng: () => number) {
    const chosen = this.options.biome?.space ? this.options.biome : undefined;
    const scale = chosen?.scale ?? drawScale(undefined, rng);
    const biome = chosen ?? spaceBiomeFor(scale);
    const wanted = this.options.terrain;
    const terrain = chosen && wanted && wanted !== "any" && biome.customTerrains?.some((t) => t.id === wanted) ? wanted : undefined;
    return { scale, biome, terrain };
  }

  /** Stellar brief §12.5: one space slot, resolved from the name's scale and biome. */
  private spaceSlot(token: Extract<Token, { kind: "slot" }>, rng: () => number): Piece {
    const key = `@${token.key}`;
    const state = this.space;
    if (!this.interstellar || !state) {
      this.notices.add(`Space slot {${key}} is only used in the Interstellar era.`);
      return { text: `[${key}]`, etym: `[${key}]`, fusable: false };
    }
    const { scale, biome } = state;
    const title = (w: string) => w.split(" ").map((p) => p.charAt(0).toUpperCase() + p.slice(1)).join(" ");
    let word: string;
    let fusable = true;
    switch (token.key) {
      case "land": {
        const terrain =
          state.terrain ??
          pickWeighted(
            Object.entries(terrainWeights(biome, "any")).filter(([t, w]) => w > 0 && shortWords(biome, "land", t).length > 0),
            rng,
          );
        const words = shortWords(biome, "land", terrain);
        word = biomeTitleCase(pickWeighted(words.map(([e, w]): [string, number] => [e.modern, w]), rng).toLowerCase());
        break;
      }
      case "region": {
        const entries = scaleFilter(
          (groupData as unknown as { lists: Record<string, { w: string; x?: number; s?: string[]; sc?: string[] }[]> }).lists.spaceLand.filter((e) => (!e.s || e.s.includes("SF")) && !e.w.includes(" ")),
          scale,
        );
        word = pickWeighted(entries.map((e): [string, number] => [e.w, e.x ?? 1]), rng);
        break;
      }
      case "hab": {
        const gate = SPACE_DATA.worldHabGate;
        const words = [...SPACE_DATA.worldHab, ...(scale === "Pl" || scale === "Sy" ? [] : [gate])];
        word = pickWeighted(words, rng);
        break;
      }
      case "resource":
        word = title(pickUniform(biome.resources, rng)[0]);
        break;
      case "ordinal":
        word = pickUniform(["First", "Second", "Third", "Fourth", "Fifth", "Sixth", "Seventh", "Eighth", "Ninth", "Tenth", "Eleventh", "Twelfth"].slice(0, scale === "Pl" ? 5 : 12), rng);
        fusable = false;
        break;
      case "star":
        word = drawStar(scale, rng);
        fusable = false;
        break;
      case "direction":
        word = pickUniform(spaceDirections(scale), rng);
        fusable = false;
        break;
      default:
        this.notices.add(`No space slot "${key}".`);
        return { text: `[${key}]`, etym: `[${key}]`, fusable: false };
    }
    let text = word;
    if (token.form === "pl") text = title(pluralOf(word.toLowerCase()));
    if (token.form === "pos") text = possessive(word);
    const shown = token.form === "pos" ? word : text;
    return { text, etym: `[${this.label(key)}: ${shown}]${token.form === "pos" ? possessiveTail(word) : ""}`, fusable: fusable && !/\s/.test(text) && token.form !== "pos" };
  }

  /** Land brief §7.3: the swaps for this batch, built once. */
  private readonly swaps = new Map<string, { swap: BiomeSwap; biome: Biome; kept: string[]; slotWeight: number }>();
  private buildSwaps() {
    const terrain = this.options.terrain && this.options.terrain !== "any" ? this.options.terrain : undefined;
    const chosen = this.options.biome;
    if (!chosen && !terrain) return;
    const biome = chosen ?? (this.options.catalogue ?? BUILT_IN_BIOMES).find(this.culture.homelandBiome) ?? BRITAIN;
    for (const swap of WORLD_DATA.biomeSwaps) {
      if (swap.culture !== this.culture.id || (swap.era && swap.era !== this.era.id)) continue;
      if (!chosen && !LAND_LISTS.has(swap.list)) continue;
      const list = this.allLists[swap.list];
      if (!list) continue;
      const keep = new Set(swap.keep);
      const kept = list.filter((e) => keep.has(parseEntry(e).word));
      // Urban brief §6.2: a filtered list keeps only its filtered entries; the biome's replacements stand as they are.
      const allowed = new Set(this.lists[swap.list]);
      this.swaps.set(swap.list, { swap, biome, kept: kept.filter((e) => allowed.has(e)), slotWeight: list.length - kept.length });
    }
  }

  /** One entry from a swapped list: a kept entry, or a word from the biome. */
  private swapEntry(key: string, rng: () => number): string | undefined {
    const s = this.swaps.get(key);
    if (!s) return undefined;
    const pick = pickWeighted([...s.kept.map((e): [string | null, number] => [e, 1]), [null, s.slotWeight]], rng);
    if (pick !== null) return pick;
    const sources = Object.entries(s.swap.replacedBy).filter(([k]) => k !== "terrain") as [string, number][];
    const source = sources.length === 1 ? sources[0][0] : pickWeighted(sources, rng);
    if (source === "shortLand" || source === "shortWater") {
      const kind = source === "shortLand" ? "land" : "water";
      const fixed = (s.swap.replacedBy.terrain as string | undefined) ?? (this.options.terrain && this.options.terrain !== "any" ? this.options.terrain : undefined);
      const terrain =
        fixed ??
        pickWeighted(
          Object.entries(terrainWeights(s.biome, "any")).filter(([t, w]) => w > 0 && shortWords(s.biome, kind, t).length > 0),
          rng,
        );
      let words = shortWords(s.biome, kind, terrain);
      if (words.length === 0) words = shortWords(s.biome, kind, "plains");
      return biomeListEntry(pickWeighted(words.map(([e, w]): [string, number] => [e.modern, w]), rng));
    }
    const words = biomeWords(s.biome, source as Parameters<typeof biomeWords>[1]);
    return biomeListEntry(pickWeighted(words, rng));
  }

  getNotices(): string[] {
    return [...this.notices];
  }

  /** One name: a template by weight, rendered. */
  name(rng: () => number): { text: string; etymology: string; template: string; scale?: SpaceScale } {
    // Stellar brief §12.3: the scale is drawn on the batch stream before the template.
    this.space = this.interstellar ? this.drawSpace(rng) : undefined;
    const scale = this.space?.scale;
    const template = pickWeighted(this.templates, rng);
    const piece = this.render(template, rng, 0);
    const text = piece.text.charAt(0).toUpperCase() + piece.text.slice(1);
    // The recorded template is the one the data used to hold ("Saint {saint}"), so the baselines stay as they were; a holy dial that reads a list has no such template.
    const shown = this.options.dials ? template : template.replace(/\{holyperson(:pos)?\}/g, "Saint {saint$1}");
    return { text, etymology: piece.etym, template: shown, ...(scale ? { scale } : {}) };
  }

  private label(key: string): string {
    return (this.markov[key]?.label ?? WORLD_DATA.labels[key] ?? key).toLowerCase();
  }

  /** A new proper name from a Markov corpus, never one of the corpus's own names. */
  private markovName(key: string, rng: () => number): string {
    const source = this.markov[key];
    if (!source) {
      this.notices.add(`No name source "${key}" for ${this.culture.label}.`);
      return `[${key}]`;
    }
    if (source.batch) {
      let pool = this.pools.get(key);
      if (!pool) {
        pool = [];
        for (let i = 0; i < source.batch; i++) pool.push(this.drawMarkov(source, rng, pool));
        this.pools.set(key, pool);
      }
      return pickUniform(pool, rng);
    }
    return this.drawMarkov(source, rng, []);
  }

  private drawMarkov(source: MarkovSource, rng: () => number, avoid: string[]): string {
    const real = new Set(source.corpus.map((n) => n.toLowerCase()));
    const model = modelFor(source);
    for (let i = 0; i < WORLD_PLACE_NAMES.markovDraws; i++) {
      const seed = Math.floor(rng() * 0x100000000) >>> 0;
      const raw = model.generateDetailed({
        count: 1,
        faithfulness: this.options.faithfulness ?? 2,
        strictness: this.options.strictness ?? 3,
        seed,
      }).names[0];
      if (!raw) continue;
      const name = titleWord(raw.trim());
      const letters = letterCount(name);
      if (letters < source.min || letters > source.max) continue;
      if (real.has(name.toLowerCase()) || avoid.includes(name)) continue;
      return name;
    }
    // Nothing new after every draw: a corpus name stands in (rare; still a real-sounding name).
    return pickUniform(source.corpus, rng);
  }

  /** A list word, expanding any template held in the entry. */
  private slot(token: Extract<Token, { kind: "slot" }>, rng: () => number, depth: number): Piece {
    if (token.space) return this.spaceSlot(token, rng);
    if (token.markov) {
      const name = this.markovName(token.key, rng);
      const text = token.form === "pos" ? possessive(name) : name;
      return { text, etym: `[${this.label(token.key)}: ${name}]${token.form === "pos" ? possessiveTail(name) : ""}`, fusable: false };
    }
    // Brief 8 §5.2: `{holyperson}` is the holy-person role: the filler returns the whole titled phrase ("Saint Osyth"), where a shape once wrote "Saint {saint}".
    // It is not `{holy}`, which is the culture's list of holy places. It draws exactly as `{saint}` did, so no name moves.
    if (token.key === "holyperson" || token.key === "saint") {
      // The holy dial (§7.3): spirits, non-religious names and descriptions are whole phrases, a culture's saints are drawn from its own list.
      const listed = holyListFill(this.options.dials, this.culture.id, rng);
      if (listed !== undefined) {
        const text = token.form === "pos" ? possessive(listed) : listed;
        return { text, etym: `[holy person: ${listed}]${token.form === "pos" ? possessiveTail(listed) : ""}`, fusable: false };
      }
    }
    if (token.key === "holyperson") {
      const inner = this.slot({ ...token, key: "saint" }, rng, depth);
      return { text: `Saint ${inner.text}`, etym: `saint ${inner.etym}`, fusable: false };
    }
    const saint = token.key === "saint" ? drawSaint(holyCultureOf(this.options.dials, this.culture.id) ?? this.culture.id, this.saintEra, rng) : undefined;
    const list = saint !== undefined ? [saint] : this.lists[token.key];
    if (!list || list.length === 0) {
      this.notices.add(`No word list "${token.key}" for ${this.culture.label}.`);
      return { text: `[${token.key}]`, etym: `[${token.key}]`, fusable: false };
    }
    const entry = parseEntry(saint ?? this.swapEntry(token.key, rng) ?? pickUniform(list, rng));
    if (entry.word.includes("{") && depth < WORLD_PLACE_NAMES.maxDepth) {
      const inner = this.render(entry.word, rng, depth + 1);
      const single = /^\{[^}]+\}$/.test(entry.word);
      const text = token.form === "pos" ? possessive(inner.text) : inner.text;
      const etym = single ? inner.etym : `[${this.label(token.key)}: ${inner.text}]`;
      return { text, etym: token.form === "pos" ? `${etym}${possessiveTail(inner.text)}` : etym, fusable: single && inner.fusable };
    }
    let text = entry.word;
    if (token.form === "pl") text = entry.plural ?? pluralise(entry.word);
    if (token.form === "pos") text = possessive(entry.word);
    const shown = token.form === "pos" ? entry.word : text;
    return {
      text,
      etym: `[${this.label(token.key)}: ${shown}]${token.form === "pos" ? possessiveTail(entry.word) : ""}`,
      fusable: !entry.noFuse && token.form !== "pos",
    };
  }

  /** Renders a template: slots filled, "+" groups fused or spaced. */
  private render(template: string, rng: () => number, depth: number): Piece {
    const tokens = parseTemplate(template);
    // Group pieces joined by "+" so each group can fuse as a whole.
    const out: Piece[] = [];
    let group: Piece[] = [];
    let joinNext = false;
    const flush = () => {
      if (group.length === 0) return;
      out.push(group.length === 1 ? group[0] : this.fuse(group, rng));
      group = [];
    };
    for (const token of tokens) {
      if (token.kind === "fuse") {
        joinNext = true;
        continue;
      }
      let piece: Piece;
      if (token.kind === "text") piece = { text: token.text, etym: token.text.toLowerCase(), fusable: !/\s/.test(token.text) };
      else piece = this.slot(token, rng, depth);
      if (!joinNext) flush();
      group.push(piece);
      joinNext = false;
    }
    flush();
    return {
      text: out.map((p) => p.text).join(""),
      etym: out.map((p) => p.etym).join(""),
      fusable: out.length === 1 && out[0].fusable,
    };
  }

  /** "Ox" + "Ford" → "Oxford" when the culture fuses and the join is clean; otherwise "Ox Ford". */
  private fuse(group: Piece[], rng: () => number): Piece {
    const etym = group.map((p) => p.etym).join(" + ");
    const roll = rng();
    const canFuse =
      roll < this.culture.fuseChance &&
      group.every((p) => p.fusable && /^[\p{L}]+$/u.test(p.text));
    if (canFuse) {
      let joined: string | null = group[0].text;
      for (const p of group.slice(1)) {
        joined = joined === null ? null : smoothJoin(joined, p.text);
      }
      if (joined !== null && letterCount(joined) <= WORLD_PLACE_NAMES.maxFusedLetters) {
        return { text: joined.charAt(0).toUpperCase() + joined.slice(1).toLowerCase(), etym, fusable: false };
      }
    }
    return { text: group.map((p) => p.text).join(" "), etym, fusable: false };
  }
}

const possessiveTail = (word: string) => possessive(word).slice(word.length);

// ── Public ──────────────────────────────────────────────────────────────────

export interface WorldName {
  text: string;
  etymology: string;
  template: string;
  /** Stellar brief §12.3: the scale the name was drawn at (Interstellar era only). */
  scale?: SpaceScale;
}

export interface WorldBatchResult {
  names: WorldName[];
  seed: number;
  notices: string[];
}

/** `count` distinct names (case-insensitive), at most count × 50 attempts. Same seed = same batch. */
export function generateWorldPlaceNames(options: WorldOptions & { count: number; seed?: number } & ExtrasOption): WorldBatchResult {
  return withExtras(options, () => generateWorldPlaceNamesScoped(options));
}
function generateWorldPlaceNamesScoped(options: WorldOptions & { count: number; seed?: number }): WorldBatchResult {
  const seed =
    options.seed !== undefined && Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
  const renderer = new WorldRenderer(options);
  // Brief 5b §12.1: a chosen region draws from its own stream, so one seed gives different names in different regions.
  const rng = mulberry32(renderer.culture.regions && options.region && options.region !== "all" ? regionSeed(seed, options.region, "settlementNames") : seed);
  const count = Math.max(0, Math.floor(options.count));
  const seen = new Set<string>();
  const names: WorldName[] = [];
  for (let attempt = 0; attempt < count * 50 && names.length < count; attempt++) {
    const name = renderer.mended(renderer.name(rng));
    if (!name) continue;
    const key = name.text.toLowerCase();
    if (seen.has(key) || renderer.breaksRules(name.text)) continue;
    // Stellar brief §10: a franchise phrase is redrawn within the attempt cap.
    if (renderer.interstellar && hasSpaceBlock(name.text)) continue;
    seen.add(key);
    names.push(name);
  }
  const notices = renderer.getNotices();
  if (names.length < count) notices.push(`Only ${names.length} names could be generated.`);
  // §17: a name on a plural noun takes an apostrophe alone ("Reeds' City"), mended once the batch is drawn.
  return { names: names.map((n) => (PLURAL_GIVEN_S.test(n.text) ? { ...n, text: pluralApostrophes(n.text) } : n)), seed, notices };
}

/** History label: "world place names · Egyptian · Pharaonic" (the era only where there is a choice). */
export function worldHistoryLabel(base: string, cultureId: string, eraId?: string): string {
  const culture = findCulture(cultureId);
  const era = findEra(culture, eraId);
  // Stellar brief §12.2: a culture that had one era keeps its old label; the Interstellar era always shows.
  const shown = culture.eras.filter((e) => e.id !== INTERSTELLAR_ERA).length > 1 || era.id === INTERSTELLAR_ERA;
  return shown ? `${base} · ${culture.label} · ${era.label}` : `${base} · ${culture.label}`;
}
