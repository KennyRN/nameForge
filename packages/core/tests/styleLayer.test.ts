// Style tables brief §2–§3, batch 7a-1: the shared style layer (Part B), each style drawing only its own entries (Part C), and the coverage report's style cells.
// @ts-expect-error: a plain script
import { dataFiles, dataPath } from "../../../scripts/tables/source/index.mjs";
import "../src/lensRosterSources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { readFileSync } from "node:fs";
import { rollStyle, routePlans, styleAllows, styleFor, styleWords, withoutStyle, STYLE_LAYER, type StyleTagged } from "../src/styleLayer";
import { buildCoverage, TARGET_STYLES } from "../src/coverage";
import { generateWildsNames, WILDS_DATA } from "../src/wilds/engine";
import { LENS_STYLES } from "../src/lens";
import lensData from "../src/data/lens.json";

const mulberry = (a: number) => () => {
  let t = (a += 0x6d2b79f5);
  t = Math.imul(t ^ (t >>> 15), t | 1);
  t ^= t + Math.imul(t ^ (t >>> 7), t | 61);
  return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
};

type Shape = StyleTagged & { p: string };
const plans = (own: number, others: number, sty = "high-fantasy"): [Shape, number][] => [
  ...Array.from({ length: own }, (_, i): [Shape, number] => [{ p: `own ${i}`, sty: [sty] }, 1]),
  ...Array.from({ length: others }, (_, i): [Shape, number] => [{ p: `other ${i}` }, 1]),
];
const measured = (list: [Shape, number][], culture: string, era = "MD"): number => {
  const rng = mulberry(7);
  let n = 0;
  for (let i = 0; i < 20000; i++) if (routePlans(list, (s) => s, { era, fantastic: true, culture }, rng).route === "style") n++;
  return n / 20000;
};

test("the shares are in lens.json, and each fantastic world is one style by its era", () => {
  // Brief 8 §44.4 (5D): the four town modules take 30%.
  assert.deepEqual(STYLE_LAYER.share, { default: 0.6, general: 0.85, modules: { streetNames: 0.3, innNames: 0.3, buildingNames: 0.3, monumentNames: 0.3 }, fullShare: ["realistic", "space-opera", "steampunk", "contemporary-fantasy", "dieselpunk", "cyberpunk", "post-apocalyptic"] });
  assert.deepEqual(["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((e) => styleFor(e, true)), ["high-fantasy", "high-fantasy", "high-fantasy", "steampunk", "contemporary-fantasy", "space-opera", "space-opera"]);
  assert.equal(styleFor("MD", false), undefined);
  // Batch 7b: the plain future is science fiction, a style of its own; every earlier plain era still has none.
  assert.deepEqual(["AN", "MD", "EM", "ST", "MO", "NF", "IS"].map((e) => styleFor(e, false)), [undefined, undefined, undefined, undefined, undefined, "realistic", "realistic"]);
  // Batch 7d: a further world is its own style in the eras that have it, and the era's first fantastic style elsewhere.
  assert.deepEqual(["MD", "ST", "MO", "NF", "IS"].map((e) => styleFor(e, "dieselpunk")), ["high-fantasy", "steampunk", "dieselpunk", "space-opera", "space-opera"]);
  assert.deepEqual(["MD", "ST", "MO", "NF", "IS"].map((e) => styleFor(e, "cyberpunk")), ["high-fantasy", "steampunk", "contemporary-fantasy", "cyberpunk", "space-opera"]);
  assert.deepEqual(["MD", "ST", "MO", "NF", "IS"].map((e) => styleFor(e, "post-apocalyptic")), ["high-fantasy", "steampunk", "post-apocalyptic", "post-apocalyptic", "post-apocalyptic"]);
});

test("§2: the style route takes 60%, and 85% with culture General; a thin list takes its fraction", () => {
  assert.ok(Math.abs(measured(plans(4, 6), "french") - 0.6) < 0.015);
  assert.ok(Math.abs(measured(plans(9, 6), "general") - 0.85) < 0.015);
  assert.ok(Math.abs(measured(plans(1, 6), "french") - 0.15) < 0.015);
  assert.ok(Math.abs(measured(plans(2, 6), "french") - 0.3) < 0.015);
  assert.equal(measured(plans(0, 6), "french"), 0, "no style shapes: the culture's patterns fill the share");
  assert.equal(measured(plans(3, 0), "french"), 1, "no other shapes: the style's draw them all");
});

test("the two routes are disjoint, and an engine's own routes lose the style's shapes", () => {
  const where = { era: "MD", fantastic: true, culture: "french" };
  const rng = mulberry(3);
  for (let i = 0; i < 200; i++) {
    const r = rollStyle(plans(4, 4), (s) => s, where, rng);
    assert.ok(r.list.every(([s]) => !!s.sty === (r.route === "style")));
  }
  assert.ok(withoutStyle(plans(4, 4), (s) => s, where).every(([s]) => !s.sty));
});

test("with no style nothing is filtered, weighed or drawn from the stream", () => {
  const list = plans(2, 2);
  const rng = () => assert.fail("a realistic world draws nothing for the style layer") as never;
  const where = { era: "MD", fantastic: false, culture: "french" };
  assert.equal(routePlans(list, (s) => s, where, rng).list, list);
  assert.equal(withoutStyle(list, (s) => s, where), list);
  assert.equal(styleWords(list, where), list);
});

test("§2: the style's words weigh ×3 on the culture route; the style route draws only them where it has three", () => {
  const where = { era: "MD", fantastic: true };
  assert.deepEqual(styleWords(plans(1, 1), where).map(([, w]) => w), [3, 1]);
  assert.deepEqual(styleWords(plans(3, 2), { ...where, route: "style" }).map(([s]) => s.p), ["own 0", "own 1", "own 2"]);
  assert.deepEqual(styleWords(plans(2, 1), { ...where, route: "style" }).map(([, w]) => w), [3, 3, 1]);
});

test("Part C: an entry is drawn only by the styles it names", () => {
  const high = { sty: ["high-fantasy"] };
  assert.ok(styleAllows(high, { era: "MD", fantastic: true }));
  for (const era of ["ST", "MO", "NF", "IS"]) assert.ok(!styleAllows(high, { era, fantastic: true }), era);
  assert.ok(!styleAllows(high, { era: "MD", fantastic: false }));
  assert.ok(!styleAllows({ h: false }, { era: "MD", fantastic: true }));
});

test("Part C: no data entry keeps the old shared `h: true`, and every `sty` names a style of lens.json", () => {
  const known = new Set(LENS_STYLES.map((s) => s.key));
  const bad: string[] = [];
  for (const f of dataFiles().filter((f) => f.endsWith(".json"))) {
    JSON.parse(readFileSync(dataPath(f), "utf8"), (k, v) => {
      if (k === "h" && v === true) bad.push(`${f}: h: true`);
      if (k === "sty" && !(Array.isArray(v) && v.length > 0 && v.every((s) => known.has(s)))) bad.push(`${f}: ${JSON.stringify(v)}`);
      return v;
    });
  }
  assert.deepEqual(bad.slice(0, 10), [], `${bad.length}`);
});

test("Part C: contemporary fantasy and space opera draw no high-fantasy shape", () => {
  const highOnly = new Set<string>();
  for (const kinds of Object.values(WILDS_DATA.shapes)) for (const list of Object.values(kinds)) for (const s of list) if (s.sty?.length === 1 && s.sty[0] === "high-fantasy") highOnly.add(s.p);
  for (const era of ["MO", "IS"] as const) {
    for (let seed = 1; seed <= 10; seed++) {
      const names = generateWildsNames({ module: "mountainNames", culture: "french", era, fantastic: true, count: 20, seed }).names;
      assert.deepEqual(names.filter((n) => highOnly.has(n.shape)).map((n) => n.text), [], `${era} seed ${seed}`);
    }
  }
});

test("§3: every style cell is at target or deferred to its batch; realistic and low fantasy have none", () => {
  const batches = (lensData as unknown as { deferred: { styleCells: Record<string, string> } }).deferred.styleCells;
  assert.ok(!TARGET_STYLES.includes("low-fantasy") && !TARGET_STYLES.includes("realistic"));
  const MAIN_KINDS = (lensData as unknown as { styleMainKinds: Record<string, string[]> }).styleMainKinds;
  for (const m of buildCoverage().modules) {
    assert.deepEqual(Object.keys(m.styles), [...TARGET_STYLES], m.module);
    for (const [style, cell] of Object.entries(m.styles)) {
      if (cell.notOffered) continue;
      const tones = ["grand", "grim", "light", "strange"];
      const short = cell.words < 16 || cell.shapes < 4 || (MAIN_KINDS[m.module] ?? []).some((k) => (cell.kinds?.[k]?.words ?? 0) < 8 || (cell.kinds?.[k]?.shapes ?? 0) < 2) || (tones.some((t) => (m.tones[t] ?? 0) > 0) && tones.some((t) => (cell.tones?.[t] ?? 0) < 4));
      assert.equal(cell.deferred, short ? batches[style] : undefined, `${m.module} ${style}`);
    }
  }
});

test("§3, batch 7a-2: the land and sea modules reach high fantasy's targets with shared entries", () => {
  const done = ["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames", "lands", "farmland", "hillsValleys", "riversInland", "seasLakes", "coastsIslands", "seaCharts", "routeNames", "sacredPlaces"];
  const cells = new Map(buildCoverage().modules.map((m) => [m.module, m.styles["high-fantasy"]]));
  assert.deepEqual(done.filter((m) => cells.get(m)?.deferred), []);
});
