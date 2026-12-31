// Prints ten names of a module at one seed: node scripts/checks/run.mjs sample <module> <culture> <seed> <extra,extra> [kind]
import { generateAny } from "../../packages/core/tests/helpers/generate";
const kind = process.argv[6];
const [module, culture, seed, extras] = [process.argv[2], process.argv[3], Number(process.argv[4] ?? 3), (process.argv[5] ?? "").split(",").filter(Boolean)];
const b = generateAny({ module, culture, era: "MD", where: "home", people: "real", count: 10, seed, extras, ...(kind ? { kind } : {}) } as never);
console.log((b.names as { name?: string; text?: string }[]).map((n) => n.name ?? n.text ?? JSON.stringify(n)).join("; "));
