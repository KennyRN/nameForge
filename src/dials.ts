// Brief 8 §7 and §21 (milestone 4B): the four dials of a place or urban state. Naming style decides whose shapes, generic words and fault rules are used; people, which culture fills
// the people roles; holy, who fills the holy roles; land, which biome the animals, trees, crops and terrain words come from. A dial left unset means "the culture", and a state
// with every dial unset draws exactly as before. No Obsidian imports.

import { engineCulture } from "./lens";
import { holyWords, personWords } from "./tableData";
import NAMES from "./data/tables/names.json";
import { breaksSacred, breaksSaints, breaksSaintsOrStones, breaksStones, SAINT_WORDING, saintsAllowed, sensitiveParent } from "./saints";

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

/**
 * Brief 8 §23.2: where the people dial is not the naming culture, a place name that holds one of the naming culture's own people words (Roman "Aelius", "Tiberius") is not drawn.
 * Undefined when the people follow the naming culture, so a default state is untouched.
 */
export function personGuard(dials: FillDials | undefined, culture: string): ((text: string) => boolean) | undefined {
  if (!dials) return undefined;
  const world = engineCulture(culture);
  const people = peopleCultureOf(dials, culture);
  const peopleWords = people === culture || people === "placeholders" ? undefined : personWords(world);
  // The holy dial set away from the naming culture also keeps that culture's own gods and holy words out of a place name ("Shrine of Mars" under spirits).
  const godWords = dials.holy !== undefined && dials.holy !== culture ? holyWords(world) : undefined;
  if (!(peopleWords?.size) && !(godWords?.size) && !(dials.holy !== undefined && dials.holy !== culture)) return undefined;
  const tokens = (text: string) => text.split(/[^\p{L}'’-]+/u).map((w) => w.replace(/['’]s$/, ""));
  const noSaints = dials.holy !== undefined && dials.holy !== culture;
  return (text) => (noSaints && SAINT_WORDING.test(text)) || tokens(text).some((w) => !!peopleWords?.has(w) || !!godWords?.has(w));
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
