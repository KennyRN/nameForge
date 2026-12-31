// A place with its contents (docs/single-tables-brief.md §8, milestone 6): "everything in a pass". One press offers a few names for the place itself (the anchor) and draws eight to
// twelve things inside it, grouped by kind. What a place can hold is `contains` in tags.json; each name is drawn by the module its kind belongs to, as that module draws it on its own.
// One level only: the things inside hold nothing themselves. At most a third of them are named after the anchor; those keep their pattern, so a new anchor renames them.
// Each item has a seed of its own (batch seed, place in the list, how often it was redone), so redoing one leaves the others alone. No Obsidian imports.

import type { Fantastic } from "../styleLayer";
import lensData from "../data/lens.json";
import type { Dials } from "../dials";
import { biomeMatches, type BiomeCatalogue, BUILT_IN_BIOMES } from "../biomes";
import { type BuildingKind, BUILDING_KINDS, buildingKindWeights, generateBuildingNames } from "../buildings/engine";
import { DEITY_KINDS, deityCultureOffered, generateDeityNames } from "../deities/engine";
import type { GroupPeople, GroupSafeguards, GroupToneChoice } from "../groups/engine";
import { generateInnNames, INN_KINDS, type InnKind, innKindsOffered, type InnSetting } from "../inns/engine";
import { inCultureGroup } from "../lens";
import { mulberry32 } from "../markov";
import { generateMonumentNames, MONUMENT_KINDS, type MonumentKind, monumentKindWeights } from "../monuments/engine";
import { isSpaceModule } from "../places/space";
import { findRouteCulture, findRouteKind, generateRouteNames, kindEraWeight, type RouteEra, routeScales } from "../routes/engine";
import type { ScaleChoice } from "../space/scale";
import type { Vocabulary } from "../settlement/vocab";
import { anchorFeatures, type AnchorShape, anchorShapesFor, type FeatureInfo, findFeature, moduleOfSetting, offeredExtras } from "../tableData";
import { EARTHLY_MODULES, findWaterKind, generateWatersNames, waterEras, type WatersEarthly } from "../waters/engine";
import { findWildsKind, generateWildsNames, isPlaceModule, WILDS_MODULES, wildsBiomes, wildsEras, wildsKindLive, type WildsLikeModule } from "../wilds/engine";

export const CONTENTS_RULES = (lensData as unknown as { contents: { count: number; min: number; max: number; candidates: number; anchorShare: number } }).contents;

/** The seed steps: far apart, so no two items of a batch, nor two tries of one item, share a stream. */
const ITEM_STEP = 7919;
const REROLL_STEP = 104729;
const TRY_STEP = 15485863;
const PLAN_SALT = 0x51ab1e5;
const ANCHOR_SALT = 0xa2c402;
/** How many batches are drawn for an item whose names are all taken. */
const TRIES = 6;
const PER_TRY = 3;

// ── The module that draws a kind ────────────────────────────────────────────

export type ContentsModule = WildsLikeModule | WatersEarthly;
export const isWatersModule = (m: string): m is WatersEarthly => (EARTHLY_MODULES as string[]).includes(m);
const isWildsLike = (m: string): m is WildsLikeModule => (WILDS_MODULES as string[]).includes(m) || isPlaceModule(m);
const moduleHasKind = (m: string, kind: string): boolean => (isWatersModule(m) ? !!findWaterKind(m, kind) : isWildsLike(m) ? !!findWildsKind(m, kind) : false);

/** The settings an anchor can be asked for in ("a hill in moor country"): those whose module draws it, its main one first. */
export function anchorSettings(feature: string): string[] {
  const f = findFeature(feature);
  if (!f) return [];
  return [f.main, ...f.settings.filter((s) => s !== f.main)].filter((s) => moduleHasKind(moduleOfSetting(s) ?? "", feature));
}
/** The module that names the anchor in a setting (its main one unless another is chosen). */
export function anchorModule(feature: string, setting?: string): ContentsModule {
  const all = anchorSettings(feature);
  return moduleOfSetting(setting && all.includes(setting) ? setting : all[0]) as ContentsModule;
}
/** The places a user can ask for the contents of. */
export const contentsAnchors = (): FeatureInfo[] => anchorFeatures().filter((f) => anchorSettings(f.key).length > 0);

type Source =
  | { engine: "wilds"; module: WildsLikeModule; kind: string }
  | { engine: "waters"; module: WatersEarthly; kind: string }
  | { engine: "routes"; kind: string }
  | { engine: "inns"; kind: InnKind }
  | { engine: "buildings"; kind: BuildingKind }
  | { engine: "monuments"; kind: MonumentKind }
  | { engine: "sacred" };

/** Which engine names a thing inside an anchor. A settlement takes the anchor's own country where that has settlements, so a hamlet in a fen is a fenland one. */
export function sourceOf(child: string, module: ContentsModule): Source | undefined {
  const f = findFeature(child);
  if (!f) return undefined;
  if (child === "settlement") return { engine: "wilds", module: isWildsLike(module) && moduleHasKind(module, child) ? module : "farmland", kind: child };
  if (f.main === "sacred") return { engine: "sacred" };
  if (f.main === "urban") {
    const kind = child.replace(/^(building|monument)-/, "");
    if (f.parent === "building") return { engine: "buildings", kind: kind as BuildingKind };
    if (f.parent === "monument") return { engine: "monuments", kind: kind as MonumentKind };
    return { engine: "inns", kind: kind as InnKind };
  }
  const own = moduleOfSetting(f.main) ?? "";
  if (own === "routeNames") return { engine: "routes", kind: child };
  if (isWatersModule(own)) return { engine: "waters", module: own, kind: child };
  return isWildsLike(own) ? { engine: "wilds", module: own, kind: child } : undefined;
}

/** The heading a kind's names stand under: the kind's own words in its module ("Peaks and summits"). */
export function contentsHeading(child: string, module: ContentsModule): string {
  const s = sourceOf(child, module);
  const text = !s ? child
    : s.engine === "wilds" ? findWildsKind(s.module, s.kind)?.menu
    : s.engine === "waters" ? findWaterKind(s.module, s.kind)?.menu
    : s.engine === "routes" ? findRouteKind(s.kind)?.menu
    : s.engine === "inns" ? INN_KINDS.find((k) => k.key === s.kind)?.menu
    : s.engine === "buildings" ? BUILDING_KINDS.find((k) => k.key === s.kind)?.menu
    : s.engine === "monuments" ? MONUMENT_KINDS.find((k) => k.key === s.kind)?.menu
    : DEITY_KINDS.find((k) => k.key === "place")?.menu;
  return text ?? child;
}

// ── Options and results ─────────────────────────────────────────────────────

/** The merged safeguard lists, by module (`wilds` modules by their own keys); the built-in lists where absent. */
export type ContentsSafeguards = Partial<Record<ContentsModule | "routes" | "inns" | "buildings" | "monuments" | "sacred", GroupSafeguards>>;

export interface ContentsOptions {
  /** The place whose contents are drawn: a feature with `contains`. */
  anchor: string;
  /** Its setting, where it has more than one. */
  setting?: string;
  culture?: string;
  era: RouteEra;
  where?: "home" | "new" | "settled";
  scale?: ScaleChoice;
  fantastic?: Fantastic;
  region?: string;
  biome?: string;
  tone?: GroupToneChoice;
  people?: GroupPeople;
  dials?: Dials;
  extras?: string[];
  count?: number;
  seed?: number;
  safeguards?: ContentsSafeguards;
  honourees?: string[];
  vocab?: Vocabulary;
  catalogue?: BiomeCatalogue;
}

export interface ContentsItem {
  /** Its place in the list: with the batch seed and `reroll`, its seed. */
  index: number;
  /** The feature it is. */
  kind: string;
  reroll: number;
  pinned: boolean;
  text: string;
  /** Set when it is named after the anchor: the shape, with `{anchor}` unfilled. */
  shape?: { p: string; alt?: string };
}
export interface ContentsAnchor {
  text: string;
  /** The names offered for the place. */
  candidates: string[];
  reroll: number;
}
export interface Contents {
  options: ContentsOptions & { count: number; seed: number };
  anchor: ContentsAnchor;
  items: ContentsItem[];
  notices: string[];
}

export const contentsCount = (n: number | undefined): number => Math.min(CONTENTS_RULES.max, Math.max(CONTENTS_RULES.min, Math.round(n ?? CONTENTS_RULES.count)));
/** The most items of a batch that may be named after the anchor. */
export const mentionCap = (count: number): number => Math.floor(count * CONTENTS_RULES.anchorShare);

// ── What the place can hold here ────────────────────────────────────────────

const EXTRA_BOOST = (lensData as unknown as { settings: { extraBoost: number } }).settings.extraBoost;
/** The culture whose shapes the names follow: the naming style dial, else the culture. */
const namingCulture = (o: ContentsOptions): string => o.dials?.namingStyle ?? o.culture ?? "general";
const urbanSetting = (module: ContentsModule, anchor: string): InnSetting => (module === "coastsIslands" || module === "seasLakes" ? "port" : anchor === "pass" ? "road" : "country");

/**
 * Whether a kind can be drawn in the state's era and culture. The sensitive cultures' gates stay shut: no sacred places, houses of faith or pilgrim roads are drawn for them, from here
 * as from the modules.
 */
function live(child: string, o: ContentsOptions, module: ContentsModule): boolean {
  const s = sourceOf(child, module);
  if (!s) return false;
  const culture = namingCulture(o);
  const sensitive = [culture, o.culture].some((c) => !!findRouteCulture(c)?.sensitive);
  if (sensitive && (s.engine === "sacred" || (s.engine === "buildings" && s.kind === "faith") || (s.engine === "routes" && s.kind === "pilgrim"))) return false;
  const urban = { culture, era: o.era, fantastic: o.fantastic, region: o.region, setting: urbanSetting(module, o.anchor), people: o.people };
  switch (s.engine) {
    case "wilds": return (wildsEras(s.module) as string[]).includes(o.era) && wildsKindLive(s.module, s.kind, o.era);
    case "waters": return (waterEras(s.module) as string[]).includes(o.era) && !!findWaterKind(s.module, s.kind);
    case "routes": {
      const kind = findRouteKind(s.kind);
      const scales = routeScales(o.era);
      return !!kind && (scales.length > 0 ? scales : [undefined]).some((sc) => kindEraWeight(kind, o.era, o.fantastic ?? false, sc) > 0);
    }
    case "inns": return innKindsOffered(o.era).some((k) => k.key === s.kind);
    case "buildings": return buildingKindWeights(urban).some(([k, w]) => k === s.kind && w > 0);
    case "monuments": return monumentKindWeights(urban).some(([k, w]) => k === s.kind && w > 0);
    case "sacred": return deityCultureOffered(culture);
  }
}

/** The kinds an anchor can hold in this state, with their weights: `contains`, times the extras' boost for a kind that also belongs to a chosen extra setting. */
export function contentsKinds(o: ContentsOptions): [string, number][] {
  const module = anchorModule(o.anchor, o.setting);
  return (findFeature(o.anchor)?.contains ?? [])
    .filter((c) => live(c.feature, o, module))
    .map((c) => [c.feature, (o.extras ?? []).reduce((w, e) => (findFeature(c.feature)!.settings.includes(e) ? w * EXTRA_BOOST : w), c.w)]);
}

/** The fewest kinds a place must be able to hold before it is offered. */
export const FEWEST_KINDS = 4;
/** Whether an anchor is offered in a state: its own module names it in the era, and it can hold enough kinds of thing there. */
export function anchorOffered(o: ContentsOptions): boolean {
  if (anchorSettings(o.anchor).length === 0) return false;
  const m = anchorModule(o.anchor, o.setting);
  const own = isWatersModule(m) ? (waterEras(m) as string[]).includes(o.era) : (wildsEras(m) as string[]).includes(o.era) && wildsKindLive(m, o.anchor, o.era);
  return own && contentsKinds(o).length >= FEWEST_KINDS;
}

function pick<T>(entries: readonly (readonly [T, number])[], rng: () => number): T | undefined {
  const total = entries.reduce((n, [, w]) => n + w, 0);
  if (total <= 0) return undefined;
  let at = rng() * total;
  for (const [v, w] of entries) if ((at -= w) < 0) return v;
  return entries[entries.length - 1][0];
}

/** How many kinds a batch spreads over: four or five, six for a full twelve. */
const groupsWanted = (count: number, rng: () => number): number => (count >= 12 ? 5 : 4) + (rng() < 0.5 ? 1 : 0);

/** The kinds of the open places: new kinds until there are enough, then repeats among those drawn. Kept items count towards both. */
function planKinds(kinds: readonly [string, number][], open: number, kept: readonly string[], rng: () => number): string[] {
  const counts = new Map<string, number>();
  for (const k of kept) counts.set(k, (counts.get(k) ?? 0) + 1);
  const wanted = Math.min(groupsWanted(open + kept.length, rng), kinds.length);
  const out: string[] = [];
  while (out.length < open) {
    const fresh = kinds.filter(([k]) => !counts.has(k));
    // A repeat goes to the kinds with fewest names first, so no group runs away with the list.
    const least = Math.min(...[...counts.values(), Infinity]);
    const again = kinds.filter(([k]) => counts.has(k) && counts.get(k)! <= least + 1);
    const next = pick(counts.size < wanted && fresh.length > 0 ? fresh : again.length > 0 ? again : kinds, rng);
    if (next === undefined) break;
    counts.set(next, (counts.get(next) ?? 0) + 1);
    out.push(next);
  }
  return out;
}

// ── Names after the anchor ──────────────────────────────────────────────────

const LAST_WORD = /([\p{L}'’]+)$/u;
/** Whether the anchor's name can stand in front of a word ("Alder Gap Inn"), or needs the other wording ("the Inn at the Door of the Winds"). */
export function leadsWell(anchor: string, p: string): boolean {
  if (/^the /i.test(anchor) || /[’']s?(\s|$)/.test(anchor) || /[[\]]/.test(anchor)) return false;
  const words = anchor.split(/\s+/);
  if (words.length > 3 || words.some((w) => /^\p{Ll}/u.test(w))) return false;
  const own = p.replace("{anchor}", "").trim().toLowerCase();
  return (LAST_WORD.exec(anchor)?.[1] ?? "").toLowerCase() !== own;
}
/** A shape with the anchor's name in it. "The" is small inside a name, as the modules write it. */
export function fillAnchor(shape: { p: string; alt?: string }, anchor: string): string {
  const p = shape.alt && !leadsWell(anchor, shape.p) ? shape.alt : shape.p;
  const text = p.replace("{anchor}", p.startsWith("{anchor}") ? anchor : anchor.replace(/^The /, "the "));
  return text.replace(/\bthe the\b/gi, "the");
}

const cultureFits = (c: readonly string[] | undefined, culture: string, era: RouteEra): boolean => {
  if (!c) return true;
  const hit = (k: string) => k === culture || inCultureGroup(k, culture, era);
  const barred = c.filter((k) => k.startsWith("!")).map((k) => k.slice(1));
  const named = c.filter((k) => !k.startsWith("!"));
  return !barred.some(hit) && (named.length === 0 || named.some(hit));
};
const anchorShapeChoices = (child: string, o: ContentsOptions): readonly AnchorShape[] =>
  anchorShapesFor(child, o.anchor).filter((s) => (!s.e || s.e.includes(o.era)) && cultureFits(s.c, namingCulture(o), o.era));

// ── Drawing ─────────────────────────────────────────────────────────────────

const norm = (s: string) => s.toLowerCase().replace(/^the /, "").trim();

/** Names of one kind, from its own module with the state's lens. */
function drawNames(source: Source, o: ContentsOptions, module: ContentsModule, count: number, seed: number): { names: string[]; notices: string[] } {
  const offers = (key: string): { extras: string[] } => ({ extras: (o.extras ?? []).filter((e) => offeredExtras(key).includes(e)) });
  const g = o.safeguards ?? {};
  const common = { culture: o.culture, era: o.era, fantastic: o.fantastic, region: o.region, tone: o.tone, people: o.people, ...(o.dials ? { dials: o.dials } : {}), vocab: o.vocab, catalogue: o.catalogue, count, seed };
  const setting = urbanSetting(module, o.anchor);
  const batch = ((): { names: { text: string }[]; notices: string[] } => {
    switch (source.engine) {
      case "wilds": {
        const biome = o.biome && wildsBiomes(source.module, o.catalogue ?? BUILT_IN_BIOMES).some((b) => biomeMatches(b, o.biome)) ? o.biome : undefined;
        const space = isSpaceModule(source.module);
        // Space has no home country; and the scale link belongs to space alone.
        const where = space && o.where !== "settled" ? "new" : o.where;
        return generateWildsNames({ ...common, module: source.module, kind: source.kind, where, biome, ...(space && o.scale && o.scale !== "any" ? { scale: o.scale } : {}), safeguards: g[source.module], ...offers(source.module) });
      }
      case "waters": return generateWatersNames({ ...common, module: source.module, kind: source.kind, where: o.where, biome: o.biome, safeguards: g[source.module], ...offers(source.module) });
      case "routes": return generateRouteNames({ ...common, kind: source.kind as never, safeguards: g.routes, ...offers("routeNames") });
      case "inns": return generateInnNames({ ...common, kind: source.kind, setting, safeguards: g.inns, routeSafeguards: g.routes, landmarkSafeguards: g.buildings, monumentSafeguards: g.monuments, honourees: o.honourees, ...offers("innNames") });
      case "buildings": return generateBuildingNames({ ...common, kind: source.kind, setting, safeguards: g.buildings, ...offers("buildingNames") });
      case "monuments": return generateMonumentNames({ ...common, kind: source.kind, setting, safeguards: g.monuments, honourees: o.honourees, ...offers("monumentNames") });
      case "sacred": {
        const { people, ...rest } = common;
        return generateDeityNames({ ...rest, kind: "place", names: people === "placeholders" ? "placeholder" : "titles", safeguards: g.sacred, ...offers("sacredPlaces") });
      }
    }
  })();
  return { names: batch.names.map((n) => n.text), notices: batch.notices };
}

const itemSeed = (seed: number, index: number, reroll: number): number => (seed + (index + 1) * ITEM_STEP + reroll * REROLL_STEP) >>> 0;

/** The item at a place in the list: named after the anchor when `mention` is set and a shape suits, else drawn as its module draws it, the first name not already taken. */
function drawItem(o: Contents["options"], module: ContentsModule, slot: { index: number; kind: string; reroll: number }, mention: boolean, anchor: string, taken: ReadonlySet<string>): ContentsItem | undefined {
  const seed = itemSeed(o.seed, slot.index, slot.reroll);
  const base = { ...slot, pinned: false };
  if (mention) {
    const rng = mulberry32(seed);
    let shapes = anchorShapeChoices(slot.kind, o).map((s) => [s, s.w] as const);
    while (shapes.length > 0) {
      const s = pick(shapes, rng)!;
      const text = fillAnchor(s, anchor);
      if (!taken.has(norm(text))) return { ...base, text, shape: { p: s.p, ...(s.alt ? { alt: s.alt } : {}) } };
      shapes = shapes.filter(([x]) => x !== s);
    }
  }
  const source = sourceOf(slot.kind, module);
  if (!source) return undefined;
  for (let t = 0; t < TRIES; t++) {
    const text = drawNames(source, o, module, PER_TRY, (seed + t * TRY_STEP) >>> 0).names.find((n) => !taken.has(norm(n)));
    if (text !== undefined) return { ...base, text };
  }
  return undefined;
}

function drawAnchor(o: Contents["options"], module: ContentsModule, reroll: number, avoid: ReadonlySet<string>): { anchor?: ContentsAnchor; notices: string[] } {
  const source: Source = isWatersModule(module) ? { engine: "waters", module, kind: o.anchor } : { engine: "wilds", module, kind: o.anchor };
  const candidates: string[] = [];
  let notices: string[] = [];
  for (let t = 0; t < TRIES && candidates.length < CONTENTS_RULES.candidates; t++) {
    const b = drawNames(source, o, module, CONTENTS_RULES.candidates, ((o.seed ^ ANCHOR_SALT) + reroll * REROLL_STEP + t * TRY_STEP) >>> 0);
    if (t === 0) notices = b.notices;
    for (const n of b.names) if (candidates.length < CONTENTS_RULES.candidates && !avoid.has(norm(n)) && !candidates.some((c) => norm(c) === norm(n))) candidates.push(n);
  }
  return candidates.length > 0 ? { anchor: { text: candidates[0], candidates, reroll }, notices } : { notices };
}

/** In the order the place lists its kinds, and as drawn within a kind. */
function ordered(items: readonly ContentsItem[], anchor: string): ContentsItem[] {
  const order = (findFeature(anchor)?.contains ?? []).map((c) => c.feature);
  return [...items].sort((a, b) => order.indexOf(a.kind) - order.indexOf(b.kind) || a.index - b.index);
}

/** The open places of a batch filled around the items kept. */
function fillOpen(o: Contents["options"], anchor: ContentsAnchor, kept: readonly ContentsItem[], open: readonly { index: number; reroll: number }[], round: number): { items: ContentsItem[]; notices: string[] } {
  const module = anchorModule(o.anchor, o.setting);
  const rng = mulberry32(((o.seed ^ PLAN_SALT) + round * REROLL_STEP) >>> 0);
  const kinds = contentsKinds(o);
  const plan = planKinds(kinds, open.length, kept.map((i) => i.kind), rng);
  // Which of them are named after the anchor: each may be, in a shuffled order, until the share is full.
  let room = mentionCap(o.count) - kept.filter((i) => i.shape).length;
  const mention = new Set<number>();
  for (const at of plan.map((_, i) => [i, rng()] as const).sort((a, b) => a[1] - b[1]).map(([i]) => i)) {
    if (rng() < CONTENTS_RULES.anchorShare && room > 0 && anchorShapeChoices(plan[at], o).length > 0) { mention.add(at); room--; }
  }
  const taken = new Set([...kept.map((i) => norm(i.text)), ...anchor.candidates.map(norm), norm(anchor.text)]);
  const items: ContentsItem[] = [...kept];
  const dry = new Set<string>();
  plan.forEach((kind, i) => {
    let item = dry.has(kind) ? undefined : drawItem(o, module, { ...open[i], kind }, mention.has(i), anchor.text, taken);
    // A kind with no name left to give here (a small list, or none for the culture) gives its place to another.
    while (!item) {
      dry.add(kind);
      const next = pick(kinds.filter(([k]) => !dry.has(k)), rng);
      if (next === undefined) break;
      item = drawItem(o, module, { ...open[i], kind: next }, false, anchor.text, taken);
      kind = next;
    }
    if (!item) return;
    taken.add(norm(item.text));
    items.push(item);
  });
  const notices = items.length < kept.length + open.length ? [`Only ${items.length} of ${o.count} names: this place holds little in this era and culture.`] : [];
  return { items: ordered(items, o.anchor), notices };
}

/** A place and its contents. The same options and seed give the same names. */
export function generateContents(options: ContentsOptions): Contents {
  if (!contentsAnchors().some((f) => f.key === options.anchor)) throw new Error(`Nothing is listed inside “${options.anchor}”.`);
  const seed = options.seed !== undefined && Number.isFinite(options.seed) ? options.seed >>> 0 : (Math.random() * 0xffffffff) >>> 0;
  const o = { ...options, count: contentsCount(options.count), seed };
  const { anchor, notices } = drawAnchor(o, anchorModule(o.anchor, o.setting), 0, new Set());
  if (!anchor) return { options: o, anchor: { text: "", candidates: [], reroll: 0 }, items: [], notices };
  const filled = fillOpen(o, anchor, [], Array.from({ length: o.count }, (_, index) => ({ index, reroll: 0 })), 0);
  return { options: o, anchor, items: filled.items, notices: [...notices, ...filled.notices] };
}

// ── Changing what was drawn (§8.6) ──────────────────────────────────────────

/** Another name for the place: every item named after it follows. */
export function setAnchor(c: Contents, text: string): Contents {
  return { ...c, anchor: { ...c.anchor, text }, items: c.items.map((i) => (i.shape ? { ...i, text: fillAnchor(i.shape, text) } : i)), notices: [] };
}
/** New names to choose from for the place; its contents stay. */
export function rerollAnchor(c: Contents): Contents {
  const avoid = new Set([...c.items.filter((i) => !i.shape).map((i) => norm(i.text)), ...c.anchor.candidates.map(norm)]);
  const { anchor } = drawAnchor(c.options, anchorModule(c.options.anchor, c.options.setting), c.anchor.reroll + 1, avoid);
  return anchor ? setAnchor({ ...c, anchor }, anchor.text) : { ...c, notices: ["No new names for the place."] };
}
/** One item redone, as the same kind of thing; no other item changes. */
export function rerollItem(c: Contents, index: number): Contents {
  const old = c.items.find((i) => i.index === index);
  if (!old) return c;
  const o = c.options;
  const reroll = old.reroll + 1;
  const taken = new Set([...c.items.map((i) => norm(i.text)), norm(c.anchor.text)]);
  const others = c.items.filter((i) => i.shape && i.index !== index).length;
  const mention = others < mentionCap(o.count) && mulberry32((itemSeed(o.seed, index, reroll) ^ PLAN_SALT) >>> 0)() < CONTENTS_RULES.anchorShare;
  const next = drawItem(o, anchorModule(o.anchor, o.setting), { index, kind: old.kind, reroll }, mention, c.anchor.text, taken);
  if (!next) return { ...c, notices: [`No new names for ${contentsHeading(old.kind, anchorModule(o.anchor, o.setting)).toLowerCase()}.`] };
  return { ...c, items: c.items.map((i) => (i.index === index ? { ...next, pinned: old.pinned } : i)), notices: [] };
}
export const togglePin = (c: Contents, index: number): Contents => ({ ...c, items: c.items.map((i) => (i.index === index ? { ...i, pinned: !i.pinned } : i)), notices: [] });
/** Every item that isn't kept redone, their kinds drawn afresh around the kept ones. */
export function rerollRest(c: Contents): Contents {
  const kept = c.items.filter((i) => i.pinned);
  const round = Math.max(0, ...c.items.map((i) => i.reroll)) + 1;
  const held = new Set(kept.map((i) => i.index));
  const open = Array.from({ length: c.options.count }, (_, index) => ({ index, reroll: round })).filter((s) => !held.has(s.index));
  return { ...c, ...fillOpen(c.options, c.anchor, kept, open, round) };
}
/** The place and every item that isn't kept. */
export const rerollAll = (c: Contents): Contents => rerollRest(rerollAnchor(c));

/** The items under their headings. */
export function contentsGroups(c: Contents): { kind: string; heading: string; items: ContentsItem[] }[] {
  const module = anchorModule(c.options.anchor, c.options.setting);
  const out: { kind: string; heading: string; items: ContentsItem[] }[] = [];
  for (const i of ordered(c.items, c.options.anchor)) {
    const last = out[out.length - 1];
    if (last && last.kind === i.kind) last.items.push(i);
    else out.push({ kind: i.kind, heading: contentsHeading(i.kind, module), items: [i] });
  }
  return out;
}
