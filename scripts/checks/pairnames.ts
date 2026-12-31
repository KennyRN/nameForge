import { generateAny } from "../../packages/core/tests/helpers/generate";
const [module, a, b, extra] = process.argv.slice(2);
const cnt: Record<string, number> = {};
for (let seed = 301; seed <= 340; seed++) {
  const g = (c: string) => (generateAny({ module, culture: c, era: "MD", where: "home", people: "real", count: 10, seed, kind: "squares", extras: extra ? [extra] : [] } as never).names as { text: string; shape: string }[]);
  const A = g(a), B = new Set(g(b).map((n) => n.text));
  for (const n of A) if (B.has(n.text)) cnt[`${n.text}  <${n.shape}>`] = (cnt[`${n.text}  <${n.shape}>`] ?? 0) + 1;
}
console.log(Object.entries(cnt).sort((x, y) => y[1] - x[1]).slice(0, 25).map(([k, v]) => `${v} ${k}`).join("\n"));
