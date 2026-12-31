// Brief 8 §28.2 (milestone 5C): the lean of every tagged module, as JSON: at kind Any and at the lowest target kind, with one extra and with two, for Norman & British and the second-tier culture.
//   node scripts/checks/run.mjs lean-report [out.json] [from-seed] [to-seed]
import { writeFileSync } from "node:fs";
import { MODULES, SECOND_CULTURE } from "../tables/tagging/evokers.mjs";
import { targetKinds } from "../tables/tagging/share.mjs";
import { offeredExtras } from "../../packages/core/src/tableData";
import { lean, outsideKinds, range } from "../../packages/core/tests/helpers/lean";

const [out, from, to] = [process.argv[2] ?? "/dev/stdout", Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 100)];
const seeds = range(from, to);
const result: Record<string, Record<string, { any1: number; any2: number; kind1: number; kind1Kind: string; kind2: number; kind2Kind: string }>> = {};
const only = process.argv[5] ? process.argv[5].split(",") : undefined;
for (const [module, { setting }] of Object.entries(MODULES)) {
  if (only && !only.includes(module)) continue;
  const offers = offeredExtras(module);
  const kinds = (targetKinds(module) as string[]).filter((k) => !outsideKinds().has(`${module}|${k}`));
  result[module] = {};
  for (const culture of ["norman-british", SECOND_CULTURE]) {
    const one = offers.map((e) => lean({ module, setting, culture, extras: [e], seeds }));
    const two = [offers.slice(0, 2), offers.slice(-2)].map((e) => lean({ module, setting, culture, extras: e, seeds }));
    const k1 = kinds.map((k, i) => ({ k, v: lean({ module, setting, culture, kind: k, extras: [offers[i % offers.length]], seeds }) }));
    const k2 = kinds.map((k, i) => ({ k, v: lean({ module, setting, culture, kind: k, extras: [offers[i % offers.length], offers[(i + 1) % offers.length]], seeds }) }));
    const low = (a: { k: string; v: number }[]) => (a.length === 0 ? { k: "-", v: NaN } : a.reduce((m, x) => (x.v < m.v ? x : m), a[0]));
    result[module][culture] = { any1: Math.min(...one), any2: Math.min(...two), kind1: low(k1).v, kind1Kind: low(k1).k, kind2: low(k2).v, kind2Kind: low(k2).k };
  }
}
writeFileSync(out, JSON.stringify(result, null, 1));
