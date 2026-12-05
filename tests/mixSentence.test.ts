// Brief 8 §21.3 (milestone 4C): the mix switch. Off by default, it opens the dials' clause when mixed; every link defaults to the culture and shows its name muted;
// the switch and dials are saved with presets, and an older state loads as ‹as one culture›.
import { test } from "node:test";
import assert from "node:assert/strict";
import { chooseWilds, defaultWildsState, wildsSentence, wildsSentenceText, wildsHistoryLabel } from "../src/wilds/sentence";
import { dialsOf } from "../src/mixSentence";
import { modulePresetContent, parseModulePreset } from "../src/presets";

const seg = (state: ReturnType<typeof defaultWildsState>, field: string) => wildsSentence(state, "mountainNames").find((s) => typeof s !== "string" && s.field === field) as Exclude<ReturnType<typeof wildsSentence>[number], string> | undefined;

test("the switch is offered, off by default, and the dials' clause is closed", () => {
  const s = defaultWildsState("mountainNames");
  assert.equal(seg(s, "mix")?.text, "as one culture");
  for (const f of ["mixStyle", "mixPeople", "mixHoly", "mixLand"]) assert.equal(seg(s, f), undefined, f);
  assert.equal(dialsOf(s), undefined);
});

test("mixed: the clause opens, each link follows the culture and shows its name muted", () => {
  let s = chooseWilds(defaultWildsState("mountainNames"), "mix", "on", "mountainNames");
  const text = wildsSentenceText(wildsSentence(s, "mountainNames"));
  assert.match(text, /in [a-z]+.* land, of any tone/, text);
  assert.match(text, /, mixed, named in the .+ style, for .+ people, with .+ for holy names, in .+ land/);
  for (const f of ["mixStyle", "mixPeople", "mixHoly", "mixLand"]) assert.equal(seg(s, f)?.muted, true, f);
  s = chooseWilds(s, "mixHoly", "spirits", "mountainNames");
  s = chooseWilds(s, "mixStyle", "roman", "mountainNames");
  assert.equal(seg(s, "mixHoly")?.text, "spirits");
  assert.equal(seg(s, "mixHoly")?.muted, undefined);
  assert.deepEqual(dialsOf(s), { holy: "spirits", namingStyle: "roman" });
  assert.deepEqual(seg(s, "mixHoly")?.choices.slice(-3).map((c) => c.id), ["spirits", "non-religious", "placeholders"]);
  assert.ok(seg(s, "mixPeople")?.choices.some((c) => c.id === "placeholders"));
  // Setting a dial back to the culture removes it; switching off forgets them.
  s = chooseWilds(s, "mixHoly", undefined, "mountainNames");
  assert.deepEqual(dialsOf(s), { namingStyle: "roman" });
  s = chooseWilds(s, "mix", "off", "mountainNames");
  assert.equal(dialsOf(s), undefined);
  assert.equal(s.mixed, undefined);
});

test("the switch and dials are saved with a preset, and an older preset reads as one culture", () => {
  let s = chooseWilds(defaultWildsState("mountainNames"), "mix", "on", "mountainNames");
  s = chooseWilds(s, "mixLand", "tropical-islands", "mountainNames");
  s = chooseWilds(s, "mixHoly", "polynesian", "mountainNames");
  const content = modulePresetContent({ packName: "Mixed", setting: "", description: "x", wildsModule: "mountainNames", culture: s.culture, wildsKind: "any", era: s.era, where: s.where, fantastic: false, region: "all", biome: "any", tone: "any", people: "real", series: false, mixed: s.mixed, dials: s.dials } as never);
  const back = parseModulePreset(content, "Mixed").wilds!;
  assert.equal(back.mixed, true);
  assert.deepEqual(back.dials, { land: "tropical-islands", holy: "polynesian" });
  const plain = modulePresetContent({ packName: "Plain", setting: "", description: "x", wildsModule: "mountainNames", culture: s.culture, wildsKind: "any", era: s.era, where: s.where, fantastic: false, region: "all", biome: "any", tone: "any", people: "real", series: false } as never);
  assert.ok(!/mix/.test(plain.split("---")[1]));
  const old = parseModulePreset(plain, "Plain").wilds!;
  assert.equal(old.mixed, undefined);
  assert.equal(old.dials, undefined);
});

test("history names a mixed state", () => {
  let s = chooseWilds(defaultWildsState("mountainNames"), "mix", "on", "mountainNames");
  s = chooseWilds(s, "mixHoly", "spirits", "mountainNames");
  assert.match(wildsHistoryLabel("mountainNames", s, "mountains"), /mixed · holy spirits/);
  assert.doesNotMatch(wildsHistoryLabel("mountainNames", defaultWildsState("mountainNames"), "mountains"), /mixed/);
});
