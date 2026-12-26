// Deities and sacred places (docs/deities-and-sacred-places-brief.md): invented gods, spirits,
// pantheons and holy places for the byname cultures and route names' seven eras. Every deity is
// invented: no real god's name, no living-religion title and no real sacred place is ever output (§11).
// Words come from the shared settlement pools (settlement/vocab.ts, with vocabulary packs); colours
// from group names, saints from group names, places from the route engine. No Obsidian imports.

import { givesShared } from "../sharedNames";
import { fillDialsOf, holyOverridden, peopleCultureOf, personGuard, withDials, type Dials, type FillDials } from "../dials";
import { WordSpread, inWrittenStyle, PHRASE_AFTER_PREPOSITION } from "../styleFaults";
import { type Fantastic, markStyled, routePlans, settingWhere, styleAllows, type StyleRoute, withoutStyle } from "../styleLayer";
import { withoutFantasy } from "../fantasyGate";
import lensData from "../data/lens.json";
import { townSource } from "../bynames/engine";
import { sensitiveParent, breaksSaintsOrStones, namesSaint, saintShapeCultures, saintsAllowed } from "../saints";
import { mendBatch } from "../grammarFix";
import { SIX_D_TOWNS, collectiveTitle, hashText } from "../sixD";
import { drawSeed, registerResolver } from "../fill";
import type { BiomeCatalogue } from "../biomes";
import { DEITY_FILE as deityData, extend, withExtras, type ExtrasOption } from "../tableData";
import { BYNAME_CULTURES_5C } from "../bynames/engine";
import { applySignature } from "../north5c";
import deityShared from "../data/deity-shared.json";
import { fillSlots } from "../fill";
import { titlePerson } from "../fill/people";
import { MIX_HALVES } from "../tier6a";
import { WORLD_CULTURES } from "../world/engine";
import {
  type GroupSafeguards,
  type GroupSetting,
  type GroupTone,
  type GroupToneChoice,
  GROUP_TONES,
  groupListWords,
  groupStarIn,
  groupPlural,
  groupPossessive,
  groupSaint,
  ownTown,
  hasBannedWord,
  ordinalText,
  pickWeighted,
  repeatsContent,
  toneFactor,
  wordTones,
} from "../groups/engine";
import { mulberry32 } from "../markov";
import { ENGINE_ALIAS, engineCulture } from "../lens";
import { balanceSignature, freshNouns, NORTH, noteNoun, isOwnSig } from "../northData";
import { countedWords, withinCap, ROUTE_ERAS, routeCapitals, routeNorm, routePlace, routeSetting, type RouteEra } from "../routes/engine";
import { BUILT_IN_VOCAB, cultureAllowed, inCultureGroup, poolEntries, type VocabEntry, type Vocabulary } from "../settlement/vocab";
import { setDeityHooks } from "./hook";

/** The water features a sacred place may be named for (whole words). */
const WATER_WORDS = /\b(Wells?|Springs?|Pools?|Lakes?|Lochs?|Llyn|Burns?|Becks?|Brooks?|Streams?|Rivers?|Waters?|Falls|Meres?|Tarns?|Fountains?|Fonts?)\b/g;

// ── Data ────────────────────────────────────────────────────────────────────

export type DeityKind = "deity" | "pantheon" | "place";
export type DeityGender = "any" | "male" | "female" | "neither";
export type DeityNames = "titles" | "placeholder" | "pack";
type G = "m" | "f" | "n";

interface Archetype {
  m?: string;
  f?: string;
  n?: string;
  all?: string;
  c?: string[];
  pantheon?: boolean;
}

interface Domain {
  key: string;
  label: string;
  e?: RouteEra[];
  sty?: string[];
  h?: boolean;
  words: { w: string; sg: string; x?: number; c?: string[] }[];
  archetypes: Archetype[];
}

export interface DeityShape {
  p: string;
  w: number;
  kind: DeityKind;
  form?: string;
  variant?: string;
  e?: RouteEra[];
  c?: string[];
  t?: GroupTone[];
  sty?: string[];
  h?: boolean;
  christian?: boolean;
  domain?: string;
  gender?: G;
}

interface Style {
  formX?: Record<string, number>;
  fVariant?: string;
  domainX?: Record<string, number>;
  kindX?: Record<string, number>;
  archetypeX?: Record<string, number>;
  eastHonour?: boolean;
  tripleThree?: boolean;
  extra?: DeityShape[];
}

interface DeityData {
  any: string;
  kinds: { key: DeityKind; menu: string; plural: string; w: number; description: string }[];
  domains: Domain[];
  shapes: DeityShape[];
  styles: Record<string, Style>;
  christian: { cultures: string[]; genericForms: string[]; placeX: Record<string, number> };
  unoffered: string[];
  lists: {
    kennWord: string[];
    eastHonour: [string, number][];
    spiritWord: string[];
    underAbove: string[];
    number: [string, number][];
    strangeNumber: string[];
    pronoun: Record<G, string>;
    steppeNoColour: string[];
    livingTricksters: string[];
  };
  series: { from: number };
  /** §10.3: group names' traditions as a culture, the christian ones, and the sensitive ones. */
  traditionCulture: Record<string, string>;
  christianTraditions: string[];
  sensitiveTraditions: string[];
  cap: number;
  safeguards: { block: string[]; names: string[]; flag: string[]; flagListBlocks: boolean; banned: string[] };
}

const DEITY_BASE = deityData as unknown as DeityData;
/** Northern Europe brief 5a: the batch's own style rows (extra shapes of the new cultures); a culture with none reads its legacy key's. */
// `extend` keeps the file's shapes lazy: a spread would read them, and so the tables, when the plugin loads.
export const DEITY_DATA: DeityData = extend(DEITY_BASE, {}, {
  styles: () => {
    const out = { ...DEITY_BASE.styles } as DeityData["styles"];
    for (const key of Object.keys(ENGINE_ALIAS)) { const legacy = engineCulture(key); if (!(key in out) && legacy in out) out[key] = out[legacy]; }
    for (const [key, row] of Object.entries(NORTH.deities.styles)) {
      const base = (out[key] ?? {}) as { extra?: unknown[] };
      out[key] = { ...base, ...row, extra: [...(base.extra ?? []), ...((row as { extra?: unknown[] }).extra ?? [])] } as unknown as DeityData["styles"][string];
    }
    return out;
  },
});
export const DEITY_KINDS = DEITY_DATA.kinds;
export const DEITY_DOMAINS = DEITY_DATA.domains;
export const DEITY_ANY = DEITY_DATA.any;
/** §0: the byname cultures, without the sensitive ones. */
export const DEITY_CULTURES = BYNAME_CULTURES_5C.filter((c) => !DEITY_DATA.unoffered.includes(c.key));
export const deityCultureOffered = (key: string) => DEITY_CULTURES.some((c) => c.key === key) || key in ENGINE_ALIAS;
/** Northern Europe brief 5a §3: the cultures sacred places offer: the deities' roster, and Welsh, Scottish, Irish, Cornish, Scandinavian and German. */
export const DEITY5A_CULTURES = DEITY_CULTURES;

/** §4.1: the domains offered in an era (steampunk: the steam age with fantastic). */
export const domainsOffered = (era: RouteEra, fantastic: Fantastic) => DEITY_DOMAINS.filter((d) => (!d.e || d.e.includes(era)) && styleAllows(d, { era, fantastic }));

/** §6: the christian cultures (the vocabulary's group, and Ethiopian). */
export const isChristianCulture = (culture: string, era: RouteEra) => inCultureGroup("christian", culture, era) || DEITY_DATA.christian.cultures.includes(culture);

export const defaultDeitySafeguards = (): GroupSafeguards => ({ block: DEITY_DATA.safeguards.block, flag: DEITY_DATA.safeguards.flag, flagListBlocks: DEITY_DATA.safeguards.flagListBlocks });

// ── Options and results ─────────────────────────────────────────────────────

export interface DeityOptions {
  /** Brief 8 §7 (M4B): the four dials of a mixed state; unset means the culture. */
  dials?: Dials;
  /** Northern Europe brief 5d: false keeps the module's own draw (the other modules that read this one for their pools). */
  signature?: boolean;
  /** Batch 7b: false keeps the name off the world's style route. The fills that put a name inside another ("[company]", "[deity]") use it: a style's names are whole ones. */
  style?: false;
  /** Wizard retirement brief §5: the biome lookups the town pools draw from; the built-ins when absent. */
  catalogue?: BiomeCatalogue;
  culture?: string;
  kind?: DeityKind;
  domain?: string;
  gender?: DeityGender;
  era?: RouteEra;
  fantastic?: Fantastic;
  tone?: GroupToneChoice;
  names?: DeityNames;
  /** §7.1: a pack name for the gender (BT §2.4); null when the pack gives nothing. */
  drawName?: (gender: G, rng: () => number) => string | null;
  /** §8: as one pantheon. */
  series?: boolean;
  /** Line-up brief §2.2: with kind Any, draw only these kinds (the deities module leaves places out). */
  kinds?: DeityKind[];
  count: number;
  seed?: number;
  safeguards?: GroupSafeguards;
  vocab?: Vocabulary;
  /** Tests and back-links: only these forms, or only this shape. */
  forms?: string[];
  shape?: string;
}

export interface DeityName {
  text: string;
  /** The title alone (without a name). */
  title: string;
  kind: DeityKind;
  shape: string;
  form: string;
  domain?: string;
  gender?: G;
  tones: GroupTone[];
  words: { pool: string; word: string }[];
}

export interface DeityBatch {
  names: DeityName[];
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
  culture: string;
  era: RouteEra;
  setting: GroupSetting;
  fantastic: Fantastic;
  tone: GroupToneChoice;
  vocab: Vocabulary;
  catalogue?: BiomeCatalogue;
  style: Style;
  christian: boolean;
  gender: G;
  domain: Domain;
  shape?: DeityShape;
  /** §8 rule 4: a deity of the batch for a sacred place. */
  deityRef?: string;
  drawn: Set<GroupTone>;
  words: { pool: string; word: string }[];
  safeguards?: GroupSafeguards;
}

const pickOne = <T>(items: T[], rng: () => number): T => items[Math.floor(rng() * items.length)];
const GENDERS: G[] = ["m", "f", "n"];
const GENDER_OF: Record<Exclude<DeityGender, "any">, G> = { male: "m", female: "f", neither: "n" };

function vocabPool(ctx: Ctx, pool: string, keep?: (e: VocabEntry) => boolean): [VocabEntry, number][] {
  return freshNouns(ctx.rng, pool, vocabPoolAll(ctx, pool, keep));
}

function vocabPoolAll(ctx: Ctx, pool: string, keep?: (e: VocabEntry) => boolean): [VocabEntry, number][] {
  return poolEntries(ctx.vocab, pool, { culture: ctx.culture, era: ctx.era, fantastic: ctx.fantastic, route: ctx.route })
    .filter(([e]) => !keep || keep(e))
    .map(([e, w]): [VocabEntry, number] => [e, w * toneFactor(e.t ?? [], ctx.tone)])
    .filter(([, w]) => w > 0);
}

function fromPool(ctx: Ctx, pool: string, keep?: (e: VocabEntry) => boolean, x?: (e: VocabEntry) => number): string | undefined {
  const items = vocabPool(ctx, pool, keep).map(([e, w]): [VocabEntry, number] => [e, w * (x?.(e) ?? 1)]);
  const e = pickWeighted(items, ctx.rng);
  if (!e) return undefined;
  noteNoun(ctx.rng, pool, e.w);
  for (const t of e.t ?? []) ctx.drawn.add(t);
  ctx.words.push({ pool, word: e.w });
  return e.w;
}

/** §5: a gendered word (unmarked entries read as neither). */
const gendered = (ctx: Ctx, pool: string) => fromPool(ctx, pool, (e) => (e.g ?? "n") === ctx.gender);

/** §4.2: the domain's archetypes for the gender and culture (pantheon-only ones for pantheons). */
function archetypes(ctx: Ctx, domain: Domain, pantheon: boolean): [string, number][] {
  const out: [string, number][] = [];
  for (const a of domain.archetypes) {
    if (a.c && !a.c.includes(ctx.culture)) continue;
    if (a.pantheon && !pantheon) continue;
    const text = a.all ?? a[ctx.gender];
    if (!text) continue;
    // §11.4: the living traditions' tricksters and ancestors never with a light tone.
    if (ctx.tone === "light" && DEITY_DATA.lists.livingTricksters.includes(text)) continue;
    out.push([text, ctx.style.archetypeX?.[text] ?? 1]);
  }
  return out;
}

/** §4.1: a domain word here (culture-limited words, like Maize), with its singular. */
function domainWord(ctx: Ctx): { w: string; sg: string } | undefined {
  const items = ctx.domain.words.filter((w) => !w.c || w.c.includes(ctx.culture)).map((w): [typeof w, number] => [w, w.x ?? 1]);
  const w = pickWeighted(items, ctx.rng);
  if (w) ctx.words.push({ pool: "domainWord", word: w.w });
  return w;
}

/** §7.3: `{deity}` for a sacred place: the batch's deity, or a title (archetype, A, B, C or D, any gender). */
function deityRef(ctx: Ctx): string | undefined {
  let title = ctx.deityRef ?? deityTitleIn(ctx, ["archetype", "A", "B", "C", "D"]);
  if (!title) return undefined;
  // "They Who Walk Beneath" and "She Who Weaves" never own a place. A title that would have been replaced gives way to a person of the culture, chosen by the title's own text; where the title
  // is the series' own deity, the sacred place must name a deity of the batch (§8 rule 4), so the shape is refused, as it was before.
  if (collectiveTitle(title)) return ctx.deityRef ? undefined : titlePerson(peopleCultureOf(ctx.dials, ctx.culture), ctx.era, title);
  // "Grove of She Who Remembers"; "Mountain of the Storm Bringer".
  if (/^(He|She|They) Who /.test(title)) return title;
  return `the ${title.replace(/^the /, "")}`;
}

function token(ctx: Ctx, name: string): string | undefined {
  const rng = ctx.rng;
  const L = DEITY_DATA.lists;
  switch (name) {
    case "figure":
      return gendered(ctx, "divineFigure");
    case "kin":
      return gendered(ctx, "divineKin");
    case "pronoun":
      return L.pronoun[ctx.gender];
    case "domainWord":
      return domainWord(ctx)?.w;
    case "domainSg":
      return domainWord(ctx)?.sg;
    case "archetype": {
      const pantheon = ctx.shape?.kind === "pantheon";
      const a = pickWeighted(archetypes(ctx, ctx.domain, pantheon).filter(([t]) => !pantheon || !/^the /.test(t) || true), rng);
      if (a) ctx.words.push({ pool: "archetype", word: a });
      return pantheon ? a?.replace(/^the /, "") : a;
    }
    case "animal":
      return fromPool(ctx, "cultureDivineAnimal");
    case "colour": {
      const items = groupListWords("colour", ctx.setting).filter(([w]) => !(ctx.shape?.p.includes("Eternal") && L.steppeNoColour.includes(w)));
      const w = pickWeighted(items.map(([w, n]): [string, number] => [w, n * toneFactor(wordTones("colour", w), ctx.tone)]), rng);
      if (w) ctx.words.push({ pool: "colour", word: w });
      return w;
    }
    case "kennWord":
    case "spiritWord":
    case "underAbove":
      return pickOne(L[name], rng);
    case "eastHonour":
      return pickWeighted(L.eastHonour, rng);
    case "number":
      return pickWeighted(L.number.map(([w, n]): [string, number] => [w, n * toneFactor(L.strangeNumber.includes(w) ? ["strange"] : [], ctx.tone)]), rng);
    case "ordinal": {
      const w = pickWeighted(groupListWords("ordinalWord", ctx.setting), rng);
      return w ?? ordinalText(1 + Math.floor(rng() * 12));
    }
    case "divineVerb": {
      // "They Who Watch", "the Nine Who Wait": the verb agrees with a plural subject.
      const v = fromPool(ctx, name);
      const plural = ctx.gender === "n" || ctx.shape?.kind === "pantheon";
      return v && plural ? v.replace(/^(\w+)/, (w) => (/ies$/.test(w) ? w.replace(/ies$/, "y") : /(ch|sh|ss|x)es$/.test(w) ? w.slice(0, -2) : w.replace(/s$/, ""))) : v;
    }
    case "deityRef":
      return deityRef(ctx);
    case "place": {
      if (isFuture(ctx.era)) return groupStarIn("any", "invented", rng);
      // Brief §16: a sacred place takes its place from the culture's own settlement names.
      const drawn = routePlace(ctx.culture, ctx.setting, rng, ctx.catalogue, personGuard(ctx.dials, ctx.culture, ctx.era));
      const own = ctx.shape?.kind === "place" ? sacredPlaceSources(ctx.culture) : undefined;
      // Where the route engine already reads the culture's own names, its draw stands. Otherwise one of the culture's own takes its place, chosen by the text drawn, so no draw is added.
      if (!own || drawn === undefined || (own.length === 1 && townSource(engineCulture(ctx.culture)) === own[0])) return drawn;
      return ownTown(own, drawn, ctx.catalogue, personGuard(ctx.dials, ctx.culture, ctx.era));
    }
    case "holy": {
      const ov = holyOverridden(ctx.dials, ctx.culture, rng, "[holy person]", (c) => groupSaint(ctx.setting, rng, c, ctx.era));
      return ov ? ov.value : groupSaint(ctx.setting, rng, ctx.culture, ctx.era);
    }
    case "fixed":
      return fromPool(ctx, `deityFixed:${ctx.shape!.kind}`);
    case "sacredLand":
      // §6: the christian cultures' sacred places favour wells, springs and hills.
      return fromPool(ctx, name, undefined, (e) => (ctx.christian ? DEITY_DATA.christian.placeX[e.w] ?? 1 : 1));
  }
  return fromPool(ctx, name);
}

const isFuture = (era: RouteEra) => era === "NF" || era === "IS";


/** General and the English cultures name their settlements with the British engine. */
const BRITISH_SETTLEMENTS = new Set(["general", "anglo-saxon", "norman-british"]);
/** The settlement-name sources of a culture's sacred places: its own world culture, or a mix's halves; undefined where the British engine's names are its own. */
export function sacredPlaceSources(culture: string): readonly string[] | undefined {
  if (BRITISH_SETTLEMENTS.has(culture)) return undefined;
  const halves = culture === "celtic" ? ["welsh", "scottish", "irish", "cornish"] : MIX_HALVES[culture];
  if (halves) return halves.filter((h) => WORLD_CULTURES.some((w) => w.id === h));
  return WORLD_CULTURES.some((w) => w.id === culture) ? [culture] : undefined;
}

function renderPattern(ctx: Ctx, pattern: string): string | undefined {
  let failed = false;
  const colours: string[] = [];
  const out = pattern.replace(/\{([^}]+)\}/g, (_m, raw: string) => {
    if (failed) return "";
    const [name, mod] = raw.split(":");
    let piece = token(ctx, name);
    if (name === "colour" && piece && colours.includes(piece)) piece = token(ctx, name);
    if (!piece || (name === "colour" && colours.includes(piece))) {
      failed = true;
      return "";
    }
    if (name === "colour") colours.push(piece);
    // Brief 6d fixes §3: a possessive cannot take another ("Barnard's Star's Spring") in the five cultures of batch 6d.
    // Nor does a sacred place's own settlement name in any culture ("Baatar's Ger Camp's Spring").
    if (mod === "poss" && (SIX_D_TOWNS.has(ctx.culture) || (name === "place" && ctx.shape?.kind === "place" && !!sacredPlaceSources(ctx.culture))) && /['’]s\b|s'/.test(piece)) {
      failed = true;
      return "";
    }
    if (mod === "poss") return groupPossessive(piece, false);
    if (mod === "pl") return groupPlural(piece);
    return piece;
  });
  // "{animal} of the {domainWord}" with "the Forge": one "the".
  return failed ? undefined : out.replace(/\bthe the\b/gi, "the");
}

/** §9: capitals after hyphens too; a leading "the" lower case. */
export const deityCapitals = (text: string) => routeCapitals(text).replace(/^The /, "the ");

// ── Safeguards (§11) ────────────────────────────────────────────────────────

const wordRe = (w: string) => new RegExp(`(^|[^\\p{L}])${w.replace(/[.*+?^${}()|[\]\\]/g, "\\$&")}($|[^\\p{L}])`, "iu");
const NAMES = DEITY_DATA.safeguards.names.map(wordRe);
const BANNED = DEITY_DATA.safeguards.banned.map(wordRe);
const bare = (text: string) => routeNorm(text).replace(/^the /, "");

/** §11.1: a real deity's name or a real sacred place anywhere in a title. */
export const hasRealDivineName = (text: string) => NAMES.some((re) => re.test(text));

/** §11.3: banned words (GN's and the module's). */
export const breaksDeityWords = (text: string) => hasBannedWord(text) || BANNED.some((re) => re.test(text));

export function deityBlockSet(guards: GroupSafeguards = defaultDeitySafeguards()): Set<string> {
  return new Set([...guards.block, ...(guards.flagListBlocks ? guards.flag : [])].map(bare));
}

/** §11: whether a title may be used here and in the back-links. */
export function deityTitleBlocked(text: string, guards?: GroupSafeguards): boolean {
  return deityBlockSet(guards).has(bare(text)) || hasRealDivineName(text) || breaksDeityWords(text);
}

/** RN §3.3: a pack word the deity safeguards drop. */
export const deityWordBlocked = (word: string, guards?: GroupSafeguards) => deityTitleBlocked(word, guards);

// ── Shapes (§6, §7) ─────────────────────────────────────────────────────────

function styleFor(culture: string, era: RouteEra): Style {
  const base = DEITY_DATA.styles[culture] ?? {};
  const ancient = era === "AN" ? DEITY_DATA.styles[`${culture}:AN`] : undefined;
  if (!ancient) return base;
  return { ...base, formX: { ...(base.formX ?? {}), ...(ancient.formX ?? {}) } };
}

function shapeWeight(ctx: Ctx, s: DeityShape): number {
  if (s.e && !s.e.includes(ctx.era)) return 0;
  if (!cultureAllowed(saintShapeCultures(s.p, s.c), ctx.culture, ctx.era)) return 0;
  if (!styleAllows(s, ctx)) return 0;
  if (s.christian && !namesSaint(s.p) && !ctx.christian) return 0;
  // Brief 6d §2: a saint only from the culture's own list and in its Christian eras.
  if (namesSaint(s.p) && !saintsAllowed(ctx.culture, ctx.era)) return 0;
  if (s.domain && s.domain !== ctx.domain.key) return 0;
  if (s.gender && s.gender !== ctx.gender) return 0;
  const form = s.form ?? "";
  // §6: the christian cultures' deities and pantheons take the generic forms only.
  if (ctx.christian && s.kind !== "place" && !DEITY_DATA.christian.genericForms.includes(form) && form !== "culture" && !/^P\d$/.test(form) && form !== "triple") return 0;
  if (form === "F" && ctx.style.fVariant && s.variant !== ctx.style.fVariant) return 0;
  if (s.p === "{archetype}" && archetypes(ctx, ctx.domain, false).length === 0) return 0;
  if (s.p === "{fixed}" && vocabPool(ctx, `deityFixed:${s.kind}`).length === 0) return 0;
  let w = s.w * (ctx.style.formX?.[form] ?? 1) * (form === "F" && ctx.style.fVariant ? 2 : 1);
  return w * toneFactor(s.t ?? [], ctx.tone);
}

/** §6: Form A with the East Asian honour before the figure. */
const honourPattern = (ctx: Ctx, s: DeityShape) => (ctx.style.eastHonour && s.form === "A" ? "the {eastHonour} {figure} of {domainWord}" : ctx.style.tripleThree && s.form === "triple" ? "the Three {figure:pl} of the {sacredLand}" : s.p);

function shapesFor(ctx: Ctx, kind: DeityKind, forms?: string[], only?: string): [DeityShape, number][] {
  const live = [...DEITY_DATA.shapes, ...(ctx.style.extra ?? [])]
    .filter((s) => s.kind === kind && (!forms || forms.includes(s.form ?? "")) && (!only || s.p === only))
    .map((s): [DeityShape, number] => [s, shapeWeight({ ...ctx, shape: s }, s)])
    .filter(([, w]) => w > 0);
  // Northern Europe brief 5a §11.3: a core culture's signature frames take their share.
  return balanceSignature(live, (s) => isOwnSig(s, ctx.culture), undefined, ctx.culture, "deityNames");
}

/** Brief 8 §28 (milestone 5C) test seam, as wildsHooks.onPlans: the weights of the shapes a name is drawn from, "kind|pattern", the weight, whether it is the culture's signature shape and whether it is region-bound (never, here). */
export const deitiesHooks: { onPlans?: (plans: [string, number, boolean, boolean][]) => void } = {};

/** One deity title with these forms (back-links, sacred places). */
function deityTitleIn(ctx: Ctx, forms: string[]): string | undefined {
  for (let i = 0; i < 20; i++) {
    const sub: Ctx = { ...ctx, gender: pickOne(GENDERS, ctx.rng), deityRef: undefined };
    sub.domain = pickWeighted(domainWeights(sub), ctx.rng) ?? sub.domain;
    const s = pickWeighted(shapesFor(sub, "deity", forms), ctx.rng);
    if (!s) return undefined;
    sub.shape = s;
    const raw = renderPattern(sub, honourPattern(sub, s));
    if (!raw) continue;
    const text = deityCapitals(raw);
    if (!titleOk(text, sub)) continue;
    return text;
  }
  return undefined;
}

function titleOk(text: string, ctx: Ctx): boolean {
  const counted = countedWords(text);
  if (counted.length === 0 || counted.length > DEITY_DATA.cap) return false;
  if (repeatsContent(counted)) return false;
  return !deityTitleBlocked(text, ctx.safeguards);
}

/** §6: the domains here, by the culture's weights. */
function domainWeights(ctx: Ctx): [Domain, number][] {
  return domainsOffered(ctx.era, ctx.fantastic).map((d): [Domain, number] => [d, ctx.style.domainX?.[d.key] ?? 1]);
}

// ── Batches ─────────────────────────────────────────────────────────────────

/** §0: the culture the module runs as (Polynesian and Andean run as General, with a notice). */
export function deityCulture(key: string | undefined): { culture: string; notice?: string } {
  if (key && DEITY_DATA.unoffered.includes(key)) return { culture: "general", notice: "This culture isn't offered for deities." };
  return { culture: DEITY5A_CULTURES.some((c) => c.key === key) ? key! : "general" };
}

/** Brief 6d fixes §3: the finished batch, its grammar mended. The batch is drawn first, unmended, so that mending moves no draw, no acceptance check and no other name. */
export function generateDeityNames(options: DeityOptions & ExtrasOption): DeityBatch {
  return withExtras(options, () => mendBatch(generateDeityNamesUnmended(withoutFantasy(options))));
}

const takesFrames = (options: DeityOptions): boolean => !(options.signature === false || (options.kind && options.kind !== "deity") || (options.kinds && !options.kinds.includes("deity")) || options.domain || (options.gender && options.gender !== "any") || (options.names && options.names !== "titles") || options.series || options.forms || options.shape);

/** §7: a batch of unique deity, pantheon and sacred place names; with series on, one pantheon (§8). */
function generateDeityNamesUnmended(options: DeityOptions): DeityBatch {
  options = withDials(options);
  const batch = generateDeityNamesCore(options);
  // Northern Europe brief 5d: a core culture's own frames take their share of the deities' names. A chosen kind (a pantheon, a sacred place), a
  // domain, a gender, a name pack or placeholders, a pantheon (series) and the tests' forms keep the module's own draw.
  if (!takesFrames(options)) return batch;
  const requested = deityCulture(options.culture).culture;
  const era: RouteEra = ROUTE_ERAS.some((e) => e.code === options.era) ? options.era! : "MD";
  const guards = options.safeguards;
  // Brief §16: a core-depth culture gives no shared legacy fixed name (as 6b did for inn signs); General and the legacy mixes keep them, as they did.
  const mustChange = (n: { text: string; shape?: string }) => n.shape !== "signature" && (CORE_DEPTH.has(requested) ? isLegacyName(n.text, n.shape) : SHARED_DEITY_NAMES.has(n.text) && !mayGive(requested, n.text));
  const ok = (text: string) => !deityTitleBlocked(text, guards) && !hasRealDivineName(text) && !breaksSaintsOrStones(text, requested, era) && withinCap(text, DEITY_DATA.cap);
  // Second pass (brief §12 §5): a deity's place ("Sun Lord of [place]") is a settlement of its own culture in the default output too.
  const placed = (text: string, i: number): string => {
    if (!/\[(place|holy person)\]/.test(text)) return text;
    let out = text;
    // A settlement name that carries a real god's name or a blocked word ("Shrine of Mars") is drawn again.
    for (let k = 0; k < 12; k++) {
      out = fillSlots(text.replace(/\[place\]/g, "[town]"), { culture: requested, era, mode: "real", rng: mulberry32((batch.seed ^ ((i + 1) * 2654435761) ^ (k * 40503)) >>> 0), settlementPlaces: true, ...fillDialsOf(options) } as never);
      if (ok(deityCapitals(out))) return out;
    }
    return out;
  };
  // A culture frame that would repeat a high-fantasy style word beyond one name in ten is not taken (the batch's own names are counted first).
  const sigSpread = new WordSpread(batch.names.length, { era, fantastic: (options.fantastic ?? false) });
  for (const n of batch.names) sigSpread.take(n.text);
  const signed = {
    ...batch,
    names: applySignature(batch.names, "deityNames", requested, batch.seed, { allowed: (text: string) => ok(text) && sigSpread.take(text), ctx: { eras: [era], fantastic: (options.fantastic ?? false) }, keep: (n) => n.kind !== "deity" && !mustChange(n), force: mustChange, set: (n, text) => ({ ...n, text: deityCapitals(text), title: deityCapitals(text), shape: "signature" }) }),
  };
  return { ...signed, names: signed.names.map((n, i) => (/\[(place|holy person)\]/.test(n.text) ? { ...n, text: deityCapitals(placed(n.text, i)), title: deityCapitals(placed(n.title ?? n.text, i)) } : n)) };
}

function generateDeityNamesCore(options: DeityOptions): DeityBatch {
  const seed = options.seed !== undefined && Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
  const rng = mulberry32(seed);
  const notices: string[] = [];
  const { culture, notice } = deityCulture(options.culture);
  if (notice) notices.push(notice);
  const era: RouteEra = ROUTE_ERAS.some((e) => e.code === options.era) ? options.era! : "MD";
  const fantastic = (options.fantastic ?? false);
  const count = Math.max(0, Math.floor(options.count));
  const offered = domainsOffered(era, fantastic);
  const chosenDomain = options.domain && options.domain !== "any" ? offered.find((d) => d.key === options.domain) : undefined;
  if (options.domain && options.domain !== "any" && !chosenDomain) notices.push(`The domain “${options.domain}” isn't offered here.`);
  const style = styleFor(culture, era);
  const names = options.names ?? "titles";

  const base: Ctx = {
    dials: fillDialsOf(options).dials,
    rng,
    culture,
    era,
    setting: routeSetting(era, fantastic),
    fantastic,
    tone: options.tone ?? "any",
    vocab: options.vocab ?? BUILT_IN_VOCAB,
    catalogue: options.catalogue,
    style,
    christian: isChristianCulture(culture, era),
    gender: "n",
    domain: offered[0],
    drawn: new Set(),
    words: [],
    safeguards: options.safeguards,
  };
  const allows = (k: DeityKind) => !options.kinds || options.kinds.includes(k);
  const kindWeights = DEITY_KINDS.filter((k) => allows(k.key)).map((k): [DeityKind, number] => [k.key, k.w * (style.kindX?.[k.key] ?? 1)]);
  const genderFixed = options.gender && options.gender !== "any" ? GENDER_OF[options.gender] : undefined;

  const asked = deityCulture(options.culture).culture;
  const build = (kind: DeityKind, extra: Partial<Ctx> = {}): DeityName | undefined => {
    for (let i = 0; i < 20; i++) {
      const ctx: Ctx = { ...base, drawn: new Set(), words: [], gender: genderFixed ?? pickOne(GENDERS, rng), ...extra };
      if (!extra.domain) ctx.domain = chosenDomain ?? pickWeighted(domainWeights(ctx), rng)!;
      const plans = shapesFor(ctx, kind, options.forms, options.shape);
      const routed: { route?: StyleRoute; list: [DeityShape, number][] } = options.style === false ? { list: withoutStyle(plans, (x) => x, { era, fantastic }) } : routePlans(plans, (x) => x, { era, fantastic, culture: ctx.culture }, rng);
      ctx.route = routed.route;
      deitiesHooks.onPlans?.(routed.list.map(([x, w]) => [`${kind}|${x.p}`, w, isOwnSig(x, ctx.culture), false] as [string, number, boolean, boolean]));
      const s = pickWeighted(routed.list, rng);
      if (!s) return undefined;
      ctx.shape = s;
      const raw = renderPattern(ctx, honourPattern(ctx, s));
      if (!raw) continue;
      const title = deityCapitals(raw);
      if (!titleOk(title, ctx) || breaksSaintsOrStones(title, ctx.culture, ctx.era)) continue;
      if (inWrittenStyle(ctx) && PHRASE_AFTER_PREPOSITION.test(title)) continue;
      // The same rule for the future styles' whole names (batch 7b): each is given by two core-depth cultures.
      if (WRITTEN_FUTURE.has(ctx.era) && s.sty && !s.p.includes("{") && CORE_DEPTH.has(asked) && !givesShared(title, asked, CORE_DEPTH_ROSTER)) continue;
      // Brief §16: where no frame of its own stands in for it, a core-depth culture draws again rather than give a shared legacy fixed name. The tests' shapes and forms are left to draw.
      if (CORE_DEPTH.has(ctx.culture) && !takesFrames(options) && !options.shape && !options.forms && options.signature !== false && isLegacyName(title, s.p)) continue;
      let text = title;
      if (kind === "deity" && names !== "titles") {
        // §7.1: "[deity], Lady of Ash"; "[deity], the Hidden One" keeps its lower-case "the".
        const name = names === "placeholder" ? "[deity]" : options.drawName?.(ctx.gender, rng);
        if (!name) continue;
        text = `${name}, ${title}`;
      }
      const tones = new Set<GroupTone>([...(s.t ?? []), ...ctx.drawn]);
      const usesDomain = /\{(domainWord|domainSg|archetype)\}/.test(s.p) || s.form === "A" || !!s.domain;
      const named: DeityName = {
        text,
        title,
        kind,
        shape: s.p,
        form: s.form ?? "",
        ...(usesDomain ? { domain: ctx.domain.key } : {}),
        ...(kind === "deity" ? { gender: ctx.gender } : {}),
        tones: GROUP_TONES.filter((t) => tones.has(t)),
        words: ctx.words,
      };
      return ctx.route === "style" ? markStyled(named) : named;
    }
    return undefined;
  };

  const seen = new Set<string>();
  const out: DeityName[] = [];
  const spread = new WordSpread(count, { era, fantastic });
  // Brief 8 §34.2 (5D): a sacred place names one water, not two: "Spring of Morwenna's Holy Well", "Holy Lake by the Spring" and "Pool of Seeing of the Lake" are drawn again.
  const doubleWater = (n: DeityName): boolean => n.kind === "place" && (n.text.match(WATER_WORDS) ?? []).length > 1;
  const add = (n: DeityName | undefined): boolean => {
    if (!n || seen.has(n.text.toLowerCase()) || doubleWater(n) || !spread.take(n.title)) return false;
    // §8 rule 5: with a pack, names don't repeat.
    if (names === "pack" && n.text !== n.title && out.some((x) => x.text.split(", ")[0] === n.text.split(", ")[0])) return false;
    seen.add(n.text.toLowerCase());
    out.push(n);
    return true;
  };
  const drawKind = () => options.kind ?? pickWeighted(kindWeights, rng)!;

  if (options.series) pantheon();
  else for (let attempt = 0; attempt < count * 50 && out.length < count; attempt++) add(build(drawKind()));
  if (out.length < count) notices.push(`Only ${out.length} names could be generated.`);
  return { names: out, seed, notices };

  /** §8: one pantheon: its name, then deities of different domains, genders in turn. */
  function pantheon() {
    const domainsLeft = () => offered.filter((d) => !out.some((n) => n.kind === "deity" && n.domain === d.key));
    let turn = 0;
    if (!options.kind || options.kind === "pantheon") for (let t = 0; t < 20 && out.length === 0; t++) add(build("pantheon"));
    for (let idle = 0; idle < 80 && out.length < count; ) {
      let kind: DeityKind = options.kind ?? (rng() < 25 / 85 && allows("place") ? "place" : "deity");
      if (kind === "pantheon" && options.kind !== "pantheon") kind = "deity";
      // §8 rule 4: a sacred place names one of the batch's deities, so it waits for one.
      if (kind === "place" && !options.kind && !out.some((n) => n.kind === "deity")) kind = "deity";
      const extra: Partial<Ctx> = {};
      if (kind === "deity") {
        const left = domainsLeft();
        extra.domain = chosenDomain ?? (left.length > 0 ? pickOne(left, rng) : pickOne(offered, rng));
        if (!genderFixed) extra.gender = GENDERS[turn % 3];
      }
      if (kind === "place") {
        const deities = out.filter((n) => n.kind === "deity");
        if (deities.length > 0) extra.deityRef = pickOne(deities, rng).title;
      }
      const forms = kind === "deity" ? deityForms() : kind === "place" && extra.deityRef ? ["L1"] : undefined;
      const n = forms ? buildWith(kind, extra, forms) : build(kind, extra);
      if (n && add(n)) {
        if (kind === "deity") turn++;
        idle = 0;
      } else idle++;
    }
  }

  /** §8 rule 3: one archetype per domain; a Form C deity in a batch of 6 or more (the last chance). */
  function deityForms(): string[] | undefined {
    const deities = out.filter((n) => n.kind === "deity");
    const needC = count >= DEITY_DATA.series.from && !deities.some((n) => n.form === "C") && (deities.length >= 2 || out.length >= count - 2);
    if (needC) return ["C"];
    return undefined;
  }

  function buildWith(kind: DeityKind, extra: Partial<Ctx>, forms: string[]): DeityName | undefined {
    const saved = options.forms;
    options.forms = forms;
    try {
      return build(kind, extra);
    } finally {
      options.forms = saved;
    }
  }
}

/** §10: one deity title for the back-links (archetype, A, B or D; any gender; the culture's style). */
export function deityTitle(o: { culture?: string; era?: RouteEra; fantastic?: Fantastic; tone?: GroupToneChoice; rng: () => number; safeguards?: GroupSafeguards; vocab?: Vocabulary }): string | undefined {
  if (o.culture && DEITY_DATA.unoffered.includes(o.culture)) return undefined;
  const b = generateDeityNamesUnmended({ ...o, kind: "deity", forms: ["archetype", "A", "B", "D"], count: 1, seed: Math.floor(o.rng() * 0xffffffff) });
  return b.names[0]?.title;
}

/** §10.2: one sacred place for pilgrim roads ("Mountain of the Storm Lord", "Holy Mountain"), without "the". */
export function sacredPlace(o: { culture?: string; era?: RouteEra; fantastic?: Fantastic; tone?: GroupToneChoice; rng: () => number; safeguards?: GroupSafeguards; vocab?: Vocabulary }): string | undefined {
  if (o.culture && DEITY_DATA.unoffered.includes(o.culture)) return undefined;
  const b = generateDeityNamesUnmended({ ...o, kind: "place", forms: ["L1", "L2"], count: 1, seed: Math.floor(o.rng() * 0xffffffff) });
  return b.names[0]?.title.replace(/^the /, "");
}

/** §11.4: a deity title passes this module's safeguards (back-link tests). */
export const deityTitlePasses = (text: string) => !deityTitleBlocked(text);

/** §10.3: one deity title for a group-names tradition and setting (sensitive traditions: none). */
export function deityTitleForTradition(tradition: string, setting: GroupSetting, rng: () => number, tone?: GroupToneChoice): string | undefined {
  if (DEITY_DATA.sensitiveTraditions.includes(sensitiveParent(tradition) ?? tradition)) return undefined;
  const more = setting === "DP" || setting === "CP" || setting === "PA" ? settingWhere(setting, true) : undefined;
  if (more) return deityTitle({ culture: DEITY_DATA.traditionCulture[tradition] ?? "general", era: more.era as RouteEra, fantastic: more.fantastic, tone, rng });
  const era: RouteEra = setting === "SF" ? "IS" : setting === "SP" ? "ST" : setting === "MR" || setting === "MF" ? "MO" : "MD";
  return deityTitle({ culture: DEITY_DATA.traditionCulture[tradition] ?? "general", era, fantastic: setting === "FH" || setting === "MF" || setting === "SP", tone, rng });
}

// §10: the back-links' helpers, registered for the engines that can't import this one (hook.ts).
setDeityHooks({
  deityTitle,
  sacredPlace,
  deityTitleForTradition,
  cultureOffered: deityCultureOffered,
  isChristianCulture,
  sensitiveTraditions: DEITY_DATA.sensitiveTraditions,
  christianTraditions: DEITY_DATA.christianTraditions,
});

// The filler's deity source (shared tables brief §5.2): "[deity]", "[god]", "[local deity]".
registerResolver("deity", (req) => {
  // Brief 6d fixes §3: a deity title never owns a place of the five cultures of batch 6d: the owner is a person.
  if (SIX_D_TOWNS.has(req.culture)) {
    const person = fillSlots("[name]", { culture: req.culture, era: req.era, region: req.region, mode: req.mode, rng: req.rng });
    return /\[/.test(person) ? undefined : person;
  }
  try {
    const seed = drawSeed(req.rng);
    const first = generateDeityNamesUnmended({ signature: false, style: false, culture: req.culture, era: req.era, kind: "deity", count: 1, seed }).names[0]?.text;
    if (!first || !collectiveTitle(first)) return first;
    // A collective title is replaced by a person's name (drawn from a stream seeded by the title).
    const person = fillSlots("[name]", { culture: req.culture, era: req.era, region: req.region, mode: req.mode, rng: mulberry32(hashText(first)) });
    if (/\[/.test(person)) return undefined;
    req.standsIn?.();
    return person;
  } catch {
    return undefined;
  }
});

/** Brief 6d A2: a legacy deity name that stood in more than two cultures' lists is given by two cultures only, chosen by the name; the rest draw from their own frames. */
const SHARED_DEITY_NAMES = new Set((deityShared as { names: string[] }).names);
/** Brief 6d: names the five batch cultures' lists added; refused to those cultures only, so no other culture's output moves. */
const BATCH_ONLY_NAMES = new Set((deityShared as { batchNames?: string[] }).batchNames ?? []);
/** The cultures at core depth: those lens.json holds against General, bar Norman & British, which reads the general engine here. */
const CORE_DEPTH = new Set((lensData as unknown as { distinctness: { general: string[] } }).distinctness.general.filter((c) => c !== "norman-british"));
const CORE_DEPTH_ROSTER = [...CORE_DEPTH];
const WRITTEN_FUTURE = new Set<string>(["NF", "IS"]);
/** A standalone title that is one list entry and nothing else ("the Ember", "Hearth Lady") is a fixed name written out in full; inside a longer name the entry still serves. */
const ONE_ENTRY_SHAPES = new Set(["{archetype}", "{fixed}"]);
const isLegacyName = (text: string, shape = ""): boolean => ONE_ENTRY_SHAPES.has(shape) || SHARED_DEITY_NAMES.has(text) || BATCH_ONLY_NAMES.has(text);
/** The cultures that took part in the hash pair before 6d: it stays fixed so that no pair moves when a culture joins the roster. */
const NEW_IN_6D = new Set(["andean", "polynesian", "american"]);
const hashOf = (text: string): number => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619) >>> 0; return h; };
function mayGive(culture: string | undefined, text: string): boolean {
  const keys = DEITY_CULTURES.map((c) => (c as { key?: string; id?: string }).key ?? (c as { id?: string }).id ?? "").filter((k) => k && !NEW_IN_6D.has(k)).sort();
  const h = hashOf(text);
  const a = h % keys.length;
  const b = (a + 1 + ((h >>> 8) % (keys.length - 1))) % keys.length;
  return culture === keys[a] || culture === keys[b];
}
