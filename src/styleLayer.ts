// Style tables brief §2, batch 7a-1: the shared style layer, which every module draws through. A fantastic world is one style, set by its era (lens.json → worlds); an entry
// tagged `sty` is drawn only by those styles; and each name takes either the style's route or the culture's. The shares are in lens.json → styleLayer. The plain
// world of the future eras is a style too, science fiction (batch 7b). In any other plain world nothing here filters, weighs or draws from a random stream, so realistic output is untouched. No Obsidian imports.

import lensData from "./data/lens.json";

export type StyleRoute = "style" | "culture";

const LENS = lensData as unknown as {
  worlds: { rows: { key: string; eras: string[]; plain: { style: string }; fantastic: { style: string }; more?: { style: string }[] }[] };
  styles: { key: string; eras: string[] }[];
  styleLayer: { share: { default: number; general: number; modules?: Record<string, number>; fullShare?: string[] }; fullAt: number; wordsToFill: number; wordBoost: number; marks: { steam: string; urban: string } };
};
export const STYLE_LAYER = LENS.styleLayer;

/** Batch 7d: the worlds an era has beside its realistic and its first fantastic one, named by their style. */
export type MoreWorld = "dieselpunk" | "cyberpunk" | "post-apocalyptic";
/** The fantastic switch every module stores: off; on, for the era's first fantastic world; or one of its further worlds. Any value but `false` is a fantastic world. */
export type Fantastic = boolean | MoreWorld;
const MORE = new Map<string, string[]>(LENS.styles.filter((s) => LENS.worlds.rows.some((r) => r.more?.some((m) => m.style === s.key))).map((s) => [s.key, s.eras]));
export const MORE_WORLDS = [...MORE.keys()] as MoreWorld[];
export const isMoreWorld = (value: unknown): value is MoreWorld => typeof value === "string" && MORE.has(value);
/** A further world where the era has it; elsewhere the era's first fantastic world, so that a stored state runs in any era. */
export const worldIn = (era: string | undefined, fantastic: Fantastic): Fantastic => (isMoreWorld(fantastic) && era !== undefined && !MORE.get(fantastic)!.includes(era) ? true : fantastic);
/** The switch as a preset stores it: "true", "false" or a further world's name; undefined for anything else. */
export const readFantastic = (text: string | undefined): Fantastic | undefined => (text === "true" ? true : text === "false" ? false : isMoreWorld(text) ? text : undefined);

const BY_ERA = new Map<string, string>(LENS.worlds.rows.flatMap((r) => r.eras.map((e): [string, string] => [e, r.fantastic.style])));

/** Batch 7b: science fiction, the plain world of the future eras, is a layer too: its entries are tagged `realistic`, and only those eras' plain worlds draw them. */
const PLAIN_LAYER = new Map<string, string>(LENS.worlds.rows.filter((r) => r.key === "future").flatMap((r) => r.eras.map((e): [string, string] => [e, r.plain.style])));

/** The style of a world in an era: a fantastic world's own, science fiction's in a plain future one, and undefined in any other plain world. */
export const styleFor = (era: string | undefined, fantastic: Fantastic | undefined): string | undefined => {
  if (!era) return undefined;
  const world = worldIn(era, fantastic ?? false);
  return typeof world === "string" ? world : (world ? BY_ERA : PLAIN_LAYER).get(era);
};

/**
 * Batch 7b: where a genre's names are drawn, for the modules that store a genre and not an era (a setting code: FH is high fantasy, SF the future in either world, SP steampunk,
 * and, since batch 7d, MF contemporary fantasy, DP dieselpunk, CP cyberpunk and PA the post-apocalyptic world; the rest take no style layer).
 */
export function settingWhere(setting: string, fantastic: Fantastic | undefined): { era: string; fantastic: Fantastic } {
  switch (setting) {
    case "SF": return { era: "IS", fantastic: !!fantastic };
    case "SP": return { era: "ST", fantastic: true };
    case "MF": return { era: "MO", fantastic: true };
    case "DP": return { era: "MO", fantastic: "dieselpunk" };
    case "CP": return { era: "NF", fantastic: "cyberpunk" };
    case "PA": return { era: "MO", fantastic: "post-apocalyptic" };
    default: return { era: "MD", fantastic: setting === "FH" };
  }
}

/** The one style of a list of eras (a genre's, or a craft's technology level): the modern era's before the steam age's, as the modern genre is labelled. */
export function styleForEras(eras: readonly string[] | undefined, fantastic: Fantastic = true): string | undefined {
  if (!eras || eras.length === 0) return undefined;
  if (typeof fantastic === "string") return eras.some((e) => worldIn(e, fantastic) === fantastic) ? fantastic : styleForEras(eras);
  return styleFor(eras.includes("MO") ? "MO" : eras[0], true);
}

/** An entry's own switches: `sty`, the styles that draw it; `h: false`, realistic worlds only. */
export interface StyleTagged {
  sty?: readonly string[];
  h?: boolean;
}

/** Whether an entry may be drawn here. */
export function styleAllows(e: StyleTagged, where: { era?: string; fantastic?: Fantastic }): boolean {
  if (e.h === false && where.fantastic) return false;
  if (!e.sty) return true;
  const style = styleFor(where.era, where.fantastic);
  return !!style && e.sty.includes(style);
}

/** Batch 7b: whether an entry is a fantastic style's. The sensitive cultures take no fantastic style's shapes; science fiction's are ordinary names and stay open to them. */
export const isFantasticEntry = (e: StyleTagged): boolean => !!e.sty && !e.sty.includes("realistic");

/** Whether an entry is the chosen style's own. */
export const isOwnStyle = (e: StyleTagged, style: string | undefined): boolean => !!style && !!e.sty?.includes(style);

const rule = (words: string) => new RegExp(`(?<![\\p{L}])(?:${words})`, "iu");
const STEAM = rule(STYLE_LAYER.marks.steam);
const URBAN = rule(STYLE_LAYER.marks.urban);
const MARKS = new Map<string, string[]>();

/** The styles of a fantastic word that carries no `sty` list (a 5c `*` word, a shared creature), by the sorting table's rules. */
export function markedStyles(text: string, eras?: readonly string[] | null): string[] {
  const key = `${text}|${eras?.join() ?? ""}`;
  let found = MARKS.get(key);
  if (!found) {
    const only = (list: string[]) => !!eras && eras.length > 0 && eras.every((e) => list.includes(e));
    found = only(["ST"]) || STEAM.test(text) ? ["steampunk"] : only(["NF", "IS"]) ? ["space-opera"] : URBAN.test(text) ? ["high-fantasy", "contemporary-fantasy"] : ["high-fantasy"];
    MARKS.set(key, found);
  }
  return found;
}

/** Whether a shared creature joins a fantastic world's lists. */
export function creatureAllowed(name: string, style: string | undefined): boolean {
  return !!style && markedStyles(name).includes(style);
}

/**
 * The style's words in a list, by the route. The culture route (and a module with no style shapes) weighs them ×`wordBoost`; the style route draws only them where the list
 * has enough of them to fill a batch, and otherwise weighs them the same way.
 */
export function styleWords<E extends StyleTagged>(items: [E, number][], where: { era?: string; fantastic?: Fantastic; route?: StyleRoute }): [E, number][] {
  const style = styleFor(where.era, where.fantastic);
  if (!style) return items;
  const own = items.filter(([e]) => isOwnStyle(e, style));
  if (own.length === 0) return items;
  if (where.route === "style" && own.length >= STYLE_LAYER.wordsToFill) return own;
  return items.map(([e, w]): [E, number] => [e, isOwnStyle(e, style) ? w * STYLE_LAYER.wordBoost : w]);
}

const STYLED = new WeakSet<object>();
/** Marks a name drawn on the style route: the culture's signature frames never replace it. */
export const markStyled = <T extends object>(name: T): T => (STYLED.add(name), name);
export const isStyled = (name: object): boolean => STYLED.has(name);

export interface Routed<T> {
  route?: StyleRoute;
  /** The plans the route draws from. */
  list: [T, number][];
}

/**
 * The roll for one name: the style route, with the style's own plans, for its share; otherwise the culture route, with the other plans given (there may be none). A list with fewer
 * than `fullAt` style shapes takes that fraction of the share, so that no shape carries it alone. With no style, or no style plans, nothing is drawn from the stream. An engine
 * with several routes rolls this first and then runs its own.
 */
export function rollStyle<T>(plans: [T, number][], tagOf: (plan: T) => StyleTagged, where: { era?: string; fantastic?: Fantastic; culture: string; module?: string }, rng: () => number): Routed<T> {
  const style = styleFor(where.era, where.fantastic);
  if (!style) return { list: plans };
  const own = plans.filter(([p]) => isOwnStyle(tagOf(p), style));
  if (own.length === 0) return { route: "culture", list: plans };
  const shapes = new Set(own.map(([p]) => JSON.stringify(tagOf(p)))).size;
  // Brief 8 §44.2 (5D): a module may take its own share (the town modules, whose style shapes are few and plain); General keeps its own.
  const base = where.culture === "general" ? STYLE_LAYER.share.general : (where.module !== undefined && !STYLE_LAYER.share.fullShare?.includes(style) ? STYLE_LAYER.share.modules?.[where.module] : undefined) ?? STYLE_LAYER.share.default;
  const share = base * Math.min(1, shapes / STYLE_LAYER.fullAt);
  return rng() < share ? { route: "style", list: own } : { route: "culture", list: plans.filter(([p]) => !isOwnStyle(tagOf(p), style)) };
}

/** The route for one name from every plan it could take; where the culture has no plans of its own, the style's draw them all. */
export function routePlans<T>(plans: [T, number][], tagOf: (plan: T) => StyleTagged, where: { era?: string; fantastic?: Fantastic; culture: string; module?: string }, rng: () => number): Routed<T> {
  const found = rollStyle(plans, tagOf, where, rng);
  return found.list.length === 0 && plans.length > 0 ? { route: "style", list: plans } : found;
}

/** A culture-route list without the style's shapes (all of it where nothing else is left). With no style, the list itself. */
export function withoutStyle<T>(plans: [T, number][], tagOf: (plan: T) => StyleTagged, where: { era?: string; fantastic?: Fantastic }): [T, number][] {
  const style = styleFor(where.era, where.fantastic);
  if (!style) return plans;
  return plans.filter(([p]) => !isOwnStyle(tagOf(p), style));
}
