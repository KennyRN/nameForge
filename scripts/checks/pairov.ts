import { overlapsWith } from "../../packages/core/tests/helpers/overlapExtras";
const [module, a, b, from, to, ...ex] = process.argv.slice(2);
const seeds = Array.from({ length: Number(to) - Number(from) + 1 }, (_, i) => Number(from) + i);
const p = overlapsWith(module, ex.filter(Boolean), seeds, process.env.KIND).find((x) => (x.a === a && x.b === b) || (x.a === b && x.b === a));
console.log(module, a, b, ex.join("+") || "none", p?.overlap);
