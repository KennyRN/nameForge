// Brief 8 §33.3: lowers the goal of the cells behind every lean over the ceiling (85%), in proportion, to aim at 80%. Reads the output of lean-max; run calibrate-tagging and npm run tables after.
//   node scripts/checks/retune-ceiling.mjs /tmp/leanmax.json [threshold, default 0.85; §40: 0.84 for a cell that lands at the ceiling]
import { readFileSync, writeFileSync } from "node:fs";
const WEIGHTS = "scripts/tables/tagging/weights.json";
const file = JSON.parse(readFileSync(WEIGHTS, "utf8"));
const goals = file.goals ?? {};
const lean = JSON.parse(readFileSync(process.argv[2], "utf8"));
const cells = Object.keys(file.cells);
const lowered = new Set();
for (const [label, v] of Object.entries(lean.all)) {
  if (v <= Number(process.argv[3] ?? 0.85)) continue;
  const [module, , kind, extras] = label.split("|");
  const keys = extras.split("+").flatMap((e) => cells.filter((c) => { const [m, k, n] = c.split("|"); return m === module && n === e && (kind === "any" || k === kind); }));
  for (const c of keys) { const g = goals[c] ?? 0.85; goals[c] = Math.max(0.6, Math.round(Math.min(g, g * Math.sqrt(0.8 / v)) * 1000) / 1000); lowered.add(c); }
}
file.goals = goals;
writeFileSync(WEIGHTS, `${JSON.stringify(file, null, 1)}\n`);
console.log(`${lowered.size} cells lowered`);
