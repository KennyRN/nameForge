// Brief 8 §27.3 and §28 (milestone 5C): the shape weight of a module's kinds that fits a neighbouring setting, read from the tables as built. A kind's shapes for a culture are its shared shapes
// (no `c`, or a base-list row) plus that culture's own rows; a row fits a neighbour when it carries it in `setting` or in `onlyWith`; a row written for other extras has no weight while this one is chosen.
import { readFileSync } from "node:fs";
import { MODULES, SKIP_KINDS, POLITICAL_KINDS } from "./evokers.mjs";

const load = (name) => JSON.parse(readFileSync(`src/data/tables/${name}.json`, "utf8"));

export const firstSetting = (row) => Object.keys(row.setting)[0];
export const fitsSetting = (row, setting) => row.setting[setting] !== undefined || (row.onlyWith ?? []).includes(setting);

/** The module's kinds, with their weights, as its configuration lists them. */
export const kindsOf = (module, config = load("config")) => config[MODULES[module].file].modules[module].kinds;

/** The module's three main kinds: the heaviest by the module's own kind weights, ties broken by the weight of the kind's shared shapes. */
export function mainKinds(module, shapes = load("shapes").shapes, config = load("config")) {
  const setting = MODULES[module].setting;
  const shared = {};
  for (const r of shapes) if (r.list === undefined && firstSetting(r) === setting && (!r.c || r.base) && !r.onlyWith) shared[r.feature[0]] = (shared[r.feature[0]] ?? 0) + (r.w ?? 0);
  return [...kindsOf(module, config)].sort((a, b) => b.weight - a.weight || (shared[b.key] ?? 0) - (shared[a.key] ?? 0)).slice(0, 3).map((k) => k.key);
}

/** The module's target kinds (§28.3): the main three, and every kind with at least 20 shapes in the module (the new ones written for extras do not count). */
export function targetKinds(module, shapes = load("shapes").shapes, config = load("config")) {
  const setting = MODULES[module].setting;
  const count = {};
  for (const r of shapes) if (r.list === undefined && firstSetting(r) === setting && !r.onlyWith) count[r.feature[0]] = (count[r.feature[0]] ?? 0) + 1;
  return [...new Set([...mainKinds(module, shapes, config), ...kindsOf(module, config).map((k) => k.key).filter((k) => (count[k] ?? 0) >= 20)])].filter((k) => !SKIP_KINDS.has(k) && !POLITICAL_KINDS[module]?.has(k));
}

/** { total, fit } weights of a module's kind for a culture (undefined: the shared shapes only) and a neighbour. */
export function weightsOf(module, kind, neighbour, culture, shapes = load("shapes").shapes) {
  const setting = MODULES[module].setting;
  let total = 0, fit = 0;
  for (const r of shapes) {
    if (r.list !== undefined || firstSetting(r) !== setting || r.feature[0] !== kind) continue;
    if (r.onlyWith && !r.onlyWith.includes(neighbour)) continue;
    const shared = !r.c || r.base;
    if (!shared && !(culture && r.c.includes(culture))) continue;
    total += r.w ?? 0;
    if (fitsSetting(r, neighbour) && neighbour !== setting) fit += r.w ?? 0;
  }
  return { total, fit };
}
export const shareOf = (w) => (w.total === 0 ? 0 : w.fit / w.total);
