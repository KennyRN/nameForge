// Brief 8 §46: the town in a realm named for a place ("Duchy of Lindenrock"), for the cultures whose
// settlement names are mostly phrases ("Market Town of Hans"). A settlement name that stands well
// inside another name is kept ("Saint Martin", "Fair Height"); any other gives way to a one-word town
// built from the culture's own parts (realms.json `towns`). No Obsidian imports.

import data from "../data/realms.json";
import { isRealPlace } from "../realPlaces";
import { hashText } from "../sixD";

interface TownParts {
  first: string[];
  last: string[];
}
const TOWNS = data.towns as unknown as { cultures: Record<string, TownParts>; mixes: Record<string, string[]>; not: string[] };

/** The cultures a realm's towns are built for: the culture itself, or a mix's halves. */
const partsOf = (culture: string): string[] => TOWNS.mixes[culture] ?? (TOWNS.cultures[culture] ? [culture] : []);

/** Whether a culture's realms take towns of their own (its key as asked for, not its engine alias). */
export const hasRealmTowns = (culture: string | undefined): culture is string => culture !== undefined && partsOf(culture).length > 0;

const VOWEL = /[aeiou]/i;
/** §36.3: a join never doubles a letter or runs two vowels together ("Reeddike", "Marblearch"). */
const joins = (first: string, last: string): boolean => {
  const a = first[first.length - 1].toLowerCase();
  return a !== last[0] && !(VOWEL.test(a) && VOWEL.test(last[0]));
};

const POOLS = new Map<string, string[]>();
/** Every one-word town of a culture's realms. */
export function realmTowns(culture: string): string[] {
  let found = POOLS.get(culture);
  if (!found) {
    const not = new Set(TOWNS.not);
    found = partsOf(culture).flatMap((c) => TOWNS.cultures[c].first.flatMap((f) => TOWNS.cultures[c].last.filter((l) => joins(f, l)).map((l) => f + l))).filter((n) => !not.has(n) && !isRealPlace(n));
    POOLS.set(culture, found);
  }
  return found;
}

/** A settlement name that reads badly inside a realm's: one with an owner or an "of", a bracket, or one that only says what kind of place it is ("Market Town", "New Hamlet"). */
const PHRASE = /['’]s?\s|\s(?:of|on|in|at|by|under|beyond)\s|\[|\b(?:Town|City|Village|Hamlet|Borough|Farm|Settlement|Colony|Commune)$/;

/** The town as it stands in a realm's name: the settlement name, or the culture's one-word town. `rest` is the name around it, so that one phrase is not always the same town. */
export function realmTown(settlement: string, culture: string, rest: string): string {
  if (!PHRASE.test(settlement)) return settlement;
  const pool = realmTowns(culture);
  return pool[hashText(`${settlement}|${rest}`) % pool.length];
}
