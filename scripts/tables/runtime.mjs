// Single tables brief §20.1: the compact runtime copy of the shapes and words tables. The source tables (pretty-printed, with ids) are what the tests and
// reviewers read; the plugin imports this copy and the loader (packages/core/src/tableData.ts, `expandRows`) puts each row back as the source holds it, without its id.
//   - `id` is dropped.
//   - A word whose forms are only a singular is written `sg: "Word"` instead of `forms: {sg: "Word"}`.
//   - A key in `defaults` is left out when the row has that value.
//   - The values of the keys in `dict` (cat, pool, c, e, src, setting, feature and the like) are written as an index into that key's list in `dict`, the commonest first.
import { writeTable } from "./lib.mjs";

const SHAPE = { dict: ["feature", "setting", "src", "c", "e", "t", "f", "sty", "sz", "kind", "kinds", "bt", "rt"], defaults: { src: "own" } };
const WORD = { dict: ["cat", "pool", "c", "e", "src", "sty", "t", "setting", "sz", "v", "r", "k", "bt", "fill"], defaults: { cat: "generic" } };
export const RUNTIME = { shapes: SHAPE, words: WORD };

/** A table's rows in the compact form: `{ $comment, dict: { key: [value, …] }, defaults, rows }`. */
export function compactRows(name, rows, comment) {
  const { dict, defaults } = RUNTIME[name];
  const counts = Object.fromEntries(dict.map((k) => [k, new Map()]));
  for (const r of rows) for (const k of dict) if (r[k] !== undefined && !(k in defaults && r[k] === defaults[k])) { const s = JSON.stringify(r[k]); counts[k].set(s, (counts[k].get(s) ?? 0) + 1); }
  const lists = {};
  const index = {};
  for (const k of dict) {
    const sorted = [...counts[k]].sort((a, b) => b[1] - a[1]);
    lists[k] = sorted.map(([s]) => JSON.parse(s));
    index[k] = new Map(sorted.map(([s], i) => [s, i]));
  }
  const out = rows.map(({ id: _id, ...r }) => {
    const row = {};
    for (const [k, v] of Object.entries(r)) {
      if (k in defaults && v === defaults[k]) continue;
      if (name === "words" && k === "forms" && Object.keys(v).length === 1 && typeof v.sg === "string") row.sg = v.sg;
      else if (index[k]) row[k] = index[k].get(JSON.stringify(v));
      else row[k] = v;
    }
    return row;
  });
  return { $comment: comment, dict: lists, defaults, rows: out };
}

/** The same expansion the loader does, for the tests and the build's own check. */
export function expandRows(name, table) {
  const { dict, defaults, rows } = table;
  return rows.map((r) => {
    const out = {};
    for (const [k, v] of Object.entries(r)) {
      if (k === "sg" && name === "words") out.forms = { sg: v };
      else out[k] = dict[k] ? dict[k][v] : v;
    }
    for (const [k, v] of Object.entries(defaults)) if (!(k in out)) out[k] = v;
    return out;
  });
}

export function writeRuntime(tables) {
  for (const name of ["shapes", "words"]) {
    const t = tables[name];
    writeTable(`packages/core/src/data/tables/runtime/${name}.json`, compactRows(name, t[name], `Single tables brief §20.1. The compact runtime copy of ${name}.json, written by npm run tables: no ids, singular-only forms as \`sg\`, default values left out, repeated values as indexes into \`dict\`. Do not edit by hand.`));
  }
}
