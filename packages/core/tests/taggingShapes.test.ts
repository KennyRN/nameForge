// Brief 8 §27 and §28 (milestone 5C): the shapes and words written for the extras link. A shape written for an extra is drawn only while that extra is chosen; each cell takes four forms, none more
// than half; the new words and shapes hold no real or fictional name and no loanword. (The lean itself is packages/core/tests/leanTagged.test.ts.)
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { EVOKERS, MODULES, compoundPool } from "../../../scripts/tables/tagging/evokers.mjs";
import { WILDS_FILE, PLACES_FILE, WATERS_FILE, ROUTE_FILE, DEITY_FILE, STREET_FILE, INN_FILE, BUILDING_FILE, MONUMENT_FILE, withExtras } from "../src/tableData";
import { FICTION_NAMES, isRealGroup, isRealPlace, isRealTownName, containsRealGroup } from "../src/realPlaces";

type Row = { id: string; p: string; feature: string[]; setting: Record<string, number>; onlyWith?: string[]; w: number; f?: string; list?: number; src?: string };
const rows = (JSON.parse(readFileSync("packages/core/src/data/tables/shapes.json", "utf8")).shapes as Row[]).filter((r) => r.onlyWith);
// §31.4 (group 3): the world cultures' settlement templates for the extras are drawn by the world engine, which gives them their weight while an extra is chosen; packages/core/tests/leanSettlement.test.ts
// checks them. The first two tests here are for the shapes of the tagged modules' own files.
const moduleRows = rows.filter((r) => r.src !== "world");
const words = JSON.parse(readFileSync("packages/core/src/data/tables/words.json", "utf8")).words as { forms: { sg: string }; pool?: string[] }[];

const POOL_NEIGHBOUR: Record<string, string> = {};
for (const [setting, { pool }] of Object.entries(EVOKERS)) { POOL_NEIGHBOUR[pool] = setting; POOL_NEIGHBOUR[compoundPool(setting)] = setting; }
// §37.3: the urban modules' river words are their own pools.
POOL_NEIGHBOUR.evRiverTown = "river"; POOL_NEIGHBOUR.evRiverTownCompound = "river"; POOL_NEIGHBOUR.evRiverTownHeight = "river"; POOL_NEIGHBOUR.evHillTown = "hill"; POOL_NEIGHBOUR.evMountainNear = "mountain"; POOL_NEIGHBOUR.evCoastNear = "coast"; POOL_NEIGHBOUR.evFarmlandNear = "farmland";
const neighbourOf = (p: string): string | undefined => { const m = /\{(ev[A-Za-z]+)(?::pl)?\}/.exec(p); return m ? POOL_NEIGHBOUR[m[1]] : undefined; };

/** Every array of shapes (objects with a pattern `p`) anywhere in a file. */
const lists_of = (roots: unknown[]): { p: string; f?: string; w: number }[][] => { const out: { p: string; f?: string; w: number }[][] = []; const walk = (v: unknown) => { if (Array.isArray(v)) { if (v.some((x) => x && typeof x === "object" && typeof (x as { p?: unknown }).p === "string")) out.push(v.filter((x) => x && typeof x === "object" && typeof (x as { p?: unknown }).p === "string") as never); v.forEach(walk); } else if (v && typeof v === "object") Object.values(v).forEach(walk); }; roots.forEach(walk); return out; };

test("every new shape names its neighbour, and has no weight unless that extra is chosen", () => {
  const files = { wilds: WILDS_FILE.shapes as Record<string, Record<string, { p: string; f?: string; w: number }[]>>, places: PLACES_FILE.shapes as Record<string, Record<string, { p: string; f?: string; w: number }[]>>, waters: WATERS_FILE.shapes as Record<string, Record<string, { p: string; f?: string; w: number }[]>> };
  let seen = 0;
  for (const [module, { file }] of Object.entries(MODULES)) {
    // The route shapes are lists by kind; a module of source lists (sacred places) has its rows in the deities file's one list, and its new rows are the ones that name an evoking pool.
    const lists = file === "routes" ? Object.values(ROUTE_FILE.shapes as Record<string, { p: string; f?: string; w: number }[]>) : file === "streets" ? lists_of([STREET_FILE]) : file === "inns" ? lists_of([INN_FILE]) : file === "buildings" ? lists_of([BUILDING_FILE]) : file === "monuments" ? lists_of([MONUMENT_FILE]) : file === "deities" ? [(DEITY_FILE.shapes as { p: string; f?: string; w: number; kind?: string }[]).filter((x) => x.kind === "place")] : Object.values(files[file as "wilds" | "places" | "waters"][module]);
    for (const list of lists) for (const s of list) {
      if (s.f !== "ext" && !((file === "deities" || file === "streets" || file === "inns" || file === "buildings" || file === "monuments") && /\{ev[A-Z]/.test(s.p))) continue;
      seen++;
      const n = neighbourOf(s.p);
      assert.ok(n, `${module}: ${s.p} names its neighbour`);
      assert.equal(s.w, 0, `${s.p}: no weight without extras`);
      assert.ok(withExtras({ extras: [n!] }, () => s.w) > 0, `${s.p}: drawn with ${n}`);
      const other = Object.keys(EVOKERS).find((x) => x !== n)!;
      assert.equal(withExtras({ extras: [other] }, () => s.w), 0, `${s.p}: not drawn with ${other}`);
    }
  }
  assert.equal(seen, moduleRows.length, "the loader serves every new shape");
  assert.ok(seen > 4000, `${seen} new shapes`);
});

test("each cell has four forms, and no one form holds more than half of its new shapes (§28.5)", () => {
  const cells = new Map<string, Row[]>();
  for (const r of moduleRows) { const k = `${Object.keys(r.setting)[0]}|${r.feature[0]}|${r.onlyWith![0]}`; (cells.get(k) ?? cells.set(k, []).get(k)!).push(r); }
  const formOf = (p: string): string => (/ of the /.test(p) ? "of" : /\{ev[A-Za-z]+Compound\}/.test(p) ? "compound" : / (above|over|beside|below|beyond|by) the /.test(p) ? "prep" : "bare");
  for (const [k, list] of cells) {
    const count: Record<string, number> = {};
    for (const r of list) count[formOf(r.p)] = (count[formOf(r.p)] ?? 0) + 1;
    assert.equal(Object.keys(count).length, 4, `${k}: ${JSON.stringify(count)}`);
    for (const [f, n] of Object.entries(count)) assert.ok(n / list.length <= 0.5, `${k}: ${f} holds ${n} of ${list.length}`);
  }
  assert.ok(cells.size > 400, `${cells.size} cells`);
});

test("no new word or shape holds a real or fictional name, and every word is plain English", () => {
  const fiction = new Set(FICTION_NAMES.map((n) => n.toLowerCase()));
  const clean = (name: string) => !isRealPlace(name) && !isRealTownName(name) && !isRealGroup(name) && !containsRealGroup(name) && !fiction.has(name.toLowerCase());
  const evoking = new Set(Object.values(EVOKERS).flatMap((e: { pool: string; words: string[]; compounds: string[] }) => [...e.words, ...e.compounds]));
  for (const w of evoking) { assert.match(w, /^[A-Z][a-z]+( [A-Z][a-z]+)?$/, `${w}: plain English`); assert.ok(clean(w), `${w} is not a real or fictional name`); }
  // §36.3 (5D): a compound's join neither doubles a letter nor runs two vowels together ("Coveend", "Clifffoot", "Ashhead").
  for (const e of Object.values(EVOKERS) as { compounds: string[] }[]) for (const c of e.compounds) {
    const m = /^(.*?)(side|head|foot|end)$/.exec(c);
    if (m) assert.ok(!(m[1].slice(-1) === m[2][0] || /[aeiou]$/.test(m[1]) && /^[aeiou]/.test(m[2]) || /h$/.test(m[1]) && m[2] === "head"), `${c}: an awkward join`);
  }
  // Every noun the new shapes end in, with every word that comes before it.
  const nouns = new Set(rows.flatMap((r) => { const m = /(?:\{[^}]+\} |^)([A-Z][a-z]+)(?: (?:above|over|beside|below|beyond|by) the \{[^}]+\}| of the \{[^}]+\})?$/.exec(r.p); return m ? [m[1]] : []; }));
  assert.ok(nouns.size > 80, `${nouns.size} nouns`);
  for (const w of evoking) for (const n of nouns) for (const name of [`${w} ${n}`, `${n} of the ${w}`]) assert.ok(clean(name), name);
  // The pools hold exactly the words listed.
  for (const [setting, e] of Object.entries(EVOKERS) as [string, { pool: string; words: string[]; compounds: string[] }][]) {
    assert.deepEqual(words.filter((w) => w.pool?.includes(e.pool)).map((w) => w.forms.sg), e.words, `${setting} pool`);
    assert.deepEqual(words.filter((w) => w.pool?.includes(compoundPool(setting))).map((w) => w.forms.sg), e.compounds, `${setting} compounds`);
  }
});
