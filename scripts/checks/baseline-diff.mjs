// Read-only diff of baseline fixtures between a git ref and the working tree, grouped by culture and module.
//   node scripts/checks/baseline-diff.mjs [--against HEAD] [--show 3] [fixture.json ...]
// With no files, every packages/core/tests/fixtures/*.json that differs from the ref. Never writes a file. Run it before re-recording,
// and read every culture listed: cultures outside the job should not appear.
import { execFileSync } from "node:child_process";
import { readFileSync, readdirSync } from "node:fs";
import { join } from "node:path";

const args = process.argv.slice(2);
const flag = (name, fallback) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args.splice(i, 2)[1] : fallback; };
const ref = flag("against", "HEAD");
const show = Number(flag("show", "3"));
const lens = JSON.parse(readFileSync("packages/core/src/data/lens.json", "utf8"));
const cultureKeys = new Set(["general", "other"]);
for (const c of lens.cultures) { cultureKeys.add(c.key); for (const k of c.keys ?? []) cultureKeys.add(k); }
for (const k of Object.keys(lens.legacy ?? {})) cultureKeys.add(k);
for (const k of Object.keys(lens.mappings ?? {})) cultureKeys.add(k);

const files = args.length ? args : readdirSync("packages/core/tests/fixtures").filter((f) => f.endsWith(".json")).map((f) => join("packages/core/tests/fixtures", f));
const entries = (data, prefix = "") => {
  // Flattens a fixture to key → JSON string, one level deep (fixtures are maps of state keys to name lists).
  if (Array.isArray(data) || typeof data !== "object" || data === null) return { [prefix || "(root)"]: JSON.stringify(data) };
  const out = {};
  for (const [k, v] of Object.entries(data)) out[prefix ? `${prefix} ${k}` : k] = JSON.stringify(v);
  return out;
};
const cultureOf = (key) => key.split(/[\s|:/.,]+/).find((t) => cultureKeys.has(t)) ?? "(no culture in key)";
const moduleOf = (key) => key.split(/[\s|:/,]+/)[0];

let total = 0;
for (const file of files) {
  let before;
  try { before = JSON.parse(execFileSync("git", ["show", `${ref}:${file}`], { encoding: "utf8", maxBuffer: 1 << 30 })); } catch { console.log(`${file}: new (not in ${ref})`); continue; }
  const after = JSON.parse(readFileSync(file, "utf8"));
  const a = entries(before), b = entries(after);
  const changed = [...new Set([...Object.keys(a), ...Object.keys(b)])].filter((k) => a[k] !== b[k]);
  if (!changed.length) continue;
  total += changed.length;
  const byCulture = {}, byModule = {};
  for (const k of changed) { const c = cultureOf(k); (byCulture[c] ??= []).push(k); byModule[moduleOf(k)] = (byModule[moduleOf(k)] ?? 0) + 1; }
  console.log(`\n${file}: ${changed.length} changed`);
  console.log(`  cultures: ${Object.entries(byCulture).sort((p, q) => q[1].length - p[1].length).map(([c, ks]) => `${c} ${ks.length}`).join(", ")}`);
  console.log(`  modules: ${Object.entries(byModule).sort((p, q) => q[1] - p[1]).map(([m, n]) => `${m} ${n}`).join(", ")}`);
  for (const [c, ks] of Object.entries(byCulture)) for (const k of ks.slice(0, show)) {
    const was = JSON.parse(a[k] ?? "null"), now = JSON.parse(b[k] ?? "null");
    if (Array.isArray(was) && Array.isArray(now)) {
      const gone = was.filter((x) => !now.includes(x)), came = now.filter((x) => !was.includes(x));
      console.log(`    [${c}] ${k}\n      - ${JSON.stringify(gone).slice(0, 300)}\n      + ${JSON.stringify(came).slice(0, 300)}`);
    } else console.log(`    [${c}] ${k}\n      - ${String(a[k]).slice(0, 200)}\n      + ${String(b[k]).slice(0, 200)}`);
  }
}
console.log(`\n${total} changed entries against ${ref}`);
