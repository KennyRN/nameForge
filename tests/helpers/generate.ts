// Brief 8 §28 (milestone 5C): one door to the engines the tagged modules run on: the wild lands and places run the wilds engine, the seas, coasts and charts the waters engine.
import { generateWildsNames, wildsHooks } from "../../src/wilds/engine";
import { generateWatersNames, watersHooks } from "../../src/waters/engine";
import { MODULES } from "../../scripts/tables/tagging/evokers.mjs";

type Opts = Record<string, unknown> & { module: string };
const isWaters = (module: string): boolean => (MODULES as Record<string, { file: string }>)[module]?.file === "waters";
/** The names of a state: `{ names: { text, kind?, shape }[] }`. */
export function generateAny(options: Opts): { names: { text: string; kind?: string; shape: string }[] } {
  return (isWaters(options.module) ? generateWatersNames(options as never) : generateWildsNames(options as never)) as never;
}
/** Runs `fn` with the plan hook of the engine set. */
export function withPlanHook<T>(hook: (plans: [string, number, boolean, boolean][]) => void, fn: () => T): T {
  wildsHooks.onPlans = hook; watersHooks.onPlans = hook;
  try { return fn(); } finally { wildsHooks.onPlans = undefined; watersHooks.onPlans = undefined; }
}
