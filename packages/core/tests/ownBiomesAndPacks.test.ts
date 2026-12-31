// The user's own biomes and packs, through the modules' definitions: a biome of one's own runs and comes back from a preset, "from a pack" uses the pack it shows, and a preset runs as its module does.
import { test } from "node:test";
import assert from "node:assert/strict";
import * as yaml from "../../../node_modules/yaml/browser/index.js";
import { createGenerators } from "../src/registry/generators";
import type { ModuleId, NoteRef, NotesSource } from "../src/registry/types";
import { PLAIN_NOTES } from "./fixtures/coreNotes";

const g = createGenerators({ yaml: { parse: (t) => yaml.parse(t) as unknown, stringify: (v) => yaml.stringify(v) as string }, extraData: [] });
const ref = (name: string, text: string): NoteRef => ({ path: `Names/${name}.md`, basename: name, read: async () => text });
const files = Object.entries(PLAIN_NOTES).map(([name, text]) => ref(name, text));
const notes: NotesSource = { list: () => files, resolve: (link) => files.find((f) => f.basename === link) };
const request = { count: 12, seed: 7, notes, faithfulness: 2, strictness: 3 } as const;
const OWN = "Names/Salt Marshes.md";

/** What the module gives and what its saved preset gives, with the preset's note. */
async function both(id: ModuleId, choices: [field: string, id: string][]) {
  const m = g.module(id);
  const ctx = await m.prepare(notes);
  const state = choices.reduce((s, [field, value]) => m.choose(s, field, value, ctx), m.defaultState());
  const note = m.preset!.write(state, "Saved", "", ctx);
  const opened = await g.parsePreset(ref("Saved", note), notes);
  return { m, ctx, state, note, opened, direct: await m.generate(state, request), saved: await g.runPreset(ref("Saved", note), request) };
}
const texts = (r: { items: { text: string }[] }) => r.items.map((i) => i.text);

test("tribes and kin groups run in one of the user's own biomes, and name it in the details", async () => {
  const { direct, saved } = await both("tribalNames", [["biome", OWN]]);
  assert.equal(direct.items.length, 12);
  assert.ok(direct.items.every((i) => i.etymology.includes("Salt Marshes")), direct.items[0].etymology);
  assert.deepEqual(texts(saved), texts(direct));
});

for (const id of ["realms", "calendarNames", "skyNames"] as const) {
  test(`${id}: a preset keeps the user's own biome`, async () => {
    const { m, ctx, state, note, opened, direct, saved } = await both(id, [["biome", OWN]]);
    assert.match(note, /^biome: "\[\[Salt Marshes\]\]"$/m);
    assert.deepEqual(opened.problems, []);
    assert.equal(m.sentenceText(opened.state, ctx), m.sentenceText(state, ctx));
    assert.deepEqual(texts(saved), texts(direct));
    // A preset saved before the fix names the pack by its path.
    const old = note.replace('"[[Salt Marshes]]"', OWN);
    const again = await g.runPreset(ref("Saved", old), request);
    assert.deepEqual(again.notices, saved.notices);
    assert.deepEqual(texts(again), texts(direct));
  });
}

for (const [id, field, choice] of [["peoplesTongues", "source", "pack"], ["armsNames", "owner", "pack"], ["treasureNames", "owner", "pack"], ["bookNames", "owner", "pack"]] as const) {
  test(`${id}: "from a pack" uses the pack the sentence shows`, async () => {
    const { m, ctx, state, direct, saved } = await both(id, [[field, choice]]);
    const first = ctx.packs[0].name;
    assert.ok(m.sentenceText(state, ctx).includes(first));
    assert.ok(!direct.notices.some((n) => /No name packs found/.test(n)), direct.notices.join(" "));
    assert.deepEqual(texts(direct), texts(await m.generate(m.choose(state, "pack", first, ctx), request)));
    assert.deepEqual(texts(saved), texts(direct));
    // Chosen before any pack was there: still the one shown.
    const early = m.choose(m.defaultState(), field, choice, g.blankContext());
    assert.deepEqual(texts(await m.generate(early, request)), texts(direct));
  });
}

test("hyperspace charts: a preset gives the module's own names", async () => {
  const m = g.module("hyperspaceCharts");
  const ctx = await m.prepare(notes);
  const note = ref("Saved", m.preset!.write(m.defaultState(), "Saved", "", ctx));
  for (let seed = 1; seed <= 20; seed++) assert.deepEqual(texts(await g.runPreset(note, { ...request, count: 25, seed })), texts(await m.generate(m.defaultState(), { ...request, count: 25, seed })), `seed ${seed}`);
});
