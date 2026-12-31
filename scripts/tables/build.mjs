// Single tables brief §2 (M1): `npm run tables` builds packages/core/src/data/tables/*.json from today's data. Nothing in the plugin reads them yet.
import { fileURLToPath } from "node:url";
import fs from "node:fs";
import { root, writeTable } from "./lib.mjs";
import { buildRegions } from "./regions/build.mjs";
import { buildShapes } from "./shapes/build.mjs";
import { ambiguousTags, buildPoolWords } from "./words/pools.mjs";
import { OTHER_SOURCES } from "./words/others.mjs";
import { buildRoles } from "./names/roles.mjs";
import { buildSources } from "./names/sources.mjs";
import { buildHoly, writeHolyDoc } from "./names/holy.mjs";
import { buildTags } from "./tags.mjs";
import { buildConfig, splitConfig } from "./config/build.mjs";
import { ids } from "./lib.mjs";
import { buildUrban } from "./urban/build.mjs";
import { buildSettlement } from "./settlement/build.mjs";
import { writeRuntime } from "./runtime.mjs";
import { buildGrammars } from "./grammar/build.mjs";
import { tagShapes, tagWords } from "./tagging/rules.mjs";
import { newShapes, evokerWords } from "./tagging/newShapes.mjs";
import { setLists } from "./tagging/share.mjs";
import { EVOKERS, MODULES, compoundPool } from "./tagging/evokers.mjs";
import { URBAN_RIVER_HEIGHT_POOL, URBAN_RIVER_POOL, URBAN_RIVER_COMPOUNDS, URBAN_HILL_POOL, URBAN_NEAR } from "./tagging/urbanRiver.mjs";
import { NEIGHBOURS } from "./tags.mjs";
import { CONTAINS } from "./contents/contains.mjs";
import { anchorShapes } from "./contents/anchorShapes.mjs";
import { settlementLean } from "./tagging/settlementLean.mjs";

/** The tables as the plugin loads them, and the provenance file scripts and tests read, to say which source file to edit: `from` names the file or section of each row (§16.6). */
export function split(tables) {
  const provenance = { shapes: {}, words: {} };
  const shapes = tables.shapes.shapes.map(({ from, ...row }) => { provenance.shapes[row.id] = from; return row; });
  const words = tables.words.words.map(({ from, ...row }) => { if (from) provenance.words[row.id] = from; return row; });
  return { runtime: { ...tables, shapes: { ...tables.shapes, $comment: tables.shapes.$comment.replace(" `from` names the source file or section.", " The source of each row is in scripts/tables/provenance.json."), shapes }, words: { ...tables.words, $comment: tables.words.$comment.replace(" `from` names a non-pool source.", " The source of a non-pool row is in scripts/tables/provenance.json."), words } }, provenance };
}

export function buildAll() {
  const regions = buildRegions();
  const shapes = buildShapes();
  const pools = buildPoolWords();
  const others = Object.fromEntries(Object.entries(OTHER_SOURCES).map(([k, s]) => [k, { name: s.name, before: s.before(), rows: s.rows() }]));
  const roles = buildRoles();
  const settlement = buildSettlement();
  // §31.4 (5C, group 3): the settlement templates that fit a neighbour are tagged, and each world culture gains templates written for the extras.
  const lean = settlementLean(settlement.shapes);
  settlement.shapes.push(...lean.added);
  // One id space for every word row: the pool rows' ids are made from the word, the others' from their source and the word.
  const nextId = ids();
  const poolSources = Object.fromEntries(Object.keys(pools.pools).map((p) => [p, pools.source[p]]));
  const urban = buildUrban();
  // `list` is an index into tags.json `lists` (the place of the row in its source file), and a listed row's id is made from the index: the long text is held once.
  const listNames = [];
  const listIndex = new Map();
  const nextListed = ids();
  for (const r of [...urban.rows, ...settlement.shapes, ...settlement.words]) {
    if (r.list === undefined) continue;
    if (!listIndex.has(r.list)) { listIndex.set(r.list, listNames.length); listNames.push(r.list); }
    const idx = listIndex.get(r.list);
    r.id = nextListed(`${r.id.split(".")[0]}.${idx}.${r.id.slice(r.id.lastIndexOf(".") + 1)}`);
    r.list = idx;
  }
  const words = [...pools.rows.map((r) => ({ ...r, id: nextId(r.id) })), ...Object.values(others).flatMap((o, i) => o.rows.map((r) => ({ id: nextId(`${Object.keys(others)[i]}.${r.forms.sg.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "") || "x"}`), ...r }))), ...settlement.words.map((r) => ({ ...r, id: nextId(r.id) }))];
  // Milestone 5C (§27): batch 1 tags the six wild lands' shapes and words with the neighbouring settings they fit, and adds the shapes and evoking words the target needs.
  const config = buildConfig();
  const taggingCounts = tagShapes(shapes.rows, Object.values(MODULES).map((m) => m.setting), NEIGHBOURS);
  setLists(listNames);
  // The modules of source lists (sacred places, the urban modules) read the urban rows too; the new rows join the shapes either way.
  const added = newShapes([...shapes.rows, ...urban.rows, ...settlement.shapes], NEIGHBOURS, config);
  shapes.rows.push(...added);
  words.push(...evokerWords().map((r) => ({ ...r, id: nextId(r.id) })));
  const wordTags = tagWords(words);
  for (const [setting, { pool }] of Object.entries(EVOKERS)) { if (pool) poolSources[pool] = "settlement-vocab"; poolSources[compoundPool(setting)] = "settlement-vocab"; }
  poolSources[URBAN_RIVER_POOL] = "settlement-vocab"; poolSources[URBAN_RIVER_HEIGHT_POOL] = "settlement-vocab"; poolSources[URBAN_RIVER_COMPOUNDS] = "settlement-vocab"; poolSources[URBAN_HILL_POOL] = "settlement-vocab"; for (const { pool } of Object.values(URBAN_NEAR)) poolSources[pool] = "settlement-vocab";
  const tags = buildTags({ shapes: shapes.rows, urban: [...urban.rows, ...settlement.shapes], urbanParents: urban.parents, poolSources, regions: regions.table, roles });
  tags.lists = listNames;
  const { modules, moduleConfig } = splitConfig(config, { ...urban.skeletons, ...settlement.skeletons, north5b: (({ vocab: _v, ...rest }) => rest)({ ...urban.skeletons.north5b, ...settlement.skeletons.north5b }) });
  tags.modules = modules;
  // Milestone 6 (§8.4): the shapes that name a thing after the place it is in.
  const anchored = anchorShapes(tags.features, CONTAINS);
  return {
    moduleConfig: { $comment: "Single tables brief §18.2 and §51. Generated by npm run tables from scripts/tables/config/, urban/ and settlement/. Do not edit by hand. Each module's own settings that are not tags, lens data or table rows: safeguards, caps, series, sizes, labels. A null is a shape or word list the loader fills from the rows.", ...moduleConfig },
    tables: {
      tags,
      shapes: { $comment: "Single tables brief §3 (M1). Generated by npm run tables from scripts/tables/shapes/. Do not edit by hand. One row per distinct shape; `c` lists the cultures that had a copy. `from` names the source file or section. The urban modules' rows have setting urban; `list` is the place of each in its source file.", shapes: [...shapes.rows, ...urban.rows, ...settlement.shapes, ...anchored] },
      words: { $comment: "Single tables brief §4 (M1). Generated by npm run tables from scripts/tables/words/. Do not edit by hand. One row per distinct word entry; `pool` lists the pools it is in (\"pool@culture\" is a cultureExtra list). `from` names a non-pool source.", words },
      regions: regions.table,
      names: { $comment: "Single tables brief §5 (M1). Generated by npm run tables from scripts/tables/names/. Do not edit by hand. The roles of §5.1 with the resolver each is filled by, and the sources that fill each role group (§5.3).", roles, sources: buildSources(), holy: buildHoly() },
    },
    report: { tagging: { taggingCounts, added: added.length, wordTags, settlementLean: lean.counts }, regions, shapes, pools, others, roles, ambiguous: ambiguousTags(), words },
  };
}

if (process.argv[1] && fileURLToPath(import.meta.url) === process.argv[1]) {
  const { tables: full, moduleConfig, report } = buildAll();
  const { runtime, provenance } = split(full);
  const tables = runtime;
  for (const [name, table] of Object.entries(tables)) writeTable(`packages/core/src/data/tables/${name}.json`, table);
  writeTable("packages/core/src/data/tables/module-config.json", moduleConfig);
  writeRuntime(tables);
  const grammar = buildGrammars();
  writeTable("packages/core/src/data/tables/grammars.json", grammar.grammars);
  for (const [name, ref] of Object.entries(grammar.reference)) writeTable(`scripts/tables/reference/${name}.json`, ref);
  writeProvenance(provenance);
  writeHolyDoc();
  const r = report;
  console.log("shapes: old entries", r.shapes.counts, "→ rows", r.shapes.rowCounts, `(${r.shapes.rows.length})`);
  console.log("words: pool entries", r.pools.count, "→", r.pools.rows.length, r.pools.bySource);
  for (const [k, o] of Object.entries(r.others)) console.log(`words: ${o.name}`, o.before, "→", o.rows.length);
  console.log("words total rows", r.words.length);
  console.log("regions: region tags", tables.regions.regionTags.length, "biome tags", tables.regions.biomeTags.length, "renames", r.regions.renames.length);
  console.log("roles", r.roles.length, "features", tables.tags.features.length);
  console.log("tagging: shapes tagged", Object.values(r.tagging.taggingCounts).reduce((n, v) => n + v, 0), "new shapes", r.tagging.added, "words tagged", Object.values(r.tagging.wordTags).reduce((n, v) => n + v, 0));
}

/** One id per line: { "shapes": { id: from }, "words": { id: from } }. */
export function writeProvenance(p) {
  const lines = ["{"];
  const parts = Object.entries(p);
  parts.forEach(([name, map], i) => {
    lines.push(`  ${JSON.stringify(name)}: {`);
    const ents = Object.entries(map);
    ents.forEach(([id, from], j) => lines.push(`    ${JSON.stringify(id)}: ${JSON.stringify(from)}${j < ents.length - 1 ? "," : ""}`));
    lines.push(`  }${i < parts.length - 1 ? "," : ""}`);
  });
  lines.push("}");
  fs.writeFileSync(new URL("scripts/tables/provenance.json", root), `${lines.join("\n")}\n`);
}
