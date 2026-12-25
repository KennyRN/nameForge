// The drawing machinery buildings and landmarks and monuments and statues share (monuments brief §1.3):
// the vocabulary pool filter, group-names and route-engine words, towns and founders, the pattern
// renderer and the batch loop. Moved out of buildings/engine.ts unchanged, so buildings draws the same
// names for the same seed. No Obsidian imports.

import { type Fantastic, isFantasticEntry, styleAllows, type StyleRoute } from "../styleLayer";
import { holyOverridden, personGuard, peopleCultureOf, type FillDials } from "../dials";
import { namesSaint, saintShapeCultures, saintsAllowed } from "../saints";
import { freshNouns, noteNoun } from "../northData";
import { type BiomeCatalogue, BUILT_IN_BIOMES } from "../biomes";
import { BUILDING_FILE as buildingData } from "../tableData";
import {
  type GroupPeople,
  type GroupSetting,
  type GroupTone,
  type GroupToneChoice,
  groupListWords,
  groupPlural,
  groupPossessive,
  groupSaint,
  groupStarIn,
  pickWeighted,
  toneFactor,
  wordTones,
} from "../groups/engine";
import type { InnSetting } from "../inns/engine";
import { DYNASTY_CULTURES } from "../realms/engine";
import { godNames, personNames, routeFigure, routePlace, type RouteCulture, type RouteEra } from "../routes/engine";
import { boostPool, contextSaint, TownTurn, type SettlementContext } from "../settlement/contextShared";
import { cultureAllowed, poolEntries, type VocabEntry, type Vocabulary } from "../settlement/vocab";
import { deityHooks } from "../deities/hook";
import { STREET_DATA } from "../streets/engine";
import { cultureSet } from "../lens";

/** The lists both modules read (buildings brief §6, §8.3): discoveries, headlands, creature lists and god cultures. */
const SHARED_LISTS = buildingData.lists as Record<string, string[]>;

/** What a draw needs, in either module. */
export interface BaseCtx {
  /** Brief 8 §7 (M4B): the people, holy and land dials of a mixed state. */
  dials?: FillDials;
  /** Style tables brief §2: the route this name takes. */
  route?: StyleRoute;
  rng: () => number;
  culture: RouteCulture;
  era: RouteEra;
  setting: GroupSetting;
  settingKey: InnSetting;
  fantastic: Fantastic;
  mode: GroupPeople;
  tone: GroupToneChoice;
  vocab: Vocabulary;
  /** Wizard retirement brief §5: the biome lookups the town pools draw from. */
  catalogue: BiomeCatalogue;
  region?: string;
  themes: Record<string, number>;
  /** The series' town and founder. */
  town?: string;
  founder?: string;
  /** Settlement kit §4. */
  context?: SettlementContext;
  turn?: TownTurn;
  drawn: Set<GroupTone>;
  words: { pool: string; word: string }[];
  uses: string[];
}

export const pickOne = <T>(items: T[], rng: () => number): T => items[Math.floor(rng() * items.length)];
export const LIGHT_OR_GRIM = (t: readonly string[] | undefined) => !!t && (t.includes("light") || t.includes("grim"));
export const CASTE = cultureSet("caste");
const SF_LISTS = new Set(["star", "greek"]);

/** A shared pool's entries here (region, setting themes, tone; never light or grim for the sensitive cultures). */
export function vocabPool(ctx: BaseCtx, pool: string): [VocabEntry, number][] {
  return boostPool(ctx.context, pool, poolEntries(ctx.vocab, pool, { culture: ctx.culture.key, era: ctx.era, fantastic: ctx.fantastic, route: ctx.route, region: ctx.region, themes: ctx.themes }))
    .filter(([e]) => !(ctx.culture.sensitive && LIGHT_OR_GRIM(e.t)))
    .map(([e, w]): [VocabEntry, number] => [e, w * toneFactor(e.t ?? [], ctx.tone)])
    .filter(([, w]) => w > 0);
}

export function fromPool(ctx: BaseCtx, pool: string, items: [VocabEntry, number][], use = false): string | undefined {
  // Brief 5b §11.3 (as 5a): a culture noun is drawn at most twice in a batch.
  const e = pickWeighted(freshNouns(ctx.rng, pool, items), ctx.rng);
  if (!e) return undefined;
  noteNoun(ctx.rng, pool, e.w);
  for (const t of e.t ?? []) ctx.drawn.add(t);
  ctx.words.push({ pool, word: e.w });
  if (use) ctx.uses.push(`q:${e.w}`);
  return e.w;
}

/** A group-names list word, tone-weighted (sci-fi lists in their space setting). */
export function gnWord(ctx: BaseCtx, list: string, use = false): string | undefined {
  if (list === "star") {
    const star = groupStarIn("any", ctx.mode, ctx.rng);
    ctx.words.push({ pool: "star", word: star });
    return star;
  }
  const items = groupListWords(list, SF_LISTS.has(list) ? "SF" : ctx.setting)
    .filter(([w]) => !(ctx.culture.sensitive && LIGHT_OR_GRIM(wordTones(list, w))))
    .map(([w, n]): [string, number] => [w, n * toneFactor(wordTones(list, w), ctx.tone)])
    .filter(([, n]) => n > 0);
  const w = pickWeighted(items, ctx.rng);
  if (w === undefined) return undefined;
  for (const t of wordTones(list, w)) ctx.drawn.add(t);
  ctx.words.push({ pool: list, word: w });
  if (use) ctx.uses.push(`q:${w}`);
  return w;
}

/** Buildings brief §8.3: `{creature}`: GN beasts, birds and heraldic beasts. */
export function creature(ctx: BaseCtx): string | undefined {
  const items = SHARED_LISTS.creatureLists.flatMap((l) =>
    groupListWords(l, ctx.setting)
      .filter(([w]) => !(ctx.culture.sensitive && LIGHT_OR_GRIM(wordTones(l, w))))
      .map(([w, n]): [string, number] => [w, n * toneFactor(wordTones(l, w), ctx.tone)]),
  );
  const w = pickWeighted(items, ctx.rng);
  if (w) {
    ctx.words.push({ pool: "creature", word: w });
    ctx.uses.push(`q:${w}`);
  }
  return w;
}

/** IT §6.2: `{owner}`: the culture's names or GN surnames. */
export const ownerNames = (ctx: BaseCtx) => [...personNames(peopleCultureOf(ctx.dials, ctx.culture.key)), ...(STREET_DATA.surnameCultures.includes(ctx.culture.key) ? groupListWords("surname", ctx.setting).map(([w]) => w) : [])];

export function town(ctx: BaseCtx): string | undefined {
  // Settlement kit §4: this place, or one of its neighbours.
  const t = ctx.turn ? ctx.turn.next(ctx.rng) : ctx.town ?? (ctx.mode === "placeholders" ? "[place]" : routePlace(ctx.culture.key, ctx.setting, ctx.rng, ctx.catalogue, personGuard(ctx.dials, ctx.culture.key, ctx.era)));
  if (t) ctx.uses.push(`town:${t}`);
  return t;
}

export function founder(ctx: BaseCtx): string | undefined {
  ctx.uses.push("founder");
  if (ctx.founder) return ctx.founder;
  if (ctx.mode === "placeholders") return "[founder]";
  const names = personNames(peopleCultureOf(ctx.dials, ctx.culture.key));
  return names.length > 0 ? pickOne(names, ctx.rng) : undefined;
}

// ── Rendering ───────────────────────────────────────────────────────────────

/** A module's token function and the patterns that name their own settlement (`self`). */
export interface Renderer<C extends BaseCtx> {
  token: (ctx: C, name: string) => string | undefined;
  /** The shapes whose first `{town}` is the settlement (read on first use: the lists are built then). */
  self: { has: (pattern: string) => boolean };
}

/** The tokens both modules read the same way; undefined tokens fall to the caller's own cases first. */
export function commonToken<C extends BaseCtx>(r: Renderer<C>, ctx: C, name: string): string | undefined {
  const rng = ctx.rng;
  const placeholders = ctx.mode === "placeholders";
  switch (name) {
    case "town":
      return town(ctx);
    case "founder":
      return founder(ctx);
    case "owner":
    case "patron": {
      if (placeholders) return `[${name}]`;
      const names = name === "owner" ? ownerNames(ctx) : personNames(peopleCultureOf(ctx.dials, ctx.culture.key));
      return names.length > 0 ? pickOne(names, rng) : undefined;
    }
    case "surname":
      return placeholders || !STREET_DATA.surnameCultures.includes(ctx.culture.key) ? "[surname]" : gnWord(ctx, "surname");
    case "dynasty":
      return placeholders || !DYNASTY_CULTURES.includes(ctx.culture.key) ? "[dynasty]" : gnWord(ctx, "house");
    case "holy": {
      const ov = holyOverridden(ctx.dials, ctx.culture.key, rng, "[holy person]", (c) => groupSaint(ctx.setting, rng, c, ctx.era));
      if (ov) return ov.value;
      const other = () => (placeholders ? "[holy person]" : groupSaint(ctx.setting, rng, ctx.culture.key, ctx.era));
      return ctx.context ? contextSaint(ctx.context, other, rng) : other();
    }
    case "deity": {
      // Deities brief §10.1, §10.4: the settlement's deity, or an invented one; without its own "the".
      const t = ctx.context ? ctx.context.deity ?? undefined : deityHooks()?.deityTitle({ culture: ctx.culture.key, era: ctx.era, fantastic: ctx.fantastic, tone: ctx.tone, rng, vocab: ctx.vocab });
      if (t) ctx.words.push({ pool: "deity", word: t });
      return t?.replace(/^the /, "");
    }
    case "figure":
      return routeFigure(ctx.culture.key, ctx.setting, rng);
    case "god": {
      const ov = holyOverridden(ctx.dials, ctx.culture.key, rng, "[deity]", (c) => { const g = godNames(c); return g.length > 0 ? pickOne(g, rng) : undefined; });
      if (ov) return ov.value;
      const gods = godNames(ctx.culture.key);
      return gods.length > 0 ? pickOne(gods, rng) : undefined;
    }
    case "creature":
      return creature(ctx);
    case "colour":
      return gnWord(ctx, name, true);
    case "number":
    case "quality":
    case "brandRoot":
    case "star":
    case "greek":
    case "ordinalWord":
      return gnWord(ctx, name);
    case "ordinal":
      return gnWord(ctx, "ordinalWord");
    case "trade":
      return fromPool(ctx, "streetTrades", vocabPool(ctx, "streetTrades"));
    case "goods":
      return fromPool(ctx, "streetGoods", vocabPool(ctx, "streetGoods"));
    case "weekday":
      return pickWeighted(STREET_DATA.lists.weekday, rng);
    case "discovery":
    case "headland":
      return pickOne(SHARED_LISTS[name], rng);
    case "n":
      return String(1 + Math.floor(rng() * 40));
  }
  const w = fromPool(ctx, name, vocabPool(ctx, name));
  return w?.includes("{") ? renderPattern(r, ctx, w) : w;
}

/** Renders a shape's pattern (possessives, plurals); undefined when a token has nothing to offer.
 * `values` collects each token's plain value, for the monuments' site names (§8). */
export function renderPattern<C extends BaseCtx>(r: Renderer<C>, ctx: C, pattern: string, values?: Record<string, string>): string | undefined {
  const outer = ctx.turn;
  if (ctx.context) ctx.turn = new TownTurn(ctx.context, r.self.has(pattern));
  try {
    return renderTokens(r, ctx, pattern, values);
  } finally {
    ctx.turn = outer;
  }
}

function renderTokens<C extends BaseCtx>(r: Renderer<C>, ctx: C, pattern: string, values?: Record<string, string>): string | undefined {
  let failed = false;
  const out = pattern.replace(/\{([^}]+)\}/g, (_m, raw: string) => {
    if (failed) return "";
    const [name, mod] = raw.split(":");
    const piece = r.token(ctx, name);
    if (!piece) {
      failed = true;
      return "";
    }
    if (values && !(name in values)) values[name] = piece;
    if (mod === "poss") return groupPossessive(piece, name === "trade");
    if (mod === "pl") return groupPlural(piece);
    return piece;
  });
  if (failed) return undefined;
  // §8.1: "the {buildingQual} {bw}" drops "the" before a possessive (King's Bridge).
  return out.replace(/^the (\S+'s )/, "$1");
}

// ── Shapes ──────────────────────────────────────────────────────────────────

export interface ShapeLike {
  p: string;
  w: number;
  e?: RouteEra[];
  c?: string[];
  t?: GroupTone[];
  sty?: string[];
  h?: boolean;
}

/** The checks both modules make of a shape before their own: era, culture, fantastic, the sensitive and caste
 * rules, and the people the pattern needs. */
export function shapeAllowed(ctx: BaseCtx, s: ShapeLike): boolean {
  const c = ctx.culture;
  if (s.e && !s.e.includes(ctx.era)) return false;
  if (!cultureAllowed(saintShapeCultures(s.p, s.c), c.key, ctx.era)) return false;
  if (!styleAllows(s, ctx)) return false;
  if (c.sensitive && (isFantasticEntry(s) || LIGHT_OR_GRIM(s.t))) return false;
  if (CASTE.has(c.key) && s.p.includes("{trade")) return false;
  if (ctx.mode === "invented" && !ctx.founder && s.p.includes("{founder") && personNames(peopleCultureOf(ctx.dials, c.key)).length === 0) return false;
  if (ctx.mode === "invented" && s.p.includes("{patron") && personNames(peopleCultureOf(ctx.dials, c.key)).length === 0) return false;
  if (ctx.mode === "invented" && s.p.includes("{owner") && ownerNames(ctx).length === 0) return false;
  if (s.p.includes("{god") && (godNames(c.key).length === 0 || !SHARED_LISTS.godCultures.includes(c.key))) return false;
  if (namesSaint(s.p) && !saintsAllowed(c.key, ctx.era)) return false;
  return true;
}

// ── Batches ─────────────────────────────────────────────────────────────────

export interface BatchItem {
  text: string;
  uses: string[];
}

/** Buildings brief §7, §9: a batch of unique names. A series draws one of each kind before any repeats,
 * keeps `keyed` uses (qualifiers, honourees) from repeating and the founder to `founderUses`. */
export function fillBatch<K extends string, N extends BatchItem>(o: {
  rng: () => number;
  count: number;
  series: boolean;
  chosen?: K;
  weights: [K, number][];
  build: (kind: K) => N | undefined;
  founderUses: number;
  keyed: string[];
  /** Style tables brief, batch 7a-2: high fantasy's word spread (a name that would repeat a style word beyond one in ten is drawn again). */
  spread?: { take(text: string): boolean };
}): N[] {
  const { rng, count, weights, chosen } = o;
  const seen = new Set<string>();
  const names: N[] = [];
  const add = (n: N | undefined): boolean => {
    if (!n || seen.has(n.text.toLowerCase()) || (o.spread && !o.spread.take(n.text))) return false;
    seen.add(n.text.toLowerCase());
    names.push(n);
    return true;
  };
  const drawKind = (): K | undefined => (chosen ? (weights.some(([k]) => k === chosen) ? chosen : undefined) : pickWeighted(weights, rng));

  if (o.series) {
    const used = new Set<string>();
    let founders = 0;
    // §9: one of each kind offered before any repeats.
    let round: [K, number][] = [];
    const nextKind = (): K | undefined => {
      if (chosen) return drawKind();
      if (round.length === 0) round = [...weights];
      const k = pickWeighted(round, rng);
      return k;
    };
    for (let idle = 0; idle < 80 && names.length < count; ) {
      const k = nextKind();
      if (!k) break;
      const n = o.build(k);
      const fresh = !!n && !n.uses.some((u) => o.keyed.some((p) => u.startsWith(p)) && used.has(u)) && (!n.uses.includes("founder") || founders < o.founderUses);
      if (fresh && add(n)) {
        for (const u of n.uses) used.add(u);
        if (n.uses.includes("founder")) founders++;
        round = round.filter(([x]) => x !== k);
        idle = 0;
      } else idle++;
    }
  } else {
    for (let attempt = 0; attempt < count * 50 && names.length < count; attempt++) {
      const k = drawKind();
      if (!k) break;
      add(o.build(k));
    }
  }
  return names;
}
