// Single tables brief §3.3 (M1): region and biome weight rows, keyed by a tag that is unique across every module.
// The four old region views are what the engines read once the batch columns are merged in (wilds, places, waters, routes) and the three biome views.
import { readJson } from "../lib.mjs";

/** `mergeRegionColumns` of src/northData.ts, repeated here so that the build does not read engine code. */
const merge = (base, cols, extra) => {
  const out = {};
  for (const [tag, row] of Object.entries(base)) out[tag] = { ...row, ...(cols?.[tag] ?? {}) };
  for (const [tag, row] of Object.entries(extra ?? {})) out[tag] = { ...(out[tag] ?? {}), ...row };
  return out;
};

/** The old region tables as the engines hold them, by view. */
export function oldRegionViews() {
  const W = readJson("src/data/wilds.json"), T = readJson("src/data/waters.json"), P = readJson("src/data/places.json"), R = readJson("src/data/route-names.json"), N = readJson("src/data/north5a.json");
  return {
    region: {
      wilds: merge(W.regionTags, N.wilds.regionColumns, N.wilds.regionTags),
      places: merge({ ...W.regionTags, ...P.regionTags }, N.wilds.regionColumns, undefined),
      waters: merge(T.regionTags, N.waters.regionColumns, N.waters.regionTags),
      routes: merge(R.regions, N.routes.regionColumns, N.routes.regions),
    },
    biome: { wilds: W.biomeTags, places: { ...W.biomeTags, ...P.biomeTags }, waters: T.biomeTags },
    /** `regionTagFor`: a region tag drawn only for these cultures, by engine (places reads the wilds engine's). */
    only: { wilds: N.wilds.regionTagFor, waters: N.waters.regionTagFor },
  };
}

/** The views a table serves, in the order a clash is settled: the first view keeps the bare key. */
export const VIEWS = { region: ["wilds", "places", "waters", "routes"], biome: ["wilds", "places", "waters"] };
/** A renamed key's prefix, by the view that gets it. */
const PREFIX = { waters: "sea", routes: "route", places: "place" };
const cap = (s) => s[0].toUpperCase() + s.slice(1);
const rowText = (row) => JSON.stringify(Object.keys(row).sort().map((k) => [k, row[k]]));
const engineOf = (view) => (view === "waters" ? "waters" : "wilds");

/** Build the table and the maps from an old key to its unique key, per view. */
export function buildRegions() {
  const old = oldRegionViews();
  const codes = (views) => [...new Set(Object.values(views).flatMap((v) => Object.values(v).flatMap((r) => Object.keys(r))))];
  const regionCodes = codes(old.region);
  const biomeCodes = codes(old.biome);
  const renames = [];
  const tables = {};
  for (const kind of ["region", "biome"]) {
    const rows = new Map();
    for (const view of VIEWS[kind]) {
      for (const [oldKey, row] of Object.entries(old[kind][view])) {
        // The same key with the same weights in an earlier view: one row for both.
        const same = [...rows.values()].find((r) => r.views.some((v) => v.view !== view) && r.base === oldKey && r.text === rowText(row) && !r.views.some((v) => v.view === view));
        if (same) { same.views.push({ view, old: oldKey }); continue; }
        const taken = (k) => rows.has(k);
        let key = oldKey;
        if (taken(key)) key = `${PREFIX[view]}${cap(oldKey)}`;
        if (taken(key)) throw new Error(`region table: ${kind} key ${key} is taken`);
        if (key !== oldKey) renames.push({ kind, view, old: oldKey, key, why: "same name, different weights" });
        rows.set(key, { key, base: oldKey, text: rowText(row), row, views: [{ view, old: oldKey }] });
      }
    }
    tables[kind] = rows;
  }
  // A biome tag may not share a key with a region tag: the biome one takes a "biome" prefix.
  for (const [key, entry] of [...tables.biome]) {
    if (!tables.region.has(key)) continue;
    const nk = `biome${cap(key)}`;
    tables.biome.delete(key);
    tables.biome.set(nk, { ...entry, key: nk });
    renames.push({ kind: "biome", view: entry.views.map((v) => v.view).join("+"), old: key, key: nk, why: "a region tag has the same key" });
  }
  const out = { regionTags: [], biomeTags: [] };
  const keyMap = { region: {}, biome: {} };
  for (const kind of ["region", "biome"]) {
    const domain = kind === "region" ? regionCodes : biomeCodes;
    for (const [key, e] of tables[kind]) {
      const r = {};
      const unset = [];
      for (const c of domain) {
        if (!(c in e.row)) unset.push(c);
        else if (e.row[c] !== 1) r[c] = e.row[c];
      }
      const rowOut = { key, views: e.views.map((v) => v.view) };
      const as = Object.fromEntries(e.views.filter((v) => v.old !== key).map((v) => [v.view, v.old]));
      if (Object.keys(as).length) rowOut.as = as;
      if (kind === "region") {
        // regionTagFor: the cultures a tag is drawn for; one list per tag, so the engines of its views must agree.
        const lists = e.views.map((v) => JSON.stringify(old.only[engineOf(v.view)]?.[v.old] ?? null));
        if (new Set(lists).size > 1) throw new Error(`region table: ${key} is drawn for different cultures by different engines`);
        if (lists[0] !== "null") rowOut.only = JSON.parse(lists[0]);
      }
      rowOut.r = r;
      if (unset.length) rowOut.unset = unset;
      out[kind === "region" ? "regionTags" : "biomeTags"].push(rowOut);
      for (const v of e.views) (keyMap[kind][v.view] ??= {})[v.old] = key;
    }
  }
  return { table: { $comment: "Single tables brief §3.3 (M1). Generated by npm run tables from scripts/tables/regions/. Do not edit by hand. A tag key is unique across region and biome tags. `r` lists the values that are not 1; a code in `unset` has no value in the old table (it reads 1 in `regionMult`, and 0 where a region is tested for weight, so M2 must keep both). `views` names the old tables that held the row; `as` the old key where it was renamed.", regionCodes, biomeCodes, regionTags: out.regionTags, biomeTags: out.biomeTags }, keyMap, renames, old };
}

/** The old views rebuilt from the table (the parity test). */
export function viewsFromRegions(table) {
  const views = { region: {}, biome: {}, only: { wilds: {}, waters: {} } };
  for (const [kind, rows, domain] of [["region", table.regionTags, table.regionCodes], ["biome", table.biomeTags, table.biomeCodes]]) {
    for (const row of rows) for (const view of row.views) {
      const old = row.as?.[view] ?? row.key;
      const full = {};
      for (const c of domain) if (!row.unset?.includes(c)) full[c] = row.r[c] ?? 1;
      ((views[kind][view] ??= {}))[old] = full;
      if (kind === "region" && row.only && view !== "routes") (views.only[view === "waters" ? "waters" : "wilds"][old] = row.only);
    }
  }
  return views;
}
