// nameforge-core brief §13.2 and §13.3: the package loads on its own, starts light, touches nothing outside itself, and gives the same names whatever is asked of it first.
import { after, before, test } from "node:test";
import assert from "node:assert/strict";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join } from "node:path";
import * as core from "../packages/core/src/index";
import { SECTION_ORDER } from "../packages/core/src/sections";
import * as yaml from "../node_modules/yaml/browser/index.js";
import { PLAIN_NOTES } from "../packages/core/tests/fixtures/coreNotes";
import type { Snapshot } from "./fixtures/coreSnapshot";

const YAML = { parse: (text: string) => yaml.parse(text) as unknown, stringify: (value: unknown) => yaml.stringify(value) as string };
let dir: string;
let built: { files: string[]; startBytes: number };
const build = (...args: string[]) => spawnSync(process.execPath, ["packages/core/build.mjs", ...args], { encoding: "utf8" });

before(() => {
  dir = mkdtempSync(join(tmpdir(), "nameforge-core-"));
  const { status, stdout, stderr } = build(join(dir, "dist"));
  assert.equal(status, 0, stderr);
  built = JSON.parse(stdout) as typeof built;
});
after(() => rmSync(dir, { recursive: true, force: true }));

test("importing the package loads no engine and no name data", () => {
  assert.deepEqual(built.files.filter((f) => /src\/data\/|engine|sentence/.test(f)), []);
  assert.ok(built.startBytes < 250_000, `${built.startBytes} bytes at the start`);
});

test("the build refuses what the package may not use", () => {
  const planted: [string, string][] = [
    ["obsidian", 'import { Notice } from "obsidian"; new Notice("x");'],
    ["node:fs", 'import { readFileSync } from "node:fs"; export const x = readFileSync("a");'],
    ["document", "export const x = () => document.title;"],
    ["window", "export const x = () => window.innerWidth;"],
    ["fetch", 'export const x = () => fetch("https://example.com");'],
    ["localStorage", 'export const x = () => localStorage.getItem("a");'],
    ["Function", 'export const x = new Function("return 1");'],
  ];
  for (const [name, code] of planted) {
    const entry = join(dir, "planted.ts");
    writeFileSync(entry, code);
    const { status, stderr } = build(join(dir, "planted"), entry);
    assert.equal(status, 1, `${name} went through`);
    assert.ok(stderr.includes(name), stderr);
  }
  const harmless = join(dir, "harmless.ts");
  writeFileSync(harmless, '// window and document\nexport const x = (document: string) => `${document} fetch window`;');
  assert.equal(build(join(dir, "planted"), harmless).status, 0);
});

test("a fresh process gives the recorded names, whichever module is asked first", () => {
  // Bynames, groups, routes and vessels read what the deities and realms engines register as they load.
  const saved = JSON.parse(readFileSync("packages/core/tests/fixtures/core-snapshot.json", "utf8")) as Snapshot;
  const asked = ["ships", "routeNames", "epithets", "titles", "powerFactions", "mysticOrders"] as const;
  const script = join(dir, "fresh.mjs");
  writeFileSync(join(dir, "notes.json"), JSON.stringify(PLAIN_NOTES));
  writeFileSync(
    script,
    `import { readFileSync } from "node:fs";
import { loadGenerators } from "./dist/index.js";
const notes = Object.entries(JSON.parse(readFileSync(new URL("./notes.json", import.meta.url), "utf8"))).map(([basename, text]) => ({ path: basename + ".md", basename, read: async () => text }));
const generators = await loadGenerators({ yaml: { parse: JSON.parse, stringify: JSON.stringify } });
const module = generators.module(process.argv[2]);
const out = [];
for (const seed of [1, 20261]) out.push((await module.generate(module.defaultState(), { count: 12, seed, notes: { list: () => notes }, faithfulness: 2, strictness: 3 })).items.map((i) => i.text));
console.log(JSON.stringify(out));`,
  );
  for (const id of asked) {
    const { status, stdout, stderr } = spawnSync(process.execPath, [script, id], { encoding: "utf8" });
    assert.equal(status, 0, stderr);
    // The record splits a line where part of it is drawn apart, so the words are compared without the breaks.
    const want = [1, 20261].map((seed) => saved[id][0].runs[seed].lines.map((l) => l.replaceAll(" ¦ ", "").replaceAll(" ", "")));
    assert.deepEqual((JSON.parse(stdout) as string[][]).map((run) => run.map((t) => t.replaceAll(" ", ""))), want, id);
  }
});

test("the line-up: every module has a definition of its kind, and every icon is in the package", async () => {
  assert.deepEqual(core.MODULES.map((m) => m.id), SECTION_ORDER);
  const generators = await core.loadGenerators({ yaml: YAML });
  assert.equal(await core.loadGenerators({ yaml: YAML }), generators);
  const all = [...core.MODULES, ...core.RETIRED_MODULES];
  assert.deepEqual([...generators.ids()].sort(), all.map((m) => m.id).sort());
  for (const m of all) {
    assert.equal(generators.module(m.id).kind, m.kind, m.id);
    assert.ok(core.GENERATOR_ICONS[m.icon], `${m.id} wears ${m.icon}`);
  }
  for (const g of core.GROUPS) assert.ok(core.GENERATOR_ICONS[g.icon] && g.modules.length > 0, g.id);
  for (const i of Object.values(core.GENERATOR_ICONS)) assert.ok(i.source && i.licence && i.svg.includes(i.body), i.id);
  const licences = readFileSync("LICENCES - Third Party", "utf8");
  for (const i of Object.values(core.GENERATOR_ICONS)) {
    const [set] = i.source.split(" — ");
    assert.ok(licences.split("\n").some((l) => l.startsWith(`| ${set} `) && l.includes(`| ${i.licence} `)), `${set} (${i.licence}) isn't in LICENCES - Third Party`);
  }
  assert.throws(() => core.loadGenerators({ yaml: YAML, extraData: [{ id: "more", version: "1" }] }), /already loaded/);
});

test("a note is known by its text", async () => {
  const generators = await core.loadGenerators({ yaml: YAML });
  const kinds = Object.fromEntries(Object.entries(PLAIN_NOTES).map(([name, text]) => [name, generators.classifyNote(text, name)]));
  for (const [name, kind] of Object.entries(kinds)) {
    assert.ok(kind, name);
    if (kind.kind in { wordList: 1, biomePack: 1, vocabularyPack: 1, safeguardPack: 1, unknownPreset: 1 }) continue;
    assert.ok(core.GENERATOR_ICONS[core.packTypeIconId(kind.kind as core.PickerType, kind.generator)], name);
  }
  assert.equal(kinds["Salt Marshes"]?.kind, "biomePack");
  assert.equal(kinds["Anglo-Saxon"]?.kind, "breakdownPack");
  assert.equal(generators.classifyNote("# Shopping\n\n- eggs", "Shopping"), undefined);
});

test("the configuration note is read back as it was written", () => {
  const settings: core.Configuration = {
    folderPath: "Names",
    namesFilePath: "Names/Orc.md",
    packName: "Orc",
    settlementsFolder: "Places",
    faithfulness: 4,
    strictness: 1,
    previousGenerations: [
      { packName: "settlement kit · Ashford · village", timestamp: "20261231-120000", seed: 7, count: 1, block: "## Ashford\n\n### Inns\n- The Crown\n" },
      { packName: "Odd | name (old)", timestamp: "20261230-090000", seed: 4000000007, count: 12 },
    ],
    ageingHistory: [{ timestamp: "20261229-080000", seed: 3, label: "Londinium → Orc (depth 3, count 5)" }],
  };
  assert.deepEqual(core.parseConfiguration(core.writeConfiguration(settings, "Names")), settings);
  assert.deepEqual(core.parseConfiguration("no properties"), {});
  assert.equal(core.historyTimestamp(new Date(2026, 11, 31, 9, 5, 7)), "20261231-090507");
  assert.equal(core.parseSeedInput(" 42.9 "), 42);
  assert.equal(core.parseSeedInput("x"), undefined);
});
