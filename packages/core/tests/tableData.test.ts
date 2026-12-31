// Single tables brief §51 (milestone 7): the loader (packages/core/src/tableData.ts) puts every module's data together from the tables, with nothing left empty. The tests that compared
// it with the old files were retired with them; the last of them passed, and the data the loader gives was unchanged by the move.
import { test } from "node:test";
import assert from "node:assert/strict";
import { existsSync, readFileSync, readdirSync } from "node:fs";
import * as tables from "../src/tableData";
// @ts-expect-error: a plain script
import { dataPath } from "../../../scripts/tables/source/index.mjs";

const files = Object.entries(tables).filter(([k]) => /_FILE$/.test(k)) as [string, Record<string, unknown>][];

test("tableData: every list the module configuration leaves to the rows is filled", () => {
  assert.ok(files.length >= 18, `${files.length} data sets`);
  const empty: string[] = [];
  let lists = 0;
  const walk = (v: unknown, path: string): void => {
    if (v === undefined || v === null) { empty.push(path); return; }
    if (Array.isArray(v)) { lists++; v.forEach((x, i) => walk(x, `${path}[${i}]`)); return; }
    if (typeof v === "object") for (const k of Object.keys(v)) walk((v as Record<string, unknown>)[k], `${path}.${k}`);
  };
  // The borrowed grammars are whole files, and a few of their own values are null.
  for (const [name, f] of files) if (!["PLACE_SHAPES_FILE", "PLACE_SHAPE_WORDS_FILE"].includes(name)) walk(f, name);
  assert.deepEqual(empty.slice(0, 10), []);
  assert.ok(lists > 1000, `${lists} lists`);
});

test("tableData: a module family has its kinds from the tags, its weights from the lens and the rest from its configuration", () => {
  const read = (f: string) => JSON.parse(readFileSync(`packages/core/src/data/${f}`, "utf8"));
  const tags = read("tables/tags.json"), lens = read("lens.json"), rest = read("tables/module-config.json");
  for (const [family, file] of [["wilds", tables.WILDS_FILE], ["places", tables.PLACES_FILE], ["waters", tables.WATERS_FILE]] as [string, Record<string, unknown>][]) {
    const names = Object.keys(tags.modules).filter((m) => tags.modules[m].family === family);
    assert.deepEqual(Object.keys(file.modules as object), names, family);
    for (const [k, v] of Object.entries(lens.placeWeights[family])) assert.deepEqual(file[k], v, `${family} ${k}`);
    assert.deepEqual(file.safeguards, rest[family].safeguards, family);
  }
  assert.deepEqual((tables.ROUTE_FILE as Record<string, unknown>).kinds, tags.modules.routeNames.kinds);
  assert.deepEqual((tables.INN_FILE as Record<string, unknown>).kinds, tags.modules.innNames.kinds);
});

test("the files the tables are built from are outside the plugin's data", () => {
  const sources = readdirSync("scripts/tables/source").filter((f) => f.endsWith(".json"));
  assert.equal(sources.length, 24);
  for (const f of sources) { assert.ok(!existsSync(`packages/core/src/data/${f}`), `${f} is in one place`); assert.equal(dataPath(f), `scripts/tables/source/${f}`); }
  for (const f of ["config.json", "config-urban.json"]) assert.ok(!existsSync(`packages/core/src/data/tables/${f}`), f);
});
