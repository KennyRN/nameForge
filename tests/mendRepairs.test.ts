// What the mend may and may not do (agent tools prompt, Part B, and the owner's decisions on it). A place name that holds a possessive takes no owner in front of it; the "of"
// repair is for a place name that has been given the shape's possessive. Each other mend has the example that was found.
import "../src/lensRosterSources";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { grammarFix, mendBatch, STACKED_POSSESSIVES } from "../src/grammarFix";
import { titlePerson } from "../src/fill/people";
import { generateTimeSkyNames } from "../src/timesky/engine";
import { DEFAULT_CALENDAR_STATE } from "../src/timesky/calendarSentence";
import { generateRouteNames } from "../src/routes/engine";
import { DEFAULT_ROUTE_STATE } from "../src/routes/sentence";
import { collectiveTitle, foreignGod } from "../src/sixD";

const mended = (text: string, word: string) => mendBatch({ names: [{ text, words: [{ word }] }] }).names[0].text;

test("a place name that holds a singular possessive takes no singular possessive owner in front of it", () => {
  assert.equal(mended("The Venerable Cuthbert's Saint's Way", "Saint's Way"), "The Saint's Way");
  assert.equal(mended("Saint Athanasius's Oracle's Path", "Oracle's Path"), "Oracle's Path");
  assert.equal(mended("Leo's Water Nymph's Vale", "Water Nymph's Vale"), "Water Nymph's Vale");
  assert.equal(mended("Philipp's Emperor Under the Mountain's Realm", "Emperor Under the Mountain's Realm"), "Emperor Under the Mountain's Realm");
  assert.equal(mended("Julius's City of the Lingones's Saint's Fountain", "Saint's Fountain"), "Saint's Fountain");
});

test("where the shape is an owner's slot and a table word, the whole owner goes", () => {
  const whole = (text: string, word: string) => mendBatch({ names: [{ text, shape: "{holy:poss} {nMountainPeak}", words: [{ word }] }] }).names[0].text;
  assert.equal(whole("Brother John of God's Hermit's Peak", "Hermit's Peak"), "Hermit's Peak");
  assert.equal(whole("East of the Luo's Dragon King's Spring", "Dragon King's Spring"), "Dragon King's Spring");
  assert.equal(whole("The Blessed Brendan's Water Bull's Muir", "Water Bull's Muir"), "Water Bull's Muir");
  assert.equal(whole("[owner]'s Pilgrims' Lodge", "Pilgrims' Lodge"), "[owner]'s Pilgrims' Lodge");
});

test("a single possessive, a plural possessive name with its owner, and possessives in two phrases are left alone", () => {
  for (const [text, word] of [
    ["Saint's Way", "Saint's Way"], ["Fallen Soldiers' Stone", "Fallen Soldiers' Stone"], ["[owner]'s Pilgrims' Lodge", "Pilgrims' Lodge"], ["Chandlers' Weavers' Quarter", "Weavers' Quarter"],
    ["Top Field's Fallen Soldiers' Stone", "Fallen Soldiers' Stone"], ["Lourenco's Quay Fishermen's Cove", "Fishermen's Cove"], ["Pilgrims' Hermit's Path to Priest Cecilia", "Hermit's Path"],
    ["Eustathius's Port Smugglers' Cove", "Smugglers' Cove"], ["Pilgrims' Road to Saint Chad's Well", "Pilgrims' Road"], ["Skiers' Mountain Above Hamid's Halt", "Skiers' Mountain"], ["Mina's Peak Above Hamid's Halt", "Peak"],
  ]) {
    assert.equal(mended(text, word), text);
    assert.ok(!STACKED_POSSESSIVES.test(text), text);
  }
  for (const text of ["Leo's Water Nymph's Vale", "Thomas's Crossing's Fur Stone", "James' Center's Stone"]) assert.ok(STACKED_POSSESSIVES.test(text), text);
});

test("the \"of\" repair keeps a place name that has been given the shape's possessive", () => {
  assert.equal(mended("Amadou's Camp's Sacred Grove", "Sacred Grove"), "Sacred Grove of Amadou's Camp");
  assert.equal(grammarFix("Barnard's Star's Spring"), "Spring of Barnard's Star");
});

test("a title's stand-in is a person of the culture, chosen by the title alone", () => {
  const first = titlePerson("egyptian", "MD", "She Who Weaves");
  assert.ok(first && !collectiveTitle(first));
  assert.equal(titlePerson("egyptian", "MD", "She Who Weaves"), first);
});

test("another culture's god is a fault, and a culture's own is not", () => {
  assert.ok(foreignGod("Height of Demeter", "roman") && foreignGod("Thor's Grove", "greek"));
  assert.ok(!foreignGod("Altar of Apollo", "roman") && foreignGod("Altar of Apollo", "byzantine"));
  assert.ok(!foreignGod("Height of Demeter", "greek-byzantine") && !foreignGod("Thor's Grove", "norse") && !foreignGod("Saint Brigid's Church", "greek"));
});

test("route names: the three examples read plainly at their seeds", () => {
  for (const [culture, seed, want] of [["anglo-saxon", 1, "Saint's Way"], ["roman", 42, "Pilgrims' Hermit's Path to Priest Cecilia"], ["greek-byzantine", 1, "Oracle's Path"]] as const) {
    const names = generateRouteNames({ ...DEFAULT_ROUTE_STATE, culture, people: "real", count: 12, seed } as never).names.map((n) => n.text);
    assert.ok(names.some((n) => n.endsWith(want)), `${culture} ${seed}: ${names.join("; ")}`);
    assert.ok(!names.some((n) => foreignGod(n, culture)), names.join("; "));
  }
});

test("doubled words are said once, real reduplicated names stand, and a bare noun after \"of\" takes \"the\"", () => {
  assert.equal(grammarFix("Saint Saint Basil Well"), "Saint Basil Well");
  assert.equal(grammarFix("the the Sacred Lake's City Watch"), "the Sacred Lake's City Watch");
  assert.equal(grammarFix("the Valley Valley-Men"), "the Valley-Men");
  assert.equal(grammarFix("House House of Sinclair"), "House of Sinclair");
  assert.equal(grammarFix("Bora Bora Lagoon"), "Bora Bora Lagoon");
  assert.equal(grammarFix("The Gang of Market"), "The Gang of the Market");
  assert.equal(grammarFix("Year of Frost"), "Year of Frost");
});

test("He Who and She Who titles are collective, as They Who titles are", () => {
  for (const title of ["He Who Speaks Twice", "She Who Weaves", "They Who Wait"]) assert.ok(collectiveTitle(title), title);
});

test("Byzantine's ancient months name no Greek god, and Greek-and-Byzantine keeps them", () => {
  const months = (culture: string) => Array.from({ length: 10 }, (_, i) => generateTimeSkyNames({ ...DEFAULT_CALENDAR_STATE, culture, era: "AN", count: 12, seed: i + 1 } as never).names.map((n) => n.text)).flat();
  assert.ok(!months("byzantine").some((n) => foreignGod(n, "byzantine")));
  assert.ok(months("byzantine").includes("Midwinter Month"));
  assert.ok(months("greek-byzantine").includes("Poseidon's Month"));
});
