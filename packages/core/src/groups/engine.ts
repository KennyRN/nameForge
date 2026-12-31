// Group names: orders, companies and factions (Group brief, docs/group-names-brief.md). Seven
// families of organisations for fantasy, modern and sci-fi settings, built from shapes and lists.
// No Obsidian imports.

import { fantasyClosed, withoutFantasy } from "../fantasyGate";
import { mendBatch } from "../grammarFix";
import { fitFor, foreignGod, townList, hashText } from "../sixD";
import "../lexiconWiring";
import { drawSeed, fillGenre, registerResolver } from "../fill";
import { fillModeOf, fillPeopleBatch } from "../fill/batch";
import groupData from "../data/group-names.json";
import { type BiomeCatalogue, BUILT_IN_BIOMES, pluralOf } from "../biomes";
import { deityHooks } from "../deities/hook";
import { tribalCultureWeights } from "../lens";
import { mulberry32 } from "../markov";
import { breaksSaintsOrStones, sensitiveParent, drawSaint, saintsAllowed, SACRED_WORDS, SAINT_WORDING } from "../saints";
import { boostContext, contextSaint, selfPatterns, TownTurn, type SettlementContext } from "../settlement/contextShared";
import { generatePlaceNames } from "../names/engine";
import { britishPlaceNamesRecipe } from "../names/recipe";
import { findTradition, TRIBAL_DATA, traditionForCulture, type TribalTradition } from "../tribes/engine";
import { applySignature, contentKey, GENRE_ERAS, GROUP_OWN_TRADITIONS, noBracket } from "../north5c";
import { guildForm } from "../guildForms";
import { generateWorldPlaceNames, WORLD_CULTURES } from "../world/engine";
import { breaksDialRules, holyOverridden, peopleCultureOf, personGuard, type FillDials } from "../dials";
import { engineCulture } from "../lens";
import { scaleAllows, scaleLabel, type ScaleChoice, type SpaceScale } from "../space/scale";
import { catalogueWorld, drawStarKind, drawStarOfKind, type DrawStarOptions } from "../space/stars";
import { hasSpaceBlock } from "../space/safeguards";
import { type Fantastic, markStyled, type MoreWorld, rollStyle, settingWhere, styleFor, withoutStyle, worldIn } from "../styleLayer";
import { WordSpread } from "../styleFaults";

// ── Data ────────────────────────────────────────────────────────────────────

/** §3.1: the five settings, steampunk (batch 7c), and dieselpunk, cyberpunk and the post-apocalyptic world (batch 7d). */
export type GroupSetting = "FL" | "FH" | "MR" | "MF" | "SF" | "SP" | "DP" | "CP" | "PA";
/** Batch 7c: `steam` is the steam age as steampunk; a realistic steam age is `modern`, as it always was. */
export type GroupGenre = "fantasy" | "steam" | "modern" | "scifi";
export type GroupForm = "any" | "formal" | "everyday";
export type GroupFront = "say" | "hide" | "may";
/**
 * How people and places are named (shared tables brief §6): `real` and `generated` fill the brackets the
 * engines leave from the people tables and the starter models (packages/core/src/fill/); `placeholders` and `invented`
 * are as they were. A module that doesn't offer `invented` never stores it.
 */
export type GroupPeople = "real" | "generated" | "placeholders" | "invented";
/** The values a preset or stored state may hold. */
export const GROUP_PEOPLE_VALUES: readonly GroupPeople[] = ["real", "generated", "placeholders", "invented"];
export const isGroupPeople = (v: string): v is GroupPeople => (GROUP_PEOPLE_VALUES as readonly string[]).includes(v);
type ShapeForm = "F" | "E" | "B";
/** Tone brief §2.1. */
export type GroupTone = "grand" | "plain" | "grim" | "light" | "strange";
export type GroupToneChoice = "any" | GroupTone;

export interface GroupEntry {
  w: string;
  x?: number;
  s?: GroupSetting[];
  sx?: Partial<Record<GroupSetting, number>>;
  tx?: Record<string, number>;
  only?: string[];
  types?: string[];
  noPrefix?: boolean;
  /** Tone brief §2.3: the word's tones; replaces its list's tones (an empty array is neutral). */
  t?: GroupTone[];
  /** Stellar brief §2.4: the scales the word belongs to; absent means every scale. */
  sc?: SpaceScale[];
}

export interface GroupShape {
  p: string;
  f: ShapeForm;
  w: number;
  s?: GroupSetting[];
  sx?: Partial<Record<GroupSetting, number>>;
  /** A list narrowed to these words for this shape (§6.1: the habit shape's members). */
  filter?: Record<string, string[]>;
  /** Tone brief §2.3: the shape's own tones. */
  t?: GroupTone[];
  /** Tone brief §3.6: the series anchor, overriding the automatic choice. */
  sa?: string;
  /** Deities brief §10.3: devoted to an invented deity. */
  deity?: boolean;
  /** Style tables brief §2: the styles that draw the shape (high fantasy's own shapes carry it); a shape with none is every style's. */
  sty?: string[];
}

export interface GroupType {
  key: string;
  menu: string;
  sentence: string;
  settings: GroupSetting[];
  weight: number;
  /** §7: the front style, or null when the type never hides. */
  front: string | null;
  person: string;
  description: string;
  shapes: GroupShape[];
  listFilter?: Record<string, string[]>;
  borrow?: { share: number; types?: string[]; form?: ShapeForm; andTypes?: string[]; own?: boolean }[];
  /** Companies brief §2: the type deals in goods, so the commodity link shows for it. */
  commodity?: boolean;
}

/** Companies brief §5.2: what a trading company deals in. */
export interface GroupCommodity {
  key: string;
  label: string;
  settings: GroupSetting[];
  words: GroupEntry[];
}

export interface GroupFamily {
  key: string;
  section: string;
  label: string;
  icon: string;
  any: string;
  types: GroupType[];
}

interface GroupData {
  settings: { phrases: Record<GroupSetting, string>; steam: { leaveOutLists: string[]; leaveOutShapes: string } };
  families: GroupFamily[];
  fronts: Record<string, { shapes: GroupShape[]; typeShapes?: Record<string, GroupShape[]> }>;
  lists: Record<string, GroupEntry[]>;
  /** Tone brief §2.6: every word in these lists carries the list's tones. */
  listTones: Record<string, GroupTone[]>;
  composites: Record<string, [string, number][]>;
  /** Companies brief §3.1, §4.3: tokens rendered from one of weighted patterns ("{regionQual} {coastWord}"). */
  patterns: Record<string, { p: string; w: number; s?: GroupSetting[] }[]>;
  commodities: GroupCommodity[];
  nickname: { p: string; w: number }[];
  traditions: {
    signatures: Record<string, Record<string, (string | [string, string])[]>>;
    typeMultipliers: Record<string, Record<string, number>>;
    shapeMultipliers: Record<string, Record<string, number>>;
    extraShapes: Record<string, Record<string, GroupShape[]>>;
  };
  safeguards: { block: string[]; flag: string[]; flagListBlocks: boolean; banned: string[]; personNouns: string[]; blockedInitials: string[] };
  people: {
    person: { p: string; w: number }[];
    personOther: { p: string; w: number }[];
    surnameTraditions: string[];
    sfTown: { p: string; w: number }[];
  };
}

export const GROUP_DATA = groupData as unknown as GroupData;
/** Settlement kit §4: the shapes whose first `{town}` is the settlement. */
const GROUP_SELF = selfPatterns(groupData);
export const GROUP_FAMILIES = GROUP_DATA.families;
export const GROUP_SETTINGS: GroupSetting[] = ["FL", "FH", "SP", "MR", "MF", "DP", "PA", "SF", "CP"];
export const SETTING_PHRASES = GROUP_DATA.settings.phrases;
/** Batch 7b: a setting's phrase in a history label; the future's fantastic world is space opera. */
export const settingPhrase = (setting: GroupSetting, fantastic: Fantastic): string => (setting === "SF" && fantastic ? "space opera" : SETTING_PHRASES[setting]);
export const GROUP_COMMODITIES = GROUP_DATA.commodities;

/** Companies brief §5.2: the commodity groups offered in a setting, in order. */
export function commoditiesInSetting(setting: GroupSetting): GroupCommodity[] {
  return GROUP_COMMODITIES.filter((c) => c.settings.includes(setting));
}

export function findCommodity(key: string): GroupCommodity | undefined {
  return GROUP_COMMODITIES.find((c) => c.key === key);
}

/** Companies brief §5.3: the lists a commodity narrows, and the groups that favour resource companies. */
const GOODS_LISTS = ["goods", "resGoods", "resGoodsMetal"];
const RESOURCE_COMMODITIES = new Set(["metals", "precious", "fuel", "ore", "ice", "energy"]);

/** §3.2: the tag codes. */
export const GROUP_TAGS: Record<string, GroupSetting[]> = {
  H: ["FH", "MF"],
  P: ["FL", "FH"],
  M: ["MR", "MF", "SF"],
  MO: ["MR", "MF"],
  S: ["SF"],
  PM: ["FL", "FH", "MR", "MF"],
  L: ["FL", "MR"],
};

// ── Tone (Tone brief §2) ────────────────────────────────────────────────────

export const GROUP_TONES: GroupTone[] = ["grand", "plain", "grim", "light", "strange"];

/** §2.1: the sentence text for each tone. */
export const TONE_PHRASES: Record<GroupToneChoice, string> = {
  any: "of any tone",
  grand: "with a grand air",
  plain: "with a plain, workaday feel",
  grim: "with a grim edge",
  light: "with a light touch",
  strange: "with a strange air",
};

/** §2.2: the tones each tone is opposed by. */
export const TONE_OPPOSITES: Record<GroupTone, GroupTone[]> = {
  grand: ["light", "plain"],
  plain: ["grand", "strange"],
  grim: ["light"],
  light: ["grand", "grim"],
  strange: ["plain"],
};

/** §2.4: ×4 for a match (which wins over an opposite), ×0.25 for an opposite, else ×1. */
export function toneFactor(tags: readonly string[], tone: GroupToneChoice): number {
  if (tone === "any" || tags.length === 0) return 1;
  if (tags.includes(tone)) return 4;
  return tags.some((t) => (TONE_OPPOSITES[tone] as string[]).includes(t)) ? 0.25 : 1;
}

/** §2.5: never tone-weighted. */
const UNTONED_LISTS = new Set(["surname", "house", "townPrefix", "townSuffix"]);

const WORD_TONES = new Map<string, Map<string, GroupTone[]>>();
for (const [list, entries] of Object.entries(GROUP_DATA.lists)) {
  for (const e of entries) {
    if (!e.t) continue;
    if (!WORD_TONES.has(list)) WORD_TONES.set(list, new Map());
    WORD_TONES.get(list)!.set(e.w, e.t);
  }
}

/** §2.3: a word's tones: its own, or its list's. */
export function wordTones(list: string, word: string): GroupTone[] {
  return WORD_TONES.get(list)?.get(word) ?? GROUP_DATA.listTones[list] ?? [];
}

/** §2.4: a shape's effective tones: its own plus the list tones of every list its tokens name. */
const SHAPE_TONES = new Map<string, GroupTone[]>();
export function shapeTones(shape: Pick<GroupShape, "p" | "t">): GroupTone[] {
  const key = `${shape.p}|${(shape.t ?? []).join(",")}`;
  const cached = SHAPE_TONES.get(key);
  if (cached) return cached;
  const result = computeShapeTones(shape);
  SHAPE_TONES.set(key, result);
  return result;
}

function computeShapeTones(shape: Pick<GroupShape, "p" | "t">): GroupTone[] {
  const out = new Set<GroupTone>(shape.t ?? []);
  for (const m of shape.p.matchAll(/\{([^}]+)\}/g)) {
    for (const name of m[1].split(":")[0].split("/")) for (const t of GROUP_DATA.listTones[name] ?? []) out.add(t);
  }
  return GROUP_TONES.filter((t) => out.has(t));
}

export function findFamily(key: string): GroupFamily | undefined {
  return GROUP_FAMILIES.find((f) => f.key === key);
}

export function familyForSection(section: string): GroupFamily | undefined {
  return GROUP_FAMILIES.find((f) => f.section === section);
}

/** Batch 7d: the setting of each further world. */
export const MORE_SETTINGS: Record<MoreWorld, GroupSetting> = { dieselpunk: "DP", cyberpunk: "CP", "post-apocalyptic": "PA" };
/** §3.1: the setting code for a genre and the fantastic switch. */
export function groupSetting(genre: GroupGenre, fantastic: Fantastic): GroupSetting {
  if (genre === "steam") return "SP";
  // Batch 7d: a further world, in the genre that has it.
  const world = genre === "fantasy" ? true : worldIn(genre === "modern" ? "MO" : "NF", fantastic);
  if (typeof world === "string") return MORE_SETTINGS[world];
  if (genre === "scifi") return "SF";
  if (genre === "modern") return fantastic ? "MF" : "MR";
  return fantastic ? "FH" : "FL";
}

/** The family's types that exist in a setting, in order. */
export function typesInSetting(family: GroupFamily, setting: GroupSetting): GroupType[] {
  return family.types.filter((t) => t.settings.includes(setting));
}

/** §7: whether a type has front names. */
export function canFront(type: GroupType): boolean {
  return !!type.front && !!GROUP_DATA.fronts[type.front];
}

/** §2.4: supernatural courts exist in folklore, high fantasy and contemporary fantasy only. */
export function familySettings(family: GroupFamily): GroupSetting[] {
  return GROUP_SETTINGS.filter((s) => family.types.some((t) => t.settings.includes(s)));
}

// ── Rendering helpers (§11) ─────────────────────────────────────────────────

const SMALL = new Set(["a", "an", "of", "the", "and", "for", "in", "at", "by", "on", "to", "from"]);
const PLURALS: Record<string, string> = { Wolf: "Wolves", Knife: "Knives", Ox: "Oxen", Mouse: "Mice", Staff: "Staffs", Thief: "Thieves", Tooth: "Teeth" };
/** Lists already in the plural (§11.3): never re-pluralised; their possessive is the plural one. */
const PLURAL_LISTS = new Set([
  "soldiers", "warders", "mercs", "gear", "creatures", "starBand", "band", "arm", "tradesmen", "unionTrade", "agents", "uCreature",
  "gangMembers", "gangWear", "gangNoun", "smugglerAgents", "crewNoun", "raiders", "hunterNoun", "vocation", "compound", "members",
  "holyMembers", "covenMembers", "schoolMembers", "chivMembers", "portPlaces", "wellPlaces", "factionColour", "factionNick", "spyWord",
  "chainItem", "thiefEuph", "balancers", "nickTrait",
]);

/** §11.3: a plural, by `pluralOf` with the group names' irregulars; compounds pluralise their last part. */
export function groupPlural(word: string): string {
  const dash = word.lastIndexOf("-");
  if (dash > 0) return word.slice(0, dash + 1) + groupPlural(word.slice(dash + 1));
  if (PLURALS[word]) return PLURALS[word];
  const lower = pluralOf(word.toLowerCase());
  return word.charAt(0) + lower.slice(1);
}

/** §11.4 (OUP): 's for singulars, ' for plurals ending in s, 's for other plurals. */
export function groupPossessive(word: string, plural: boolean): string {
  if (plural && word.endsWith("s")) return `${word}'`;
  return `${word}'s`;
}

/** §11.6: the initials of a formal name: one capital per word outside the lower-case list. */
export function initialsOf(text: string): string {
  return text
    .split(/\s+/)
    .filter((w) => w && !SMALL.has(w.toLowerCase()) && /^[A-Za-z]/.test(w))
    .map((w) => w.charAt(0).toUpperCase())
    .join("");
}

export const ordinalText = (n: number) => {
  const s = n % 100 >= 11 && n % 100 <= 13 ? "th" : n % 10 === 1 ? "st" : n % 10 === 2 ? "nd" : n % 10 === 3 ? "rd" : "th";
  return `${n}${s}`;
};

/** §11.1: capitals, with the small words lower case and a leading "the" kept lower case. */
function capitalise(text: string, formal: boolean): string {
  return text
    .split(" ")
    .map((word, i) => {
      if (!word || word.startsWith("[")) return word;
      const lower = word.toLowerCase();
      if (SMALL.has(lower) && (i > 0 || lower === "the" || !formal)) return lower;
      return word.replace(/(^|[-–])([a-z])/g, (_m, sep: string, c: string) => sep + c.toUpperCase());
    })
    .join(" ");
}

// ── Safeguards (§12) ────────────────────────────────────────────────────────

export interface GroupSafeguards {
  block: string[];
  flag: string[];
  flagListBlocks: boolean;
}

/** §12: a name as the block lists compare it: lower case, without a leading "the". */
export const normForBlock = (s: string) => s.toLowerCase().replace(/^the /, "").replace(/\s+/g, " ").trim();
const norm = normForBlock;
const wordRe = (w: string) => new RegExp(`(^|[^A-Za-z])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^A-Za-z])`, "i");
const BANNED = [...TRIBAL_DATA.safeguards.banned, ...GROUP_DATA.safeguards.banned].map(wordRe);
const PERSON_NOUNS = new Set(GROUP_DATA.safeguards.personNouns);
const COLOUR_WORDS = new Set(["colour", "colourRich", "habit"].flatMap((l) => GROUP_DATA.lists[l].map((e) => e.w)));
const NUMBER_WORDS = new Set([...GROUP_DATA.lists.number, ...GROUP_DATA.lists.ordinalWord].map((e) => e.w));
const BLOCKED_INITIALS = new Set(GROUP_DATA.safeguards.blockedInitials);

/** §12.3: whether a text holds a banned word (the tribal and group banned lists). */
export function hasBannedWord(text: string): boolean {
  return BANNED.some((re) => re.test(text));
}

/** §12.4: a colour directly before a person noun. */
export function breaksGroupColourRule(text: string): boolean {
  const words = text.split(/\s+/);
  return words.some((w, i) => i < words.length - 1 && COLOUR_WORDS.has(w) && PERSON_NOUNS.has(words[i + 1]));
}

// ── Generation ──────────────────────────────────────────────────────────────

export interface GroupOptions {
  /** Northern Europe brief 5c: false keeps the module's own draw (the other modules that read this one for their pools). */
  signature?: boolean;
  /** Batch 7b: false keeps the name off the world's style route. The fills that put a name inside another ("[company]", "[deity]") use it: a style's names are whole ones. */
  style?: false;
  /** Wizard retirement brief §5: the biome lookups the invented-town pool draws from (a pack can replace Britain); the built-ins when absent. */
  catalogue?: BiomeCatalogue;
  family: string;
  /** A tribal tradition key; "general" (the default) adds no cultural flavour. */
  tradition?: string;
  /** Northern Europe brief 5c: the culture picked in the sentence (`celtic` is the one that is also a legacy tradition). A core culture's own frames take their share of the names. */
  culture?: string;
  /** A type key of the family; undefined is Any. */
  type?: string;
  genre?: GroupGenre;
  fantastic?: Fantastic;
  form?: GroupForm;
  front?: GroupFront;
  people?: GroupPeople;
  /** Brief 8 follow-up: the people and holy dials. The holy dial gives the module's saints (and its settlement's), the people dial its invented people and towns' person words. Unset means the culture. */
  dials?: FillDials;
  count: number;
  seed?: number;
  /** §12.6: the merged safeguard lists; the built-in lists when absent. */
  safeguards?: GroupSafeguards;
  /** Tone brief §4: weights names towards a mood; "any" (the default) changes nothing. */
  tone?: GroupToneChoice;
  /** Tone brief §3, §4: one related set instead of separate names; needs a type. */
  series?: boolean;
  /** Companies brief §5: the trade family's commodity group; "any" (the default) changes nothing. */
  commodity?: string;
  /** Settlement kit §4: the settlement's town, neighbours, saint, trades and goods. */
  context?: SettlementContext;
  /** Stellar brief §9: the scale of space words in sci-fi; "any" (the default) filters nothing. */
  scale?: ScaleChoice;
}

/** Tone brief §3.7: how a name sits in its series. */
export interface GroupSeriesInfo {
  anchor: string | null;
  value: string | null;
  counter: string | null;
}

export interface GroupName {
  /** Tone brief §3.7: the shape's effective tones plus the tones of every word drawn. */
  tones: GroupTone[];
  /** Tone brief §3.7: set on every name of a series. */
  series?: GroupSeriesInfo;
  text: string;
  family: string;
  type: string;
  shape: string;
  front: boolean;
  form: ShapeForm;
}

export interface GroupBatch {
  names: GroupName[];
  seed: number;
  notices: string[];
  /** Tone brief §3.3: the tone a series was drawn under. */
  seriesTone?: GroupToneChoice;
}

interface Ctx {
  rng: () => number;
  setting: GroupSetting;
  family: GroupFamily;
  /** The flavour tradition (undefined for General, and for South Asian trade: §9 step 8). */
  vocab: TribalTradition | undefined;
  /** The tradition for people and places (§8). */
  people: TribalTradition | undefined;
  mode: GroupPeople;
  form: GroupForm;
  block: Set<string>;
  pools: Map<string, [string, number][]>;
  /** Tone brief §2: the tone for this draw, and the tones of the words drawn so far. */
  tone: GroupToneChoice;
  drawn: Set<GroupTone>;
  /** Companies brief §5.3: the commodity group, and each shape's commodity factor. */
  commodity?: GroupCommodity;
  commodityFactors?: Map<string, number>;
  /** Settlement kit §4. */
  context?: SettlementContext;
  /** Stellar brief §2: the scale that filters scale-tagged space words. */
  scale: ScaleChoice;
  /** Wizard retirement brief §5: the biome lookups for the town pool. */
  catalogue?: BiomeCatalogue;
  /** Brief §16: whose saints, and in which era (the module's band). */
  saintCulture: string;
  saintEra: string;
  /** Brief 8 follow-up: the people and holy dials of a mixed state (the kit's groups section); unset means the culture. */
  dials?: FillDials;
  /** The era and world the style route reads (style tables brief §2). */
  where?: { era: string; fantastic: Fantastic };
  /** The style of the setting (high fantasy in FH; space opera or science fiction in SF), for the style route. */
  style?: string;
}

export const pickWeighted = <T>(items: [T, number][], rng: () => number): T | undefined => {
  const total = items.reduce((n, [, w]) => n + w, 0);
  if (total <= 0) return undefined;
  let r = rng() * total;
  for (const [item, w] of items) {
    r -= w;
    if (r < 0) return item;
  }
  return items[items.length - 1][0];
};

const pickOne = <T>(items: T[], rng: () => number): T => items[Math.floor(rng() * items.length)];

/** A list's own setting tag: the settings every entry shares, if they all carry the same one. */
function listTag(name: string): GroupSetting[] | undefined {
  const entries = GROUP_DATA.lists[name] ?? [];
  const first = entries[0]?.s;
  if (!first || entries.some((e) => !e.s || e.s.join() !== first.join())) return undefined;
  return first;
}

/** Batch 7c: the lists and shapes of the present day (Dynamics, Risk Management, Task Force Omega) that steampunk leaves out of the real modern world's words. */
const STEAM = GROUP_DATA.settings.steam;
const STEAM_LISTS = new Set(STEAM.leaveOutLists);
const STEAM_SHAPES = new RegExp(STEAM.leaveOutShapes);
const steamShape = (p: string): boolean => !STEAM_SHAPES.test(p) && !deepTokens(p).some((t) => STEAM_LISTS.has(t));

/** Batch 7c, 7d: the settings that draw the real modern world's entries beside their own. All but cyberpunk leave the present day's lists and shapes out. */
const READS_MODERN = new Set<GroupSetting>(["SP", "DP", "CP", "PA"]);
const noPresentDay = (setting: GroupSetting): boolean => READS_MODERN.has(setting) && setting !== "CP";

/** Whether an entry tagged `s` is drawn in a setting. Steampunk and the worlds of batch 7d draw their own entries and the real modern world's (`READS_MODERN`). */
export function inSetting(s: readonly GroupSetting[] | undefined, setting: GroupSetting, list?: string): boolean {
  if (noPresentDay(setting) && list && STEAM_LISTS.has(list)) return false;
  return !s || s.includes(setting) || (READS_MODERN.has(setting) && s.includes("MR"));
}
/** An entry's own multiplier in a setting; the settings that read the real modern world's entries read its multipliers. */
const settingFactor = (sx: Partial<Record<GroupSetting, number>> | undefined, setting: GroupSetting): number => sx?.[setting] ?? (READS_MODERN.has(setting) ? sx?.MR : undefined) ?? 1;

/** The words a list offers here, weighted: setting, type, tradition and flavour applied (§3.3, §9). */
function pool(ctx: Ctx, name: string, type: GroupType, filter?: string[]): [string, number][] {
  const key = `${name}|${type.key}|${filter?.join(",") ?? ""}|${ctx.tone}|${ctx.scale}`;
  const cached = ctx.pools.get(key);
  if (cached) return cached;
  const S = ctx.setting;
  const trad = ctx.vocab;
  const weights = new Map<string, number>();
  // Stellar brief §3.4: in sci-fi the coast and sea words are the space-land words.
  const sources = S === "SF" && (name === "coastWord" || name === "seaWord") ? [name, "spaceLand"] : [name];
  const toneList = new Map<string, string>();
  const add = (word: string, w: number) => weights.set(word, (weights.get(word) ?? 0) + w);
  // Stellar brief §2.4: the scale filter, with a fallback to the unfiltered list if it empties.
  for (const scaled of ctx.scale === "any" ? [false] : [true, false]) {
    for (const src of sources) {
      for (const e of GROUP_DATA.lists[src] ?? []) {
        if (!inSetting(e.s, S, src)) continue;
        if (e.types && !e.types.includes(type.key)) continue;
        if (e.only && (!trad || !e.only.includes(trad.key))) continue;
        if (scaled && !scaleAllows(e, ctx.scale)) continue;
        add(e.w, (e.x ?? 1) * (settingFactor(e.sx, S)) * (trad ? (e.tx?.[trad.key] ?? 1) : 1));
        if (src !== name) toneList.set(e.w, src);
      }
    }
    if (weights.size > 0) break;
  }
  if (trad) {
    // §9.6: signature words ×3, or a word already in the list multiplied ×3.
    const tag = listTag(name);
    for (const sig of GROUP_DATA.traditions.signatures[trad.key]?.[name] ?? []) {
      const [word, own] = typeof sig === "string" ? [sig, undefined] : sig;
      const settings = own ? GROUP_TAGS[own] : tag;
      if (!inSetting(settings, S, name)) continue;
      if (weights.has(word)) weights.set(word, weights.get(word)! * 3);
      else add(word, 3);
    }
    // §9.1–9.4: flavour animals, plants, land words and numbers.
    const boost = (words: string[] | undefined, mult: number, plural = false) => {
      for (const raw of words ?? []) {
        const word = plural ? groupPlural(raw) : raw;
        if (weights.has(word)) weights.set(word, weights.get(word)! * mult);
        else add(word, mult);
      }
    };
    if (["beast", "bird", "shifter"].includes(name)) boost(trad.flavour.animals, 3);
    if (name === "creatures") boost(trad.flavour.animals, 3, true);
    if (["plant", "tree", "feyPlant"].includes(name)) boost(trad.flavour.plants, 3);
    if (name === "knightEmblem") boost([...(trad.flavour.animals ?? []), ...(trad.flavour.plants ?? [])], 2);
    if (name === "land") boost([...(trad.flavour.land ?? []), ...(trad.flavour.water ?? [])], 3);
    if (name === "covenLand") boost(trad.flavour.land, 3);
    if (name === "number") boost(trad.numbers, 3);
    // §9.5: culture suppressions on weapons, past settings only (§9.7: not for sahul).
    if (trad.key !== "sahul" && (S === "FL" || S === "FH") && ["weapon", "gear", "uWeapon"].includes(name)) {
      for (const s of trad.suppress.filter((x) => x.kind === "culture")) {
        for (const word of [s.word, groupPlural(s.word)]) if (weights.has(word)) weights.set(word, weights.get(word)! * s.mult);
      }
    }
  }
  // Companies brief §5.3: {goods} draws only the commodity's words; {resGoods} only those it shares.
  if (ctx.commodity && GOODS_LISTS.includes(name)) {
    const own = new Map<string, number>();
    for (const e of ctx.commodity.words) {
      if (inSetting(e.s, S)) own.set(e.w, (own.get(e.w) ?? 0) + (e.x ?? 1) * (settingFactor(e.sx, S)));
    }
    if (name === "goods") {
      weights.clear();
      for (const [word, w] of own) weights.set(word, w);
    } else for (const word of [...weights.keys()]) if (!own.has(word)) weights.delete(word);
  }
  // Tone brief §2.4: the word factor; tone Any leaves the weights untouched.
  if (ctx.tone !== "any" && !UNTONED_LISTS.has(name)) {
    for (const [word, w] of weights) weights.set(word, w * toneFactor(wordTones(toneList.get(word) ?? name, word), ctx.tone));
  }
  const keep = filter ?? type.listFilter?.[name];
  const out = [...weights].filter(([w, n]) => n > 0 && (!keep || keep.includes(w)));
  ctx.pools.set(key, out);
  return out;
}

/** A word from a list, noting its tones for the name (Tone brief §3.7). */
/** Settlement kit §4: the lists whose words the context chose (×4 there). */
const CONTEXT_LISTS: Record<string, "trades" | "goods"> = { tradesmen: "trades", goods: "goods" };

function pick(ctx: Ctx, name: string, type: GroupType, filter?: string[]): string | undefined {
  const which = ctx.context && CONTEXT_LISTS[name];
  const items = which ? boostContext(pool(ctx, name, type, filter), ctx.context![which], (w) => w) : pool(ctx, name, type, filter);
  const w = pickWeighted(items, ctx.rng);
  if (w !== undefined) for (const t of wordTones(name, w)) ctx.drawn.add(t);
  return w;
}

/** A composite list (§5.5): pick a sub-list by its weight, then a word from it. */
function compositeWord(ctx: Ctx, name: string, type: GroupType): string | undefined {
  const parts = GROUP_DATA.composites[name];
  if (name === "creature") {
    const merged = parts.flatMap(([sub]) => pool(ctx, sub, type));
    const w = pickWeighted(merged, ctx.rng);
    const from = parts.find(([sub]) => w !== undefined && pool(ctx, sub, type).some(([x]) => x === w));
    if (w !== undefined && from) for (const t of wordTones(from[0], w)) ctx.drawn.add(t);
    return w;
  }
  const live = parts.filter(([sub]) => pool(ctx, sub, type).length > 0);
  const sub = pickWeighted(live, ctx.rng);
  return sub ? pick(ctx, sub, type) : undefined;
}

// Invented places (§8.4), drawn from pools made once with fixed seeds, so batches stay seed-stable.
// Cached per catalogue: a pack that replaces Britain is British place names' land, so it changes the British pool.
const townPools = new WeakMap<BiomeCatalogue, Map<string, string[]>>();
function townPool(key: string, catalogue: BiomeCatalogue = BUILT_IN_BIOMES): string[] {
  let pools = townPools.get(catalogue);
  if (!pools) townPools.set(catalogue, (pools = new Map()));
  let found = pools.get(key);
  if (found) return found;
  const names =
    key === "britain"
      ? generatePlaceNames({ recipe: britishPlaceNamesRecipe(undefined), slots: {}, count: 300, seed: 1789, catalogue }).names.map((n) => n.text)
      : generateWorldPlaceNames({ culture: key, count: 300, seed: 1789, catalogue }).names.map((n) => n.text);
  // Brief 6d fixes §3: for the five cultures of batch 6d a settlement name that is a phrase, holds a possessive or is a calendar day sign is not a town inside another name.
  found = townList(names, key);
  pools.set(key, found);
  return found;
}

const isGeneral = (t: TribalTradition | undefined) => !t || t.key === "general";

interface Piece {
  text: string;
  plural: boolean;
}

/** Tone brief §3: a shape's top-level tokens as drawn, and values held fixed in a series. */
interface SeriesHooks {
  /** Values by token position in the shape. */
  byIndex?: Map<number, Drawn>;
  /** A value for the first token of this name (the top-up anchor, §3.5). */
  byName?: Drawn;
  /** Filled with the tokens as drawn. */
  record?: Drawn[];
}

interface Drawn {
  name: string;
  piece: Piece;
}

/** Renders a shape's tokens; undefined when a token has nothing to offer here (§3.3). */
function renderPattern(ctx: Ctx, pattern: string, type: GroupType, shape?: GroupShape, hooks?: SeriesHooks): string | undefined {
  let out = "";
  const re = /\{([^}]+)\}/g;
  let last = 0;
  let m: RegExpExecArray | null;
  let index = -1;
  let nameUsed = false;
  // Settlement kit §4: the shape's own first `{town}` is the settlement; the rest are neighbours.
  const turn = ctx.context ? new TownTurn(ctx.context, !!shape && pattern === shape.p && GROUP_SELF.has(pattern)) : undefined;
  while ((m = re.exec(pattern))) {
    index++;
    out += pattern.slice(last, m.index);
    last = re.lastIndex;
    const [rawName, mod] = m[1].split(":");
    const fixed = hooks?.byIndex?.get(index);
    const alternatives = rawName.split("/");
    let name: string;
    let piece: Piece | undefined;
    if (fixed) ({ name, piece } = fixed);
    else if (hooks?.byName && !nameUsed && alternatives.includes(hooks.byName.name)) {
      ({ name, piece } = hooks.byName);
      nameUsed = true;
    } else {
      name = rawName.includes("/") ? pickOne(alternatives, ctx.rng) : rawName;
      piece = turn && name === "town" ? { text: turn.next(ctx.rng), plural: false } : token(ctx, name, type, shape);
    }
    if (!piece) return undefined;
    hooks?.record?.push({ name, piece });
    let text = piece.text;
    // §6.5: "{compound} Company" uses the compound's singular.
    if (name === "compound" && pattern.slice(last).startsWith(" Company")) text = text.replace(/s$/, "");
    if (mod === "pl") text = piece.plural ? text : groupPlural(text);
    if (mod === "poss") text = groupPossessive(text, piece.plural);
    out += text;
  }
  out += pattern.slice(last);
  return out;
}

/** One token (§4.1, §8). */
function token(ctx: Ctx, name: string, type: GroupType, shape?: GroupShape): Piece | undefined {
  const rng = ctx.rng;
  const S = ctx.setting;
  const placeholders = ctx.mode === "placeholders";
  const word = (list: string): Piece | undefined => {
    const w = pick(ctx, list, type, shape?.filter?.[list]);
    return w === undefined ? undefined : { text: w, plural: PLURAL_LISTS.has(list) };
  };
  switch (name) {
    case "person":
      if (placeholders) return { text: `[${type.person}]`, plural: false };
      return { text: inventedPerson(ctx, type) ?? "", plural: false };
    case "holy": {
      if (ctx.context?.holy) {
        const other = () => holyText(ctx, type, placeholders);
        return { text: contextSaint(ctx.context, other, rng)!, plural: false };
      }
      if (placeholders) return { text: "[holy person]", plural: false };
      return { text: ownHoly(ctx, type), plural: false };
    }
    case "deity": {
      // Deities brief §10.3, §10.4: the settlement's deity, or an invented one; without its own "the".
      const t = ctx.context?.deity ?? deityHooks()?.deityTitleForTradition(ctx.people?.key ?? "general", S, rng, ctx.tone);
      return t ? { text: t.replace(/^the /, ""), plural: false } : undefined;
    }
    case "town":
      if (placeholders) return { text: "[place]", plural: false };
      return { text: inventedTown(ctx, type), plural: false };
    case "surname":
      if (placeholders) return { text: "[surname]", plural: false };
      return word("surname");
    case "house":
      if (placeholders) return { text: "[house]", plural: false };
      return word("house");
    case "ordinal": {
      const choices: [number, number][] = [];
      for (let n = 1; n <= 99; n++) choices.push([n, n <= 12 ? 3 : n <= 30 ? 1 : 0.2]);
      return { text: ordinalText(pickWeighted(choices, rng)!), plural: false };
    }
    case "land": {
      if (S === "SF") {
        const w = pick(ctx, "spaceLand", type)!;
        return { text: rng() < 0.3 ? spacePrefixed(ctx, type, w) : w, plural: false };
      }
      const w = pick(ctx, "land", type);
      if (!w) return undefined;
      const holds = w.includes(" ") || GROUP_DATA.lists.land.some((e) => e.w === w && e.noPrefix);
      if (!holds && rng() < 0.3) {
        const prefix = rng() < 0.5 ? pick(ctx, "landPrefix", type) : pick(ctx, "colour", type);
        return { text: `${prefix} ${w}`, plural: false };
      }
      return { text: w, plural: false };
    }
    case "street":
      if (S === "SF") {
        const n = (max: number) => 1 + Math.floor(rng() * max);
        const forms = [() => `Deck ${n(40)}`, () => `Ring ${pick(ctx, "greek", type)}`, () => `Level ${n(99)}`, () => `Sector ${n(20)}`];
        return { text: pickOne(forms, rng)(), plural: false };
      }
      return { text: `${pick(ctx, "streetFirst", type)} ${pick(ctx, "streetLast", type)}`, plural: false };
    case "nickname": {
      const shapeChoice = pickWeighted(GROUP_DATA.nickname.map((n): [string, number] => [n.p, n.w]), rng)!;
      const text = renderPattern(ctx, shapeChoice, type);
      return text ? { text, plural: true } : undefined;
    }
    case "star":
      return { text: drawGroupStar(ctx, type), plural: false };
    case "catalogueWorld":
      return { text: catalogueWorld(rng), plural: false };
    case "starNumber":
      return { text: String(1 + Math.floor(rng() * 12)), plural: false };
    case "spaceLandPrefixed":
      return { text: spacePrefixed(ctx, type, pick(ctx, "spaceLand", type)!), plural: false };
    case "britishPlace":
      return { text: pickOne(townPool("britain", ctx.catalogue), rng), plural: false };
    case "flavourAnimal": {
      const animals = ctx.vocab?.flavour.animals;
      if (animals && animals.length > 0) return { text: pickOne(animals, rng), plural: false };
      const merged = [...pool(ctx, "beast", type), ...pool(ctx, "bird", type)];
      return { text: pickWeighted(merged, rng)!, plural: false };
    }
    case "personTitle":
      return word(ctx.family.key === "supernatural" ? "supernaturalTitle" : "personTitle");
    case "initials":
      return initialsToken(ctx, type);
    case "spaceLand": {
      // Companies brief §4.3: a named {spaceLand} takes GN §5.4's prefix rule.
      const w = pick(ctx, "spaceLand", type, shape?.filter?.spaceLand);
      if (w === undefined) return undefined;
      return { text: rng() < 0.3 ? spacePrefixed(ctx, type, w) : w, plural: false };
    }
  }
  const patterns = GROUP_DATA.patterns[name];
  if (patterns) {
    const live = patterns.filter((p) => inSetting(p.s, S)).map((p): [string, number] => [p.p, p.w]);
    const pattern = pickWeighted(live, rng);
    const text = pattern === undefined ? undefined : renderPattern(ctx, pattern, type, shape);
    return text === undefined ? undefined : { text, plural: false };
  }
  if (GROUP_DATA.composites[name]) {
    const w = compositeWord(ctx, name, type);
    return w === undefined ? undefined : { text: w, plural: name === "band" };
  }
  if (!GROUP_DATA.lists[name]) throw new Error(`Group names: no list “${name}”.`);
  return word(name);
}

/** Stellar brief §3.2: a prefix joined to a space-land word never repeats it ("Deep Deep"): up to
 * 5 redraws, then the prefix is dropped. */
export function spacePrefixed(ctx: Ctx, type: GroupType, word: string): string {
  for (let i = 0; i < 5; i++) {
    const prefix = pick(ctx, "spacePrefix", type);
    if (prefix && prefix.toLowerCase() !== word.toLowerCase()) return `${prefix} ${word}`;
  }
  return word;
}

/** Stellar brief §4.7: a star at the batch's scale; the proper names are the tone-aware `star` list. */
function drawGroupStar(ctx: Ctx, type: GroupType): string {
  const proper = () => pick(ctx, "star", type) ?? "Vega";
  const person = () => {
    if (ctx.mode === "placeholders") return `[${type.person}]`;
    return inventedPerson(ctx, type);
  };
  return drawStarOfKind(drawStarKind(ctx.scale, ctx.rng), ctx.rng, proper, { person });
}

/** §8.2: `{holy}` as drawn without a settlement context. */
function holyText(ctx: Ctx, type: GroupType, placeholders: boolean): string {
  if (placeholders) return "[holy person]";
  return ownHoly(ctx, type);
}

/** A saint where the culture names them, else a holy person by title. */
function ownHoly(ctx: Ctx, type: GroupType): string {
  const over = holyOverridden(ctx.dials, ctx.saintCulture, ctx.rng, "[holy person]", (c) => groupSaint(ctx.setting, ctx.rng, c, ctx.saintEra));
  if (over) return over.value ?? `the ${pick(ctx, "holyTitle", type)}`;
  return groupSaint(ctx.setting, ctx.rng, ctx.saintCulture, ctx.saintEra) ?? `the ${pick(ctx, "holyTitle", type)}`;
}

/** §8.2: an invented person. */
function inventedPerson(ctx: Ctx, type: GroupType): string | undefined {
  // Brief 8 follow-up: with the people dial set away from the tradition's culture, the person is one of that culture's names.
  if (ctx.dials?.people !== undefined && ctx.dials.people !== ctx.saintCulture && ctx.dials.people !== "placeholders") {
    const names = (WORLD_CULTURES.find((c) => c.id === engineCulture(peopleCultureOf(ctx.dials, ctx.saintCulture)))?.lists.name ?? []).filter((w) => !w.includes("{")).map((w) => w.split("|")[0].replace(/~$/, ""));
    if (names.length > 0) return pickOne(names, ctx.rng);
  }
  const surnames = GROUP_DATA.people.surnameTraditions.includes(ctx.people?.key ?? "general");
  const shapes = surnames ? GROUP_DATA.people.person : GROUP_DATA.people.personOther;
  const pattern = pickWeighted(shapes.map((s): [string, number] => [s.p, s.w]), ctx.rng)!;
  return renderPattern(ctx, pattern, type);
}

/** §8.4: an invented place. */
function inventedTown(ctx: Ctx, type: GroupType): string {
  const rng = ctx.rng;
  if (ctx.setting === "SF") {
    const pattern = pickWeighted(GROUP_DATA.people.sfTown.map((s): [string, number] => [s.p, s.w]), rng)!;
    return renderPattern(ctx, pattern, type) ?? "Vega";
  }
  const key = ctx.people?.key ?? "general";
  let source: string | undefined;
  if (GROUP_DATA.people.surnameTraditions.includes(key)) source = "britain";
  else {
    const cultures = tribalCultureWeights(key);
    if (cultures) source = pickWeighted(cultures, rng);
  }
  if (source) {
    const names = townPool(source);
    if (names.length > 0) {
      const town = fitFor(pickOne(names, rng), names, source);
      const guard = personGuard(ctx.dials, ctx.saintCulture, ctx.saintEra);
      const mended = guard?.fix ? guard.fix(town) : town;
      if (mended !== undefined) return mended;
    }
  }
  return `${pick(ctx, "townPrefix", type)}${pick(ctx, "townSuffix", type)}`;
}

// ── Shared with other modules (Bynames brief: reuse, don't copy) ────────────

/** A context for drawing outside a group batch: no flavour, invented people, tone Any. */
const sharedCtxs = new Map<string, { ctx: Ctx; type: GroupType }>();
function sharedCtx(setting: GroupSetting, rng: () => number, scale: ScaleChoice = "any"): { ctx: Ctx; type: GroupType } {
  const cacheKey = `${setting}|${scale}`;
  let found = sharedCtxs.get(cacheKey);
  if (!found) {
    const family = GROUP_FAMILIES[0];
    const ctx: Ctx = { rng, setting, family, vocab: undefined, people: undefined, mode: "invented", form: "any", block: new Set(), pools: new Map(), tone: "any", drawn: new Set(), scale, saintCulture: "general", saintEra: "MD" };
    found = { ctx, type: family.types[0] };
    sharedCtxs.set(cacheKey, found);
  }
  found.ctx.rng = rng;
  return found;
}

/** One of several sources' settlement names, chosen by a text already drawn: it takes nothing from a batch's stream. */
export function ownTown(sources: readonly string[], seedText: string, catalogue?: BiomeCatalogue, avoid?: ((text: string) => boolean) & { fix?: (text: string) => string | undefined }): string {
  const hash = hashText(seedText);
  const source = sources[hash % sources.length];
  const names = townPool(source, catalogue);
  const start = Math.floor(hash / sources.length) % names.length;
  // Brief 8 (M4 close): the next town along that the dials allow (the first one, where none is kept out).
  let picked = names[start];
  let mended: string | undefined;
  if (avoid) for (let i = 0; i < names.length; i++) { const t = names[(start + i) % names.length]; const fitted = fitFor(t, names, source); const m = avoid.fix ? avoid.fix(fitted) : avoid(fitted) ? undefined : fitted; if (m !== undefined) { picked = t; mended = m; break; } }
  return (mended ?? fitFor(picked, names, source)).replace(/^The /, "");
}

/** §8.4: an invented place: a pool for a world culture or "britain", else a land compound; SF patterns in SF. */
export function groupTown(setting: GroupSetting, source: string | undefined, rng: () => number, catalogue?: BiomeCatalogue, alone = false): string {
  const { ctx, type } = sharedCtx(setting, rng);
  if (setting !== "SF" && source) {
    const names = townPool(source, catalogue);
    // Brief 6d fixes §3: a phrase settlement name that stands as a whole name has no fault; it is replaced only where it goes inside another name.
    if (names.length > 0) {
      const picked = pickOne(names, rng);
      return alone && !foreignGod(picked, source) ? picked : fitFor(picked, names, source);
    }
  }
  if (setting !== "SF") return `${pickWeighted(pool(ctx, "townPrefix", type), rng)}${pickWeighted(pool(ctx, "townSuffix", type), rng)}`;
  return inventedTown(ctx, type);
}

/** Companies brief §9.2: a commodity coast ("Silver Coast", in sci-fi "Iron Belt"), for realms' company-states. */
export function groupCommRegion(setting: GroupSetting, rng: () => number): string | undefined {
  const { ctx, type } = sharedCtx(setting, rng);
  return token(ctx, "commRegion", type)?.text;
}

/** A group list's words here, weighted (setting tags and `sx` applied). */
export function groupListWords(name: string, setting: GroupSetting, scale: ScaleChoice = "any"): [string, number][] {
  const { ctx, type } = sharedCtx(setting, Math.random, scale);
  return pool(ctx, name, type);
}

/** Stellar brief §4.7: a star name at a scale, for every module that draws a `{star}`. `person` is
 * the module's own person token (for "‹person›'s Star"). */
export function groupStar(setting: GroupSetting, scale: ScaleChoice, rng: () => number, opts?: DrawStarOptions): string {
  const { ctx, type } = sharedCtx(setting, rng, scale);
  const proper = () => pickWeighted(pool(ctx, "star", type), rng) ?? "Vega";
  return drawStarOfKind(drawStarKind(scale, rng), rng, proper, opts);
}

/** Stellar brief §4.7: a star for another module, honouring its people setting for "‹person›'s Star". */
export function groupStarIn(scale: ScaleChoice, mode: GroupPeople, rng: () => number): string {
  return groupStar("SF", scale, rng, { person: () => (mode === "placeholders" ? "[person]" : groupPerson("SF", false, rng)) });
}

/** Stellar brief §3.2: a prefix for a space-land word at a scale, redrawn up to 5 times if it would
 * repeat the word, else dropped; the bare word comes back when there is none. */
export function groupSpacePrefix(word: string, rng: () => number, scale: ScaleChoice = "any"): string {
  const prefixes = groupListWords("spacePrefix", "SF", scale);
  for (let i = 0; i < 5; i++) {
    const prefix = pickWeighted(prefixes, rng);
    if (prefix && prefix.toLowerCase() !== word.toLowerCase()) return `${prefix} ${word}`;
  }
  return word;
}

/** Stellar brief §3.4: a space-land word with its prefix (30%), at a scale, never repeating itself. */
export function groupSpaceLand(setting: GroupSetting, scale: ScaleChoice, rng: () => number, prefixed = true): string | undefined {
  const { ctx, type } = sharedCtx(setting, rng, scale);
  const w = pickWeighted(pool(ctx, "spaceLand", type), rng);
  if (w === undefined) return undefined;
  return prefixed && rng() < 0.3 ? spacePrefixed(ctx, type, w) : w;
}

/** §5.4: a land word, sometimes with a prefix ("Western Hills", "Red Marches"), unless it holds one already. */
export function prefixedLand(word: string, setting: GroupSetting, rng: () => number): string {
  const { ctx, type } = sharedCtx(setting, rng);
  const holds = word.includes(" ") || GROUP_DATA.lists.land.some((e) => e.w === word && e.noPrefix);
  if (holds || rng() >= 0.3) return word;
  const prefix = rng() < 0.5 ? pickWeighted(pool(ctx, "landPrefix", type), rng) : pickWeighted(pool(ctx, "colour", type), rng);
  return `${prefix} ${word}`;
}

/** §8.2: an invented person: surname forms only where the culture has surnames; "the {flavourAnimal}"
 * from the given animals (beast and bird without them). */
export function groupPerson(setting: GroupSetting, surnames: boolean, rng: () => number, animals?: string[]): string | undefined {
  const { ctx, type } = sharedCtx(setting, rng);
  const shapes = surnames ? GROUP_DATA.people.person : GROUP_DATA.people.personOther;
  let pattern = pickWeighted(shapes.map((s): [string, number] => [s.p, s.w]), rng)!;
  if (animals && animals.length > 0) pattern = pattern.replace("{flavourAnimal}", pickOne(animals, rng));
  return renderPattern(ctx, pattern, type);
}

/** §8.2: an invented holy person who is a saint: Saint {n}, or the Blessed {n} in sci-fi. Brief §16: from the culture's own list, and none where saintEras gives it none. */
export function groupSaint(setting: GroupSetting, rng: () => number, culture: string, era: string): string | undefined {
  const saint = drawSaint(culture, era, rng);
  return saint === undefined ? undefined : saintSaid(setting, saint);
}
const saintSaid = (setting: GroupSetting, saint: string) => (setting === "SF" ? `the Blessed ${saint}` : `Saint ${saint}`);

/** §11.6: initials of a formal name for the same type. */
function initialsToken(ctx: Ctx, type: GroupType): Piece | undefined {
  const formal = type.shapes.filter((s) => s.f === "F" && !s.p.includes("{initials}") && shapeWeight(ctx, s) > 0);
  for (let i = 0; i < 20 && formal.length > 0; i++) {
    const shape = pickWeighted(formal.map((s): [GroupShape, number] => [s, shapeWeight(ctx, s)]), ctx.rng)!;
    const text = renderPattern(ctx, shape.p, type, shape);
    if (!text || text.includes("[")) continue;
    const letters = initialsOf(capitalise(text, true));
    if (letters.length < 3 || letters.length > 5) continue;
    if (BLOCKED_INITIALS.has(letters) || ctx.block.has(norm(letters)) || BANNED.some((re) => re.test(letters))) continue;
    return { text: letters, plural: false };
  }
  return undefined;
}

/** A shape's weight here (§3.3, §8.3, §9). */
function shapeWeight(ctx: Ctx, shape: GroupShape): number {
  if (!inSetting(shape.s, ctx.setting)) return 0;
  if (noPresentDay(ctx.setting) && !steamShape(shape.p)) return 0;
  if (shape.sty && !(ctx.style && shape.sty.includes(ctx.style))) return 0;
  // §17: a sensitive culture's mystic orders draw no holy person, and no family of its names one where it has no saint.
  if (/\{holy[}:]/.test(shape.p) && (noHolyPeople(ctx) || (!!sensitiveParent(ctx.saintCulture) && !saintsAllowed(sensitiveParent(ctx.saintCulture), ctx.saintEra)))) return 0;
  if (shape.deity && !deityShapeAllowed(ctx, shape)) return 0;
  // §8.3: invented surnames and houses only with General, Celtic and Germanic.
  if (ctx.mode === "invented" && /\{(surname|house)\}/.test(shape.p) && !GROUP_DATA.people.surnameTraditions.includes(ctx.people?.key ?? "general")) {
    return 0;
  }
  const trad = ctx.vocab ? GROUP_DATA.traditions.shapeMultipliers[ctx.vocab.key]?.[shape.p] ?? 1 : 1;
  // Tone brief §2.4: the shape factor; tone Any multiplies by nothing.
  const tone = ctx.tone === "any" ? 1 : toneFactor(shapeTones(shape), ctx.tone);
  const commodity = ctx.commodity ? commodityFactor(ctx, shape) : 1;
  return shape.w * settingFactor(shape.sx, ctx.setting) * trad * tone * commodity;
}

/** Whether a setting is a fantastic world (science fiction's code holds both of its worlds, and reads as plain). */
export const settingIsFantastic = (setting: GroupSetting): boolean => setting === "FH" || setting === "MF" || setting === "SP" || setting === "DP" || setting === "CP" || setting === "PA";

/** Deities brief §10.3: never the sensitive traditions; holy orders of christian traditions only when fantastic. */
function deityShapeAllowed(ctx: Ctx, shape: GroupShape): boolean {
  const hooks = deityHooks();
  if (!hooks) return false;
  const tradition = ctx.people?.key ?? "general";
  if (hooks.sensitiveTraditions.includes(sensitiveParent(tradition) ?? tradition)) return false;
  if (ctx.context && !ctx.context.deity) return false;
  const fantastic = settingIsFantastic(ctx.setting);
  if (shape.p.startsWith("{holyMembers}") && hooks.christianTraditions.includes(tradition) && !fantastic) return false;
  return true;
}

/** A shape's tokens, with pattern tokens ({mineLandPlace}) opened up. */
function deepTokens(pattern: string): string[] {
  return [...pattern.matchAll(/\{([^}]+)\}/g)].flatMap((m) =>
    m[1].split(":")[0].split("/").flatMap((name) => [name, ...(GROUP_DATA.patterns[name] ?? []).flatMap((p) => deepTokens(p.p))]),
  );
}

/** Companies brief §5.3: ×4 for a shape that names goods; 0 when a goods list has none of the commodity's words here. */
function commodityFactor(ctx: Ctx, shape: GroupShape): number {
  const cache = (ctx.commodityFactors ??= new Map<string, number>());
  const found = cache.get(shape.p);
  if (found !== undefined) return found;
  const lists = new Set(deepTokens(shape.p).filter((t) => GOODS_LISTS.includes(t)));
  let factor = lists.size > 0 ? 4 : 1;
  const own = new Set(ctx.commodity!.words.filter((e) => inSetting(e.s, ctx.setting)).map((e) => e.w));
  for (const list of lists) {
    if (list === "goods") continue;
    if (!GROUP_DATA.lists[list].some((e) => inSetting(e.s, ctx.setting, list) && own.has(e.w))) factor = 0;
  }
  cache.set(shape.p, factor);
  return factor;
}

/** §10: shapes for the chosen form, falling back to all of them when the form has none. */
function byForm(ctx: Ctx, shapes: GroupShape[]): [GroupShape, number][] {
  const live = shapes.map((s): [GroupShape, number] => [s, shapeWeight(ctx, s)]).filter(([, w]) => w > 0);
  const wanted = ctx.form === "formal" ? ["F", "B"] : ctx.form === "everyday" ? ["E", "B"] : ["F", "E", "B"];
  const matching = live.filter(([s]) => wanted.includes(s.f));
  return matching.length > 0 ? matching : live;
}

/** The plain shapes for a type, with tradition extras (§9). */
function plainShapes(ctx: Ctx, type: GroupType): GroupShape[] {
  const extra = ctx.vocab ? GROUP_DATA.traditions.extraShapes[ctx.vocab.key]?.[type.key] ?? [] : [];
  return [...type.shapes, ...extra];
}

function frontShapes(type: GroupType): GroupShape[] {
  const front = GROUP_DATA.fronts[type.front ?? ""];
  if (!front) return [];
  return [...front.shapes, ...(front.typeShapes?.[type.key] ?? [])];
}

/** §6.5: an adventuring company draws from borrowed shapes by share. */
function companySource(ctx: Ctx, type: GroupType): { shapes: GroupShape[]; listType: GroupType } {
  const share = pickWeighted((type.borrow ?? []).map((b): [typeof b, number] => [b, b.share]), ctx.rng);
  if (!share || share.own) return { shapes: type.shapes, listType: type };
  const family = (key: string) => GROUP_FAMILIES.flatMap((f) => f.types).find((t) => t.key === key)!;
  const source = family(share.types![0]);
  const shapes = source.shapes.filter((s) => !share.form || s.f === share.form);
  for (const extra of share.andTypes ?? []) shapes.push(...family(extra).shapes);
  return { shapes, listType: source };
}

/** One name for a type, or undefined when this draw fails (§4). */
function drawName(ctx: Ctx, type: GroupType, front: boolean): GroupName | undefined {
  return drawDetailed(ctx, type, front)?.name;
}

interface Detailed {
  name: GroupName;
  shape: GroupShape;
  listType: GroupType;
  record: Drawn[];
}

function drawDetailed(ctx: Ctx, type: GroupType, front: boolean): Detailed | undefined {
  let shapes: GroupShape[];
  let listType = type;
  if (front) shapes = frontShapes(type);
  else if (type.borrow) ({ shapes, listType } = companySource(ctx, type));
  else shapes = plainShapes(ctx, type);
  let choices = byForm(ctx, shapes);
  // Style tables brief §2: in high fantasy, space opera and science fiction 60% of names take the style's own shapes and 40% the type's own (no draw is made where the type has none, or in any other setting).
  let route: string | undefined;
  if (ctx.style && !front && ctx.tone === "plain") {
    // A style's own shapes are grand, grim, light or strange; a plain tone draws the type's own.
    choices = withoutStyle(choices, (x) => x, ctx.where!);
  } else if (ctx.style && !front) {
    const routed = rollStyle(choices, (s) => s, { ...ctx.where!, culture: ctx.people?.key ?? "general" }, ctx.rng);
    route = routed.route;
    choices = routed.list;
  }
  const shape = pickWeighted(choices, ctx.rng);
  if (!shape) return undefined;
  const drawn = renderShape(ctx, type, listType, shape, front, {});
  if (drawn && route === "style") markStyled(drawn.name);
  return drawn;
}

/** Renders one shape as a name, with series hooks (Tone brief §3). */
function renderShape(ctx: Ctx, type: GroupType, listType: GroupType, shape: GroupShape, front: boolean, hooks: SeriesHooks): Detailed | undefined {
  ctx.drawn = new Set();
  const record: Drawn[] = [];
  // Borrowed shapes keep their own lists; the person label stays the company's.
  const raw = renderPattern(ctx, shape.p, { ...listType, person: type.person }, shape, { ...hooks, record });
  if (!raw) return undefined;
  if (shape.p === "{brandStart}{brandEnd}" && raw.length < 5) return undefined;
  const formal = shape.f === "F" || (shape.f === "B" && ctx.form !== "everyday");
  const text = capitalise(raw.replace(/\s+/g, " ").trim(), shape.f === "F");
  if (!acceptable(ctx, text, formal)) return undefined;
  const tones = new Set<GroupTone>([...shapeTones(shape), ...ctx.drawn]);
  return {
    name: { text, family: ctx.family.key, type: type.key, shape: shape.p, front, form: shape.f, tones: GROUP_TONES.filter((t) => tones.has(t)) },
    shape,
    listType,
    record,
  };
}

const noHolyPeople = (ctx: Ctx): boolean => ctx.family.key === "mystic" && !!sensitiveParent(ctx.saintCulture);

/** §11.2, §11.5 and §12: length, repetition and safeguards. */
function acceptable(ctx: Ctx, text: string, formal: boolean): boolean {
  const words = text.split(" ").filter((w) => w && w !== "&");
  const counted = words.filter((w, i) => !(i === 0 && w === "the") && !SMALL.has(w.toLowerCase()));
  if (counted.length > (formal ? 8 : 5)) return false;
  if (repeatsContent(counted)) return false;
  const n = norm(text);
  if (ctx.block.has(n)) return false;
  if (BANNED.some((re) => re.test(text))) return false;
  if (ctx.setting === "SF" && hasSpaceBlock(text)) return false;
  if (breaksGroupColourRule(text)) return false;
  if (ctx.dials ? breaksDialRules(text, ctx.saintCulture, ctx.saintEra, ctx.dials) : breaksSaintsOrStones(text, ctx.saintCulture, ctx.saintEra)) return false;
  // §17: nor a prophet or any sacred word, with neither Andean exception.
  if (noHolyPeople(ctx) && SACRED_WORDS.test(text)) return false;
  return true;
}

/** §11.5: a content word twice (ignoring a final s), or two colours or two numbers; placeholders
 * and compounds' parts are checked word by word. */
export function repeatsContent(counted: string[]): boolean {
  const content = counted.filter((w) => !w.startsWith("[")).flatMap((w) => w.split(/[-–]/));
  const seen = new Set<string>();
  let colours = 0;
  let numbers = 0;
  for (const raw of content) {
    const bare = raw.replace(/'s?$/, "").replace(/[(),.]/g, "");
    if (!bare) continue;
    const key = bare.toLowerCase().replace(/s$/, "");
    if (seen.has(key)) return true;
    seen.add(key);
    if (COLOUR_WORDS.has(bare)) colours++;
    if (NUMBER_WORDS.has(bare) || /^\d+(st|nd|rd|th)$/.test(bare)) numbers++;
  }
  return colours > 1 || numbers > 1;
}

/** §4: one name, with the failure rules; undefined after 40 failed draws. */
function oneName(ctx: Ctx, options: Required<Pick<GroupOptions, "front">>, chosen: GroupType | undefined, types: [GroupType, number][]): GroupName | undefined {
  const drawType = () => chosen ?? pickWeighted(types, ctx.rng);
  let type = drawType();
  const vocab = ctx.vocab;
  for (let round = 0; round < 2 && type; round++) {
    for (let i = 0; i < 20; i++) {
      const frontable = canFront(type);
      const front = frontable && (options.front === "hide" || (options.front === "may" && ctx.rng() < 0.25));
      const name = drawName(ctx, type, front);
      if (name) {
        ctx.vocab = vocab;
        return name;
      }
    }
    // After 20 failures: redraw the type, or with a chosen type retry with General flavour.
    if (chosen) {
      ctx.vocab = undefined;
      ctx.pools.clear();
    } else type = drawType();
  }
  if (ctx.vocab !== vocab) {
    ctx.vocab = vocab;
    ctx.pools.clear();
  }
  return undefined;
}

// ── Series (Tone brief §3) ──────────────────────────────────────────────────

const COUNTERS = new Set(["ordinal", "ordinalWord", "greek"]);
// Companies brief §4.7: the trade family's composite territories count as owners.
const OWNERS = new Set(["town", "surname", "house", "brandRoot", "star", "commRegion", "sfRegion"]);
/** Companies brief §6: the trade family's anchor order after a shape's own `sa`. */
const TRADE_ANCHORS = ["commRegion", "compass", "sfRegion", "town", "surname", "house", "brandRoot"];
const NEVER_ANCHORS = new Set(["person", "holy", "initials"]);
/** Owner tokens that render as placeholders in placeholder mode. */
const PLACEHOLDER_TOKENS = new Set(["person", "holy", "town", "surname", "house"]);

export type TokenKind = "counter" | "owner" | "list" | "never";
const kindOf = (name: string): TokenKind =>
  COUNTERS.has(name) ? "counter" : OWNERS.has(name) ? "owner" : NEVER_ANCHORS.has(name) ? "never" : "list";

/** Tone brief §3.2: a token's kind in a series (counter, owner, list, or never an anchor). */
export const seriesTokenKind = (name: string): TokenKind => kindOf(name);

/** §3.4: the gap to the next counter value: +1 (50%), +2 (25%), +3 to +6 (25%). */
export function counterGap(rng: () => number): number {
  const r = rng();
  if (r < 0.5) return 1;
  if (r < 0.75) return 2;
  return 3 + Math.floor(rng() * 4);
}

/** §3.4: the counter's values, from its first, as pieces. */
function* counterValues(ctx: Ctx, name: string, first: Piece): Generator<{ piece: Piece; order: number }> {
  if (name === "ordinal") {
    let n = parseInt(first.text, 10);
    while (n <= 99) {
      yield { piece: { text: ordinalText(n), plural: false }, order: n };
      n += counterGap(ctx.rng);
    }
    return;
  }
  const words = [...new Set(GROUP_DATA.lists[name].map((e) => e.w))];
  let i = words.indexOf(first.text);
  if (i < 0) return;
  while (i < words.length) {
    yield { piece: { text: words[i], plural: false }, order: i };
    i += counterGap(ctx.rng);
  }
}

/**
 * §3: one related set. The first shape is drawn as usual; a counter counts upwards with every
 * other token locked; otherwise the anchor is held while the rest vary, then other shapes with the
 * anchor's token top the set up.
 */
function generateSeries(
  ctx: Ctx,
  type: GroupType,
  frontChoice: GroupFront,
  count: number,
  toneChoice: GroupToneChoice,
): { names: GroupName[]; seriesTone: GroupToneChoice } {
  const placeholders = ctx.mode === "placeholders";
  const varies = (d: Drawn) => !(placeholders && PLACEHOLDER_TOKENS.has(d.name));
  const hideFirst = frontChoice === "hide" && canFront(type);
  // §3.3 step 3: draw the first shape, redrawing one where nothing could vary.
  let first: Detailed | undefined;
  for (let i = 0; i < 40 && !first; i++) {
    const d = drawDetailed(ctx, type, hideFirst);
    if (!d) continue;
    if (!d.record.some((r) => kindOf(r.name) === "counter") && !d.record.some(varies)) continue;
    first = d;
  }
  if (!first) return { names: [], seriesTone: toneChoice };
  // §3.3 step 2: with tone Any, the first shape's first tone (in tone order) holds for the series.
  const seriesTone: GroupToneChoice = toneChoice !== "any" ? toneChoice : shapeTones(first.shape)[0] ?? "any";
  ctx.tone = seriesTone;

  const names: GroupName[] = [];
  const seen = new Set<string>();
  const add = (d: Detailed | undefined, info: GroupSeriesInfo): boolean => {
    if (!d) return false;
    const key = d.name.text.toLowerCase();
    if (seen.has(key)) return false;
    seen.add(key);
    names.push({ ...d.name, series: info });
    return true;
  };
  const rec = first.record;
  const counterAt = rec.findIndex((r) => kindOf(r.name) === "counter");

  // §3.4: a counter counts upwards; every other token keeps its first value.
  if (counterAt >= 0) {
    const info: GroupSeriesInfo = { anchor: null, value: null, counter: rec[counterAt].name };
    const locked = new Map(rec.map((r, i) => [i, r] as const));
    for (const { piece } of counterValues(ctx, rec[counterAt].name, rec[counterAt].piece)) {
      if (names.length >= count) break;
      locked.set(counterAt, { name: rec[counterAt].name, piece });
      add(renderShape(ctx, type, first.listType, first.shape, first.name.front, { byIndex: new Map(locked) }), info);
    }
    return { names, seriesTone };
  }

  // §3.3 step 4: the anchor.
  const isPlaceholder = (d: Drawn) => placeholders && PLACEHOLDER_TOKENS.has(d.name);
  let anchorAt = -1;
  const sa = first.shape.sa;
  if (sa) anchorAt = rec.findIndex((r) => r.name === sa && !isPlaceholder(r));
  const trade = ctx.family.key === "trade";
  for (const name of trade ? TRADE_ANCHORS : []) {
    if (anchorAt >= 0) break;
    anchorAt = rec.findIndex((r) => r.name === name && !isPlaceholder(r));
  }
  if (anchorAt < 0) anchorAt = rec.findIndex((r) => kindOf(r.name) === "owner" && !isPlaceholder(r));
  const listAt = rec.map((r, i) => (kindOf(r.name) === "list" ? i : -1)).filter((i) => i >= 0);
  if (anchorAt < 0 && listAt.length >= 2) anchorAt = listAt[0];
  const anchor = anchorAt >= 0 ? rec[anchorAt] : undefined;
  const info: GroupSeriesInfo = { anchor: anchor?.name ?? null, value: anchor?.piece.text ?? null, counter: null };

  // §3.5 step 1: the locked shape, the anchor held (or, with no anchor, everything but its one list token).
  const hold = new Map<number, Drawn>();
  if (anchor) hold.set(anchorAt, anchor);
  else if (listAt.length === 1) rec.forEach((r, i) => i !== listAt[0] && hold.set(i, r));
  add(first, info);
  const fill = (draw: () => Detailed | undefined) => {
    for (let idle = 0; idle < 20 && names.length < count; ) idle = add(draw(), info) ? 0 : idle + 1;
  };
  const hasToken = (sh: GroupShape) => !!anchor && [...sh.p.matchAll(/\{([^}]+)\}/g)].some((m) => m[1].split(":")[0].split("/").includes(anchor.name));

  // Companies brief §6: sister companies. The anchor is held while the shape is drawn from every
  // trade shape with the anchor's token, whatever its type; the picked type's shapes count ×3.
  if (trade && anchor) {
    const sisters: [{ shape: GroupShape; type: GroupType }, number][] = [];
    for (const t of typesInSetting(ctx.family, ctx.setting)) {
      for (const sh of plainShapes(ctx, t)) {
        const w = hasToken(sh) ? shapeWeight(ctx, sh) * (t.key === type.key ? 3 : 1) : 0;
        if (w > 0) sisters.push([{ shape: sh, type: t }, w]);
      }
    }
    const wanted = ctx.form === "formal" ? ["F", "B"] : ctx.form === "everyday" ? ["E", "B"] : ["F", "E", "B"];
    const matching = sisters.filter(([x]) => wanted.includes(x.shape.f));
    const pool = matching.length > 0 ? matching : sisters;
    if (pool.length > 0) {
      fill(() => {
        const { shape, type: from } = pickWeighted(pool, ctx.rng)!;
        return renderShape(ctx, from, from, shape, false, { byName: anchor });
      });
      return { names, seriesTone };
    }
  }
  fill(() => renderShape(ctx, type, first.listType, first.shape, first.name.front, { byIndex: hold }));
  if (!anchor || names.length >= count) return { names, seriesTone };

  // §3.5 step 2: top up from the type's other shapes (and front shapes when fronts may show) with the anchor's token.
  const plain = plainShapes(ctx, type).filter((sh) => sh.p !== first.shape.p && hasToken(sh));
  const fronts = frontChoice !== "say" && canFront(type) ? frontShapes(type).filter((sh) => sh.p !== first.shape.p && hasToken(sh)) : [];
  const pool = byForm(ctx, [...plain, ...fronts]);
  if (pool.length === 0) return { names, seriesTone };
  const frontSet = new Set(fronts);
  fill(() => {
    const shape = pickWeighted(pool, ctx.rng)!;
    return renderShape(ctx, type, type, shape, frontSet.has(shape), { byName: anchor });
  });
  return { names, seriesTone };
}

/** Brief 6d fixes §3: the finished batch, its grammar mended. The batch is drawn first, unmended, so that mending moves no draw, no acceptance check and no other name. */
export function generateGroupNames(options: GroupOptions): GroupBatch {
  return mendBatch(generateGroupNamesUnmended(withoutFantasy(options)));
}

/** §4: a batch of unique names. */
function generateGroupNamesUnmended(options: GroupOptions): GroupBatch {
  const batch = generateGroupNamesInner(options);
  // 5d §14.1 item 6: a core culture's guilds take their own form in English; English livery forms are for English only, and none is all but a real company's name.
  const culture = options.culture ?? (options.tradition && GROUP_OWN_TRADITIONS.includes(options.tradition) ? options.tradition : undefined);
  if (!culture || culture === "general" || !contentKey(culture)) return batch;
  const asKey = culture === "norman-british" || culture === "anglo-saxon" ? "english" : culture;
  const seen = new Set(batch.names.map((n) => n.text.toLowerCase()));
  return {
    ...batch,
    names: batch.names.map((n) => {
      const text = guildForm(n.text, asKey);
      if (text === n.text || seen.has(text.toLowerCase())) return n;
      seen.add(text.toLowerCase());
      return { ...n, text };
    }),
  };
}

function generateGroupNamesInner(asked: GroupOptions): GroupBatch {
  const options = withoutFantasy(asked);
  // §: supernatural courts are fantasy by nature: a culture closed to fantasy isn't offered them, and a stored preset gives none.
  if (options.family === "supernatural" && [options.culture, options.tradition].some(fantasyClosed)) {
    return { names: [], seed: (options.seed ?? 0) >>> 0, notices: ["Supernatural courts and hosts aren't offered for this culture."] };
  }
  const batch = generateGroupNamesCore(options);
  // Northern Europe brief 5c: a core culture's own frames take their share of the names (the filler path applies them inside, on the placeholders run).
  // A stored `celtic` or `germanic` tradition keeps its old draw; the eight new traditions, and a culture picked in the sentence, add the frames.
  if (options.signature === false || fillModeOf(options.people) || options.series || options.context || options.type) return batch;
  const culture = options.culture ?? (options.tradition && GROUP_OWN_TRADITIONS.includes(options.tradition) ? options.tradition : undefined);
  const family = findFamily(options.family);
  if (!culture || !family || !contentKey(culture)) return batch;
  const guards = options.safeguards ?? { block: GROUP_DATA.safeguards.block, flag: GROUP_DATA.safeguards.flag, flagListBlocks: GROUP_DATA.safeguards.flagListBlocks };
  const block = new Set([...guards.block, ...(guards.flagListBlocks ? guards.flag : [])].map(norm));
  const bare = family.key === "mystic" && !!sensitiveParent(culture);
  const ok = (text: string) => !(bare && (SACRED_WORDS.test(text) || SAINT_WORDING.test(text))) && !breaksSaintsOrStones(text, culture, options.genre ?? "fantasy") && !block.has(norm(text)) && !breaksGroupColourRule(text) && (options.people !== "invented" || noBracket(text));
  // 5d §14.1: the words are drawn to fit the setting's eras and to be fantastic only where it is (a supernatural court always is).
  const genre = options.genre ?? "fantasy";
  // A supernatural court is fantasy whatever the world, so it takes every fantastic word.
  const ctx = { eras: GENRE_ERAS[genre], fantastic: family.section === "supernaturalCourts" || genre === "steam" || ((options.fantastic ?? false) && genre !== "scifi"), anyStyle: family.section === "supernaturalCourts" };
  // Style tables brief: a culture frame that would repeat a high-fantasy style word beyond one name in ten is not taken (the batch's own names are counted first).
  const spread = new WordSpread(batch.names.length, settingWhere(groupSetting(genre, (options.fantastic ?? false)), options.fantastic));
  for (const n of batch.names) spread.take(n.text);
  return { ...batch, names: applySignature(batch.names, family.section, culture, batch.seed, { allowed: (text) => ok(text) && spread.take(text), ctx }) };
}

function generateGroupNamesCore(options: GroupOptions): GroupBatch {
  // Shared tables brief §6: `real` and `generated` run as placeholders, then the filler names people.
  const fillMode = fillModeOf(options.people);
  if (fillMode) return fillPeopleBatch(generateGroupNamesUnmended({ ...options, people: "placeholders" }), fillMode, { culture: options.tradition === "english" ? "norman-british" : options.tradition, era: options.genre, series: options.series, settlementPlaces: true, saintCulture: options.culture ?? options.tradition, noSacred: options.family === "mystic" && !!sensitiveParent(options.culture ?? options.tradition), ...(options.dials ? { dials: options.dials } : {}) });
  const family = findFamily(options.family);
  if (!family) throw new Error(`Unknown family “${options.family}”.`);
  if (options.series && !options.type) throw new Error("Series needs a type.");
  const seed = options.seed !== undefined && Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
  const genre = options.genre ?? "fantasy";
  const setting = groupSetting(genre, (options.fantastic ?? false));
  const notices: string[] = [];
  const available = typesInSetting(family, setting);
  if (available.length === 0) throw new Error(`${family.label} aren't offered in ${SETTING_PHRASES[setting]}.`);
  const tradition = findTradition(options.tradition ?? "general");
  const people = isGeneral(tradition) ? undefined : tradition;
  // §9.8: South Asian trade uses General vocabulary.
  const vocab = people && !(people.key === "southAsian" && family.key === "trade") ? people : undefined;
  const guards = options.safeguards ?? { block: GROUP_DATA.safeguards.block, flag: GROUP_DATA.safeguards.flag, flagListBlocks: GROUP_DATA.safeguards.flagListBlocks };
  const block = new Set([...guards.block, ...(guards.flagListBlocks ? guards.flag : [])].map(norm));
  const where = settingWhere(setting, options.fantastic);
  const ctx: Ctx = {
    rng: mulberry32(seed),
    setting,
    family,
    vocab,
    people,
    mode: options.people ?? "placeholders",
    form: options.form ?? "any",
    block,
    pools: new Map(),
    tone: options.tone ?? "any",
    drawn: new Set(),
    context: options.context,
    scale: setting === "SF" ? options.scale ?? "any" : "any",
    catalogue: options.catalogue,
    saintCulture: options.culture ?? options.tradition ?? "general",
    saintEra: genre,
    ...(options.dials ? { dials: options.dials } : {}),
    where,
    style: options.style === false ? undefined : styleFor(where.era, where.fantastic),
  };
  const chosen = options.type ? available.find((t) => t.key === options.type) : undefined;
  if (options.type && !chosen) {
    notices.push(`“${options.type}” isn't available in ${SETTING_PHRASES[setting]}; using any type.`);
  }
  // Companies brief §5: a commodity counts for the trade family, with type Any or a type that deals in goods.
  const wantsCommodity = options.commodity && options.commodity !== "any" && family.key === "trade" && (!chosen || chosen.commodity);
  if (wantsCommodity) {
    const commodity = findCommodity(options.commodity!);
    if (commodity && commodity.settings.includes(setting)) ctx.commodity = commodity;
    else notices.push(`Commodity “${options.commodity}” isn't available here.`);
  }
  const front = options.front ?? "say";
  // §10: hiding with type Any draws only front-capable types.
  const typeWeight = (t: GroupType) => t.weight * (vocab ? GROUP_DATA.traditions.typeMultipliers[vocab.key]?.[t.key] ?? 1 : 1);
  let candidates = available.filter((t) => front !== "hide" || canFront(t));
  if (candidates.length === 0) candidates = available;
  // Companies brief §5.3 step 4: with a commodity, Any draws only the types that deal in goods.
  if (ctx.commodity) candidates = candidates.filter((t) => t.commodity);
  const resourceBoost = ctx.commodity && RESOURCE_COMMODITIES.has(ctx.commodity.key) ? 3 : 1;
  const types = candidates.map((t): [GroupType, number] => [t, typeWeight(t) * (t.key === "resource" ? resourceBoost : 1)]);

  const count = Math.max(0, Math.floor(options.count));
  if (options.series && chosen) {
    const series = generateSeries(ctx, chosen, front, count, options.tone ?? "any");
    if (series.names.length < count) notices.push(`Only ${series.names.length} names could be generated.`);
    return { names: series.names, seed, notices, seriesTone: series.seriesTone };
  }
  const seen = new Set<string>();
  const spread = new WordSpread(count, where);
  const names: GroupName[] = [];
  for (let attempt = 0; attempt < count * 50 && names.length < count; attempt++) {
    const name = oneName(ctx, { front }, chosen, types);
    if (!name) continue;
    const key = name.text.toLowerCase();
    if (seen.has(key) || !spread.take(name.text)) continue;
    seen.add(key);
    names.push(name);
  }
  if (names.length < count) notices.push(`Only ${names.length} names could be generated.`);
  return { names, seed, notices };
}

/** §1.2: "armies and martial orders · high or epic fantasy · Germanic & Norse", then (Tone brief §6.1) " · grim · series". */
export function groupHistoryLabel(
  family: GroupFamily,
  genre: GroupGenre,
  fantastic: Fantastic,
  tradition: string,
  tone: GroupToneChoice = "any",
  series = false,
  scale: ScaleChoice = "any",
): string {
  const t = findTradition(tradition);
  return [
    family.label,
    settingPhrase(groupSetting(genre, fantastic), fantastic),
    t && t.key !== "general" ? t.label : "General",
    ...(tone !== "any" ? [tone] : []),
    ...(series ? ["series"] : []),
    ...(genre === "scifi" && scale !== "any" ? [scaleLabel(scale).toLowerCase()] : []),
  ].join(" · ");
}

// The filler's company source (review amendment, brief §12.3): "[company]", a trade name of the state's culture and setting.
registerResolver("company", (req) => {
  try {
    const tradition = traditionForCulture(req.culture);
    return generateGroupNamesUnmended({ family: "trade", tradition, genre: fillGenre(req.era), form: "everyday", people: "invented", style: false, count: 1, seed: drawSeed(req.rng) }).names[0]?.text;
  } catch {
    return undefined;
  }
});
