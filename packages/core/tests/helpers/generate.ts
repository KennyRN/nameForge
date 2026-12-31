// Brief 8 §28 (milestone 5C): one door to the engines the tagged modules run on: the wild lands and places run the wilds engine, the seas, coasts and charts the waters engine.
import { generateWildsNames, wildsHooks } from "../../src/wilds/engine";
import { generateWatersNames, watersHooks } from "../../src/waters/engine";
import { generateRouteNames, routesHooks } from "../../src/routes/engine";
import { generateDeityNames, deitiesHooks } from "../../src/deities/engine";
import { generateStreetNames, streetsHooks } from "../../src/streets/engine";
import { generateInnNames, innsHooks } from "../../src/inns/engine";
import { generateBuildingNames, buildingsHooks } from "../../src/buildings/engine";
import { generateMonumentNames, monumentsHooks } from "../../src/monuments/engine";
import { MODULES } from "../../../../scripts/tables/tagging/evokers.mjs";

type Opts = Record<string, unknown> & { module: string };
const isWaters = (module: string): boolean => (MODULES as Record<string, { file: string }>)[module]?.file === "waters";
/** The names of a state: `{ names: { text, kind?, shape }[] }`. */
export function generateAny(options: Opts): { names: { text: string; kind?: string; shape: string }[] } {
  if (options.module === "sacredPlaces") return generateDeityNames({ ...options, kind: "place", names: "titles" } as never) as never;
  if (options.module === "streetNames") return generateStreetNames(options as never) as never;
  if (options.module === "innNames") return generateInnNames(options as never) as never;
  if (options.module === "buildingNames") return generateBuildingNames(options as never) as never;
  if (options.module === "monumentNames") return generateMonumentNames(options as never) as never;
  if (options.module === "routeNames") return generateRouteNames(options as never) as never;
  return (isWaters(options.module) ? generateWatersNames(options as never) : generateWildsNames(options as never)) as never;
}
/** Runs `fn` with the plan hook of the engine set. */
export function withPlanHook<T>(hook: (plans: [string, number, boolean, boolean][]) => void, fn: () => T): T {
  wildsHooks.onPlans = hook; watersHooks.onPlans = hook; routesHooks.onPlans = hook; deitiesHooks.onPlans = hook; streetsHooks.onPlans = hook; innsHooks.onPlans = hook; buildingsHooks.onPlans = hook; monumentsHooks.onPlans = hook;
  try { return fn(); } finally { wildsHooks.onPlans = undefined; watersHooks.onPlans = undefined; routesHooks.onPlans = undefined; deitiesHooks.onPlans = undefined; streetsHooks.onPlans = undefined; innsHooks.onPlans = undefined; buildingsHooks.onPlans = undefined; monumentsHooks.onPlans = undefined; }
}
