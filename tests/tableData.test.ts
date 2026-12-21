// Single tables brief milestone 2: the loader (src/tableData.ts) gives the engines what the old files gave them. Everything the engines read from the
// old place files is compared here, so that a draw cannot change: the base shapes by module and kind in order, each culture's shapes (and the mixes') in order,
// the region and biome rows by their old keys, the vocabulary pools in order, and the own fills.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { BUILDING_FILE, INN_FILE, MONUMENT_FILE, NORTH5B_FILE, BIOMES_FILE, DEITY_FILE, INN_SIGNS_FILE, SETTLEMENT_NAMES_FILE, TIER6A_FILE, TIER6B_FILE, TIER6C_FILE, TIER6D_FILE, WORLD_NAMES_FILE, NORTH_FILE, STREET_FILE, PLACES_FILE, ROUTE_FILE, TIER6B_OWN_FILLS, VOCAB_FILE, WATERS_FILE, WILDS_FILE } from "../src/tableData";
import { shapesOf } from "../src/northData";
import { stable } from "../scripts/tables/lib.mjs";

const old = (f: string) => JSON.parse(readFileSync(`src/data/${f}.json`, "utf8"));
const W = old("wilds"), T = old("waters"), P = old("places"), R = old("route-names"), N = old("north5a"), V = old("settlement-vocab");
const merge = (base: Record<string, Record<string, number>>, cols?: Record<string, Record<string, number>>, extra?: Record<string, Record<string, number>>) => {
  const out: Record<string, Record<string, number>> = {};
  for (const [tag, row] of Object.entries(base)) out[tag] = { ...row, ...(cols?.[tag] ?? {}) };
  for (const [tag, row] of Object.entries(extra ?? {})) out[tag] = { ...(out[tag] ?? {}), ...row };
  return out;
};
type Shape = { culture?: string; c?: string[]; module?: string; kind?: string; w: number };
const KEYS = ["welsh", "scottish", "irish", "cornish", "celtic", "spanish", "portuguese", "iberian", "greek", "byzantine", "greek-byzantine", "turkic", "mongol", "steppe", "arabic", "persian", "arabic-persian", "german", "norse", "scandinavian", "norman-british", "anglo-saxon", "roman", "japanese", "general", "english", "french", "italian", "dutch", "slavic", "chinese", "korean", "indian", "aztec", "maya", "egyptian", "bantu"];

// Milestone 5C (§27.4): the shapes written for the extras link (family "ext", drawn only while an extra is chosen) are new, so the old lists are compared without them.
const withoutExt = (shapes: Record<string, Record<string, { f?: string }[]>>) => Object.fromEntries(Object.entries(shapes).map(([m, kinds]) => [m, Object.fromEntries(Object.entries(kinds).map(([k, list]) => [k, list.filter((s) => s.f !== "ext")]))]));
test("tableData: the base shapes of every module and kind are the old lists, in order, and kinds keep their order", () => {
  for (const [name, file, wanted] of [["wilds", WILDS_FILE, W.shapes], ["places", PLACES_FILE, P.shapes], ["waters", WATERS_FILE, T.shapes]] as const) {
    assert.equal(stable(withoutExt(file.shapes as never)), stable(wanted), name);
    for (const m of Object.keys(wanted)) assert.deepEqual(Object.keys((file.shapes as Record<string, object>)[m]), Object.keys(wanted[m]), `${name} ${m} kind order`);
  }
  assert.equal(stable(WATERS_FILE.hyper.shapes), stable(T.hyper.shapes));
  assert.deepEqual(Object.keys(WATERS_FILE.hyper.shapes), Object.keys(T.hyper.shapes));
  assert.equal(stable(withoutExt({ routes: ROUTE_FILE.shapes as never }).routes), stable(R.shapes));
  assert.deepEqual(Object.keys(ROUTE_FILE.shapes), Object.keys(R.shapes));
});

test("tableData: every culture's shapes, and each mix's, come out of the joined list as the old files gave them", () => {
  const families: [string, Shape[], Shape[], (s: Shape) => boolean][] = [
    ["wilds", [...W.cultureShapes, ...N.wilds.cultureShapes], NORTH_FILE.wilds.cultureShapes as Shape[], (s) => !["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"].includes(s.module!)],
    ["places", [...P.cultureShapes, ...N.wilds.cultureShapes], NORTH_FILE.wilds.cultureShapes as Shape[], (s) => ["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"].includes(s.module!)],
    ["waters", [...T.cultureShapes, ...N.waters.cultureShapes], NORTH_FILE.waters.cultureShapes as Shape[], () => true],
    ["routes", [...R.cultureShapes, ...N.routes.cultureShapes], NORTH_FILE.routes.cultureShapes as Shape[], () => true],
  ];
  const bad: string[] = [];
  for (const [fam, oldList, newList, keep] of families) {
    const oldKept = fam === "wilds" ? oldList.filter((s) => !["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"].includes(s.module!)) : fam === "places" ? oldList.filter((s) => ["lands", "riversInland", "hillsValleys", "farmland", "starsSpace"].includes(s.module!)) : oldList;
    const newKept = newList.filter(keep);
    assert.equal(newKept.length, oldKept.length, `${fam}: entry count`);
    const groups = new Set(oldKept.map((s) => `${s.module ?? ""}|${s.kind}`));
    for (const g of groups) {
      const [module, kind] = g.split("|");
      const pick = (l: Shape[]) => l.filter((s) => (s.module ?? "") === module && s.kind === kind);
      for (const key of KEYS) if (stable(shapesOf(pick(oldKept), key)) !== stable(shapesOf(pick(newKept), key))) bad.push(`${fam} ${g} ${key}`);
      // The whole group too, as a set (the kind menus read it whole).
      const sortKey = (l: Shape[]) => l.map((s) => stable(s)).sort();
      if (stable(sortKey(pick(oldKept))) !== stable(sortKey(pick(newKept)))) bad.push(`${fam} ${g} (whole)`);
    }
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

test("tableData: the region and biome rows, merged as the engines merge them, are the old rows", () => {
  // Brief 8 §16.1 (M4): a code an old row never had (the nine newer region codes, on 13 British rows) is now an explicit 0.
  for (const rows of [W.regionTags, P.regionTags, T.regionTags, R.regions] as Record<string, Record<string, number>>[]) {
    for (const row of Object.values(rows)) for (const c of ["DEN", "NOR", "SWE", "ICE", "NDT", "RHN", "MIT", "ALP", "OST"]) if (!(c in row)) row[c] = 0;
  }
  assert.equal(stable(merge(WILDS_FILE.regionTags, NORTH_FILE.wilds.regionColumns, NORTH_FILE.wilds.regionTags)), stable(merge(W.regionTags, N.wilds.regionColumns, N.wilds.regionTags)));
  assert.equal(stable(WILDS_FILE.biomeTags), stable(W.biomeTags));
  assert.equal(stable({ ...merge(WILDS_FILE.regionTags, NORTH_FILE.wilds.regionColumns, NORTH_FILE.wilds.regionTags), ...PLACES_FILE.regionTags }), stable({ ...merge(W.regionTags, N.wilds.regionColumns, N.wilds.regionTags), ...P.regionTags }));
  assert.equal(stable({ ...WILDS_FILE.biomeTags, ...PLACES_FILE.biomeTags }), stable({ ...W.biomeTags, ...P.biomeTags }));
  assert.equal(stable(merge(WATERS_FILE.regionTags, NORTH_FILE.waters.regionColumns, NORTH_FILE.waters.regionTags)), stable(merge(T.regionTags, N.waters.regionColumns, N.waters.regionTags)));
  assert.equal(stable(WATERS_FILE.biomeTags), stable(T.biomeTags));
  assert.equal(stable(merge(ROUTE_FILE.regions, NORTH_FILE.routes.regionColumns, NORTH_FILE.routes.regions)), stable(merge(R.regions, N.routes.regionColumns, N.routes.regions)));
  assert.equal(stable(NORTH_FILE.wilds.regionTagFor), stable(N.wilds.regionTagFor));
  assert.equal(stable(NORTH_FILE.waters.regionTagFor), stable(N.waters.regionTagFor));
  // The wilds engine joins `{...wilds rows, ...places rows}` and merges the columns; the old files gave the same rows with the batch's tags in.
  for (const [tag, row] of Object.entries(P.regionTags) as [string, Record<string, number>][]) assert.equal(stable(PLACES_FILE.regionTags[tag]), stable(merge({ [tag]: row }, N.wilds.regionColumns)[tag]));
});

test("tableData: the rest of each old file is unchanged", () => {
  const without = (o: object, keys: string[]) => Object.fromEntries(Object.entries(o).filter(([k]) => !keys.includes(k)));
  assert.equal(stable(without(WILDS_FILE, ["shapes", "cultureShapes", "regionTags", "biomeTags"])), stable(without(W, ["shapes", "cultureShapes", "regionTags", "biomeTags"])));
  assert.equal(stable(without(PLACES_FILE, ["shapes", "cultureShapes", "regionTags", "biomeTags"])), stable(without(P, ["shapes", "cultureShapes", "regionTags", "biomeTags"])));
  assert.equal(stable(without(WATERS_FILE, ["shapes", "cultureShapes", "regionTags", "biomeTags", "hyper"])), stable(without(T, ["shapes", "cultureShapes", "regionTags", "biomeTags", "hyper"])));
  assert.equal(stable(without(WATERS_FILE.hyper, ["shapes"])), stable(without(T.hyper, ["shapes"])));
  assert.equal(stable(without(ROUTE_FILE, ["shapes", "cultureShapes", "regions"])), stable(without(R, ["shapes", "cultureShapes", "regions"])));
  assert.deepEqual(Object.keys(NORTH_FILE.wilds.regionTags), Object.keys(N.wilds.regionTags));
  assert.deepEqual(Object.keys(NORTH_FILE.waters.regionTags), Object.keys(N.waters.regionTags));
  assert.deepEqual(Object.keys(NORTH_FILE.vocab.pools), Object.keys(N.vocab.pools));
  assert.equal(stable(NORTH_FILE.wilds.cultureMult), stable(N.wilds.cultureMult));
  assert.equal(stable(NORTH_FILE.wilds.homeland), stable(N.wilds.homeland));
  assert.equal(stable(NORTH_FILE.waters.cultureMult), stable(N.waters.cultureMult));
  assert.equal(stable(NORTH_FILE.waters.homeland), stable(N.waters.homeland));
  assert.equal(stable(NORTH_FILE.deities), stable(N.deities));
  assert.equal(stable(NORTH_FILE.nounPools), stable(N.nounPools));
  assert.equal(stable(without(VOCAB_FILE, ["pools"])), stable(without(V, ["pools"])));
});

test("tableData: the vocabulary pools are the old pools, entry by entry in the old order, and the own fills are the old fills", () => {
  const wanted = { ...V.pools, ...N.vocab.pools, ...old("north5b").vocab.pools };
  // Milestone 5C: the pools of evoking words (evRiver and the rest) are new.
  assert.deepEqual(Object.keys(VOCAB_FILE.pools).filter((k) => !/^ev[A-Z]/.test(k)), Object.keys(wanted));
  const bad: string[] = [];
  for (const [name, pool] of Object.entries(wanted) as [string, { entries: unknown[]; cultureExtra?: object }][]) {
    if (stable({ entries: pool.entries, cultureExtra: pool.cultureExtra ?? null }) !== stable({ entries: VOCAB_FILE.pools[name].entries, cultureExtra: VOCAB_FILE.pools[name].cultureExtra ?? null })) bad.push(name);
  }
  assert.deepEqual(bad.slice(0, 10), []);
  assert.equal(stable(TIER6B_OWN_FILLS), stable({ ...old("tier6b").fills, ...old("tier6c").fills, ...old("tier6d").fills }));
});

test("tableData: the urban files and north5b.json come out as the old files gave them, shape lists in place and in order", () => {
  for (const [name, file, wanted] of [["street-names", STREET_FILE, old("street-names")], ["inn-names", INN_FILE, old("inn-names")], ["building-names", BUILDING_FILE, old("building-names")], ["monument-names", MONUMENT_FILE, old("monument-names")], ["north5b", NORTH5B_FILE, old("north5b")]] as const) {
    // north5b.json's `vocab` (the pools) is served by VOCAB_FILE.
    const { vocab: _v, ...rest } = wanted as Record<string, unknown>;
    const { vocab: _w, ...mine } = file as Record<string, unknown>;
    // Milestone 5C (§35): shapes written for the extras link (they name an evoking pool) are new, so the old files are compared without them.
    const old5 = (v: unknown): unknown => (Array.isArray(v) ? v.filter((x) => !(x && typeof x === "object" && /\{ev[A-Z]/.test((x as { p?: string }).p ?? ""))).map(old5) : v && typeof v === "object" ? Object.fromEntries(Object.entries(v).map(([k, x]) => [k, old5(x)])) : v);
    assert.equal(stable(old5(name === "north5b" ? mine : file)) === stable(name === "north5b" ? rest : wanted), true, name);
  }
});

test("tableData: deity-names.json comes out as the old file, each kind's shapes in their old order (the sacred places' shapes are rows)", () => {
  const was = old("deity-names");
  // Milestone 5C (§32): the sacred places' shapes written for the extras link (they name an evoking pool, and are drawn only while an extra is chosen) are new, so the old file is compared without them.
  const isNew = (s: { p?: string }) => /\{ev[A-Z]/.test(s.p ?? "");
  const sh = (d: { shapes: { kind: string }[] }, kind: string) => d.shapes.filter((s) => s.kind === kind && !isNew(s));
  assert.equal(stable({ ...DEITY_FILE, shapes: 0 }), stable({ ...was, shapes: 0 }));
  for (const kind of ["deity", "pantheon", "place"]) assert.equal(stable(sh(DEITY_FILE as never, kind)), stable(sh(was, kind)), kind);
  assert.equal(DEITY_FILE.shapes.filter((s: { p?: string }) => !isNew(s)).length, was.shapes.length);
});

test("tableData: biomes.json comes out as the old file: the definitions from tags.json, the word lists from the word rows, in order", () => {
  const was = old("biomes");
  assert.equal(stable(BIOMES_FILE), stable(was));
  assert.deepEqual(Object.keys(BIOMES_FILE), Object.keys(was));
  assert.deepEqual(BIOMES_FILE.biomes.map((b: { id: string }) => b.id), was.biomes.map((b: { id: string }) => b.id));
  assert.deepEqual(Object.keys(BIOMES_FILE.biomes[0]), Object.keys(was.biomes[0]));
});

test("tableData: the settlement files come out as the old files, every template list, size map and word list in place and in order", () => {
  // `fills` (the own fills) and `vocab` (the pools) are word rows served by TIER6B_OWN_FILLS and VOCAB_FILE; north5b's settlement is its `settlement` part.
  const without = (o: Record<string, unknown>) => { const { fills: _f, vocab: _v, ...rest } = o; return rest; };
  for (const [name, file] of [["tier6a", TIER6A_FILE], ["tier6b", TIER6B_FILE], ["tier6c", TIER6C_FILE], ["tier6d", TIER6D_FILE], ["settlement-names", SETTLEMENT_NAMES_FILE], ["world-place-names", WORLD_NAMES_FILE], ["inn-signs", INN_SIGNS_FILE]] as const) {
    assert.equal(stable(file), stable(without(old(name))), name);
  }
  assert.equal(stable(NORTH5B_FILE.settlement), stable(old("north5b").settlement));
  assert.deepEqual(Object.keys(WORLD_NAMES_FILE.cultures.map((c: { id: string }) => c.id)), Object.keys(old("world-place-names").cultures.map((c: { id: string }) => c.id)));
});

// ── Step 3D: the borrowed grammars ───────────────────────────────────────────────────────────────────────────────────────────────────────────
import { COLONIAL_FILE, NAME_WORDS_FILE, PLACE_SHAPES_FILE, PLACE_SHAPE_WORDS_FILE } from "../src/tableData";
import { stripReference } from "../scripts/tables/grammar/build.mjs";

const bare = (f: string) => { const { $comment: _c, version: _v, ...rest } = old(f); return rest; };
test("tableData: the borrowed grammars are the old files, without their reference text", () => {
  assert.equal(stable(PLACE_SHAPES_FILE), stable(stripReference(bare("place-shapes")).grammar), "place-shapes.json");
  assert.equal(stable(COLONIAL_FILE), stable(stripReference(bare("colonial-shapes")).grammar), "colonial-shapes.json");
  assert.equal(stable(NAME_WORDS_FILE), stable(stripReference(bare("name-words")).grammar), "name-words.json");
});
test("tableData: the shape words are place-shape-words.json, in order", () => {
  assert.equal(stable(PLACE_SHAPE_WORDS_FILE), stable(bare("place-shape-words")));
  assert.deepEqual(Object.keys(PLACE_SHAPE_WORDS_FILE.words), Object.keys(bare("place-shape-words").words));
});
