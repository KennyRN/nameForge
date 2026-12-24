// Brief §16: three shapes that read as faults. Each is a pattern of scripts/checks/sweep.ts, and each is mended after the batch is drawn, so that no other name moves.
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { grammarFix, mendBatch, PHRASE_IN_NAME, PLURAL_GIVEN_S, pluralApostrophes, PLURAL_THEN_SINGULAR, STACKED_POSSESSIVES, UNFINISHED_POSSESSIVE } from "../src/grammarFix";
import { probeOfferedCultures, probeSpecs } from "./fixtures/lensOffersProbe";

function mends(pattern: RegExp, cases: [string, string][]) {
  for (const [bad, good] of cases) {
    assert.ok(pattern.test(bad), `not seen: ${bad}`);
    assert.equal(grammarFix(bad), good);
    assert.ok(!pattern.test(good), `still seen: ${good}`);
  }
}
function stands(names: string[]) {
  for (const name of names) assert.equal(grammarFix(name), name);
}

test("an unfinished possessive loses its mark; a house named for its owner stands", () => {
  mends(UNFINISHED_POSSESSIVE, [["Shrine of the Hermit's", "Shrine of the Hermit"], ["Chapel of the Chief's", "Chapel of the Chief"], ["Hermitage of the Druids'", "Hermitage of the Druids"], ["Church of the Fair Folk's", "Church of the Fair Folk"], ["Steamer Abstainers'", "Steamer Abstainers"], ["Gondola Abstainers' (R71)", "Gondola Abstainers (R71)"]]);
  stands(["Old Skuli's", "The Queen's", "Saint Chad's Well"]);
});

test("a phrase name inside another name reads as one name", () => {
  mends(PHRASE_IN_NAME, [
    ["Stone of Near the Woods", "Stone of the Woods"], ["Watcher of Under the Tamarind Tree", "Watcher of the Tamarind Tree"], ["Street to Near the Springs", "Street to the Springs"], ["Shrine Steps to Below the Castle", "Shrine Steps to the Castle"],
    ["Yaroslav's Beyond the Marsh Spring", "Yaroslav's Spring Beyond the Marsh"], ["Holy Spring Near Igor's Beyond the Hills", "Igor's Holy Spring Beyond the Hills"], ["Saint's Fountain Near Olga's Beyond the Woods", "Saint's Fountain Beyond the Woods"], ["Flood of Oleg's Beyond the Rapids", "Oleg's Flood Beyond the Rapids"],
  ]);
  stands(["Near the Woods", "Skiers' Mountain Above Hamid's Halt", "Oleg's Beyond the Rapids"]);
});

test("a plural possessive in front of a singular one goes; an owner in front of a plural one stands", () => {
  mends(PLURAL_THEN_SINGULAR, [["Pilgrims' Saint's Way", "Saint's Way"], ["Drovers' Satrap's Causeway", "Satrap's Causeway"], ["Chandlers' Chief's Quarter", "Chief's Quarter"], ["Long Pilgrims' Hermit's Path", "Long Hermit's Path"]]);
  stands(["Elvira's Pilgrims' Lodge", "Pilgrims' Road to Saint Chad's Well", "James' Hall", "Claes' Harbour", "Pilgrims' Way"]);
});

test("§17: a person's name that ends in s, with the apostrophe alone, is a singular possessive in a double", () => {
  for (const name of ["Jacques' Clearing Hermit's Peak", "Claes' Harbour Saint's Fountain"]) assert.ok(STACKED_POSSESSIVES.test(name), name);
  assert.equal(mendBatch({ names: [{ text: "Jacques' Clearing Hermit's Peak", words: [{ word: "Hermit's Peak" }] }] }).names[0].text, "Hermit's Peak");
  stands(["Jacques' Clearing", "Claes' Harbour"]);
});

test("§17: a plural noun takes an apostrophe alone; a surname spelt like one keeps 's", () => {
  mends(PLURAL_GIVEN_S, [["Eight Passes's Crane Spring", "Eight Passes' Crane Spring"], ["the Peasants's Campaign", "the Peasants' Campaign"], ["Lady of the Fields's Month", "Lady of the Fields' Month"]]);
  stands(["Alfred Mills's Library", "Edward Wells's Croft", "Davies's Mill", "Thomas's Crossing"]);
});

test("§17: no module gives a plural noun 's at seeds 1 to 3, people real", () => {
  const bad: string[] = [];
  for (const spec of probeSpecs() as any[]) for (const culture of probeOfferedCultures(spec) as string[]) for (const seed of [1, 2, 3]) {
    const state = { ...spec.state(), [spec.culture]: culture };
    for (const name of spec.run("people" in state ? { ...state, people: "real" } : state, seed) as string[])
      // The rule above: a surname spelt like a plural noun keeps 's ("Eddie Wells's Falcon"), so only a name the mending would change is a fault.
      if (PLURAL_GIVEN_S.test(name) && pluralApostrophes(name) !== name) bad.push(`${spec.key}/${culture}/s${seed}: ${name}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
});

test("a mended name that would repeat another takes its extra word in front of a possessive", () => {
  const texts = (names: string[]) => mendBatch({ names: names.map((text) => ({ text })) }).names.map((n) => n.text);
  assert.deepEqual(texts(["Masons' Witch's Alley", "Witch's Alley"]), ["Old Witch's Alley", "Witch's Alley"]);
  assert.deepEqual(texts(["Tailors' Witch's Alley", "Masons' Witch's Alley"]), ["Witch's Alley", "Old Witch's Alley"]);
});

test("no module gives any of the three faults at seeds 1 to 3, people real", () => {
  const bad: string[] = [];
  for (const spec of probeSpecs() as any[]) for (const culture of probeOfferedCultures(spec) as string[]) for (const seed of [1, 2, 3]) {
    const state = { ...spec.state(), [spec.culture]: culture };
    for (const name of spec.run("people" in state ? { ...state, people: "real" } : state, seed) as string[])
      if ([UNFINISHED_POSSESSIVE, PHRASE_IN_NAME, PLURAL_THEN_SINGULAR].some((p) => p.test(name))) bad.push(`${spec.key}/${culture}/s${seed}: ${name}`);
  }
  assert.deepEqual(bad.slice(0, 20), []);
});
