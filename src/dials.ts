// Brief 8 §7 and §21 (milestone 4B): the four dials of a place or urban state. Naming style decides whose shapes, generic words and fault rules are used; people, which culture fills
// the people roles; holy, who fills the holy roles; land, which biome the animals, trees, crops and terrain words come from. A dial left unset means "the culture", and a state
// with every dial unset draws exactly as before. No Obsidian imports.

import { engineCulture } from "./lens";
import { holyWords, personWords } from "./tableData";
import NAMES from "./data/tables/names.json";
import { breaksSacred, breaksSaints, breaksSaintsOrStones, breaksStones, drawSaint, SAINT_WORDING, saintsAllowed, sensitiveParent } from "./saints";

/** The holy dial's values besides a culture key. */
export const HOLY_KINDS = ["spirits", "non-religious", "placeholders"] as const;
export type HolyKind = (typeof HOLY_KINDS)[number];

export interface Dials {
  /** A culture key: whose shapes, generic words, word order and fault rules a name follows. */
  namingStyle?: string;
  /** A culture key: whose people tables fill the people roles. */
  people?: string;
  /** A culture key, or `spirits`, `non-religious` or `placeholders`: who fills the holy roles. */
  holy?: string;
  /** A biome id: where the animals, trees, crops and terrain words come from. */
  land?: string;
  /** Set by `withDials`: the state's own culture, which every unset dial follows. */
  lens?: string;
}

/** What the filler reads of the dials. */
export type FillDials = Pick<Dials, "people" | "holy" | "land" | "lens">;

export const isHolyKind = (holy: string | undefined): holy is HolyKind => !!holy && (HOLY_KINDS as readonly string[]).includes(holy);

/** The tables are bundled as text and parsed on first use. */
let holyParsed: { spirits: string[]; civic: string[]; descriptions: string[] } | undefined;
const holyLists = () => (holyParsed ??= (JSON.parse(NAMES as unknown as string) as { holy: { spirits: string[]; civic: string[]; descriptions: string[] } }).holy);

/**
 * The options of an engine, with the naming style as its culture and the lens culture kept in `dials.lens`. Options with no dial set come back as they are, so a default state is
 * untouched. Calling it twice changes nothing more.
 */
export function withDials<T extends { culture?: string; biome?: string; people?: string; dials?: Dials }>(options: T): T {
  const d = options.dials;
  if (!d || (d.namingStyle === undefined && d.people === undefined && d.holy === undefined && d.land === undefined)) return options;
  const lens = d.lens ?? options.culture;
  // People set to placeholders leaves every person as a bracket.
  return { ...options, culture: d.namingStyle ?? options.culture, biome: d.land ?? options.biome, ...(d.people === "placeholders" ? { people: "placeholders" } : {}), dials: { ...d, lens } };
}

/** What the filler is given: the dials, or nothing for a default state. */
export const fillDialsOf = (options: { dials?: Dials }): { dials?: FillDials } => {
  const d = options.dials;
  return d && (d.people !== undefined || d.holy !== undefined || d.land !== undefined || d.lens !== undefined) ? { dials: { people: d.people, holy: d.holy, land: d.land, lens: d.lens } } : {};
};

/** Whether a land was chosen: the culture's own fills (`own: true`) then drop out and the land's words are drawn (§7.2). */
export const landChosen = (options: { dials?: Dials }): boolean => options.dials?.land !== undefined;

/** The culture whose people tables fill the people roles. */
export const peopleCultureOf = (dials: FillDials | undefined, culture: string): string => dials?.people ?? dials?.lens ?? culture;

/** The culture the holy roles follow, or undefined where the holy dial points at spirits, non-religious names or placeholders. */
export const holyCultureOf = (dials: FillDials | undefined, culture: string): string | undefined => (isHolyKind(dials?.holy) ? undefined : dials?.holy ?? dials?.lens ?? culture);

/** Holy set to Polynesian or Andean reads the descriptions (§7.3), never a name. */
export const holyDescribes = (dials: FillDials | undefined, culture: string): boolean => {
  const c = holyCultureOf(dials, culture);
  return !!dials?.holy && !isHolyKind(dials.holy) && !!c && !!sensitiveParent(c);
};

/** One holy fill from a built-in list, or undefined where the dial reads a culture's own saints and gods. */
export function holyListFill(dials: FillDials | undefined, culture: string, rng: () => number, avoid?: ReadonlySet<string>): string | undefined {
  const list = dials?.holy === "spirits" ? holyLists().spirits : dials?.holy === "non-religious" ? holyLists().civic : holyDescribes(dials, culture) ? holyLists().descriptions : undefined;
  if (!list) return undefined;
  const free = avoid ? list.filter((e) => !avoid.has(e)) : list;
  const from = free.length > 0 ? free : list;
  return from[Math.floor(rng() * from.length)];
}

/**
 * §7.2: the rules a finished name keeps, each through its own dial. The standing-stones rule follows the naming style; saint wording and sacred words follow the holy dial (the culture
 * by default). A holy dial on spirits, non-religious names or placeholders allows no saint wording. The descriptions of Polynesian and Andean hold sacred words by design and are
 * checked when the table is built.
 */
export function breaksDialRules(text: string, culture: string | undefined, era: string | undefined, dials?: FillDials): boolean {
  if (!dials) return breaksSaintsOrStones(text, culture, era);
  const holy = dials?.holy === undefined && dials?.lens === undefined ? culture : holyCultureOf(dials, culture ?? "general");
  if (breaksStones(text, culture)) return true;
  if (holy === undefined) return SAINT_WORDING.test(text);
  if (holyDescribes(dials, culture ?? "general")) return breaksSaints(text, holy, era);
  return breaksSaints(text, holy, era) || breaksSacred(text, holy, era);
}

/** Whether a shape that names a holy person can be drawn: the holy dial's culture names saints in the era, or the dial reads spirits, non-religious names or descriptions. */
export function holyReaches(culture: string, era: string, dials?: FillDials): boolean {
  if (!dials || (dials.holy === undefined && dials.lens === undefined)) return saintsAllowed(culture, era);
  if (dials.holy === undefined) return saintsAllowed(dials.lens ?? culture, era);
  if (isHolyKind(dials.holy)) return dials.holy !== "placeholders" || saintsAllowed(dials.lens ?? culture, era);
  return holyDescribes(dials, culture) || saintsAllowed(dials.holy, era);
}

export interface PlaceGuard {
  /** Whether a place text is kept out (the strict rule: it holds a word the dials rule out). */
  (text: string): boolean;
  /**
   * Substitution: the naming culture's own person words become the people culture's, and saint wording becomes the holy dial's own (a saint of its culture, or a spirit, a civic name, a
   * description). Chosen by the text, so no draw of the batch's stream moves. Undefined where something the dials rule out is left that cannot be swapped.
   */
  fix(text: string): string | undefined;
}

const hashOf = (text: string): number => { let h = 2166136261; for (let i = 0; i < text.length; i++) h = Math.imul(h ^ text.charCodeAt(i), 16777619); return h >>> 0; };
const seededBy = (text: string): (() => number) => { let a = hashOf(text); return () => { a = (a + 0x6d2b79f5) | 0; let t = Math.imul(a ^ (a >>> 15), 1 | a); t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) ^ t; return ((t ^ (t >>> 14)) >>> 0) / 4294967296; }; };
/** "Saint Mary" or "St Ives" (the saint's one name after the title). */
const SAINT_NAMED = /(?:Saint|St\.?) \p{Lu}[\p{L}'’-]*/gu;

/**
 * Brief 8 §23.2 and the follow-up: where the people dial is not the naming culture, a place name that holds one of the naming culture's own people words (Roman "Aelius", "Tiberius") takes
 * the people culture's person word in its place; where the holy dial is set away, a place that names a saint takes the dial's saint (or spirit, civic name or description). Where there
 * is nothing to take (no person words in the people culture, a saint the era does not allow, placeholders), the strict rule keeps the text out. Undefined when the dials follow the
 * culture, so a default state is untouched.
 */
export function personGuard(dials: FillDials | undefined, culture: string, era?: string): PlaceGuard | undefined {
  if (!dials) return undefined;
  const world = engineCulture(culture);
  const people = peopleCultureOf(dials, culture);
  const peopleWords = people === culture || people === "placeholders" ? undefined : personWords(world);
  const replacements = peopleWords?.size ? [...personWords(engineCulture(people))].filter((w) => !peopleWords.has(w)) : [];
  // The holy dial set away from the naming culture also keeps that culture's own gods and holy words out of a place name ("Shrine of Mars" under spirits).
  const godWords = dials.holy !== undefined && dials.holy !== culture ? holyWords(world) : undefined;
  const noSaints = dials.holy !== undefined && dials.holy !== culture;
  if (!(peopleWords?.size) && !(godWords?.size) && !noSaints) return undefined;
  const tokens = (text: string) => text.split(/[^\p{L}'’-]+/u).map((w) => w.replace(/['’]s$/, ""));
  const strict = (text: string): boolean => (noSaints && SAINT_WORDING.test(text)) || tokens(text).some((w) => !!peopleWords?.has(w) || !!godWords?.has(w));
  const holyFor = (rng: () => number): string | undefined => {
    const listed = holyListFill(dials, culture, rng);
    if (listed !== undefined) return listed;
    const c = holyCultureOf(dials, culture);
    const saint = c === undefined ? undefined : drawSaint(c, era, rng);
    return saint === undefined ? undefined : `Saint ${saint}`;
  };
  const rest = (text: string): boolean => (noSaints && SAINT_WORDING.test(text)) || tokens(text).some((w) => !!godWords?.has(w) || (replacements.length === 0 && !!peopleWords?.has(w)));
  const guard = ((text: string) => strict(text)) as PlaceGuard;
  guard.fix = (text: string) => {
    if (!strict(text)) return text;
    // A saint is swapped for the dial's own (which may itself read "Saint ..."), so the swapped saints are set aside while what is left is checked.
    const saints: string[] = [];
    let out = text;
    if (noSaints && dials.holy !== "placeholders") out = out.replace(SAINT_NAMED, (whole) => { const h = holyFor(seededBy(whole)); if (h === undefined) return whole; saints.push(h); return `\u0001${saints.length - 1}\u0001`; });
    if (replacements.length > 0) out = out.replace(/[\p{L}'’-]+/gu, (tok) => { const base = tok.replace(/['’]s$/, ""); return peopleWords!.has(base) ? replacements[hashOf(base) % replacements.length] + tok.slice(base.length) : tok; });
    if (rest(out)) return undefined;
    return out.replace(/\u0001(\d+)\u0001/g, (_, i) => saints[Number(i)]);
  };
  return guard;
}

/**
 * Brief 8 (M4 close): an engine's own god and holy-person draws give way to the holy dial where it is set away from the naming culture: a list (spirits, non-religious names, a
 * description), placeholders, or another culture's own draw (`drawFor`). Undefined where the dial follows the culture (unset, or the naming culture itself): the engine keeps its own
 * lists, so a default state draws as before.
 */
export function holyOverridden(
  dials: FillDials | undefined,
  culture: string,
  rng: () => number,
  placeholder: string,
  drawFor: (holyCulture: string) => string | undefined,
): { value: string | undefined } | undefined {
  const holy = dials?.holy;
  if (holy === undefined || holy === culture) return undefined;
  if (holy === "placeholders") return { value: placeholder };
  const listed = holyListFill(dials, culture, rng);
  if (listed !== undefined) return { value: listed };
  if (isHolyKind(holy)) return { value: undefined };
  return { value: drawFor(holy) };
}
