// Single tables brief §10.1–3: the tables of packages/core/src/data/tables/ have only the keys their type allows and only tag values from tags.json; their keys are unique;
// and they are what `npm run tables` builds from the source files (scripts/tables/source/). The tests that compared the tables with the old files,
// row for row, were retired with those files in milestone 7 (§51); all of them passed on the last data they compared.
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { buildAll, split } from "../../../scripts/tables/build.mjs";
import { collapse, expand, stable } from "../../../scripts/tables/lib.mjs";

const load = (name: string) => JSON.parse(readFileSync(`packages/core/src/data/tables/${name}.json`, "utf8"));
const tags = load("tags");
// §16.6: the runtime tables carry no `from`; the source file or section of each row is in the provenance file, which only scripts and this test read.
const provenance = JSON.parse(readFileSync("scripts/tables/provenance.json", "utf8")) as { shapes: Record<string, string>; words: Record<string, string> };
const shapes = load("shapes").shapes as Record<string, unknown>[];
const words = load("words").words as Record<string, unknown>[];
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
  const lens = JSON.parse(readFileSync("packages/core/src/data/lens.json", "utf8")) as { regions: { code: string }[] };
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
  const { tables, moduleConfig } = buildAll();
  const { runtime: built, provenance: prov } = split(tables);
  assert.equal(stable(prov), stable(provenance));
  assert.equal(stable(built.shapes.shapes), stable(shapes));
  assert.equal(stable(built.words.words), stable(words));
  assert.equal(stable(built.regions), stable(regions));
  assert.equal(stable(built.tags), stable(tags));
  assert.equal(stable(built.names), stable(names));
  assert.equal(stable(moduleConfig), stable(load("module-config")));
});

test("a table row shared by several lists gives each list back in its own order", () => {
  const lists: Record<string, string[]> = { a: ["Ash", "Oak", "Elm"], b: ["Oak", "Ash"], c: ["Elm", "Oak", "Oak"] };
  const items = Object.entries(lists).flatMap(([owner, words]) => words.map((w) => ({ owner, group: "g", entry: { w } })));
  const back = expand(collapse(items) as never) as Map<string, { w: string }[]>;
  for (const [owner, words] of Object.entries(lists)) assert.deepEqual(back.get(`${owner}\u0001g`)!.map((e) => e.w), words, owner);
});

test("tags.json lists every module once, with its kinds, and lens.json weighs only shape flags and cultures it knows", () => {
  const lens = JSON.parse(readFileSync("packages/core/src/data/lens.json", "utf8"));
  const modules = Object.entries(tags.modules as Record<string, { family: string; any: string; kinds: { key: string }[] }>);
  assert.equal(modules.length, 21);
  for (const [name, m] of modules) {
    assert.ok(m.any && m.kinds.length > 0, `${name} has kinds and a word for any of them`);
    assert.equal(new Set(m.kinds.map((k) => k.key)).size, m.kinds.length, `${name}: no kind twice`);
  }
  const cultures = new Set<string>(tags.cultures);
  for (const [family, w] of Object.entries(lens.placeWeights as Record<string, any>)) { // eslint-disable-line @typescript-eslint/no-explicit-any
    if (family === "$comment") continue;
    for (const part of family === "north5a" ? [w.wilds, w.waters] : [w]) {
      for (const c of [...Object.keys(part.cultureMult ?? {}), ...Object.keys(part.homeland ?? {})]) assert.ok(cultures.has(c), `${family}: ${c}`);
    }
  }
});

// ── §20.1: the compact runtime copy of the shapes and words ─────────────────────────────────────────────────────────────────────────────────
import { compactRows, expandRows as expandCompact } from "../../../scripts/tables/runtime.mjs";
import { expandRows as loaderExpand } from "../src/tableData";

for (const name of ["shapes", "words"] as const) {
  const source = load(name)[name] as Record<string, unknown>[];
  const runtime = JSON.parse(readFileSync(`packages/core/src/data/tables/runtime/${name}.json`, "utf8"));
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
  const text = readFileSync("packages/core/src/tableData.ts", "utf8");
  assert.match(text, /tables\/runtime\/shapes\.json/);
  assert.match(text, /tables\/runtime\/words\.json/);
  assert.doesNotMatch(text, /from "\.\/data\/tables\/(shapes|words)\.json"/);
});

// ── §18.5 (step 3D): the borrowed grammars ───────────────────────────────────────────────────────────────────────────────────────────────────
import { buildGrammars, REFERENCE_KEYS } from "../../../scripts/tables/grammar/build.mjs";

const grammarsTable = load("grammars");
const referenceOf = (name: string) => JSON.parse(readFileSync(`scripts/tables/reference/${name}.json`, "utf8"));
const reference = { placeShapes: referenceOf("placeShapes"), colonialShapes: referenceOf("colonialShapes"), nameWords: referenceOf("nameWords") };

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
  for (const f of engineFiles("packages/core/src")) for (const m of readFileSync(f, "utf8").matchAll(/registerResolver\("([A-Za-z]+)"/g)) registered.add(m[1]);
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
