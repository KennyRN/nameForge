// Second-tier tables brief §16: who names saints, from when, and whom. lens.json `saintEras` says which eras a culture may use saint wording in, named or
// generic; people.json `saints` holds each culture's one list. The christian culture group plays no part here. No Obsidian imports.

import LENS from "./data/lens.json";
import PEOPLE from "./data/people.json";
import { fillEra } from "./fill/index";

const FROM = (LENS as unknown as { saintEras: { from: Record<string, string> } }).saintEras.from;
const ERAS = ["AN", "MD", "EM", "ST", "MO", "NF", "IS"];

/** [name, weight, first era, "?" when not confirmed]. */
export type SaintRow = [string, number, string] | [string, number, string, string];
interface Saints {
  universal: string[];
  colonialUniversal: string[];
  claims: Record<string, string[]>;
  mixes: Record<string, string[]>;
  lists: Record<string, SaintRow[]>;
  colonialBase: SaintRow[];
  colonialRegional: Record<string, SaintRow[]>;
  notOtherCultures: string[];
}
export const SAINT_DATA = (PEOPLE as unknown as { saints: Saints }).saints;

/** An era code, or a band's genre read as its middle era (the filler's rule). */
const eraAt = (era: string): number => ERAS.indexOf(fillEra(era));

/** Whether a culture may use saint wording, named or generic, in an era. */
export function saintsAllowed(culture: string | undefined, era: string | undefined): boolean {
  const from = FROM[culture ?? "general"];
  return from !== undefined && era !== undefined && eraAt(era) >= ERAS.indexOf(from);
}

/** Saint wording: "Saint", "Saints", "Saint's", "Sainte", "St" before a name. */
export const SAINT_WORDING = /\bSaint(?:s|e|es|ly)?\b|\bSt\.? (?=\p{Lu})/u;
/** What is wrong with a name's saint wording: wording outside saintEras, or a "Saint X" whose X isn't a saint of the culture's own list in the era. */
export function saintFault(text: string, culture: string | undefined, era: string | undefined): "era" | "list" | undefined {
  if (!SAINT_WORDING.test(text)) return undefined;
  if (!saintsAllowed(culture, era)) return "era";
  const own = saintPool(culture, era);
  for (const m of text.matchAll(/\b(?:Saint|St\.?) (?=\p{Lu})/gu)) {
    const rest = text.slice(m.index! + m[0].length);
    // A saint's own shire keeps the name ("Saint Vincentshire").
    if (!own.some(([n]) => rest.startsWith(n) && !/^(?!shire\b)\p{L}/u.test(rest.slice(n.length)))) return "list";
  }
  return undefined;
}
export const breaksSaints = (text: string, culture: string | undefined, era: string | undefined): boolean => saintFault(text, culture, era) !== undefined;

/** §16: "Standing Stone" and "Stone Circle" only where they stand (lens.json `stoneCircles`). */
const STONES = /\b(?:Standing Stones?|Stone Circles?)\b/i;
const STONE_CULTURES = new Set((LENS as unknown as { cultureSets: Record<string, { cultures: string[] }> }).cultureSets.stoneCircles.cultures);
export const breaksStones = (text: string, culture: string | undefined): boolean => STONES.test(text) && !STONE_CULTURES.has(culture ?? "general");
/**
 * §16: no sacred word in a Polynesian or Andean name, in any module: a whole word, its plural or possessive, or a part of a hyphenated name ("Herbs-Holy"). A word that only holds the
 * letters ("Shallows", "Spiritualist") is another word. Andean saint wording stands under the saint rules: "the Blessed" before a name on the Andean list, in its saint eras. "Sun Temple of
 * {town}" is allowed only where the buildings engine says so.
 */
export const SACRED_WORDS = /(?<!\p{L})(?:sacred|maraes?|holy|hallowed|temples?|shrines?|oracles?|priests?|pilgrims?|pilgrimages?|blessed|spirits?|ancestors?|ancestral|prophets?|kahunas?|tohungas?)(?!\p{L})/iu;
const SENSITIVE = new Set(["polynesian", "andean"]);
/** The local culture keys, and the lens cultures each stands under (lens.json: the vehicle mapping's local entries). */
const LOCAL = (LENS as unknown as { mappings: { cultures: { vehicle: { entries: Record<string, { lens: string[]; local?: boolean }> } } } }).mappings.cultures.vehicle.entries;
/** §16: Polynesian or Andean, for those two and every culture key that maps to one of them; every sensitive gate reads it. */
export function sensitiveParent(culture: string | undefined): string | undefined {
  const key = culture ?? "general";
  return SENSITIVE.has(key) ? key : LOCAL[key]?.lens.find((l) => SENSITIVE.has(l));
}
/** §16: the Christian dedications that hold a sacred word; Andean's saint eras keep them. */
export const CHRISTIAN_DEDICATIONS = ["Holy Cross", "Holy Trinity", "Holy Spirit", "Holy Ghost", "Holy Faith"];
const DEDICATION = new RegExp(`(?<!\\p{L})(?:${CHRISTIAN_DEDICATIONS.join("|")})(?!\\p{L})`, "gu");
export function breaksSacred(text: string, culture: string | undefined, era: string | undefined): boolean {
  const parent = sensitiveParent(culture);
  if (!parent || !SACRED_WORDS.test(text)) return false;
  let rest = text;
  if (parent === "andean" && saintsAllowed(parent, era)) rest = rest.replace(DEDICATION, "");
  if (parent === "andean") for (const [name] of saintPool(parent, era)) rest = rest.replace(new RegExp(`(?<!\\p{L})[Tt]he Blessed (?=${name}(?!\\p{L}))`, "gu"), "");
  return SACRED_WORDS.test(rest);
}
/** The rules above, as every module applies them to a finished name or a fill. */
export const breaksSaintsOrStones = (text: string, culture: string | undefined, era: string | undefined): boolean => breaksStones(text, culture) || breaksSaints(text, culture, era) || breaksSacred(text, culture, era);

/** A shape that names a saint takes its eras from saintEras, never from the christian group: the group is dropped from its `c` list. */
export const namesSaint = (pattern: string): boolean => /\{holy[}:]/.test(pattern);
export const saintShapeCultures = (pattern: string, c: string[] | undefined): string[] | undefined => (c && namesSaint(pattern) ? c.filter((k) => k !== "christian") : c);

const listKeys = (culture: string): string[] => SAINT_DATA.mixes[culture] ?? [culture];
/** A culture's own rows, before any era or flag. */
const rowsOf = (key: string): SaintRow[] => (SAINT_DATA.colonialRegional[key] ? [...SAINT_DATA.colonialBase, ...SAINT_DATA.colonialRegional[key]] : SAINT_DATA.lists[key] ?? []);
export const isUniversalSaint = (name: string, key: string): boolean =>
  SAINT_DATA.colonialRegional[key] ? SAINT_DATA.colonialUniversal.includes(name) : SAINT_DATA.universal.includes(name) && !(SAINT_DATA.claims[key] ?? []).includes(name);

const pools = new Map<string, [string, number][]>();
/**
 * The saints a culture may name in an era with each one's chance: in every list the universal saints take at most half the weight, and the halves of a mix
 * count equally. Empty where the culture names none.
 */
export function saintPool(culture: string | undefined, era: string | undefined): [string, number][] {
  const key = culture ?? "general";
  if (!saintsAllowed(key, era)) return [];
  const at = eraAt(era!);
  const cached = pools.get(`${key}|${at}`);
  if (cached) return cached;
  const total = new Map<string, number>();
  for (const half of listKeys(key)) {
    const rows = rowsOf(half).filter((r) => r[3] === undefined && ERAS.indexOf(r[2]) <= at);
    const sum = (want: boolean) => rows.filter((r) => isUniversalSaint(r[0], half) === want).reduce((s, r) => s + r[1], 0);
    const universal = sum(true);
    const local = sum(false);
    const scale = universal > local ? local / universal : 1;
    const whole = universal * scale + local;
    for (const r of rows) total.set(r[0], (total.get(r[0]) ?? 0) + (r[1] * (isUniversalSaint(r[0], half) ? scale : 1)) / whole);
  }
  const pool = [...total];
  pools.set(`${key}|${at}`, pool);
  return pool;
}

/** One saint's name, from one draw; undefined (and no draw) where the culture names none. */
export function drawSaint(culture: string | undefined, era: string | undefined, rng: () => number): string | undefined {
  const pool = saintPool(culture, era);
  if (pool.length === 0) return undefined;
  let roll = rng() * pool.reduce((s, [, w]) => s + w, 0);
  for (const [name, w] of pool) {
    roll -= w;
    if (roll < 0) return name;
  }
  return pool[pool.length - 1][0];
}
