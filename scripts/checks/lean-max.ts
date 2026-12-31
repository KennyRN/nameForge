// Brief 8 §33.3: the highest lean of each cell (module, culture, kind or Any, one extra or two), to find the cells over the 85% ceiling.
//   node scripts/checks/run.mjs lean-max [out.json] [from-seed] [to-seed] [modules]
import { writeFileSync } from "node:fs";
import { MODULES, SECOND_CULTURE, WATER_KINDS } from "../tables/tagging/evokers.mjs";
import { targetKinds } from "../tables/tagging/share.mjs";
import { offeredExtras } from "../../packages/core/src/tableData";
import { lean, outsideKinds, range } from "../../packages/core/tests/helpers/lean";

const [out, from, to] = [process.argv[2] ?? "/dev/stdout", Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 100)];
const seeds = range(from, to);
const only = process.argv[5] ? process.argv[5].split(",") : undefined;
const over: string[] = [];
const all: Record<string, number> = {};
for (const [module, { setting }] of Object.entries(MODULES)) {
  if (only && !only.includes(module)) continue;
  const offers = offeredExtras(module);
  const kinds = (targetKinds(module) as string[]).filter((k) => !outsideKinds().has(`${module}|${k}`));
  for (const culture of ["norman-british", SECOND_CULTURE]) {
    const note = (label: string, v: number) => { all[`${module}|${culture}|${label}`] = v; if (v > 0.85 && !(label.split("|")[0] !== "any" && WATER_KINDS.has(label.split("|")[0]) && label.includes("river"))) over.push(`${module}|${culture}|${label}: ${(v * 100).toFixed(0)}%`); };
    for (const e of offers) note(`any|${e}`, lean({ module, setting, culture, extras: [e], seeds }));
    for (const e of [offers.slice(0, 2), offers.slice(-2)]) note(`any|${e.join("+")}`, lean({ module, setting, culture, extras: e, seeds }));
    kinds.forEach((k, i) => {
      note(`${k}|${offers[i % offers.length]}`, lean({ module, setting, culture, kind: k, extras: [offers[i % offers.length]], seeds }));
      note(`${k}|${offers[i % offers.length]}+${offers[(i + 1) % offers.length]}`, lean({ module, setting, culture, kind: k, extras: [offers[i % offers.length], offers[(i + 1) % offers.length]], seeds }));
    });
  }
}
writeFileSync(out, JSON.stringify({ over, all }, null, 1));
console.log(over.join("\n") || "none over 85%");
