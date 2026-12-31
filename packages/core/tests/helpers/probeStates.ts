// Sibling-distinctness test (second pass): the states the user sees. Every module's real default state (packages/core/tests/fixtures/lensOffersProbe.ts `probeSpecs`: the states behind
// lens-offers.json, which the probe and the plugin use), with only the culture changed, for each culture the module offers; the engines run as the module runs them.
import "../../src/lensRosterSources";
import "../../src/fill/batch";
import "../../src/places/sources";
import { probeOfferedCultures, probeSpecs } from "../fixtures/lensOffersProbe";
import type { Fantastic } from "../../src/styleLayer";

export type StateMode = "default" | "probe";
export interface Measured {
  /** module → culture → seed → the names. */
  names: Record<string, Record<string, Record<number, string[]>>>;
  /** module → the cultures it offers (whether or not the test measured them). */
  offered: Record<string, string[]>;
  /** module → culture → an error a run threw, if any. */
  errors: Record<string, Record<string, string>>;
}

/**
 * Runs every module (less `skip`) at its default state for `cultures` (where offered) over `seeds`. `mode` "default" is the plugin's own default state; "probe" runs it with
 * people as placeholders, as the probe behind lens-offers.json does.
 */
export function measureStates(cultures: readonly string[], seeds: readonly number[], skip: readonly string[], mode: StateMode): Measured {
  const out: Measured = { names: {}, offered: {}, errors: {} };
  for (const spec of probeSpecs()) {
    if (skip.includes(spec.key)) continue;
    const offered = probeOfferedCultures(spec);
    out.offered[spec.key] = offered;
    for (const culture of cultures) {
      if (!offered.includes(culture)) continue;
      const base = spec.state();
      let state: Record<string, unknown> = { ...base, [spec.culture]: culture };
      if (mode === "probe" && "people" in state) state = { ...state, people: "placeholders" };
      for (const seed of seeds) {
        try {
          const names = spec.run(state, seed);
          ((out.names[spec.key] ??= {})[culture] ??= {})[seed] = names;
        } catch (error) {
          (out.errors[spec.key] ??= {})[culture] = error instanceof Error ? error.message : String(error);
        }
      }
    }
  }
  return out;
}

/** The overlap of A against B in a module: the share of A's names B also gives at the same seed (undefined when either was not measured). */
export function overlap(m: Measured, module: string, a: string, b: string, seeds: readonly number[]): number | undefined {
  const A = m.names[module]?.[a];
  const B = m.names[module]?.[b];
  if (!A || !B) return undefined;
  let total = 0;
  let shared = 0;
  for (const seed of seeds) {
    if (!A[seed] || !B[seed]) return undefined;
    const set = new Set(B[seed]);
    total += A[seed].length;
    shared += A[seed].filter((n) => set.has(n)).length;
  }
  return total === 0 ? undefined : Math.round((100 * shared) / total);
}

/** A world to measure: high fantasy by default; batch 7b measures space opera and science fiction (the interstellar era's two worlds), 7c steampunk, and 7d the four worlds of the present day and the near future. */
export interface StyleWorld {
  era: string;
  genre: string;
  fantastic: Fantastic;
}
export const STYLE_WORLDS: Record<"high-fantasy" | "space-opera" | "realistic" | "steampunk" | "steam-age" | "contemporary-fantasy" | "dieselpunk" | "cyberpunk" | "post-apocalyptic" | "present-day" | "near-future", StyleWorld> = {
  "high-fantasy": { era: "MD", genre: "fantasy", fantastic: true },
  "space-opera": { era: "IS", genre: "scifi", fantastic: true },
  realistic: { era: "IS", genre: "scifi", fantastic: false },
  steampunk: { era: "ST", genre: "steam", fantastic: true },
  /** The realistic steam age, to measure steampunk against (the group and byname modules read it as the modern band). */
  "steam-age": { era: "ST", genre: "modern", fantastic: false },
  // Batch 7d: the four worlds of the present day and the near future, and the two realistic ones to measure them against.
  "contemporary-fantasy": { era: "MO", genre: "modern", fantastic: true },
  dieselpunk: { era: "MO", genre: "modern", fantastic: "dieselpunk" },
  cyberpunk: { era: "NF", genre: "scifi", fantastic: "cyberpunk" },
  "post-apocalyptic": { era: "MO", genre: "modern", fantastic: "post-apocalyptic" },
  "present-day": { era: "MO", genre: "modern", fantastic: false },
  "near-future": { era: "NF", genre: "scifi", fantastic: false },
};
/** Batch 7c: the vessels keep their three genres, and realms take the steam age's genre from their era. */
const NO_STEAM_GENRE = new Set(["ships", "aircraft", "landVehicles", "spacecraft", "supernaturalCourts", "realms"]);
/** A module's own state in a world: realms name their eras in full, and only the group and byname modules have a steampunk genre. */
export function worldState(module: string, base: object, world: StyleWorld): Record<string, unknown> {
  const era = module === "realms" ? { IS: "interstellar", ST: "steamAge", MO: "modern", NF: "nearFuture" }[world.era] ?? world.era : world.era;
  const genre = world.genre === "steam" && NO_STEAM_GENRE.has(module) ? "modern" : world.genre;
  return { era, fantastic: world.fantastic, ...("genre" in base ? { genre } : {}) };
}

/**
 * Batch 7a-2 Part B: every module (less `skip`) in one style's world, for each culture it offers (General left out), over `seeds`. A module the style does not reach
 * (no names in that state) is left out of the result.
 */
export function measureStyle(seeds: readonly number[], skip: readonly string[], world: StyleWorld = STYLE_WORLDS["high-fantasy"], only?: readonly string[]): Measured {
  const out: Measured = { names: {}, offered: {}, errors: {} };
  for (const spec of probeSpecs()) {
    if (skip.includes(spec.key) || (only && !only.includes(spec.key))) continue;
    const offered = probeOfferedCultures(spec).filter((c) => c !== "general");
    out.offered[spec.key] = offered;
    for (const culture of offered) {
      const base = spec.state();
      const state: Record<string, unknown> = { ...base, [spec.culture]: culture, ...worldState(spec.key, base, world) };
      for (const seed of seeds) {
        try {
          ((out.names[spec.key] ??= {})[culture] ??= {})[seed] = spec.run(state, seed);
        } catch (error) {
          (out.errors[spec.key] ??= {})[culture] = error instanceof Error ? error.message : String(error);
        }
      }
    }
  }
  return out;
}
