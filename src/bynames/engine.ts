// Bynames and titles (Bynames brief, docs/bynames-and-titles-brief.md): epithets, titles and family
// names for twenty cultures, built from shapes and lists. Reuses the group engine's weighted draws,
// setting tags, tone factor, invented places and safeguards. No Obsidian imports.

import { type Fantastic, markStyled, rollStyle, settingWhere, styleAllows, styleFor, withoutStyle } from "../styleLayer";
import { WordSpread } from "../styleFaults";
import { withoutFantasy } from "../fantasyGate";
import { breaksSaintsOrStones, SAINT_DATA } from "../saints";
import { mendBatch } from "../grammarFix";
import "../lexiconWiring";
import { fillModeOf, fillPeopleBatch } from "../fill/batch";
import { withArticles } from "../fill";
import type { BiomeCatalogue } from "../biomes";
import { hasSpaceBlock } from "../space/safeguards";
import bynamesData from "../data/bynames.json";
import {
  type GroupGenre,
  type GroupPeople,
  type GroupSafeguards,
  type GroupSetting,
  type GroupTone,
  type GroupToneChoice,
  GROUP_TONES,
  groupListWords,
  groupStarIn,
  groupSetting,
  inSetting,
  groupTown,
  hasBannedWord,
  normForBlock,
  pickWeighted,
  prefixedLand,
  settingPhrase,
  toneFactor,
} from "../groups/engine";
import { mulberry32 } from "../markov";
import { selfPatterns, TownTurn, type SettlementContext } from "../settlement/contextShared";
import { WORLD_CULTURES } from "../world/engine";
import { cultureSet, engineCulture, lensCultureLabel } from "../lens";
import { addNorth5c, applySignature, contentKey, GENRE_ERAS, nativeForms, noBracket, NORTH_5C_CULTURES } from "../north5c";

// ── Data ────────────────────────────────────────────────────────────────────

export type BynameModule = "epithets" | "titles" | "familyNames";
export type BynameLanguage = "english" | "native" | "mixed";
export type BynameGender = "men" | "women" | "anyone";
export type BynameSource = "placeholder" | "pack" | "none";
export type BynameLength = "single" | "full";
type Sex = "male" | "female";

/** A list entry: `w` (one form), or `m`/`f` (a gender pair; null is "—"); `n` or `nm`/`nf` native. */
export interface BynameEntry {
  w?: string;
  m?: string | null;
  f?: string | null;
  n?: string;
  nm?: string | null;
  nf?: string | null;
  x?: number;
  s?: GroupSetting[];
  t?: GroupTone[];
  g?: "m" | "f";
  pos?: "after";
  /** Body-and-mind: drawn only when the tone is light or grim (§5.2, §8). */
  bm?: boolean;
  /** Culture multipliers (Steppe ×5 for steppe). */
  cx?: Record<string, number>;
}

interface Kind {
  key: string;
  menu: string;
  plural: string;
  w?: number;
  s?: GroupSetting[];
  cultures?: string[];
  t?: GroupTone[];
}

interface Shape {
  kind: string;
  p: string;
  w: number;
  join?: "the" | "of" | "bare" | "comma";
  s?: GroupSetting[];
  t?: GroupTone[];
  gate?: boolean;
  /** Style tables brief §2: the styles that draw the shape (high fantasy's own carry it). */
  sty?: string[];
}

interface Form {
  p: string;
  l: "e" | "n" | "both";
  g?: "m" | "f";
  w: number;
  t?: GroupTone[];
  sty?: string[];
}

interface BynamesData {
  cultures: { key: string; label: string; guide?: string }[];
  cultureAnimals: Record<string, string[]>;
  familyFirst: string[];
  clanBornSuffixes: string[];
  clanStyleSuffixes: string[];
  ranks: Record<string, BynameEntry[]>;
  styles: Record<string, BynameEntry[]>;
  lists: Record<string, BynameEntry[]>;
  epithets: { any: string; kinds: Kind[]; shapes: Shape[] };
  titles: { any: string; kinds: Kind[]; shapes: Shape[]; nativeOf: Record<string, string> };
  family: { any: string; kinds: Kind[]; cultures: Record<string, { w: Record<string, number>; forms: Record<string, Form[]> }> };
  safeguards: {
    block: string[];
    blockPatterns: string[];
    flag: string[];
    flagListBlocks: boolean;
    banned: string[];
    bannedEpithets: string[];
    sacred: string[];
    noGods: string[];
    casteWords: string[];
  };
}

export const BYNAMES_DATA = bynamesData as unknown as BynamesData;
/** Settlement kit §4: the patterns and words whose `{town}` is the settlement. */
const BYNAME_SELF = selfPatterns(bynamesData);

/** §4.1: the twenty cultures, General first. */
export const BYNAME_CULTURES = BYNAMES_DATA.cultures.map((c) => {
  // The world culture's guide is read when asked for: finding it builds the world data, which is not done when the plugin loads.
  return { key: c.key, label: c.label, get guide(): string { return c.guide ?? WORLD_CULTURES.find((w) => w.id === c.key)?.guide ?? ""; } };
});
/** Northern Europe brief 5c: the roster of the bynames, realms and peoples modules: those, and Welsh, Scottish, Irish, Cornish, Scandinavian and German, reading the legacy keys' tables (deities and the named things keep the twenty). */
export const BYNAME_CULTURES_5C = addNorth5c(BYNAME_CULTURES, (c) => c);

export const BYNAME_MODULE_LABELS: Record<BynameModule, string> = {
  epithets: "epithets and bynames",
  titles: "titles and honourifics",
  familyNames: "family names",
};

/** §2.2: the module's "any" phrase. */
export function moduleAny(module: BynameModule): string {
  return module === "epithets" ? BYNAMES_DATA.epithets.any : module === "titles" ? BYNAMES_DATA.titles.any : BYNAMES_DATA.family.any;
}

export function moduleKinds(module: BynameModule): Kind[] {
  return module === "epithets" ? BYNAMES_DATA.epithets.kinds : module === "titles" ? BYNAMES_DATA.titles.kinds : BYNAMES_DATA.family.kinds;
}

/** The kinds a module offers for a culture and setting, with their weights (§5.1, §6.1, §7.1). */
export function availableKinds(module: BynameModule, requested: string, setting: GroupSetting): { kind: Kind; weight: number }[] {
  const culture = engineCulture(requested);
  const kinds = moduleKinds(module).filter((k) => inSetting(k.s, setting) && (!k.cultures || k.cultures.includes(culture)));
  if (module === "familyNames") {
    const system = BYNAMES_DATA.family.cultures[culture];
    return kinds.filter((k) => system?.w[k.key]).map((kind) => ({ kind, weight: system.w[kind.key] }));
  }
  const shapes = module === "epithets" ? BYNAMES_DATA.epithets.shapes : BYNAMES_DATA.titles.shapes;
  return kinds.filter((k) => shapes.some((s) => s.kind === k.key && inSetting(s.s, setting))).map((kind) => ({ kind, weight: kind.w ?? 1 }));
}

/** §2.2: whether the language link shows (titles and family names with a culture; epithets only for Aztec). */
export function showsLanguage(module: BynameModule, culture: string): boolean {
  if (culture === "general") return false;
  return module !== "epithets" || culture === "aztec";
}

// ── Options and results ─────────────────────────────────────────────────────

/** Who a drawn name belongs to: the person, or a parent or child in a family name (§3.1). */
export type NameRole = "self" | "father" | "mother" | "child";

export interface BynameOptions {
  /** Northern Europe brief 5c: false keeps the module's own draw (the other modules that read this one for their pools). */
  signature?: boolean;
  /** Wizard retirement brief §5: the biome lookups the town pools draw from; the built-ins when absent. */
  catalogue?: BiomeCatalogue;
  module: BynameModule;
  culture?: string;
  /** A kind key of the module; undefined is Any. */
  kind?: string;
  genre?: GroupGenre;
  fantastic?: Fantastic;
  /** `false`: no style layer (a caller that wants the setting's ordinary names). */
  style?: false;
  tone?: GroupToneChoice;
  language?: BynameLanguage;
  gender?: BynameGender;
  length?: BynameLength;
  source?: BynameSource;
  /** Shared tables brief §6: `real` and `generated` name the bearer from the people tables; the default is placeholders. */
  people?: GroupPeople;
  /** §2.4: draws a name from the chosen pack, or null; only used with source "pack". */
  draw?: (role: NameRole, sex: Sex, rng: () => number) => string | null;
  /** The pack's name, for the notice when it gives nothing. */
  packName?: string;
  count: number;
  seed?: number;
  /** §11.7: merged safeguard lists; the built-in lists when absent. */
  safeguards?: GroupSafeguards;
  /** Settlement kit §4: the settlement's town and neighbours. */
  context?: SettlementContext;
  /** Settlement kit §6 step 2: only the shapes this keeps (the ruler's "… of {town}"). */
  shapeFilter?: (pattern: string) => boolean;
  /** Settlement kit §6 step 2: `{officeWord}` limited to these words where the culture has any. */
  officeWords?: string[];
}

export interface BynameResult {
  text: string;
  module: BynameModule;
  culture: string;
  kind: string;
  shape: string;
  gender: Sex;
  language: "english" | "native";
  tones: GroupTone[];
}

export interface BynameBatch {
  names: BynameResult[];
  seed: number;
  notices: string[];
}

// ── Drawing ─────────────────────────────────────────────────────────────────

interface Ctx {
  /** The era and world the style route reads (style tables brief §2). */
  where: { era: string; fantastic: Fantastic };
  /** Set when the name was drawn on the style route: the culture's frames leave it alone. */
  styled?: boolean;
  rng: () => number;
  setting: GroupSetting;
  culture: string;
  /** Northern Europe brief 5d §14.1 item 4: the Celtic nation chosen (Welsh, Scottish, Irish, Cornish): the module reads Celtic's tables, but only the forms that nation uses. */
  nation?: string;
  tone: GroupToneChoice;
  sex: Sex;
  native: boolean;
  drawn: Set<GroupTone>;
  source: BynameSource;
  draw?: BynameOptions["draw"];
  packFailed: boolean;
  /** The last rank drawn: its position and whether it came out native (§10.2, §10.4). */
  rankAfter: boolean;
  rankNative: boolean;
  /** Settlement kit §4. */
  context?: SettlementContext;
  shapeFilter?: (pattern: string) => boolean;
  officeWords?: string[];
  turn?: TownTurn;
  catalogue?: BiomeCatalogue;
}

const lightOrGrim = (tone: GroupToneChoice) => tone === "light" || tone === "grim";

/** The entry's form for this sex and language; undefined when it isn't drawn (§3, §6.2). */
export function entryForm(e: BynameEntry, sex: Sex, native: boolean): { text: string; native: boolean } | undefined {
  if (e.g && e.g !== (sex === "male" ? "m" : "f")) return undefined;
  if (native) {
    if ("nm" in e || "nf" in e) {
      // A missing gender form falls back to the shared native form; null is "—" (not drawn).
      const v = sex === "male" ? (e.nm !== undefined ? e.nm : e.n) : e.nf !== undefined ? e.nf : e.n;
      return v ? { text: v, native: true } : undefined;
    }
    if (e.n !== undefined) return { text: e.n, native: true };
  }
  if ("m" in e || "f" in e) {
    const v = sex === "male" ? e.m : e.f;
    return v ? { text: v, native: false } : undefined;
  }
  return e.w !== undefined ? { text: e.w, native: false } : undefined;
}

/** One weighted entry from a list, its tones noted; setting, gender, gating, culture and tone applied. */
function drawEntries(ctx: Ctx, entries: BynameEntry[], opts: { nativeOnly?: boolean; englishOnly?: boolean } = {}): { text: string; entry: BynameEntry; native: boolean } | undefined {
  const live: [{ text: string; entry: BynameEntry; native: boolean }, number][] = [];
  for (const e of entries) {
    if (!inSetting(e.s, ctx.setting)) continue;
    if (e.bm && !lightOrGrim(ctx.tone)) continue;
    const form = entryForm(e, ctx.sex, opts.englishOnly ? false : ctx.native || !!opts.nativeOnly);
    if (!form) continue;
    if (opts.nativeOnly && !form.native) continue;
    const w = (e.x ?? 1) * (e.cx?.[ctx.culture] ?? 1) * toneFactor(e.t ?? [], ctx.tone);
    if (w > 0) live.push([{ ...form, entry: e }, w]);
  }
  const pick = pickWeighted(live, ctx.rng);
  if (pick) for (const t of pick.entry.t ?? []) ctx.drawn.add(t);
  return pick;
}

/** 5d §14.1 item 4: Celtic's native rank forms are Irish ones: another nation draws the English forms there; its own native forms are the batch's. */
function ranksFor(ctx: Ctx): BynameEntry[] {
  const all = BYNAMES_DATA.ranks[ctx.culture] ?? [];
  if (ctx.culture !== "celtic" || !ctx.nation || ctx.nation === "irish") return all;
  return all.map(({ n: _n, nm: _nm, nf: _nf, ...rest }) => rest as BynameEntry);
}
/** 5d §14.1 item 4: the patronymic forms a Celtic nation does not use ("ap" for a Scot, "Mac" for a Welshman). Irish daughters are "Ní", not "Nic". */
function nationForm(nation: string | undefined, p: string): string | undefined {
  if (!nation) return p;
  const mac = /^(Mac|O')\{/.test(p);
  const nic = /^Nic\{/.test(p);
  const welsh = /^\{father:welsh\}|^ferch /.test(p);
  if (nation === "welsh") return mac || nic ? undefined : p;
  if (nation === "scottish") return /^O'\{/.test(p) || welsh ? undefined : p;
  if (nation === "irish") return welsh ? undefined : nic ? p.replace(/^Nic\{father\}/, "Ní {father}") : p;
  if (nation === "cornish") return mac || nic || welsh ? undefined : p;
  return p;
}

export const stripPlural = (raw: string) => raw.split("|")[0].replace(/~$/, "");

/** §4.3: the culture's animals, ×3 in `beast`. */
export function cultureAnimals(culture: string): string[] {
  if (BYNAMES_DATA.cultureAnimals[culture]) return BYNAMES_DATA.cultureAnimals[culture];
  return worldAnimals(culture);
}

/** A world culture's `animal` list (`beast` for Chinese), with `{domestic}`-style references expanded. */
export function worldAnimals(culture: string): string[] {
  const world = WORLD_CULTURES.find((c) => c.id === culture);
  if (!world) return [];
  const raw = world.lists.animal ?? world.lists.beast ?? [];
  return raw.flatMap((w) => {
    const ref = w.match(/^\{(\w+)\}$/);
    return ref ? (world.lists[ref[1]] ?? []).filter((x) => !x.includes("{")) : [w];
  }).map(stripPlural);
}

/** The culture's own land words (world `land` lists), for `epPlaceLand` (§5.2). */
export function cultureLand(culture: string): string[] {
  const world = WORLD_CULTURES.find((c) => c.id === culture);
  return (world?.lists.land ?? []).filter((w) => !w.includes("{")).map(stripPlural);
}

/** §11.4: the deity and saint names each no-gods culture's places may draw on. */
// Built when first read: it reads the world cultures' lists, which are not built when the plugin loads.
let holyNames: Map<string, RegExp> | undefined;
const HOLY_NAMES = { get: (key: string): RegExp | undefined => (holyNames ??= buildHolyNames()).get(key) };
const buildHolyNames = (): Map<string, RegExp> => new Map(
  BYNAMES_DATA.safeguards.noGods.flatMap((key) => {
    const world = WORLD_CULTURES.find((c) => c.id === key);
    const saints = world ? (SAINT_DATA.lists[key] ?? []).map((r) => r[0]) : [];
    const words = [...(world?.lists.god ?? []), ...(world?.lists.saint ?? []), ...saints].map(stripPlural).filter((w) => !w.includes("{"));
    return words.length > 0 ? [[key, new RegExp(`(^|[^\\p{L}])(${words.join("|")})($|[^\\p{L}])`, "u")] as const] : [];
  }),
);

/** §11.4: the pattern for a no-gods culture's deity and saint names, if it has any. */
export function holyNamesIn(culture: string): RegExp | undefined {
  return HOLY_NAMES.get(culture);
}

/** §4.3: where invented places come from. */
export function townSource(culture: string): string | undefined {
  if (cultureSet("britainSource").has(culture)) return "britain";
  if (cultureSet("noPlaceNames").has(culture)) return undefined;
  return culture;
}

const PLACEHOLDERS: Record<NameRole, string> = { self: "[name]", father: "[father]", mother: "[mother]", child: "[child]" };

/** §2.4: a name for a role: the placeholder, or a pack draw (20 tries, then the placeholder). */
function personName(ctx: Ctx, role: NameRole): string {
  if (ctx.source !== "pack" || !ctx.draw) return PLACEHOLDERS[role];
  const sex: Sex = role === "father" ? "male" : role === "mother" ? "female" : role === "child" ? (ctx.rng() < 0.5 ? "male" : "female") : ctx.sex;
  for (let i = 0; i < 20; i++) {
    const name = ctx.draw(role, sex, ctx.rng);
    if (name) return name;
  }
  ctx.packFailed = true;
  return PLACEHOLDERS[role];
}

// Parent-name forms (§7.3, §7.4).

/** §7.4: Slavic patronymic endings. */
export function slavicPatronymic(father: string, sex: Sex): string {
  const lower = father.toLowerCase();
  const male = sex === "male";
  const drop = (n: number) => father.slice(0, father.length - n);
  for (const end of ["iy", "ei", "y", "i"]) if (lower.endsWith(end)) return drop(end.length) + (male ? "evich" : "evna");
  // -a and -ya drop the final a (Ilya → Ilyich, as §15.5 has it).
  if (lower.endsWith("a")) return drop(1) + (male ? "ich" : "ichna");
  return father + (male ? "ovich" : "ovna");
}

/** §7.3: Norse: Sigurdsson, Sigurdsdóttir; a name ending in s takes no extra s (Hansson, Hansdóttir). */
export function norsePatronymic(parent: string, sex: Sex): string {
  const s = parent.toLowerCase().endsWith("s") ? "" : "s";
  return parent + s + (sex === "male" ? "son" : "dóttir");
}

/** §7.3: Welsh: ap Rhys, ab Owain (before a vowel). */
export function welshPatronymic(father: string): string {
  return `${/^[aeiouAEIOU]/.test(father) ? "ab" : "ap"} ${father}`;
}

/** §7.3: Greek: the father's name with -ides, a final vowel dropped first. */
export function greekPatronymic(father: string): string {
  return (/[aeiouAEIOU]$/.test(father) ? father.slice(0, -1) : father) + "ides";
}

/** §10.4: a native rank's "of": Norman de, or d' before a vowel. */
export function nativeOf(culture: string, place: string): string {
  const word = BYNAMES_DATA.titles.nativeOf[culture];
  if (!word) return `of ${place}`;
  return word === "de" && /^[AEIOUaeiouÆæ]/.test(place) ? `d'${place}` : `${word} ${place}`;
}

/** Renders a pattern's tokens; undefined when one has nothing to offer. */
function render(ctx: Ctx, pattern: string): string | undefined {
  const outer = ctx.turn;
  if (ctx.context) ctx.turn = new TownTurn(ctx.context, BYNAME_SELF.has(pattern));
  try {
    return renderTokens(ctx, pattern);
  } finally {
    ctx.turn = outer;
  }
}

function renderTokens(ctx: Ctx, pattern: string): string | undefined {
  let failed = false;
  const out = pattern.replace(/\{([^}]+)\}/g, (_m, raw: string) => {
    if (failed) return "";
    const piece = token(ctx, raw);
    if (piece === undefined) failed = true;
    return piece ?? "";
  });
  return failed ? undefined : out;
}

const joinClosed = (a: string, b: string) => a + b.toLowerCase();
const closeUp = (w: string) => (w.includes("+") ? w.split("+").reduce((x, y) => joinClosed(x, y)) : w);

function listWord(ctx: Ctx, name: string, opts: { nativeOnly?: boolean; englishOnly?: boolean } = {}): string | undefined {
  let entries = BYNAMES_DATA.lists[name];
  if (!entries) throw new Error(`Bynames: no list “${name}”.`);
  // Settlement kit §6 step 2: a village's office words, where the culture has any of them.
  if (name === "officeWord" && ctx.officeWords) {
    const only = entries.filter((e) => [e.w, e.m, e.f, e.n].some((w) => !!w && ctx.officeWords!.includes(w)));
    if (only.length > 0) entries = only;
  }
  return drawEntries(ctx, entries, opts)?.text;
}

function token(ctx: Ctx, raw: string): string | undefined {
  const [name, mod] = raw.split(":");
  if (name.includes("+")) {
    const [a, b] = name.split("+");
    const first = token(ctx, a);
    const second = token(ctx, b);
    return first && second ? joinClosed(first, second) : undefined;
  }
  const rng = ctx.rng;
  switch (name) {
    case "father":
    case "mother": {
      const parent = personName(ctx, name);
      if (mod === "norseSon") return norsePatronymic(parent, "male");
      if (mod === "norseDaughter") return norsePatronymic(parent, "female");
      if (mod === "welsh") return welshPatronymic(parent);
      if (mod === "greek") return greekPatronymic(parent);
      if (mod === "slavic") return slavicPatronymic(parent, ctx.sex);
      return parent;
    }
    case "child":
      return personName(ctx, "child");
    case "town": {
      // Settlement kit §4: this place, or one of its neighbours.
      if (ctx.turn) return ctx.turn.next(rng);
      // §11.4: no deity or saint names in these cultures' places (Ganesha's Plain, Saint George's).
      const holy = HOLY_NAMES.get(ctx.culture);
      for (let i = 0; i < 20; i++) {
        const town = groupTown(ctx.setting, townSource(ctx.culture), rng, ctx.catalogue);
        if (!holy || !holy.test(town)) return town;
      }
      return undefined;
    }
    case "god": {
      if (BYNAMES_DATA.safeguards.noGods.includes(ctx.culture)) return undefined;
      const gods = WORLD_CULTURES.find((c) => c.id === ctx.culture)?.lists.god ?? [];
      return gods.length > 0 ? stripPlural(gods[Math.floor(rng() * gods.length)]) : undefined;
    }
    case "number":
    case "compass": {
      return pickWeighted(groupListWords(name, ctx.setting), rng);
    }
    case "star":
      return groupStarIn("any", "invented", rng);
    case "epPlaceLand":
    case "domainLand":
      return placeLand(ctx);
    case "beast": {
      const extra = cultureAnimals(ctx.culture).map((w): BynameEntry => ({ w, x: 3 }));
      return drawEntries(ctx, ctx.culture === "general" ? BYNAMES_DATA.lists.beast : [...BYNAMES_DATA.lists.beast, ...extra])?.text;
    }
    case "clanBorn": {
      const half = rng() < 0.5 ? listWord(ctx, "material") : listWord(ctx, "element");
      const suffix = BYNAMES_DATA.clanBornSuffixes[Math.floor(rng() * BYNAMES_DATA.clanBornSuffixes.length)];
      return half ? joinClosed(half, suffix) : undefined;
    }
    case "clanStyle": {
      // §7.2: the clanBorn list, material + heart/blood/shield/fist/bane, and (S) the fixed words.
      const choices: [string, number][] = [["material", 40]];
      if (["FH", "MF"].includes(ctx.setting)) choices.push(["clanBorn", 40]);
      if (ctx.setting === "SF") choices.push(["sf", 20]);
      const which = pickWeighted(choices, rng);
      if (which === "clanBorn") return token(ctx, "clanBorn");
      if (which === "sf") return listWord(ctx, "clanStyleSF");
      const half = listWord(ctx, "material");
      const suffix = BYNAMES_DATA.clanStyleSuffixes[Math.floor(rng() * BYNAMES_DATA.clanStyleSuffixes.length)];
      return half ? joinClosed(half, suffix) : undefined;
    }
    case "rank": {
      const pick = drawEntries(ctx, ranksFor(ctx));
      if (!pick) return undefined;
      ctx.rankAfter = pick.entry.pos === "after";
      ctx.rankNative = pick.native;
      return pick.text;
    }
    case "style": {
      const pick = drawEntries(ctx, BYNAMES_DATA.styles[ctx.culture] ?? []);
      return pick ? render(ctx, pick.text) : undefined;
    }
  }
  if (!BYNAMES_DATA.lists[name]) throw new Error(`Bynames: no list “${name}”.`);
  const word = listWord(ctx, name, mod === "native" ? { nativeOnly: true } : mod === "E" ? { englishOnly: true } : {});
  return word === undefined ? undefined : closeUp(word);
}

/** §5.2: the land list with its prefix rule, the culture's land words and the extras; in SF, space lands. */
function placeLand(ctx: Ctx): string | undefined {
  const rng = ctx.rng;
  const extras = (name: string): [{ word: string; gn: boolean }, number][] =>
    BYNAMES_DATA.lists[name].map((e) => [{ word: e.w!, gn: false }, (e.x ?? 1) * (e.cx?.[ctx.culture] ?? 1)]);
  if (ctx.setting === "SF") {
    const pool = [...groupListWords("spaceLand", "SF").map(([w, n]): [{ word: string; gn: boolean }, number] => [{ word: w, gn: false }, n]), ...extras("epPlaceSpaceExtra")];
    return pickWeighted(pool, rng)?.word;
  }
  const pool: [{ word: string; gn: boolean }, number][] = [
    ...groupListWords("land", ctx.setting).map(([w, n]): [{ word: string; gn: boolean }, number] => [{ word: w, gn: true }, n]),
    ...cultureLand(ctx.culture).map((w): [{ word: string; gn: boolean }, number] => [{ word: w, gn: false }, 1]),
    ...extras("epPlaceLandExtra"),
  ];
  const pick = pickWeighted(pool, rng);
  if (!pick) return undefined;
  return pick.gn ? prefixedLand(pick.word, ctx.setting, rng) : pick.word;
}

// ── Shapes, joins and safeguards ────────────────────────────────────────────

const SMALL = new Set(["of", "the", "and", "a", "an", "de", "le"]);
const contentWords = (text: string) =>
  text
    .replace(/[“”",.]/g, "")
    .split(/[\s-]+/)
    .map((w) => w.toLowerCase())
    .filter((w) => w && !SMALL.has(w) && !w.startsWith("["));

interface Built {
  /** The byname, title or family name alone. */
  part: string;
  /** The whole result with the name. */
  text: string;
  kind: string;
  shape: string;
  tones: GroupTone[];
}

interface Guard {
  block: Set<string>;
  patterns: RegExp[];
}

const wordRe = (w: string) => new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu");
const BANNED_WORDS = BYNAMES_DATA.safeguards.banned.map(wordRe);
const BANNED_EPITHETS = new Set(BYNAMES_DATA.safeguards.bannedEpithets.map((w) => w.toLowerCase()));
const SACRED = BYNAMES_DATA.safeguards.sacred.map((w) => w.toLowerCase());

/** §11: block list (whole result and the byname alone), banned words, sacred forms, word caps. */
function acceptable(guard: Guard, built: Built, cap: number): boolean {
  const name = built.text.replace(/\[(name|father|mother|child)\]/g, "").trim();
  for (const candidate of [built.text, built.part, name]) {
    const n = normForBlock(candidate.replace(/^,\s*/, "").replace(/[“”]/g, ""));
    if (n && guard.block.has(n)) return false;
    if (guard.patterns.some((re) => re.test(candidate))) return false;
  }
  if (hasBannedWord(built.text) || BANNED_WORDS.some((re) => re.test(built.text))) return false;
  if (BANNED_EPITHETS.has(built.part.toLowerCase())) return false;
  const lower = built.text.toLowerCase();
  if (SACRED.some((w) => lower.includes(w))) return false;
  if (contentWords(built.part).length > cap) return false;
  const words = contentWords(built.part);
  if (new Set(words).size !== words.length) return false;
  return true;
}

function newCtx(base: Omit<Ctx, "drawn" | "sex" | "native" | "rankAfter" | "rankNative">, sex: Sex, native: boolean): Ctx {
  return { ...base, sex, native, drawn: new Set(), rankAfter: false, rankNative: false };
}

const tonesOf = (shapeTones: GroupTone[] | undefined, drawn: Set<GroupTone>) => {
  const all = new Set<GroupTone>([...(shapeTones ?? []), ...drawn]);
  return GROUP_TONES.filter((t) => all.has(t));
};

/** A weighted shape for the kind; setting, gate and tone applied (§3, §5.4, §8). */
function pickShape(ctx: Ctx, shapes: Shape[], kind: string): Shape | undefined {
  const live = shapes
    .filter((s) => s.kind === kind && styleAllows(s, ctx.where) && inSetting(s.s, ctx.setting) && (!s.gate || lightOrGrim(ctx.tone)) && (!ctx.shapeFilter || ctx.shapeFilter(s.p)))
    .map((s): [Shape, number] => [s, s.w * toneFactor(s.t ?? [], ctx.tone)]);
  return pickWeighted(styleRoute(ctx, live), ctx.rng);
}

const NUMBER_WORDS = new Set(BYNAMES_DATA.lists.dayNumber.flatMap((e) => [e.w!, e.n!]));

/** §10.1: an epithet beside its name. */
function joinEpithet(name: string | undefined, part: string, join: Shape["join"]): string {
  if (!name) return part;
  if (join === "comma") return NUMBER_WORDS.has(part.split(" ")[0]) ? `${name}, ${part}` : `${name}, the ${part}`;
  return `${name} ${part}`;
}

function buildEpithet(ctx: Ctx, kind: string): Built | undefined {
  const shape = pickShape(ctx, BYNAMES_DATA.epithets.shapes, kind);
  if (!shape) return undefined;
  const part = render(ctx, shape.p);
  if (!part) return undefined;
  const name = ctx.source === "none" ? undefined : personName(ctx, "self");
  return { part, text: joinEpithet(name, part, shape.join), kind, shape: shape.p, tones: tonesOf(shape.t, ctx.drawn) };
}

/** One title (§6.3, §6.6): its text, whether it's a rank, and the rank's position. */
function oneTitle(ctx: Ctx, kind: string, forceShape?: string): { text: string; shape: Shape; rank: boolean; after: boolean } | undefined {
  const shapes = BYNAMES_DATA.titles.shapes;
  const shape = forceShape ? shapes.find((s) => s.p === forceShape)! : pickShape(ctx, shapes, kind);
  if (!shape) return undefined;
  ctx.rankAfter = false;
  ctx.rankNative = false;
  let text: string | undefined;
  if (shape.p === "{rank} of {town}") {
    const rank = token(ctx, "rank");
    if (ctx.context) ctx.turn = new TownTurn(ctx.context, true);
    const town = token(ctx, "town");
    ctx.turn = undefined;
    if (!rank || !town) return undefined;
    // §10.4: a native rank with a place takes the culture's own "of".
    text = `${rank} ${ctx.rankNative ? nativeOf(ctx.culture, town) : `of ${town}`}`;
  } else text = render(ctx, shape.p);
  if (!text) return undefined;
  return { text, shape, rank: shape.p === "{rank}" || shape.p === "{rank} of {town}", after: ctx.rankAfter };
}

function buildTitle(ctx: Ctx, kind: string, length: BynameLength): Built | undefined {
  const name = ctx.source === "none" ? undefined : personName(ctx, "self");
  if (length === "single") {
    const title = oneTitle(ctx, kind);
    if (!title) return undefined;
    const bare = title.shape.p === "{rank}";
    const text = !name ? title.text : bare ? (title.after ? `${name} ${title.text}` : `${title.text} ${name}`) : `${name}, ${title.text}`;
    return { part: title.text, text, kind, shape: title.shape.p, tones: tonesOf(title.shape.t, ctx.drawn) };
  }
  // §6.5: 2 (40%), 3 (40%) or 4 (20%) titles; a rank first; at most one office; no shared content word.
  const r = ctx.rng();
  const size = r < 0.4 ? 2 : r < 0.8 ? 3 : 4;
  const firstShape = pickWeighted<string>([["{rank}", 100], ["{rank} of {town}", 15]], ctx.rng)!;
  const first = oneTitle(ctx, "rank", firstShape);
  if (!first) return undefined;
  const parts = [first.text];
  const used = new Set(contentWords(first.text));
  let offices = 0;
  const shapeTones = new Set<GroupTone>(first.shape.t ?? []);
  for (let tries = 0; parts.length < size && tries < 40; tries++) {
    const kindPick = offices > 0 ? "style" : pickWeighted<string>([["style", 20], ["office", 40]], ctx.rng)!;
    const next = oneTitle(ctx, kindPick);
    if (!next || next.rank) continue;
    const words = contentWords(next.text);
    if (parts.includes(next.text) || words.some((w) => used.has(w))) continue;
    parts.push(next.text);
    words.forEach((w) => used.add(w));
    if (kindPick === "office") offices++;
    for (const t of next.shape.t ?? []) shapeTones.add(t);
  }
  if (parts.length < size) return undefined;
  const rest = parts.slice(1).join(", ");
  let head = first.text;
  if (name) {
    const ofAt = firstShape === "{rank} of {town}" ? first.text.search(/ (of|de|d') ?/) : -1;
    const rank = ofAt >= 0 ? first.text.slice(0, ofAt) : first.text;
    const place = ofAt >= 0 ? first.text.slice(ofAt) : "";
    head = (first.after ? `${name} ${rank}` : `${rank} ${name}`) + place;
  }
  return { part: parts.join(", "), text: `${head}, ${rest}`, kind: "full", shape: "full style", tones: tonesOf([...shapeTones], ctx.drawn) };
}

const SON_OF = /^(son|daughter|grandson|father|mother) of /;

/** Style tables brief §2: in high fantasy, space opera and science fiction 60% of names take the style's own shapes and 40% the module's (a plain tone takes the module's: the style's shapes are grand, grim, light or strange). */
function styleRoute<T extends { sty?: string[] }>(ctx: Ctx, plans: [T, number][]): [T, number][] {
  if (!styleFor(ctx.where.era, ctx.where.fantastic) || ctx.shapeFilter) return plans;
  if (ctx.tone === "plain") return withoutStyle(plans, (s) => s, ctx.where);
  const routed = rollStyle(plans, (s) => s, { ...ctx.where, culture: ctx.culture }, ctx.rng);
  if (routed.route === "style") ctx.styled = true;
  return routed.list;
}

function buildFamily(ctx: Ctx, kind: string): Built | undefined {
  const system = BYNAMES_DATA.family.cultures[ctx.culture];
  const forms = (system?.forms[kind] ?? [])
    .filter((f) => (f.l === "both" || f.l === (ctx.native ? "n" : "e")) && (!f.g || f.g === (ctx.sex === "male" ? "m" : "f")))
    .flatMap((f) => {
      const p = ctx.culture === "celtic" ? nationForm(ctx.nation, f.p) : f.p;
      return p === undefined ? [] : [p === f.p ? f : { ...f, p }];
    });
  const kindTones = BYNAMES_DATA.family.kinds.find((k) => k.key === kind)?.t ?? [];
  const styleForms = ((BYNAMES_DATA.family as { styleForms?: Record<string, Form[]> }).styleForms?.[kind] ?? []).filter((f) => styleAllows(f, ctx.where));
  const form = pickWeighted(
    styleRoute(ctx, [...forms, ...styleForms].map((f): [Form, number] => [f, f.w * toneFactor([...kindTones, ...(f.t ?? [])], ctx.tone)])),
    ctx.rng,
  );
  if (!form) return undefined;
  const part = render(ctx, form.p);
  if (!part) return undefined;
  const name = ctx.source === "none" ? undefined : personName(ctx, "self");
  let text = part;
  if (name) {
    if (BYNAMES_DATA.familyFirst.includes(ctx.culture)) text = `${part} ${name}`;
    else if (SON_OF.test(part)) text = `${name}, ${part}`;
    else text = `${name} ${part}`;
  }
  return { part, text, kind, shape: form.p, tones: tonesOf([...kindTones, ...(form.t ?? [])], ctx.drawn) };
}

// ── Batches ─────────────────────────────────────────────────────────────────

/** §3: a batch of unique names. */
/** 5d §14.2: a rank that precedes "of" comes as the pair for the bearer's sex ("Marjory, Queen of the Five Kingdoms"). */
const RANK_PAIRS: [string, string][] = [["King", "Queen"], ["Lord", "Lady"], ["Master", "Mistress"], ["Duke", "Duchess"], ["Count", "Countess"], ["Baron", "Baroness"], ["Prince", "Princess"]];
export function sexedRanks(text: string, sex: Sex): string {
  for (const [m, f] of RANK_PAIRS) {
    const from = sex === "female" ? m : f;
    const to = sex === "female" ? f : m;
    const re = new RegExp(`\\b${from}\\b(?= of\\b)`);
    if (re.test(text)) return text.replace(re, to);
  }
  return text;
}

/** Brief 6d fixes §3: the finished batch, its grammar mended. The batch is drawn first, unmended, so that mending moves no draw, no acceptance check and no other name. */
export function generateBynames(options: BynameOptions): BynameBatch {
  return mendBatch(generateBynamesUnmended(withoutFantasy(options)));
}

function generateBynamesUnmended(options: BynameOptions): BynameBatch {
  const inner = generateBynamesInner(options);
  // Second pass (brief §12 §6): a place's "The" is lower case in the middle of a name ("Sultana of the Red Island").
  const tidy = (text: string): string => withArticles(text.replace(/(\S) The /g, "$1 the "));
  const batch = { ...inner, names: inner.names.map((n) => (tidy(n.text) !== n.text ? { ...n, text: tidy(n.text) } : n)) };
  // 5d §14.2: the core cultures' titles carry the rank pair of the bearer's sex.
  // 6c: the four East and South Asian cultures keep the rank tables they had ("Princess" is the woman's rank there; a man has none of that name).
  if (options.module !== "titles" || !contentKey(options.culture) || ["indian", "chinese", "japanese", "korean"].includes(options.culture ?? "")) return batch;
  return { ...batch, names: batch.names.map((n) => ({ ...n, text: sexedRanks(n.text, n.gender) })) };
}

function generateBynamesInner(options: BynameOptions): BynameBatch {
  const batch = generateBynamesCore(options);
  // Northern Europe brief 5c: a core culture's own frames take their share of the names (the filler path applies them inside, on the placeholders run).
  // The frames are names of any kind, so a chosen kind, a full style, a pack's names and the settlement kit keep the module's own.
  if (options.signature === false || fillModeOf(options.people) || options.shapeFilter || options.officeWords || options.context || options.kind || options.length === "full" || options.source === "pack") return batch;
  const requested = BYNAME_CULTURES_5C.some((c) => c.key === options.culture) ? options.culture! : "general";
  const language = showsLanguage(options.module, requested) ? options.language ?? "english" : "english";
  // Native and mixed settings: a share of the names take the culture's own forms (Mac, ap, -son, von): all of those for native and half for mixed.
  const forms = language === "english" ? [] : nativeForms(options.module, requested);
  const native = forms.length === 0 ? undefined : { forms, share: language === "native" ? 1 : 0.5 };
  const guards = options.safeguards ?? { block: BYNAMES_DATA.safeguards.block, flag: BYNAMES_DATA.safeguards.flag, flagListBlocks: BYNAMES_DATA.safeguards.flagListBlocks };
  const guard: Guard = {
    block: new Set([...guards.block, ...(guards.flagListBlocks ? guards.flag : [])].map(normForBlock)),
    patterns: BYNAMES_DATA.safeguards.blockPatterns.map((p) => new RegExp(p, "i")),
  };
  const ok = (text: string) => !breaksSaintsOrStones(text, requested, options.genre ?? "fantasy") && acceptable(guard, { text, part: text, kind: "", shape: "", tones: [] }, 8) && (options.people !== "invented" || noBracket(text));
  const genre = options.genre ?? "fantasy";
  // Brief §16: a family name's word the culture may not say gives way to another of its own list, never to a different kind of name.
  const ctx = { eras: GENRE_ERAS[genre], fantastic: genre === "steam" || ((options.fantastic ?? false) && genre !== "scifi"), ...(options.module === "familyNames" ? { unfit: (word: string) => breaksSaintsOrStones(word, requested, genre) } : {}) };
  // A culture frame that would repeat a high-fantasy style word beyond one name in ten is not taken (the batch's own names are counted first).
  const spread = new WordSpread(batch.names.length, settingWhere(groupSetting(genre, (options.fantastic ?? false)), options.fantastic));
  for (const n of batch.names) spread.take(n.text);
  return { ...batch, names: applySignature(batch.names, options.module, requested, batch.seed, { allowed: (text) => ok(text) && spread.take(text), native, ctx }) };
}

function generateBynamesCore(options: BynameOptions): BynameBatch {
  const fillMode = fillModeOf(options.people);
  if (fillMode) return fillPeopleBatch(generateBynamesUnmended({ ...options, people: "placeholders" }), fillMode, { culture: options.culture, era: options.genre, settlementPlaces: true });
  const seed = options.seed !== undefined && Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
  const rng = mulberry32(seed);
  const module = options.module;
  const requested = BYNAME_CULTURES_5C.some((c) => c.key === options.culture) ? options.culture! : "general";
  // Brief 5c: the newer keys read the legacy key's tables (`engineAlias`).
  const culture = engineCulture(requested);
  const genre = options.genre ?? "fantasy";
  const setting = groupSetting(genre, (options.fantastic ?? false));
  const tone = options.tone ?? "any";
  // A culture that reads General's tables (German) has no native forms there: its native forms are the batch's own, applied after.
  const language: BynameLanguage = showsLanguage(module, requested) && culture !== "general" ? options.language ?? "english" : "english";
  const gender = options.gender ?? "anyone";
  const length = module === "titles" ? options.length ?? "single" : "single";
  const notices: string[] = [];
  const kinds = availableKinds(module, culture, setting);
  const chosen = options.kind ? kinds.find((k) => k.kind.key === options.kind) : undefined;
  if (options.kind && !chosen) notices.push(`“${options.kind}” isn't available here; using any kind.`);
  const guards = options.safeguards ?? { block: BYNAMES_DATA.safeguards.block, flag: BYNAMES_DATA.safeguards.flag, flagListBlocks: BYNAMES_DATA.safeguards.flagListBlocks };
  const guard: Guard = {
    block: new Set([...guards.block, ...(guards.flagListBlocks ? guards.flag : [])].map(normForBlock)),
    patterns: BYNAMES_DATA.safeguards.blockPatterns.map((p) => new RegExp(p, "i")),
  };
  const base = {
    rng,
    setting,
    where: options.style === false ? { era: "MD", fantastic: false } : settingWhere(setting, options.fantastic),
    culture,
    ...(["welsh", "scottish", "irish", "cornish"].includes(requested) ? { nation: requested } : {}),
    tone,
    source: options.source ?? "placeholder",
    draw: options.draw,
    packFailed: false,
    context: options.context,
    shapeFilter: options.shapeFilter,
    officeWords: options.officeWords,
    catalogue: options.catalogue,
  };
  const kindChoices = kinds.map(({ kind, weight }): [string, number] => [kind.key, weight]);
  const count = Math.max(0, Math.floor(options.count));
  const seen = new Set<string>();
  const spread = new WordSpread(count, base.where);
  const names: BynameResult[] = [];
  let packFailed = false;

  const oneName = (): BynameResult | undefined => {
    const sex: Sex = gender === "men" ? "male" : gender === "women" ? "female" : rng() < 0.5 ? "male" : "female";
    const native = language === "native" || (language === "mixed" && rng() < 0.5);
    let kind = chosen?.kind.key ?? (length === "full" ? "rank" : pickWeighted(kindChoices, rng));
    for (let round = 0; round < 2 && kind; round++) {
      for (let i = 0; i < 20; i++) {
        const ctx = newCtx(base, sex, native);
        const built =
          module === "epithets" ? buildEpithet(ctx, kind) : module === "titles" ? buildTitle(ctx, kind, length) : buildFamily(ctx, kind);
        if (ctx.packFailed) packFailed = true;
        if (!built || !acceptable(guard, built, length === "full" ? 24 : 8) || breaksSaintsOrStones(built.text, requested, genre)) continue;
        if (ctx.setting === "SF" && hasSpaceBlock(built.text)) continue;
        const result: BynameResult = { text: built.text, module, culture, kind: built.kind, shape: built.shape, gender: sex, language: native ? "native" : "english", tones: built.tones };
        return ctx.styled ? markStyled(result) : result;
      }
      if (!chosen) kind = pickWeighted(kindChoices, rng);
    }
    return undefined;
  };

  if (kindChoices.length > 0) {
    for (let attempt = 0; attempt < count * 50 && names.length < count; attempt++) {
      const name = oneName();
      if (!name) continue;
      const key = name.text.toLowerCase();
      if (seen.has(key) || !spread.take(name.text)) continue;
      seen.add(key);
      names.push(name);
    }
  }
  if (packFailed) notices.push(`Pack “${options.packName ?? ""}” gave no names; placeholders used.`);
  if (names.length < count) notices.push(`Only ${names.length} names could be generated.`);
  return { names, seed, notices };
}

/** §1.2: "titles and honourifics · high or epic fantasy · Norse · grim · native". */
export function bynameHistoryLabel(module: BynameModule, genre: GroupGenre, fantastic: Fantastic, culture: string, tone: GroupToneChoice = "any", language: BynameLanguage = "english"): string {
  const label = lensCultureLabel(culture, BYNAME_CULTURES_5C.find((c) => c.key === culture)?.label ?? "General");
  return [
    BYNAME_MODULE_LABELS[module],
    settingPhrase(groupSetting(genre, fantastic), fantastic),
    label,
    ...(tone !== "any" ? [tone] : []),
    ...(language !== "english" && showsLanguage(module, culture) ? [language] : []),
  ].join(" · ");
}

