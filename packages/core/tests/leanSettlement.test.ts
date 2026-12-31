// Brief 8 §31.4 and §32.3 (milestone 5C, batch 4, group 3): settlement names lean to their neighbour. By a river a settlement is a ford, a bridge or a mouth; by the coast a haven or a
// sea-town; by a hill a head or a top. Measured as the other modules are (§28.2), for Norman & British (the British grammar: a name fits when its generic is one lens.json lists for the
// extra) and for Celtic (the world templates: a name fits when its template is tagged with the extra), over seeds 1 to 100: with one extra at least 45% of names fit, with two at least
// 60%, and never more than 85% (§33.3). With no extras the names are as they were; the settlement kit passes its extras to every section's module (§32.3).
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateSettlementNames, settlementHooks } from "../src/settlement/names";
import { generateKit } from "../src/settlement/kit";
import { offeredExtras, settlementTemplateFits } from "../src/tableData";
import lens from "../src/data/lens.json";
import { readFileSync } from "node:fs";
import { LEAN_WORDS } from "../../../scripts/tables/tagging/settlementLean.mjs";
import { range } from "./helpers/lean";

const GENERICS = (lens as unknown as { settings: { settlementLean: { generics: Record<string, string[]> } } }).settings.settlementLean.generics;
const SEEDS = range(1, 100);
const ONE = 0.45, TWO = 0.6, CEILING = 0.85;

function lean(culture: string, extras: string[]): number {
  let hits = 0, total = 0;
  for (const seed of SEEDS) {
    let templates: string[] = [];
    settlementHooks.onWorldTemplates = (t) => (templates = t);
    const batch = generateSettlementNames({ setting: "native", size: "any", count: 10, seed, culture, extras });
    batch.names.forEach((n, i) => {
      total++;
      const fits = culture === "britain" ? extras.some((e) => GENERICS[e].includes((n.shape as { genericId?: string } | undefined)?.genericId ?? "")) : extras.some((e) => settlementTemplateFits(templates[i] ?? "").includes(e));
      if (fits) hits++;
    });
  }
  settlementHooks.onWorldTemplates = undefined;
  return hits / total;
}

test("settlement names offer the river, the coast and the hill", () => {
  assert.deepEqual([...offeredExtras("settlement")].sort(), ["coast", "hill", "river"]);
});

test("each world culture's extras templates name their neighbour, and are drawn only while it is chosen", () => {
  const rows = (JSON.parse(readFileSync("packages/core/src/data/tables/shapes.json", "utf8")).shapes as { p: string; setting: Record<string, number>; onlyWith?: string[]; src?: string; c?: string[] }[]).filter((r) => r.src === "world" && r.onlyWith);
  const cultures = new Set(rows.flatMap((r) => r.c ?? []));
  assert.ok(cultures.size >= 36, `${cultures.size} cultures`);
  for (const r of rows) {
    const [extra] = r.onlyWith!;
    assert.equal(r.onlyWith!.length, 1, r.p);
    assert.ok(r.setting[extra] !== undefined, `${r.p}: tagged ${extra}`);
    assert.ok((LEAN_WORDS as Record<string, string[]>)[extra].some((w) => new RegExp(`\\b${w}\\b`).test(r.p)), `${r.p}: a ${extra} word`);
  }
});

test("the lean of settlement names: 45% with one extra, 60% with two, at most 85%", () => {
  const offers = offeredExtras("settlement");
  const misses: string[] = [];
  for (const culture of ["britain", "celtic"]) {
    const check = (extras: string[], need: number) => {
      const got = lean(culture, extras);
      if (got < need || got > CEILING) misses.push(`${culture} by ${extras.join("+")}: ${(got * 100).toFixed(0)}%`);
    };
    for (const e of offers) check([e], ONE);
    for (let i = 0; i < offers.length; i++) check([offers[i], offers[(i + 1) % offers.length]], TWO);
  }
  assert.deepEqual(misses, []);
});

test("with no extras, settlement names are as they were", () => {
  for (const culture of ["britain", "celtic", "german", "japanese"]) {
    const plain = generateSettlementNames({ setting: "native", size: "town", count: 10, seed: 7, culture });
    const cleared = generateSettlementNames({ setting: "native", size: "town", count: 10, seed: 7, culture, extras: [] });
    assert.deepEqual(cleared.names.map((n) => n.text), plain.names.map((n) => n.text), culture);
  }
});

test("a kit by a river leans its town sections to the river", () => {
  // The urban river words (§37.3) and their compounds: a street, square, inn, building or monument by the river names one.
  const RIVER = /\b(Ford|Bridge|Weir|Mill|Quay|Wharf|Ferry|Brook|Stream|Water|Pool|Steps|Strand|Beck|Burn|Bourne)|(ford|weir|brook|stream|water|burn|beck|mill|quay|wharf|pool|ferry)(side|head|foot|end)\b/;
  const share = (extras?: string[]) => {
    const by: Record<string, [number, number]> = {};
    for (const seed of range(1, 30)) {
      const kit = generateKit({ culture: "norman-british", size: "town", seed, ...(extras ? { extras } : {}) });
      for (const s of kit.sections) {
        const b = (by[s.key] ??= [0, 0]);
        for (const e of s.entries) { b[1]++; if (RIVER.test(e.text)) b[0]++; }
      }
    }
    return by;
  };
  const before = share(), after = share(["river"]);
  for (const key of ["streets", "squares", "inns", "buildings", "monuments"]) {
    const [h0, n0] = before[key], [h1, n1] = after[key];
    assert.ok(h1 / n1 >= 0.25 && h1 / n1 >= (2 * h0) / n0, `${key}: ${((100 * h0) / n0).toFixed(0)}% → ${((100 * h1) / n1).toFixed(0)}%`);
  }
});
