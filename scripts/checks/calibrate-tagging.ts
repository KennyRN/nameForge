// Brief 8 §28 (milestone 5C): sets the total weight of the new shapes of each cell (module, kind, neighbour) from the weights the draw itself sees, so that the shapes fitting the chosen extra hold
// SHAPE_SHARE of the shape route for Norman & British and for the module's second culture. It reads weights, never draws a name from a seed, so no seed is tuned against. Run:
//   npm run check calibrate-tagging      (then npm run tables, and again until it prints nothing to change)
import { buildConfig } from "../tables/config/build.mjs";
import { readFileSync, writeFileSync } from "node:fs";
import { generateAny, withPlanHook } from "../../packages/core/tests/helpers/generate";
import { MODULES, SECOND_CULTURE, SKIP_KINDS, POLITICAL_KINDS, WATER_KINDS, WATER_SKIP_NEIGHBOURS } from "../tables/tagging/evokers.mjs";
import { inModule, kindOfRow, kindsOf, kindsOfRow, targetKinds } from "../tables/tagging/share.mjs";
import { SHAPE_SHARE } from "../tables/tagging/newShapes.mjs";

const load = (n: string) => JSON.parse(readFileSync(`packages/core/src/data/tables/${n}.json`, "utf8"));
const shapes = load("shapes").shapes as { p: string; kind?: string; feature: string[]; setting: Record<string, number>; onlyWith?: string[]; w: number; list?: number; c?: string[] }[];
const tags = load("tags") as { neighbours: Record<string, string[]> };
const config = buildConfig();
const weightsFile = "scripts/tables/tagging/weights.json";
const file = (() => { try { return JSON.parse(readFileSync(weightsFile, "utf8")); } catch { return {}; } })();
const current: Record<string, number> = file.cells ?? {};
/** §33.3: the goal of a cell the 85% ceiling lowered (set by retune-ceiling); every other cell has SHAPE_SHARE. */
const goals: Record<string, number> = file.goals ?? {};

const first = (r: { setting: Record<string, number> }) => Object.keys(r.setting)[0];
const next: Record<string, number> = {};
let changed = 0;
const unreachable: string[] = [];
const only = process.argv[2];
for (const [module, { setting }] of Object.entries(MODULES)) {
  if (only && only !== module) continue;
  for (const kind of (kindsOf(module, config) as { key: string }[]).map((k) => k.key)) {
    if (SKIP_KINDS.has(kind) || (POLITICAL_KINDS as Record<string, Set<string>>)[module]?.has(kind)) continue;
    for (const neighbour of tags.neighbours[setting]) {
      if (MODULES[module as keyof typeof MODULES].file !== "waters" && WATER_KINDS.has(kind) && WATER_SKIP_NEIGHBOURS.has(neighbour)) continue;
      const mine = shapes.filter((r) => inModule(r, module) && kindOfRow(r, module) === kind && r.onlyWith?.includes(neighbour));
      if (mine.length === 0) continue;
      // A sacred cell has rows for three groups of cultures (§34.2): a culture reads the rows that admit it, so the cell's weight is the most any one culture gets.
      const admits = (r: { c?: string[] }, culture: string) => { const pos = (r.c ?? []).filter((x) => !x.startsWith("!")); return (pos.length === 0 || pos.includes(culture)) && !(r.c ?? []).includes(`!${culture}`); };
      const lists = (MODULES[module as keyof typeof MODULES] as { insert?: Record<string, string[]> }).insert?.[kind]?.length ?? 1;
      const rawNew = (MODULES[module as keyof typeof MODULES] as { holy?: boolean }).holy ? Math.max(...["norman-british", SECOND_CULTURE].map((c) => mine.filter((r) => admits(r as never, c)).reduce((a, r) => a + r.w, 0))) : mine.filter((r) => !(r as { id?: string }).id?.endsWith(".nonchristian")).reduce((a, r) => a + r.w, 0) / lists; // §41: a faith cell's two rows (Christian, other) are one culture's draw
      const newPatterns = new Set(mine.map((r) => `${kind}|${r.p}`));
      const oldFit = new Set(shapes.filter((r) => inModule(r, module) && kindsOfRow(r as never, module).includes(kind) && !r.onlyWith && r.setting[neighbour] !== undefined).map((r) => `${kind}|${r.p}`));
      let scale = 0;
      for (const culture of ["norman-british", SECOND_CULTURE]) {
        let seen: [string, number, boolean, boolean][] | undefined;
        // A kind with a borrowed source may draw from the source first: the weights are read from the first draw that reaches the shapes (the weights do not depend on the seed).
        for (let seed = 1; seed <= 200 && !seen; seed++) withPlanHook((plans) => { seen ??= plans; }, () => generateAny({ module, culture, era: "MD", where: "home", people: "placeholders", count: 1, seed, kind, extras: [neighbour], ...((MODULES[module as keyof typeof MODULES] as { calibrate?: Record<string, object> }).calibrate?.[kind] ?? {}) }));
        if (!seen) continue;
        // The weights as the draw holds them: signature shapes are kept at a fixed share of the plain ones, so they grow with the new shapes. fitNew, fitOld, rest are the plain shapes; sig is the signature
        // shapes (sigFit of which fit); reg the region-bound ones, which keep their own weight on top.
        let fitNew = 0, fitOld = 0, rest = 0, sig = 0, sigFit = 0, reg = 0;
        for (const [key, w, isSig, isReg] of seen) {
          if (isSig) { sig += w; if (oldFit.has(key)) sigFit += w; } else if (isReg) reg += w; else if (newPatterns.has(key)) fitNew += w; else if (oldFit.has(key)) fitOld += w; else rest += w;
        }
        if (fitNew === 0) continue;
        const p0 = fitNew + fitOld + rest;
        const ratio = p0 > 0 ? sig / p0 : 0;
        const phi = sig > 0 ? sigFit / sig : 0;
        // The share of the whole shape route that fits, for a new weight x in place of fitNew.
        const share = (x: number) => { const p = x + fitOld + rest; const sg = ratio * p; return (x + fitOld + phi * sg) / (p + sg + reg); };
        let lo = 0, hi = fitNew * 1e6 + rest * 1e3;
        // A cell whose signature shapes cap the share (they hold a fixed part of the draws and cannot lean) is set to 97% of the most it can reach, and listed.
        const cap = share(hi);
        const goal = Math.min(goals[`${module}|${kind}|${neighbour}`] ?? SHAPE_SHARE, cap * 0.97);
        if (goal < (goals[`${module}|${kind}|${neighbour}`] ?? SHAPE_SHARE)) unreachable.push(`${module}|${kind}|${neighbour}|${culture}: at most ${(cap * 100).toFixed(0)}%`);
        for (let i = 0; i < 80; i++) { const mid = (lo + hi) / 2; if (share(mid) < goal) lo = mid; else hi = mid; }
        scale = Math.max(scale, hi / fitNew);
      }
      const total = Math.max(0.1 * mine.length, Math.round(rawNew * scale * 10) / 10);
      next[`${module}|${kind}|${neighbour}`] = total;
      const before = current[`${module}|${kind}|${neighbour}`] ?? rawNew;
      if (Math.abs(total - before) > 0.02 * before) changed++;
    }
  }
}
void targetKinds;
if (!only) writeFileSync(weightsFile, `${JSON.stringify({ $comment: "Brief 8 §28 (M5C). Written by npm run check calibrate-tagging: the total weight of the new shapes of each module|kind|neighbour. Do not edit by hand.", cells: next, ...(Object.keys(goals).length ? { goals } : {}) }, null, 1)}\n`);
console.log(`${Object.keys(next).length} cells, ${changed} changed by more than 2%, ${unreachable.length} not reachable`);
for (const u of unreachable.slice(0, 12)) console.log("  ", u);
