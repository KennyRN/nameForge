// Every-pair distinctness check, run on any seeds (not only the test's). For self-checks before a report:
//   npx tsx scripts/checks/pairs.ts --seeds 21-50 [--limit 30] [--sibling 25] [--modules innNames,streetNames]
// §24.6: the default is 30 fresh seeds (21-50). The overlap of a cell is pooled over the seeds (the mean, as batches are the same size); a cell counts only if it is over its limit on that mean.
// Prints each module and culture pair over its limit (siblings from lens.json at the sibling limit), largest first, then a count by module.
import { measureStates, overlap } from "../../packages/core/tests/helpers/probeStates";
import lens from "../../packages/core/src/data/lens.json";

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const range = (text: string) => text.split(",").flatMap((part) => { const [a, b] = part.split("-").map(Number); return b ? Array.from({ length: b - a + 1 }, (_, i) => a + i) : [a]; });

const d: any = (lens as any).distinctness;
const seeds = range(arg("seeds", "21-50"));
const limit = Number(arg("limit", String(d.pairLimit ?? d.generalLimit ?? 30)));
const siblingLimit = Number(arg("sibling", String(d.siblingLimit ?? 25)));
const only = arg("modules", "");
const cultures: string[] = Array.from(new Set([...d.general, "general"]));
const sibling = new Set((d.siblings as string[][]).map(([a, b]) => [a, b].sort().join("/")));

const m = measureStates(cultures, seeds, d.excludedModules, "default");
const hits: [number, number, string][] = [];
for (const mod of Object.keys(m.names)) {
  if (only && !only.split(",").includes(mod)) continue;
  for (let i = 0; i < cultures.length; i++) for (let j = i + 1; j < cultures.length; j++) {
    const a = cultures[i], b = cultures[j];
    const o = Math.max(overlap(m, mod, a, b, seeds) ?? -1, overlap(m, mod, b, a, seeds) ?? -1);
    const cap = sibling.has([a, b].sort().join("/")) ? siblingLimit : limit;
    if (o > cap) hits.push([o, cap, `${mod} ${a}/${b}`]);
  }
}
hits.sort((p, q) => q[0] - p[0]);
console.log(`mean over seeds ${seeds[0]}-${seeds[seeds.length - 1]} (${seeds.length}); ${cultures.length} cultures; ${hits.length} cells over their limit`);
for (const [o, cap, s] of hits) console.log(`${o}% (limit ${cap}%) ${s}`);
const byModule: Record<string, number> = {};
for (const [, , s] of hits) byModule[s.split(" ")[0]] = (byModule[s.split(" ")[0]] ?? 0) + 1;
if (hits.length) console.log("by module:", JSON.stringify(byModule));
process.exitCode = hits.length ? 1 : 0;
