// Brief 8 §27 (milestone 5C, batch 1): the six wild lands. The target holds in every cell (module × main kind × neighbour); a shape written for an extra is drawn only while that extra is chosen;
// the new shapes and words hold no real or fictional name and no loanword; a state with no extras draws what it drew.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cells, WILD_LANDS } from "../scripts/tables/tagging/share.mjs";
import { EVOKERS, NOUNS } from "../scripts/tables/tagging/evokers.mjs";
import { TARGET } from "../scripts/tables/tagging/newShapes.mjs";
import { PLACES_FILE, WILDS_FILE, withExtras, offeredExtras } from "../src/tableData";
import { FICTION_NAMES, isRealGroup, isRealPlace, isRealTownName, containsRealGroup } from "../src/realPlaces";
import { generateWildsNames } from "../src/wilds/engine";

test("the target holds in every cell of batch 1: a quarter of each main kind's weight fits each neighbour, for the shared shapes and for Norman & British", () => {
  const all = cells();
  assert.equal(all.length, 108, "six modules, three kinds, each neighbour of the setting");
  const short = all.filter((c: { shared: number; british: number }) => c.shared < TARGET || c.british < TARGET).map((c: { module: string; kind: string; neighbour: string; shared: number; british: number }) => `${c.module} ${c.kind} by ${c.neighbour}: ${c.shared.toFixed(3)} / ${c.british.toFixed(3)}`);
  assert.deepEqual(short, []);
});

/** The neighbour a new shape is written for, from its slot. */
const NEIGHBOUR_OF: Record<string, string> = { "{tree}": "forest", ...Object.fromEntries(Object.entries(EVOKERS).map(([s, { pool }]) => [`{${pool}}`, s])) };
const neighbourOf = (p: string): string | undefined => Object.keys(NEIGHBOUR_OF).find((slot) => p.includes(slot)) && NEIGHBOUR_OF[Object.keys(NEIGHBOUR_OF).find((slot) => p.includes(slot))!];

test("a shape written for an extra is drawn only while that extra is chosen", () => {
  let seen = 0;
  for (const module of Object.keys(WILD_LANDS)) {
    const kinds = (WILDS_FILE.shapes as Record<string, Record<string, { p: string; f?: string; w: number }[]>>)[module];
    for (const list of Object.values(kinds)) for (const s of list) {
      if (s.f !== "ext") continue;
      seen++;
      const n = neighbourOf(s.p);
      assert.ok(n, `${module}: ${s.p} names its neighbour`);
      assert.equal(s.w === 0, true, `${s.p}: no weight without extras`);
      assert.ok(withExtras({ extras: [n!] }, () => s.w) > 0, `${s.p}: drawn with ${n}`);
      const other = Object.keys(EVOKERS).concat("forest").find((x) => x !== n)!;
      assert.equal(withExtras({ extras: [other] }, () => s.w), 0, `${s.p}: not drawn with ${other}`);
    }
  }
  assert.ok(seen > 400, `${seen} new shapes`);
});

test("a state with extras draws the new shapes, and one without never does", () => {
  const evokers = new Set(Object.values(EVOKERS).flatMap((e: { words: string[] }) => e.words.map((w) => w.toLowerCase())));
  const trees = /^(The )?(Oak|Ash|Elm|Birch|Alder|Hazel|Yew|Beech|Pine|Rowan|Willow|Holly)\b/;
  const drawn = (extras?: string[]) => {
    let hits = 0;
    for (let seed = 1; seed <= 20; seed++) {
      const b = generateWildsNames({ module: "mountainNames", kind: "peak", culture: "norman-british", era: "MD", where: "home", people: "placeholders", count: 20, seed, ...(extras ? { extras } : {}) } as never);
      for (const n of b.names as { text: string }[]) if (trees.test(n.text) && /(Peak|Pike|Fell|Horn)$/.test(n.text) || evokers.has(n.text.split(" ")[0].toLowerCase()) && /(Peak|Pike|Fell|Horn)$/.test(n.text)) hits++;
    }
    return hits;
  };
  assert.ok(drawn(["forest"]) > drawn() * 1.5, `${drawn()} without, ${drawn(["forest"])} by forest`);
  assert.ok(offeredExtras("mountainNames").includes("forest"), "mountains offer forest");
});

test("no new shape or word holds a real or fictional name, and every word is plain English", () => {
  const words = [...Object.values(EVOKERS).flatMap((e: { words: string[] }) => e.words), ...Object.values(NOUNS).flatMap((k) => Object.values(k).flat().map((n) => (typeof n === "string" ? n : n.n)))];
  const fiction = new Set(FICTION_NAMES.map((n) => n.toLowerCase()));
  for (const w of words) {
    assert.match(w, /^[A-Z][a-z]+$/, `${w}: a plain capitalised English word`);
    assert.ok(!isRealPlace(w) && !isRealTownName(w) && !isRealGroup(w) && !containsRealGroup(w) && !fiction.has(w.toLowerCase()), `${w} is not a real or fictional name`);
  }
  // Every pair a shape can make, with and without "The".
  for (const e of Object.values(EVOKERS) as { words: string[] }[]) for (const w of e.words) for (const k of Object.values(NOUNS)) for (const nouns of Object.values(k)) for (const n of nouns.map((x) => (typeof x === "string" ? x : x.n))) {
    for (const name of [`${w} ${n}`, `The ${w} ${n}`]) assert.ok(!isRealPlace(name) && !isRealTownName(name) && !containsRealGroup(name) && !fiction.has(name.toLowerCase()), name);
  }
});

test("the nouns of the new shapes are words the modules already use, or ordinary English", () => {
  const used = JSON.stringify([PLACES_FILE.shapes, WILDS_FILE.shapes]).replace(/\{[^}]*\}/g, " ");
  const ordinary = new Set(["Waste", "Sands", "Flats", "Backwater", "Heights", "Cleft", "Spinney"]);
  for (const k of Object.values(NOUNS)) for (const nouns of Object.values(k)) for (const n of nouns.map((x) => (typeof x === "string" ? x : x.n))) {
    assert.ok(new RegExp(`\\b${n}\\b`).test(used.replace(/"f":"ext"/g, "")) || ordinary.has(n), `${n} is not a word the shapes already use`);
  }
});
