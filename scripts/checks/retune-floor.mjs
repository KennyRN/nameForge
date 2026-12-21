// Brief 8 §33.3: raises the goal of a cell whose one-extra lean fell under the 45% floor (towards SHAPE_SHARE), from lean-max output.
import { readFileSync, writeFileSync } from "node:fs";
const WEIGHTS = "scripts/tables/tagging/weights.json";
const file = JSON.parse(readFileSync(WEIGHTS, "utf8"));
const goals = file.goals ?? {};
const lean = JSON.parse(readFileSync(process.argv[2], "utf8"));
let n = 0;
for (const [label, v] of Object.entries(lean.all)) {
  const [module, , kind, extras] = label.split("|");
  if (extras.includes("+") || kind === "any" || v >= 0.5) continue;
  const c = `${module}|${kind}|${extras}`;
  const g = goals[c] ?? 0.85;
  goals[c] = Math.min(0.85, Math.round(g * (0.52 / v) * 1000) / 1000); n++;
}
file.goals = goals;
writeFileSync(WEIGHTS, `${JSON.stringify(file, null, 1)}\n`);
console.log(`${n} cells raised`);
