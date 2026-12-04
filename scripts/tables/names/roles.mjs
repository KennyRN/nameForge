// Single tables brief §5.1 (M1): the roles, from the 59 labels of src/data/fill.json, grouped. The filler and the name sources come in milestone 4.
import { readJson } from "../lib.mjs";

const GROUPS = {
  people: ["old personal name", "founder", "explorer", "commander", "conqueror", "official", "patron", "sponsor", "benefactor", "person", "personal name", "hero", "owner", "master", "leader", "captain", "admiral", "president", "boss", "author", "smith", "teacher", "name", "father", "child", "man's name", "woman's name", "monarch", "ruler", "sultan", "royal", "royal woman", "dynasty", "house", "surname", "lord", "sire", "alpha"],
  holy: ["holy person", "prophet", "deity", "god", "local deity", "colonial deity"],
  groups: ["folk", "folk group", "tribal name", "people", "realm", "kingdom", "company"],
  places: ["place", "town", "homeland place name", "earlier or district name", "river"],
  // Not in the brief's four groups: a fixed event, battle or ship name read as a whole.
  other: ["battle", "event", "ship"],
};
export const ROLE_GROUPS = Object.keys(GROUPS);

export function buildRoles() {
  const labels = readJson("src/data/fill.json").labels;
  const groupOf = {};
  for (const [g, list] of Object.entries(GROUPS)) for (const l of list) { if (groupOf[l]) throw new Error(`role ${l} is in two groups`); groupOf[l] = g; }
  const roles = [];
  for (const [key, v] of Object.entries(labels)) {
    if (!groupOf[key]) throw new Error(`role "${key}" has no group in scripts/tables/names/roles.mjs`);
    roles.push({ key, group: groupOf[key], ...v });
  }
  for (const l of Object.keys(groupOf)) if (!labels[l]) throw new Error(`role "${l}" is not a label of fill.json`);
  return roles;
}
/** The labels of fill.json, as the parity test reads them. */
export const oldRoleLabels = () => readJson("src/data/fill.json").labels;
export const rolesToLabels = (roles) => Object.fromEntries(roles.map(({ key, group: _g, ...rest }) => [key, rest]));
