// Single tables brief §2 (M1): helpers the table builds and the parity test share. Pure JS, no Obsidian, no file writes except `writeTable`.
import fs from "node:fs";
import { pathToFileURL } from "node:url";

/** The repository root: `npm run tables` and the tests both run from it (a bundled test has no useful script path). */
export const root = pathToFileURL(`${process.cwd()}/`);
export const readJson = (rel) => JSON.parse(fs.readFileSync(new URL(rel, root), "utf8"));

/** Pretty-print a table: each top-level key on its own line, each array element (one row) on one line, every number as stored. */
export function writeTable(rel, table) {
  fs.mkdirSync(new URL(".", new URL(rel, root)), { recursive: true });
  const out = ["{"];
  const keys = Object.keys(table);
  keys.forEach((key, i) => {
    const v = table[key];
    const comma = i < keys.length - 1 ? "," : "";
    if (Array.isArray(v)) {
      out.push(`  ${JSON.stringify(key)}: [`);
      v.forEach((row, j) => out.push(`    ${JSON.stringify(row)}${j < v.length - 1 ? "," : ""}`));
      out.push(`  ]${comma}`);
    } else if (v && typeof v === "object") {
      out.push(`  ${JSON.stringify(key)}: {`);
      const ks = Object.keys(v);
      ks.forEach((k, j) => out.push(`    ${JSON.stringify(k)}: ${JSON.stringify(v[k])}${j < ks.length - 1 ? "," : ""}`));
      out.push(`  }${comma}`);
    } else out.push(`  ${JSON.stringify(key)}: ${JSON.stringify(v)}${comma}`);
  });
  out.push("}");
  fs.writeFileSync(new URL(rel, root), `${out.join("\n")}\n`);
}

/** Stable JSON: keys sorted, so two entries with the same content have the same text whatever their key order. */
export const stable = (v) => JSON.stringify(v, (_k, x) => (x && typeof x === "object" && !Array.isArray(x) ? Object.fromEntries(Object.keys(x).sort().map((k) => [k, x[k]])) : x));

/**
 * Merge entries that are identical but for their owner (a culture, a pool) into one row with a list of owners.
 * `items` are in the old order: { owner, group, entry }. A merge is made only where every owner's own order within its group stays what it was
 * (a row can be placed after the owner's earlier rows only) and where the owner does not already hold the row (a duplicate keeps its own row).
 * Returns rows: { entry, owners, group }.
 */
export function collapse(items, lookupOf = () => null) {
  const rows = [];
  const latest = new Map();
  const last = new Map();
  for (const { owner, group, entry } of items) {
    const key = `${group}\u0001${stable(entry)}`;
    const at = latest.get(key);
    const lastKey = `${owner}\u0001${group}`;
    const prev = last.get(lastKey) ?? -1;
    // An owner that a mix draws together with others (the Celtic nations, the halves of a mix) keeps its place among them: a row is shared only after
    // the last row any of them holds in the group, and never by two of them.
    const lk = lookupOf(owner);
    const lkKey = lk ? `@${lk}\u0001${group}` : null;
    const prevLk = lkKey ? last.get(lkKey) ?? -1 : -1;
    let idx;
    if (at !== undefined && at > prev && at > prevLk && !rows[at].owners.includes(owner)) {
      idx = at;
      rows[at].owners.push(owner);
    } else {
      idx = rows.length;
      rows.push({ entry, owners: [owner], group });
      latest.set(key, idx);
    }
    last.set(lastKey, idx);
    if (lkKey) last.set(lkKey, idx);
  }
  return rows;
}

/** The inverse of `collapse`: the old lists, owner by owner and group by group, in their old order. */
export function expand(rows) {
  const lists = new Map();
  for (const { entry, owners, group } of rows) for (const owner of owners) {
    const k = `${owner}\u0001${group}`;
    if (!lists.has(k)) lists.set(k, []);
    lists.get(k).push(entry);
  }
  return lists;
}

export const slug = (s) => String(s).toLowerCase().normalize("NFKD").replace(/[^a-z0-9]+/g, "-").replace(/^-+|-+$/g, "").slice(0, 40) || "x";
/** An id generator that never repeats: the base text, then -2, -3 for a repeat. */
export function ids() {
  const seen = new Map();
  return (base) => {
    const n = (seen.get(base) ?? 0) + 1;
    seen.set(base, n);
    return n === 1 ? base : `${base}-${n}`;
  };
}
