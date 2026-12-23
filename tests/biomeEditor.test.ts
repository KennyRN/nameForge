// The biome editor (docs/biome-editor-brief.md): what each box shows, and that saving writes only the
// lists that changed and keeps the rest of a note word for word.
import { test } from "node:test";
import assert from "node:assert/strict";
import {
  BIOME_TABS,
  biomePicks,
  type BiomeEdits,
  builtInNote,
  defaultGuide,
  duplicateNote,
  duplicateProblem,
  editBiomeNote,
  fieldBlocks,
  fieldCount,
  fieldIsTable,
  fieldKey,
  fieldProblem,
  fieldText,
  newTerrain,
  ownSectionCount,
  suggestedPhrase,
  terrainFields,
  terrainRows,
  terrainsKey,
} from "../src/biomeEditing";
import { addEditBiomesItem } from "../src/biomeMenus";
import { LIST_SECTIONS, resolveBiomePacks } from "../src/biomePacks";
import { type Biome, BIOMES, biomeCatalogue, BRITAIN, BUILT_IN_BIOMES, SPACE_BIOMES } from "../src/biomes";

const EVERY = [BRITAIN, ...BIOMES, ...SPACE_BIOMES];
const builtIn = (id: string) => EVERY.find((b) => b.id === id)!;
const fieldsOf = (b: Biome) => [...BIOME_TABS.flatMap((t) => t.fields), ...terrainRows(b).flatMap(terrainFields)];

/** The notes of a names folder, resolved, with a save as the editor makes it. */
function folder(files: Record<string, string>) {
  const notes = { ...files };
  const resolve = () => resolveBiomePacks(Object.entries(notes).map(([path, content]) => ({ path, content })));
  return {
    notes,
    resolve,
    find: (id: string) => biomeCatalogue(resolve().biomes).find(id)!,
    save(id: string, edits: BiomeEdits) {
      const { biomes, bases } = resolve();
      const current = biomeCatalogue(biomes).find(id)!;
      const path = current.custom?.path ?? `${current.label}.md`;
      const base = bases.get(path) ?? current;
      notes[path] = editBiomeNote(notes[path] ?? builtInNote(current), { current, base }, edits);
      return notes[path];
    },
  };
}
const words = (b: Biome, list: "birds" | "trees") => b[list].map(([w, n]) => (n === 1 ? w : `${w} (${n})`));

test("every list is in exactly one tab", () => {
  const shown = BIOME_TABS.flatMap((t) => t.fields).filter((f) => !f.startsWith("shape"));
  assert.deepEqual([...shown].sort(), LIST_SECTIONS.map(([id]) => id as string).sort());
});

test("nothing in a built-in counts as a change or a problem until it's edited", () => {
  for (const b of EVERY) {
    for (const id of fieldsOf(b)) {
      const text = fieldText(b, id);
      assert.equal(fieldProblem(id, text, b, fieldIsTable({ current: b, base: b }, id)), undefined, `${b.id} ${id}`);
    }
    const all = new Map(fieldsOf(b).map((id) => [id, fieldText(b, id)]));
    assert.equal(ownSectionCount(editBiomeNote(builtInNote(b), { current: b, base: b }, { fields: all, terrains: terrainRows(b) })), 0, b.id);
  }
});

test("each box of each built-in saves and reads back", () => {
  for (const b of EVERY) {
    const fields = new Map(fieldsOf(b).filter((id) => !id.includes("shape")).map((id) => [id, `${fieldText(b, id)}\nzebu`]));
    const f = folder({});
    f.save(b.id, { fields });
    const saved = f.find(b.id);
    assert.equal(saved.custom?.overrides, b.id);
    for (const [id, text] of fields) {
      const table = fieldIsTable({ current: b, base: b }, id);
      assert.equal(fieldKey(id, fieldText(saved, id), table), fieldKey(id, text, table), `${b.id} ${id}`);
    }
    assert.deepEqual(f.resolve().problems, [], b.id);
  }
});

test("a built-in's first change makes a note of that name with that list alone", () => {
  const f = folder({});
  const note = f.save("temperate", { fields: new Map([["birds", "raven\ncrow (2)"]]) });
  assert.equal(note, '---\ntype: biome\npackName: Temperate\nsetting: \nbased-on: "temperate"\n---\n\n## Birds\n\n- raven, crow (2)\n');
  const mine = f.find("temperate");
  assert.equal(mine.phrase, builtIn("temperate").phrase, "the phrase stays the built-in's");
  assert.deepEqual(words(mine, "birds"), ["raven", "crow (2)"]);
  assert.deepEqual(mine.trees, builtIn("temperate").trees);
});

const BY_HAND = `---
type: biome
packName: Fen Country
setting: My world
tags: [maps]
based-on: temperate
phrase: the fens
---

# Fen Country

Flat   and wet.

## Wild animal
* otter,   vole
Seen in the reeds.

## My notes
Nothing nameForge reads.

## Coasts: land
- Saltings
`;

test("a note written by hand keeps every untouched section word for word", () => {
  const f = folder({ "Fen Country.md": BY_HAND });
  const note = f.save("Fen Country.md", { fields: new Map([["birds", "bittern"]]) });
  assert.equal(note.replace("## Birds\n\n- bittern\n", "").trimEnd(), BY_HAND.trimEnd());
  assert.equal(f.save("Fen Country.md", {}), note, "saving nothing changes nothing");
});

test("a changed section is found under an alias, and written once", () => {
  const f = folder({ "Fen Country.md": BY_HAND });
  const note = f.save("Fen Country.md", { fields: new Map([["wildAnimals", "otter\nmink"], ["coast/land", "Saltings\nMudflats"]]) });
  assert.equal(note.match(/## Wild animals?/g)!.length, 1);
  assert.equal(note.match(/## Coasts: land/g)!.length, 1);
  const b = f.find("Fen Country.md");
  assert.deepEqual(b.wildAnimals, [["otter", 1], ["mink", 1]]);
  assert.deepEqual(b.land.coast, [["Saltings", 1], ["Mudflats", 1]]);
});

test("a list put back to its base leaves the note", () => {
  const f = folder({});
  f.save("desert", { fields: new Map([["birds", "roadrunner"], ["trees", "palm"]]) });
  const note = f.save("desert", { fields: new Map([["birds", fieldText(builtIn("desert"), "birds")]]) });
  assert.ok(!/## Birds/.test(note));
  assert.ok(/## Trees/.test(note));
});

test("sections go in the note's usual order", () => {
  const f = folder({});
  f.save("temperate", { fields: new Map([["seasons", "thaw"]]) });
  f.save("temperate", { fields: new Map([["birds", "crow"]]) });
  const rows = terrainRows(f.find("temperate")).map((t) => (t.id === "coast" ? { ...t, weight: 50 } : t));
  const note = f.save("temperate", { terrains: rows, fields: new Map([["coast/water", "Tidal Creeks"]]) });
  assert.deepEqual([...note.matchAll(/^## (.*)$/gm)].map((m) => m[1]), ["Terrain weights", "Coasts: water", "Birds", "Seasons"]);
});

test("Britain's words keep their older forms", () => {
  const f = folder({});
  const text = `${fieldText(BRITAIN, "hills/short land").replace(/^ridge\n/m, "")}\ntump`;
  f.save("britain", { fields: new Map([["hills/short land", text]]) });
  const b = f.find("britain");
  assert.equal(fieldKey("hills/short land", fieldText(b, "hills/short land"), true), fieldKey("hills/short land", text, true));
  assert.equal(b.entries!.shortLand!.find((e) => e.modern === "hill")!.traditional, "law");
  assert.ok(!b.terrainTags!.ridge.includes("hills"), "ridge leaves the hills");
  assert.ok(b.terrainTags!.ridge.includes("mountains"), "and stays in the mountains");
  assert.ok(BRITAIN.terrainTags!.ridge.includes("hills"), "the built-in is untouched");
  // An emptied one is empty, though a table can't be.
  f.save("britain", { fields: new Map([["hills/short land", ""]]) });
  assert.equal(fieldText(f.find("britain"), "hills/short land"), "");
});

test("a duplicate follows its source until a list is changed", () => {
  const f = folder({ "Temperate (Asia).md": duplicateNote(builtIn("temperate"), "Temperate (Asia)", "the temperate lands of Asia") });
  const copy = () => f.find("Temperate (Asia).md");
  assert.deepEqual(copy().birds, builtIn("temperate").birds, "with no version of the user's, the built-in");
  assert.equal(copy().phrase, "the temperate lands of Asia");
  f.save("temperate", { fields: new Map([["birds", "crow"], ["trees", "oak"]]) });
  f.save("Temperate (Asia).md", { fields: new Map([["trees", "ginkgo"]]) });
  assert.deepEqual(words(copy(), "birds"), ["crow"], "then the user's version");
  assert.deepEqual(words(copy(), "trees"), ["ginkgo"]);
  delete f.notes["Temperate.md"];
  assert.deepEqual(copy().birds, builtIn("temperate").birds, "and the built-in again after a reset");
  assert.deepEqual(f.resolve().problems, []);
});

test("a link to a built-in is never taken for a note that ends in its name", () => {
  const f = folder({ "Names/Cold Desert.md": duplicateNote(builtIn("desert"), "Cold Desert", "the cold desert") });
  assert.deepEqual(f.find("Names/Cold Desert.md").birds, builtIn("desert").birds);
  assert.deepEqual(f.resolve().problems, []);
});

test("terrains: a weight, one of the user's own, and taking it out", () => {
  const f = folder({});
  const { row } = newTerrain("Salt pans", terrainRows(builtIn("temperate")));
  const rows = [...terrainRows(builtIn("temperate")).map((t) => (t.id === "hills" ? { ...t, weight: 0 } : t)), row!];
  f.save("temperate", { terrains: rows, fields: new Map([["salt-pans/land", "White Flats"], ["salt-pans/shape groups", "wetland (2)"]]) });
  let b = f.find("temperate");
  assert.equal(terrainsKey(terrainRows(b)), terrainsKey(rows));
  assert.deepEqual(b.land["salt-pans"], [["White Flats", 1]]);
  assert.deepEqual(b.customTerrains![0].shapeMultipliers.groups, { wetland: 2 });
  // At 0 it's out of the draw but still there.
  f.save("temperate", { terrains: rows.map((t) => (t.id === "salt-pans" ? { ...t, weight: 0 } : t)) });
  b = f.find("temperate");
  assert.deepEqual(terrainRows(b).find((t) => t.id === "salt-pans"), { ...row!, weight: 0 });
  const note = f.save("temperate", { terrains: terrainRows(builtIn("temperate")) });
  assert.ok(!/Salt pans|Terrain weights/.test(note));
  for (const name of ["", "Hills", "any", "a, b", "(x)"]) assert.ok(newTerrain(name, rows).problem, name);
});

test("a copy that changes a weight keeps its source's own terrains whole, and never alters them", () => {
  const f = folder({});
  const sector = builtIn("sector");
  const before = JSON.stringify(sector.customTerrains);
  const rows = terrainRows(sector).map((t, i) => (i === 0 ? { ...t, weight: 99 } : t));
  f.save("sector", { terrains: rows, fields: new Map([[`${rows[0].id}/shape groups`, "wetland (3)"]]) });
  const mine = f.find("sector");
  assert.deepEqual(mine.customTerrains![0].shapeMultipliers.groups, { wetland: 3 });
  assert.deepEqual(mine.customTerrains!.slice(1), sector.customTerrains!.slice(1));
  assert.equal(JSON.stringify(sector.customTerrains), before);
});

test("pack lines stay with their list, and can be taken out of a copy", () => {
  const f = folder({ "Fens.md": '---\ntype: biome\npackName: Fens\nbased-on: temperate\nphrase: the fens\n---\n\n## Birds\n- crow\n// Saxon Birds (2)\n' });
  assert.equal(fieldText(f.find("Fens.md"), "birds"), "crow\n// Saxon Birds (2)");
  assert.equal(fieldCount("birds", "crow\n// Saxon Birds (2)"), 2);
  f.notes["Copy.md"] = duplicateNote(f.find("Fens.md"), "Copy", "the copy");
  f.save("Copy.md", { fields: new Map([["birds", "crow"]]) });
  assert.equal(f.find("Copy.md").packLines, undefined);
  assert.equal(f.find("Fens.md").packLines!.birds!.length, 1);
});

test("the description, phrase and shared words", () => {
  const f = folder({ "Fen Country.md": BY_HAND });
  const note = f.save("Fen Country.md", { guide: "Reeds.\n## Not a section", phrase: "fens: the wet ones", universalWords: false });
  assert.ok(note.includes('phrase: "fens: the wet ones"\nuniversal-words: false\n---\n\n# Fen Country\n\nReeds.\nNot a section\n\n## Wild animal\n'), note);
  const b = f.find("Fen Country.md");
  assert.equal(b.phrase, "fens: the wet ones");
  assert.equal(b.universalWords, false);
  assert.ok(!/universal-words/.test(f.save("Fen Country.md", { universalWords: true })));
  // Over a base without them, a copy can have them back.
  f.save("Fen Country.md", { universalWords: false });
  f.notes["Copy.md"] = duplicateNote(f.find("Fen Country.md"), "Copy", "the copy");
  assert.equal(f.find("Copy.md").universalWords, false);
  f.save("Copy.md", { universalWords: true });
  assert.notEqual(f.find("Copy.md").universalWords, false);
  // Clearing the description brings back the default.
  f.save("temperate", { guide: "Mine." });
  f.save("temperate", { guide: "" });
  const mine = f.find("temperate");
  assert.equal(mine.guide, builtIn("temperate").guide);
  assert.equal(defaultGuide(mine, builtIn("temperate")), builtIn("temperate").guide);
});

test("a note with Windows line endings is read and kept", () => {
  const crlf = BY_HAND.replace(/\n/g, "\r\n");
  const f = folder({ "Fen Country.md": crlf });
  const note = f.save("Fen Country.md", { fields: new Map([["birds", "bittern"]]), phrase: "the wet fens" });
  assert.ok(note.includes("## My notes\r\nNothing nameForge reads.\r\n"));
  assert.equal(note.match(/^phrase:/gm)!.length, 1);
  assert.deepEqual(f.find("Fen Country.md").birds, [["bittern", 1]]);
  assert.deepEqual(f.find("Fen Country.md").wildAnimals, [["otter", 1], ["vole", 1]]);
});

test("box problems: what stops a save and what is only dropped", () => {
  const t = builtIn("temperate");
  assert.match(fieldProblem("birds", "", t, false)!, /can't be empty/);
  assert.match(fieldProblem("birds", "crow (x2)", t, false)!, /crow \(x2\)/);
  assert.match(fieldProblem("shape groups", "woodlnd (2)", t, false)!, /woodlnd/);
  assert.equal(fieldProblem("birds", "- crow (2)\nraven, rook", t, false), undefined);
  assert.equal(fieldCount("birds", "- crow (2)\nraven, rook\n\n"), 3);
  assert.equal(fieldBlocks("birds", "", t, false), true);
  assert.match(fieldProblem("birds", "crow (2)", BRITAIN, true)!, /takes no weights/);
  assert.equal(fieldBlocks("birds", "crow (2)", BRITAIN, true), false);
});

test("duplicate: names and phrases", () => {
  const t = builtIn("temperate");
  assert.equal(suggestedPhrase(t, "Temperate (North America)"), "the temperate lands of North America");
  assert.equal(suggestedPhrase(t, "Salt Marshes"), "the salt marshes");
  const notes = [{ path: "Orc.md", basename: "Orc" }];
  const problem = (name: string, phrase = "x") => duplicateProblem(name, phrase, notes, BUILT_IN_BIOMES);
  assert.equal(problem("Temperate (Asia)"), undefined);
  for (const name of ["", "nameForge", "Orc", "Desert", "boreal", "A [[b]]", "A/B"]) assert.ok(problem(name), name);
  assert.ok(problem("Fens", t.phrase), "a phrase already in use");
});

test("the biome menu: built-ins with the user's versions in place, the user's own, then space", () => {
  const f = folder({ "Fens.md": '---\ntype: biome\npackName: Fens\nbased-on: temperate\nphrase: the fens\n---\n' });
  f.save("desert", { fields: new Map([["birds", "roadrunner"]]) });
  const groups = biomePicks(biomeCatalogue(f.resolve().biomes));
  assert.deepEqual(groups.map((g) => [g.heading, g.items.length]), [["Built-in biomes", 13], ["Your biomes", 1], ["Space", 5]]);
  assert.deepEqual(groups[0].items.filter((i) => /your version/.test(i.label)), [{ id: "desert", label: "Desert (your version)" }]);
  assert.deepEqual(groups[1].items, [{ id: "Fens.md", label: "Fens" }]);
});

test("every biome menu ends with Edit biomes…", () => {
  const seen: string[] = [];
  let run = () => {};
  const item = { setTitle: (title: string) => (seen.push(title), { onClick: (fn: () => void) => (run = fn) }) };
  let opened = false;
  addEditBiomesItem({ addSeparator: () => seen.push("—"), addItem: (build) => build(item) }, () => (opened = true));
  run();
  assert.deepEqual(seen, ["—", "Edit biomes…"]);
  assert.ok(opened);
});
