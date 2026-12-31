// Brief 8 §29.6: the overlap between cultures with no extras, one extra and two, for the tagged modules: the range across pairs and the highest pair.
//   node scripts/checks/run.mjs overlap-report [modules,comma] [from] [to]
import { MODULES } from "../tables/tagging/evokers.mjs";
import { offeredExtras } from "../../packages/core/src/tableData";
import { overlapsWith } from "../../packages/core/tests/helpers/overlapExtras";

const mods = (process.argv[2] ? process.argv[2].split(",") : Object.keys(MODULES));
const [from, to] = [Number(process.argv[3] ?? 1), Number(process.argv[4] ?? 100)];
const seeds = Array.from({ length: to - from + 1 }, (_, i) => from + i);
for (const module of mods) {
  const offers = offeredExtras(module);
  const states: [string, string[]][] = [["none", []], [`by ${offers[0]}`, [offers[0]]], [`by two`, [offers[0], offers.includes("river") && offers[0] !== "river" ? "river" : offers[1]]]];
  for (const [label, extras] of states) {
    const pairs = overlapsWith(module, extras, seeds);
    const all = pairs.filter((p) => !p.sibling), sib = pairs.filter((p) => p.sibling);
    const os = all.map((p) => p.overlap);
    const top = all.reduce((m, p) => (p.overlap > m.overlap ? p : m), all[0]);
    const topSib = sib.reduce((m, p) => (p.overlap > m.overlap ? p : m), sib[0]);
    console.log(`${module.padEnd(14)} ${label.padEnd(22)} non-sibling ${Math.min(...os)}-${Math.max(...os)}% highest ${top.a}/${top.b} ${top.overlap}%; sibling highest ${topSib ? `${topSib.a}/${topSib.b} ${topSib.overlap}%` : "-"}`);
  }
}
