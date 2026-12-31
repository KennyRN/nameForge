import { test } from "node:test";
import assert from "node:assert/strict";
import { anchorOffered, anchorSettings, contentsAnchors, contentsGroups, contentsKinds, type Contents, type ContentsOptions, fillAnchor, generateContents, leadsWell, mentionCap, rerollAll, rerollAnchor, rerollItem, rerollRest, setAnchor, sourceOf, togglePin, anchorModule } from "../packages/core/src/contents/engine";
import { contentsMarkdown } from "../packages/core/src/contents/format";
import { chooseContents, contentsOptions, contentsSentence, contentsSentenceText, defaultContentsState } from "../packages/core/src/contents/sentence";
import { contentsGuardLists, pressGenerate } from "../src/contents/view";
import { modulePresetContent, parseModulePreset } from "../packages/core/src/presets";
import { SECTION_LABELS, historySection } from "../packages/core/src/sections";
import { findFeature } from "../packages/core/src/tableData";

// Single tables brief §8 (milestone 6): a place with its contents.
const PASS: ContentsOptions = { anchor: "pass", culture: "norman-british", era: "MD", where: "home", people: "real" };
const make = (seed: number, o: Partial<ContentsOptions> = {}): Contents => generateContents({ ...PASS, ...o, seed });
const texts = (c: Contents) => c.items.map((i) => i.text);

test("a press names the place five ways and ten things in it, of at least four kinds, no name twice", () => {
  for (let seed = 1; seed <= 12; seed++) {
    const c = make(seed);
    assert.equal(c.anchor.candidates.length, 5);
    assert.equal(c.items.length, 10, c.notices.join(" "));
    assert.ok(contentsGroups(c).length >= 4, `seed ${seed}`);
    assert.equal(new Set([c.anchor.text, ...texts(c)].map((t) => t.toLowerCase())).size, 11);
    assert.deepEqual(make(seed), c, "the same seed gives the same place");
  }
  assert.equal(make(3, { count: 12 }).items.length, 12);
  assert.equal(make(3, { count: 40 }).items.length, 12);
  assert.equal(make(3, { count: 1 }).items.length, 8);
});

test("only things the place can hold are drawn, in its own order", () => {
  for (const [anchor, era] of [["pass", "MD"], ["island", "AN"], ["marsh", "ST"], ["shire", "EM"], ["world", "IS"]] as const) {
    const c = make(5, { anchor, era });
    const order = findFeature(anchor)!.contains.map((x) => x.feature);
    const drawn = contentsGroups(c).map((g) => order.indexOf(g.kind));
    assert.ok(drawn.every((n) => n >= 0) && drawn.every((n, i) => i === 0 || n > drawn[i - 1]), `${anchor}: ${drawn}`);
  }
});

test("every kind a place can hold has a module and a heading, and every place can be asked for", () => {
  assert.ok(contentsAnchors().length >= 40);
  for (const f of contentsAnchors()) {
    const module = anchorModule(f.key);
    for (const c of f.contains) assert.ok(sourceOf(c.feature, module), `${f.key} holds ${c.feature}`);
    assert.ok(["MD", "IS"].some((era) => anchorOffered({ ...PASS, anchor: f.key, era: era as "MD" })), f.key);
  }
});

test("redoing one item changes that item alone, and keeps its kind", () => {
  const c = make(7);
  for (const item of c.items) {
    const next = rerollItem(c, item.index);
    for (const i of next.items) {
      const was = c.items.find((x) => x.index === i.index)!;
      if (i.index === item.index) { assert.notEqual(i.text, was.text); assert.equal(i.kind, was.kind); }
      else assert.deepEqual(i, was);
    }
    assert.deepEqual(next.anchor, c.anchor);
  }
});

test("kept items survive redoing the rest, redoing all, and Generate", () => {
  let c = make(9);
  const kept = [c.items[0].index, c.items[4].index, c.items[9].index];
  for (const k of kept) c = togglePin(c, k);
  for (const next of [rerollRest(c), rerollAll(c), rerollRest(rerollRest(c)), pressGenerate(c, PASS)]) {
    assert.equal(next.items.length, 10);
    for (const k of kept) {
      const was = c.items.find((i) => i.index === k)!;
      const now = next.items.find((i) => i.index === k)!;
      assert.deepEqual({ ...now, text: "" }, { ...was, text: "" });
      if (!was.shape) assert.equal(now.text, was.text);
    }
    const open = (x: Contents) => x.items.filter((i) => !i.pinned).map((i) => i.text);
    assert.ok(open(next).filter((t) => open(c).includes(t)).length <= 1);
  }
  assert.deepEqual(rerollRest(c).anchor, c.anchor);
  assert.notDeepEqual(rerollAll(c).anchor.candidates, c.anchor.candidates);
});

test("a new name for the place renames everything named after it, and nothing else", () => {
  let mentions = 0;
  for (let seed = 1; seed <= 10; seed++) {
    const c = make(seed);
    for (const next of [setAnchor(c, c.anchor.candidates[2]), rerollAnchor(c)]) {
      for (const i of next.items) {
        const was = c.items.find((x) => x.index === i.index)!;
        if (!i.shape) { assert.deepEqual(i, was); continue; }
        mentions++;
        assert.ok(i.text.toLowerCase().includes(next.anchor.text.toLowerCase().replace(/^the /, "")), `${i.text} / ${next.anchor.text}`);
      }
    }
  }
  assert.ok(mentions > 10);
});

test("at most a third of a batch is named after the place, over seeds 1–40 and after redoing", () => {
  assert.equal(mentionCap(10), 3);
  assert.equal(mentionCap(12), 4);
  let total = 0;
  for (let seed = 1; seed <= 40; seed++) {
    const c = make(seed, { anchor: ["pass", "lake", "forest", "island"][seed % 4] });
    const n = (x: Contents) => x.items.filter((i) => i.shape).length;
    total += n(c);
    let again = c;
    for (const i of c.items.slice(0, 3)) again = rerollItem(again, i.index);
    for (const x of [c, again, rerollRest(c)]) assert.ok(n(x) <= mentionCap(x.options.count), `seed ${seed}: ${n(x)}`);
  }
  assert.ok(total >= 40, `the place is hardly ever named: ${total}`);
});

test("a place's name stands in front of a word only where it reads well", () => {
  const inn = { p: "{anchor} Inn", alt: "the Inn at {anchor}" };
  assert.equal(fillAnchor(inn, "Alder Gap"), "Alder Gap Inn");
  assert.equal(fillAnchor(inn, "The Door of the Winds"), "the Inn at the Door of the Winds");
  assert.equal(fillAnchor(inn, "Drover's Rest"), "the Inn at Drover's Rest");
  assert.equal(fillAnchor({ p: "{anchor} Brook", alt: "the Brook below {anchor}" }, "Stony Brook"), "the Brook below Stony Brook");
  assert.equal(leadsWell("Long High Cold Gap", "{anchor} Inn"), false);
});

test("the sensitive cultures' gates stay shut", () => {
  for (const culture of ["polynesian", "andean"]) for (const f of contentsAnchors()) for (const era of ["AN", "MD", "MO"] as const) {
    const kinds = contentsKinds({ ...PASS, anchor: f.key, culture, era }).map(([k]) => k);
    for (const barred of ["sacred", "faith", "pilgrim"]) assert.ok(!kinds.includes(barred), `${culture} ${f.key} ${barred}`);
  }
  const styled = contentsKinds({ ...PASS, dials: { namingStyle: "andean" } }).map(([k]) => k);
  assert.ok(!styled.includes("sacred") && !styled.includes("faith"));
});

test("a chosen extra setting leans the kinds towards it", () => {
  const weight = (o: ContentsOptions, k: string) => contentsKinds(o).find(([x]) => x === k)?.[1] ?? 0;
  assert.equal(weight({ ...PASS, extras: ["river"] }, "falls"), 3 * weight(PASS, "falls"));
  assert.equal(weight({ ...PASS, extras: ["river"] }, "cave"), weight(PASS, "cave"));
});

test("the sentence reads through, and its choices hold together", () => {
  let s = defaultContentsState();
  assert.match(contentsSentenceText(contentsSentence(s)), /^Everything in a Norman & British pass, by nothing else, of the medieval era, .*, 10 names in all\.$/);
  s = chooseContents(chooseContents(s, "extra1", "forest"), "extra2", "river");
  assert.match(contentsSentenceText(contentsSentence(s)), /pass, by forest and river, of the/);
  s = chooseContents(s, "kind", "hill");
  assert.match(contentsSentenceText(contentsSentence(s)), /hill in hill country/);
  assert.equal(anchorSettings("hill").length, 2);
  assert.match(contentsSentenceText(contentsSentence(chooseContents(s, "setting", "moor"))), /hill in moor country/);
  // Space moves the era; a waters place keeps the culture; every place's sentence can be written and generated.
  assert.equal(chooseContents(s, "kind", "star").era, "IS");
  const sea = chooseContents(chooseContents(s, "culture", "irish"), "kind", "bay");
  assert.equal(sea.culture, "irish");
  assert.match(contentsSentenceText(contentsSentence(sea)), /^Everything in an Irish /);
  for (const f of contentsAnchors()) {
    const at = chooseContents(defaultContentsState(), "kind", f.key);
    assert.equal(at.kind, f.key);
    const text = contentsSentenceText(contentsSentence(at));
    assert.ok(text.endsWith(", 10 names in all.") && !/, ,|undefined| {2}/.test(text), text);
    assert.ok(contentsGuardLists(contentsOptions(at)).every(([, g]) => Array.isArray(g.block)), f.key);
  }
});

test("a preset keeps the place, what is kept, and the seeds: it opens as it was, and redoes as it would have", () => {
  let s = chooseContents(chooseContents(defaultContentsState(), "extra1", "forest"), "tone", "grim");
  let c = generateContents({ ...contentsOptions(s), seed: 21 });
  c = togglePin(rerollItem(setAnchor(c, c.anchor.candidates[1]), c.items[2].index), c.items[3].index);
  const note = modulePresetContent({ packName: "Black pass", description: "Mine.", contentsState: s, drawn: c });
  const read = parseModulePreset(note, "x");
  assert.deepEqual(read.problems, []);
  const back = read.placeContents!;
  assert.equal(back.packName, "Black pass");
  assert.deepEqual(contentsOptions(back.contentsState), contentsOptions(s));
  assert.deepEqual(back.drawn!.items, c.items);
  assert.deepEqual(back.drawn!.anchor, c.anchor);
  assert.deepEqual(rerollRest(back.drawn!).items, rerollRest(c).items);
  // Without a drawn place, the choices alone.
  s = chooseContents(s, "kind", "nebula");
  const plain = parseModulePreset(modulePresetContent({ packName: "p", description: "", contentsState: s }), "x").placeContents!;
  assert.equal(plain.drawn, undefined);
  assert.deepEqual(contentsOptions(plain.contentsState), contentsOptions(s));
  assert.equal(parseModulePreset(note.replace("place: pass", "place: teapot"), "x").problems.length, 1);
});

test("Insert writes the place in bold and each kind as a list item; history knows the module", () => {
  const c = make(4);
  const lines = contentsMarkdown(c).trimEnd().split("\n");
  assert.match(lines[0], /^\*\*.+\*\*$/);
  assert.equal(lines.length, 2 + contentsGroups(c).length);
  assert.ok(lines.slice(2).every((l) => /^- [^:]+: .+/.test(l)));
  assert.equal(historySection(`${SECTION_LABELS.placeContents} · Alder Gap · pass`), "placeContents");
});
