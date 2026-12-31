// Brief 8 §27.3 and §28 (milestone 5C): the shape weight of a module's kinds that fits a neighbouring setting, read from the tables as built. A kind's shapes for a culture are its shared shapes
// (no `c`, or a base-list row) plus that culture's own rows; a row fits a neighbour when it carries it in `setting` or in `onlyWith`; a row written for other extras has no weight while this one is chosen.
import { buildConfig } from "../config/build.mjs";
import { readFileSync } from "node:fs";
import { MODULES, SKIP_KINDS, POLITICAL_KINDS } from "./evokers.mjs";

const load = (name) => JSON.parse(readFileSync(`packages/core/src/data/tables/${name}.json`, "utf8"));

export const firstSetting = (row) => Object.keys(row.setting)[0];
let LISTS;
/** The list names of tags.json, in order (the build sets them before the tags are written). */
export const setLists = (lists) => { LISTS = lists; };
export const listNames = () => (LISTS ??= load("tags").lists);
/** Whether a shape row is one of a module's: its first setting is the module's, and a module of source lists (`lists`) takes the rows of those lists, the others the rows of none. A row for a place's contents (`in`) is no module's. */
export function inModule(r, module) {
  if (r.in) return false;
  const m = MODULES[module];
  if (firstSetting(r) !== m.setting) return false;
  if (!m.lists) return r.list === undefined;
  return r.list !== undefined && new RegExp(m.lists).test(listNames()[r.list]);
}
/** The kind a row is for: a source-list module's rows name it in `kind`, the others in their feature. */
export const kindOfRow = (r, module) => (MODULES[module].rowKinds ? MODULES[module].rowKinds(listNames()[r.list], r)[0] : MODULES[module].xk ? r.xk?.[0] : MODULES[module].kindOfList ? MODULES[module].kindOfList(listNames()[r.list]) : MODULES[module].lists ? r.kind ?? r.feature[0] : r.feature[0]);
/** The kinds a row serves: a module that reads them from the list and the row (`rowKinds`, the buildings) says; the one of a row of a module whose rows name theirs, and every kind of the module for a row that names none (an inn sign is for every kind of house). */
export const kindsOfRow = (r, module) => (MODULES[module].rowKinds ? MODULES[module].rowKinds(listNames()[r.list], r) : MODULES[module].xk ? (r.xk ?? r.kinds ?? MODULES[module].kinds.map((k) => k.key)) : [kindOfRow(r, module)]);
/** A row every culture may draw (no `c`, a base row, or only exclusions in `c`, which weightsOf then applies to the culture). */
export const isShared = (r) => !r.c || r.base || r.c.every((x) => x.startsWith("!"));
export const fitsSetting = (row, setting) => row.setting[setting] !== undefined || (row.onlyWith ?? []).includes(setting);

/** The module's kinds, with their weights, as its configuration lists them. */
export const kindsOf = (module, config = buildConfig()) => {
  const file = MODULES[module].file;
  // The route kinds live in config.routes.kinds, weighted by their eras (the module has no `modules` entry).
  if (MODULES[module].kinds) return MODULES[module].kinds;
  if (MODULES[module].lists) return [{ key: MODULES[module].row.kind, weight: 1 }];
  if (file === "routes") return config.routes.kinds.map((k) => ({ ...k, weight: Object.values(k.era ?? {}).reduce((a, b) => a + b, 0) }));
  return config[file].modules[module].kinds;
};

/** The module's three main kinds: the heaviest by the module's own kind weights, ties broken by the weight of the kind's shared shapes. */
export function mainKinds(module, shapes = load("shapes").shapes, config = buildConfig()) {
  const setting = MODULES[module].setting;
  const shared = {};
  for (const r of shapes) if (inModule(r, module) && isShared(r) && !r.onlyWith) shared[kindOfRow(r, module)] = (shared[kindOfRow(r, module)] ?? 0) + (r.w ?? 0);
  return [...kindsOf(module, config)].sort((a, b) => b.weight - a.weight || (shared[b.key] ?? 0) - (shared[a.key] ?? 0)).slice(0, 3).map((k) => k.key);
}

/** The module's target kinds (§28.3): the main three, and every kind with at least 20 shapes in the module (the new ones written for extras do not count). */
export function targetKinds(module, shapes = load("shapes").shapes, config = buildConfig()) {
  const setting = MODULES[module].setting;
  const count = {};
  for (const r of shapes) if (inModule(r, module) && !r.onlyWith) count[kindOfRow(r, module)] = (count[kindOfRow(r, module)] ?? 0) + 1;
  return [...new Set([...mainKinds(module, shapes, config), ...kindsOf(module, config).map((k) => k.key).filter((k) => (count[k] ?? 0) >= 20)])].filter((k) => !SKIP_KINDS.has(k) && !POLITICAL_KINDS[module]?.has(k));
}

/** { total, fit } weights of a module's kind for a culture (undefined: the shared shapes only) and a neighbour. */
export function weightsOf(module, kind, neighbour, culture, shapes = load("shapes").shapes) {
  const setting = MODULES[module].setting;
  let total = 0, fit = 0;
  for (const r of shapes) {
    if (!inModule(r, module) || !kindsOfRow(r, module).includes(kind)) continue;
    if (r.onlyWith && !r.onlyWith.includes(neighbour)) continue;
    const shared = isShared(r);
    if (r.c?.some((x) => x === `!${culture}`)) continue;
    if (!shared && !(culture && r.c.includes(culture))) continue;
    total += r.w ?? 0;
    if (fitsSetting(r, neighbour) && neighbour !== setting) fit += r.w ?? 0;
  }
  return { total, fit };
}
export const shareOf = (w) => (w.total === 0 ? 0 : w.fit / w.total);
