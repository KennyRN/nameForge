// Brief 8 §27.3 (milestone 5C): the share of a kind's shape weight that fits a neighbour setting, for a module's main kinds. Read from the tables as built (shapes.json, config.json, tags.json).
// A kind's shapes for a culture are its shared shapes (no `c`, or a base-list row) plus that culture's own rows; a row fits a neighbour when it carries it in `setting` or in `onlyWith`.
import { readFileSync } from "node:fs";

const load = (name) => JSON.parse(readFileSync(`src/data/tables/${name}.json`, "utf8"));

/** The six wild lands (batch 1): module key, setting. */
export const WILD_LANDS = { mountainNames: "mountain", forestNames: "forest", desertNames: "desert", moorNames: "moor", wetlandNames: "wetland", grasslandNames: "grassland" };

export const fitsSetting = (row, setting) => row.setting[setting] !== undefined || (row.onlyWith ?? []).includes(setting);

/** The module's three main kinds: the heaviest by the module's own kind weights, ties broken by the weight of the kind's shared shapes. */
export function mainKinds(module, shapes = load("shapes").shapes, config = load("config")) {
  const setting = WILD_LANDS[module];
  const shared = {};
  for (const r of shapes) if (r.list === undefined && Object.keys(r.setting)[0] === setting && (!r.c || r.base) && !r.onlyWith) shared[r.feature[0]] = (shared[r.feature[0]] ?? 0) + (r.w ?? 0);
  return [...config.wilds.modules[module].kinds].sort((a, b) => b.weight - a.weight || (shared[b.key] ?? 0) - (shared[a.key] ?? 0)).slice(0, 3).map((k) => k.key);
}

/** { total, fit } weights of a module's kind for a culture (undefined: the shared shapes only) and a neighbour. */
export function weightsOf(module, kind, neighbour, culture, shapes = load("shapes").shapes) {
  const setting = WILD_LANDS[module];
  let total = 0, fit = 0;
  for (const r of shapes) {
    if (r.list !== undefined || Object.keys(r.setting)[0] !== setting || r.feature[0] !== kind) continue;
    // A row written for other extras has no weight while this one is chosen.
    if (r.onlyWith && !r.onlyWith.includes(neighbour)) continue;
    const shared = !r.c || r.base;
    if (!shared && !(culture && r.c.includes(culture))) continue;
    total += r.w ?? 0;
    if (fitsSetting(r, neighbour) && neighbour !== setting) fit += r.w ?? 0;
  }
  return { total, fit };
}
export const shareOf = (w) => (w.total === 0 ? 0 : w.fit / w.total);

/** Every cell of the batch: { module, kind, neighbour, shared, british } shares. */
export function cells(modules = Object.keys(WILD_LANDS), culture = "norman-british") {
  const tags = load("tags"), shapes = load("shapes").shapes, config = load("config");
  const out = [];
  for (const module of modules) for (const kind of mainKinds(module, shapes, config)) for (const neighbour of tags.neighbours[WILD_LANDS[module]]) {
    out.push({ module, kind, neighbour, shared: shareOf(weightsOf(module, kind, neighbour, undefined, shapes)), british: shareOf(weightsOf(module, kind, neighbour, culture, shapes)), ...{ totalShared: weightsOf(module, kind, neighbour, undefined, shapes).total, totalBritish: weightsOf(module, kind, neighbour, culture, shapes).total } });
  }
  return out;
}
