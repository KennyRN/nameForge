// Single tables brief §10.1–3 (M1): the tables of src/data/tables/ have only the keys their type allows and only tag values from tags.json; their keys are
// unique; and each old table rebuilt from the new ones matches the old file, row for row. No engine reads the tables yet. The parity test is retired with
// the old files in milestone 7. The rebuild functions are the ones the build uses (scripts/tables/), the old files are read straight from src/data/.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildAll, split } from "../scripts/tables/build.mjs";
import { viewsFromRegions, oldRegionViews } from "../scripts/tables/regions/build.mjs";
import { listsFromRows, oldListMap } from "../scripts/tables/shapes/build.mjs";
import { listsFromUrbanRows, oldUrbanLists } from "../scripts/tables/urban/build.mjs";
import { listsFromSettlementRows, oldSettlementLists } from "../scripts/tables/settlement/build.mjs";
import { poolsFromRows, oldPools } from "../scripts/tables/words/pools.mjs";
import { OTHER_SOURCES } from "../scripts/tables/words/others.mjs";
import { rolesToLabels, oldRoleLabels } from "../scripts/tables/names/roles.mjs";
import { stable } from "../scripts/tables/lib.mjs";

const load = (name: string) => JSON.parse(readFileSync(`src/data/tables/${name}.json`, "utf8"));
const tags = load("tags");
// §16.6: the runtime tables carry no `from`; the old file of each row is in the provenance file, which only the build and this test read.
const provenance = JSON.parse(readFileSync("scripts/tables/provenance.json", "utf8")) as { shapes: Record<string, string>; words: Record<string, string> };
const shapes = load("shapes").shapes as Record<string, unknown>[];
const words = load("words").words as Record<string, unknown>[];
// A row's `list` is an index into tags.json `lists`; the parity helpers read the old place as text.
const listed = <T extends Record<string, unknown>>(r: T): T => (typeof r.list === "number" ? { ...r, list: tags.lists[r.list] } : r);
const shapesFrom = shapes.map((r) => listed({ ...r, from: provenance.shapes[r.id as string] }));
const wordsFrom = words.map((r) => listed(provenance.words[r.id as string] ? { ...r, from: provenance.words[r.id as string] } : r));
const regions = load("regions");
const names = load("names");
const has = (list: string[]) => new Set(list);

// §19.4: the keys a row may carry are the ones tags.json describes, each with a one-line meaning.
const described = (group: string) => has(Object.keys(tags.keys[group]));
const SHAPE_KEYS = described("shape");
const WORD_KEYS = described("word");
const FORM_KEYS = described("form");
const REGION_KEYS = described("region");
const NAME_KEYS = described("name");

test("tables schema: a shape row has only the keys a shape may have, and every tag value is in tags.json", () => {
  const settings = has(tags.settings.map((s: { key: string }) => s.key));
  const features = has(tags.features.map((f: { key: string }) => f.key));
  const rt = has(tags.regionTags), bt = has(tags.biomeTags), eras = has(tags.eras), styles = has(tags.styles), tones = has(tags.tones), cultures = has(tags.cultures), scales = has(tags.scales), sources = has(tags.sources);
  const bad: string[] = [];
  for (const r of shapes) {
    for (const k of Object.keys(r)) if (!SHAPE_KEYS.has(k)) bad.push(`${r.id}: key ${k}`);
    if (typeof r.bt === "string" ? !bt.has(r.bt) : false) bad.push(`${r.id}: bt ${r.bt}`);
    for (const f of r.feature as string[]) if (!features.has(f)) bad.push(`${r.id}: feature ${f}`);
    for (const s of Object.keys(r.setting as object)) if (!settings.has(s)) bad.push(`${r.id}: setting ${s}`);
    if (!sources.has(r.src as string)) bad.push(`${r.id}: src ${r.src}`);
    if (typeof r.rt === "string" && !rt.has(r.rt)) bad.push(`${r.id}: rt ${r.rt}`);
    if (typeof r.bt === "string" && !bt.has(r.bt)) bad.push(`${r.id}: bt ${r.bt}`);
    for (const e of (r.e as string[] | undefined) ?? []) if (!eras.has(e)) bad.push(`${r.id}: era ${e}`);
    for (const e of (r.sty as string[] | undefined) ?? []) if (!styles.has(e)) bad.push(`${r.id}: style ${e}`);
    for (const e of (r.t as string[] | undefined) ?? []) if (!tones.has(e)) bad.push(`${r.id}: tone ${e}`);
    for (const e of (r.sc as string[] | undefined) ?? []) if (!scales.has(e)) bad.push(`${r.id}: scale ${e}`);
    for (const e of (r.c as string[] | undefined) ?? []) if (!cultures.has(e.replace(/^!/, ""))) bad.push(`${r.id}: culture ${e}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test("tables schema: a word row has only the keys a word may have, and every tag value is in tags.json", () => {
  const cats = has(tags.categories.map((c: { key: string }) => c.key));
  const rt = has(tags.regionTags), bt = has(tags.biomeTags), eras = has(tags.eras), styles = has(tags.styles), tones = has(tags.tones), cultures = has(tags.cultures), scales = has(tags.scales), themes = has(tags.themes), settings = has(tags.settings.map((s: { key: string }) => s.key));
  const bad: string[] = [];
  for (const r of words) {
    for (const k of Object.keys(r)) if (!WORD_KEYS.has(k)) bad.push(`${r.id}: key ${k}`);
    for (const k of Object.keys(r.forms as object)) if (!FORM_KEYS.has(k)) bad.push(`${r.id}: form ${k}`);
    if (typeof (r.forms as { sg?: unknown }).sg !== "string") bad.push(`${r.id}: no singular form`);
    if (!cats.has(r.cat as string)) bad.push(`${r.id}: cat ${r.cat}`);
    if (typeof r.rt === "string" && !rt.has(r.rt)) bad.push(`${r.id}: rt ${r.rt}`);
    for (const b of [r.bt].flat()) if (typeof b === "string" && !bt.has(b)) bad.push(`${r.id}: bt ${b}`);
    for (const e of (r.e as string[] | undefined) ?? []) if (!eras.has(e)) bad.push(`${r.id}: era ${e}`);
    for (const e of (r.sty as string[] | undefined) ?? []) if (!styles.has(e)) bad.push(`${r.id}: style ${e}`);
    for (const e of (r.t as string[] | undefined) ?? []) if (!tones.has(e)) bad.push(`${r.id}: tone ${e}`);
    for (const e of (r.sc as string[] | undefined) ?? []) if (!scales.has(e)) bad.push(`${r.id}: scale ${e}`);
    for (const e of (r.th as string[] | undefined) ?? []) if (!themes.has(e)) bad.push(`${r.id}: theme ${e}`);
    for (const e of (r.c as string[] | undefined) ?? []) if (!cultures.has(e.replace(/^!/, ""))) bad.push(`${r.id}: culture ${e}`);
    for (const s of Object.keys((r.setting as object | undefined) ?? {})) if (!settings.has(s)) bad.push(`${r.id}: setting ${s}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test("tables keys: every key a row may carry has a one-line description in tags.json", () => {
  for (const [group, doc] of Object.entries(tags.keys as Record<string, Record<string, string>>)) {
    for (const [k, text] of Object.entries(doc)) assert.ok(typeof text === "string" && /^\S.*[.)]$/.test(text) && !text.includes("\n"), `${group}.${k}: a one-line sentence`);
  }
  assert.deepEqual(Object.keys(tags.keys).sort(), ["form", "name", "nameSource", "region", "shape", "word"]);
});

test("tables schema: every sz is a list of size names (§20.3), and every urban kind is a feature with a parent (§19.1)", () => {
  const sizes = new Set(["hamlet", "village", "town", "city", "great"]);
  for (const r of [...shapes, ...words]) if ("sz" in r) assert.ok(Array.isArray(r.sz) && (r.sz as string[]).every((x) => sizes.has(x)), `${r.id}: sz ${JSON.stringify(r.sz)}`);
  const features = new Map((tags.features as { key: string; parent?: string }[]).map((f) => [f.key, f]));
  for (const r of shapes) {
    if (!(r.setting as Record<string, number>).urban || r.list === undefined) continue;
    for (const f of r.feature as string[]) assert.ok(features.has(f), `${r.id}: ${f} is not a feature`);
    const kinds = ((r.kinds as string[] | undefined) ?? (r.kind ? [r.kind as string] : [])).length;
    // A kind of the file's feature names a feature that has the file's feature as its parent, or is a feature already (street, inn).
    if (kinds === 0) continue;
    for (const f of r.feature as string[]) assert.ok(features.get(f)!.parent || ["street", "inn", "building", "monument"].includes(f), `${r.id}: ${f} has no parent`);
  }
});

test("tables schema: no word row is left in the fallback category (§24.4)", () => {
  const stray = words.filter((r) => r.cat === "word").map((r) => `${(r.forms as { sg: string }).sg} (${JSON.stringify(r.pool ?? r.list)})`);
  assert.deepEqual(stray.slice(0, 10), [], `${stray.length} word rows still have cat "word"`);
});

test("tables schema: region rows, features and roles", () => {
  const bad: string[] = [];
  const codes = has(regions.regionCodes), biomes = has(regions.biomeCodes);
  for (const [kind, rows, domain] of [["region", regions.regionTags, codes], ["biome", regions.biomeTags, biomes]] as const) {
    for (const r of rows as Record<string, unknown>[]) {
      for (const k of Object.keys(r)) if (!REGION_KEYS.has(k)) bad.push(`${r.key}: key ${k}`);
      for (const c of Object.keys(r.r as object)) if (!domain.has(c)) bad.push(`${kind} ${r.key}: code ${c}`);
      for (const [c, v] of Object.entries(r.r as Record<string, number>)) if (typeof v !== "number" || v === 1) bad.push(`${kind} ${r.key}: ${c}=${v}`);
    }
  }
  // A tag that limits by region is known to every region code of lens.json.
  const lens = JSON.parse(readFileSync("src/data/lens.json", "utf8")) as { regions: { code: string }[] };
  for (const { code } of lens.regions) if (!codes.has(code)) bad.push(`lens region ${code} is not a region code of the tables`);
  const settings = has(tags.settings.map((s: { key: string }) => s.key));
  for (const f of tags.features) {
    if (!settings.has(f.main) || !f.settings.includes(f.main)) bad.push(`feature ${f.key}: main ${f.main}`);
    if (f.parent && !tags.features.some((p: { key: string }) => p.key === f.parent)) bad.push(`feature ${f.key}: parent ${f.parent}`);
    if (!Array.isArray(f.contains)) bad.push(`feature ${f.key}: contains`);
  }
  const groups = has(tags.roleGroups);
  for (const r of names.roles) {
    if (!groups.has(r.group) || !tags.roles.includes(r.key)) bad.push(`role ${r.key}`);
    for (const k of Object.keys(r)) if (!NAME_KEYS.has(k)) bad.push(`role ${r.key}: key ${k}`);
  }
  assert.deepEqual(bad, []);
});

test("tables keys: ids, region tags, biome tags and pool aliases are unique, and no region tag shares a key with a biome tag", () => {
  const dup = (list: string[]) => list.filter((k, i) => list.indexOf(k) !== i);
  assert.deepEqual(dup(shapes.map((r) => r.id as string)), []);
  assert.deepEqual(dup(words.map((r) => r.id as string)), []);
  assert.deepEqual(dup(regions.regionTags.map((r: { key: string }) => r.key)), []);
  assert.deepEqual(dup(regions.biomeTags.map((r: { key: string }) => r.key)), []);
  assert.deepEqual(dup(tags.aliases.map((a: { pool: string }) => a.pool)), []);
  assert.deepEqual(dup(tags.features.map((f: { key: string }) => f.key)), []);
  const rk = has(regions.regionTags.map((r: { key: string }) => r.key));
  assert.deepEqual(regions.biomeTags.map((r: { key: string }) => r.key).filter((k: string) => rk.has(k)), []);
  // Every pool a word names has an alias (§4.2), and the old pool names and the words' pools are the same set.
  const aliases = has(tags.aliases.map((a: { pool: string }) => a.pool));
  const used = new Set<string>();
  for (const w of words) if (!provenance.words[w.id as string]) for (const p of w.pool as string[]) used.add(p.split("@")[0]);
  assert.deepEqual([...used].filter((p) => !aliases.has(p)), []);
});

test("tables are what npm run tables builds from today's data", () => {
  const { runtime: built, provenance: prov } = split(buildAll().tables);
  assert.equal(stable(prov), stable(provenance));
  assert.equal(stable(built.shapes.shapes), stable(shapes));
  assert.equal(stable(built.words.words), stable(words));
  assert.equal(stable(built.regions), stable(regions));
  assert.equal(stable(built.tags), stable(tags));
  assert.equal(stable(built.names), stable(names));
});

test("parity: the region and biome rows of every old table, rebuilt from regions.json", () => {
  const old = oldRegionViews();
  const nw = viewsFromRegions(regions);
  const norm = (o: Record<string, Record<string, number>>) => stable(Object.fromEntries(Object.entries(o).map(([k, r]) => [k, r])));
  // Brief 8 §16.1 (M4): a code an old row never had is now an explicit 0, and only the nine newer region codes on the 13 British rows ever lacked one.
  const NEWER = ["DEN", "NOR", "SWE", "ICE", "NDT", "RHN", "MIT", "ALP", "OST"];
  let zeroed = 0;
  for (const kind of ["region", "biome"] as const) for (const view of Object.keys(old[kind])) {
    const was = old[kind][view] as Record<string, Record<string, number>>;
    for (const [tag, row] of Object.entries(nw[kind][view])) for (const c of Object.keys(row)) if (!(c in was[tag])) { assert.equal(row[c], 0, `${kind} ${view} ${tag} ${c}`); assert.ok(NEWER.includes(c), `${view} ${tag} ${c}`); was[tag][c] = 0; zeroed++; }
    assert.equal(norm(nw[kind][view]), norm(was as never), `${kind} ${view}`);
  }
  assert.ok(zeroed > 0);
  assert.equal(stable(nw.only.wilds), stable(old.only.wilds));
  assert.equal(stable(nw.only.waters), stable(old.only.waters));
});

test("parity: every culture and base shape list, rebuilt from shapes.json", () => {
  const nw = listsFromRows(shapesFrom as never);
  const old = oldListMap();
  assert.deepEqual([...nw.keys()].sort(), [...old.keys()].sort());
  const bad: string[] = [];
  for (const [k, list] of old) if (stable(list) !== stable(nw.get(k))) bad.push(k);
  assert.deepEqual(bad.slice(0, 10), []);
});

test("parity: every urban shape list (streets, inns, buildings, monuments, north5b) and the sacred places, rebuilt from shapes.json", () => {
  const nw = listsFromUrbanRows(shapesFrom as never);
  const old = oldUrbanLists();
  assert.deepEqual([...nw.keys()].sort(), [...old.keys()].sort());
  const bad: string[] = [];
  for (const [k, list] of old) if (stable(list) !== stable(nw.get(k))) bad.push(k);
  assert.deepEqual(bad.slice(0, 10), []);
});

test("parity: every settlement template list, size map and list of words (tier6a–d, settlement-names, world-place-names, north5b), rebuilt from the rows", () => {
  // §43 (5C, group 3): the world cultures' extras templates (`settlement-extras:‹culture›`) are new rows, not in the old files.
  const nw = listsFromSettlementRows(shapesFrom.filter((r) => !String((r as { from?: string }).from ?? "").startsWith("settlement-extras:")) as never, wordsFrom as never);
  const old = oldSettlementLists();
  assert.deepEqual([...nw.keys()].sort(), [...old.keys()].sort());
  const bad: string[] = [];
  for (const [k, list] of old) if (stable(list) !== stable(nw.get(k))) bad.push(k);
  assert.deepEqual(bad.slice(0, 10), []);
});

test("parity: every vocabulary pool, as poolEntries would see it, rebuilt from words.json", () => {
  const { pools } = oldPools();
  const back = poolsFromRows(words.filter((w) => !provenance.words[w.id as string]) as never, Object.keys(pools));
  const bad: string[] = [];
  for (const [name, p] of Object.entries(pools)) {
    const a = stable({ entries: p.entries, cultureExtra: p.cultureExtra ?? null });
    const b = stable({ entries: back[name].entries, cultureExtra: back[name].cultureExtra ?? null });
    if (a !== b) bad.push(name);
  }
  assert.deepEqual(bad.slice(0, 10), []);
});

test("parity: own fills, biome lists, name words, place-shape words and world lists, rebuilt from words.json", () => {
  for (const [key, source] of Object.entries(OTHER_SOURCES)) assert.equal(stable(source.fromRows(wordsFrom as never)), stable(source.old()), key);
});

test("parity: the roles are the labels of fill.json", () => {
  assert.equal(stable(rolesToLabels(names.roles)), stable(oldRoleLabels()));
  assert.equal(names.roles.length, 59);
});

// ── §20.1: the compact runtime copy of the shapes and words ─────────────────────────────────────────────────────────────────────────────────
import { compactRows, expandRows as expandCompact } from "../scripts/tables/runtime.mjs";
import { expandRows as loaderExpand } from "../src/tableData";

for (const name of ["shapes", "words"] as const) {
  const source = load(name)[name] as Record<string, unknown>[];
  const runtime = JSON.parse(readFileSync(`src/data/tables/runtime/${name}.json`, "utf8"));
  const withoutId = source.map(({ id: _id, ...r }) => r);

  test(`runtime ${name}: expands to the source rows, without ids, and is what the build writes`, () => {
    assert.equal(runtime.rows.length, source.length);
    assert.deepEqual(expandCompact(name, runtime), withoutId, "scripts expansion");
    assert.deepEqual(loaderExpand(name, runtime), withoutId, "loader expansion");
    assert.deepEqual(compactRows(name, source, runtime.$comment), runtime, "the build's compact form is the file");
    assert.ok(runtime.rows.every((r: Record<string, unknown>) => !("id" in r)), "no ids");
    assert.ok(runtime.rows.every((r: Record<string, unknown>) => !("forms" in r && Object.keys(r.forms as object).length === 1 && typeof (r.forms as { sg?: string }).sg === "string")), "no singular-only forms object");
  });
}

test("runtime tables: src imports the compact copies and not the source tables", () => {
  const text = readFileSync("src/tableData.ts", "utf8");
  assert.match(text, /tables\/runtime\/shapes\.json/);
  assert.match(text, /tables\/runtime\/words\.json/);
  assert.doesNotMatch(text, /from "\.\/data\/tables\/(shapes|words)\.json"/);
});

// ── §18.5 (step 3D): the borrowed grammars ───────────────────────────────────────────────────────────────────────────────────────────────────
import { buildGrammars, oldFilesFromParts, oldFiles, REFERENCE_KEYS } from "../scripts/tables/grammar/build.mjs";

const grammarsTable = load("grammars");
const referenceOf = (name: string) => JSON.parse(readFileSync(`scripts/tables/reference/${name}.json`, "utf8"));
const reference = { placeShapes: referenceOf("placeShapes"), colonialShapes: referenceOf("colonialShapes"), nameWords: referenceOf("nameWords") };

test("parity: grammars.json, the reference text and the word rows rebuild place-shapes.json, colonial-shapes.json and name-words.json", () => {
  const back = oldFilesFromParts(grammarsTable, reference, wordsFrom, OTHER_SOURCES.nameWords.fromRows(wordsFrom as never));
  const old = oldFiles();
  assert.deepEqual(back.placeShapes, old.placeShapes, "place-shapes.json");
  assert.deepEqual(back.colonialShapes, old.colonialShapes, "colonial-shapes.json");
  assert.deepEqual(back.nameWords, old.nameWords, "name-words.json");
});

test("grammars.json holds no reference text, and the files on disk are what the build writes", () => {
  const found: string[] = [];
  const walk = (v: unknown, path: string) => {
    if (Array.isArray(v)) v.forEach((x, i) => walk(x, `${path}[${i}]`));
    else if (v && typeof v === "object") for (const [k, x] of Object.entries(v)) { if (REFERENCE_KEYS.has(k)) found.push(`${path}.${k}`); walk(x, `${path}.${k}`); }
  };
  walk(grammarsTable, "grammars");
  assert.deepEqual(found.slice(0, 5), []);
  const built = buildGrammars();
  assert.deepEqual(built.grammars, grammarsTable);
  assert.deepEqual(built.reference, reference);
});

// ── Brief 8 §21 (milestone 4, step 4A): the name sources and the grammar category links ────────────────────────────────────────────────────
import { readdirSync } from "node:fs";
const NAME_SOURCE_KEYS = described("nameSource");

function engineFiles(dir: string): string[] {
  return readdirSync(dir, { withFileTypes: true }).flatMap((e) => (e.isDirectory() ? engineFiles(`${dir}/${e.name}`) : e.name.endsWith(".ts") ? [`${dir}/${e.name}`] : []));
}

test("names.json: every resolver the filler registers is a source, and every role's source is listed", () => {
  const registered = new Set<string>();
  for (const f of engineFiles("src")) for (const m of readFileSync(f, "utf8").matchAll(/registerResolver\("([A-Za-z]+)"/g)) registered.add(m[1]);
  const listed = new Set<string>(names.sources.flatMap((s: { resolver?: string }) => (s.resolver ? [s.resolver] : [])));
  assert.deepEqual([...registered].filter((k) => !listed.has(k)), [], "a registered resolver is missing from names.json");
  assert.deepEqual([...listed].filter((k) => !registered.has(k)), [], "names.json lists a resolver nothing registers");
  for (const r of names.roles) assert.ok(listed.has(r.source), `role "${r.key}" is filled by "${r.source}", which is not a source`);
  const groups = new Set<string>(tags.roleGroups);
  const keys = new Set<string>();
  for (const s of names.sources) {
    for (const k of Object.keys(s)) assert.ok(NAME_SOURCE_KEYS.has(k), `source ${s.key}: key ${k} is not described`);
    assert.ok(!keys.has(s.key), `source ${s.key} twice`);
    keys.add(s.key);
    for (const g of s.groups) assert.ok(groups.has(g), `source ${s.key}: group ${g}`);
  }
  // A role is filled by a source of its own group.
  for (const r of names.roles) {
    const src = names.sources.find((s: { resolver?: string }) => s.resolver === r.source);
    assert.ok(src.groups.includes(r.group), `role "${r.key}" (${r.group}) is filled by "${src.key}", which fills ${src.groups.join(", ")}`);
  }
});

test("grammars.json: every category is linked to a role or a word category (§21.2)", () => {
  const roles = new Set<string>(names.roles.map((r: { key: string }) => r.key));
  const cats = new Set<string>(tags.categories.map((c: { key: string }) => c.key));
  const bad: string[] = [];
  for (const part of ["placeShapes", "colonialShapes"]) {
    for (const c of (grammarsTable as never as Record<string, { categories: { id: string; family: string; fills?: { role?: string; cat?: string; none?: boolean } }[] }>)[part].categories) {
      const f = c.fills;
      if (!f) bad.push(`${part}/${c.id}: no fills`);
      else if (f.role !== undefined) { if (!roles.has(f.role)) bad.push(`${part}/${c.id}: role ${f.role}`); }
      else if (f.cat !== undefined) { if (!cats.has(f.cat)) bad.push(`${part}/${c.id}: category ${f.cat}`); }
      else if (!(f.none && c.family === "pseudo-category")) bad.push(`${part}/${c.id}: fills nothing`);
    }
  }
  assert.deepEqual(bad, []);
});
