// Prints ten names of a module at one seed: node scripts/checks/run.mjs sample <module> <culture> <seed> <extra,extra>
import { generateAny } from "../../tests/helpers/generate";
const [module, culture, seed, extras] = [process.argv[2], process.argv[3], Number(process.argv[4] ?? 3), (process.argv[5] ?? "").split(",").filter(Boolean)];
const b = generateAny({ module, culture, era: "MD", where: "home", people: "real", count: 10, seed, extras } as never);
console.log((b.names as { name?: string; text?: string }[]).map((n) => n.name ?? n.text ?? JSON.stringify(n)).join("; "));
