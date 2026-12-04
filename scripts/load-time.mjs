// Single tables brief §17.4: cold load of the built plugin. Requires main.js with an Obsidian stub, in a fresh process, five times, and reports the median
// time and the heap. Usage: node scripts/load-time.mjs [path/to/main.js] [--runs 5]. The Obsidian stub gives every name the plugin imports an empty function, which a class may extend.
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync, statSync, writeFileSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const args = process.argv.slice(2);
const runsAt = args.indexOf("--runs");
const runs = runsAt >= 0 ? Number(args.splice(runsAt, 2)[1]) : 5;
const main = resolve(args[0] ?? "main.js");
const dir = mkdtempSync(join(tmpdir(), "nameforge-load-"));
try {
  const stub = join(dir, "obsidian.cjs");
  writeFileSync(stub, `const made = {};
module.exports = new Proxy({ __esModule: true }, { get: (t, k) => (k in t ? t[k] : typeof k === "symbol" ? undefined : (made[k] ??= Object.defineProperty(function () {}, "name", { value: String(k) }))) });`);
  const child = `
    const Module = require("node:module");
    const orig = Module._resolveFilename;
    Module._resolveFilename = function (request, ...rest) { return request === "obsidian" ? ${JSON.stringify(stub)} : orig.call(this, request, ...rest); };
    const t0 = process.hrtime.bigint();
    require(${JSON.stringify(main)});
    const ms = Number(process.hrtime.bigint() - t0) / 1e6;
    global.gc && global.gc();
    console.log(JSON.stringify({ ms, heapMB: process.memoryUsage().heapUsed / 1048576 }));`;
  const results = [];
  for (let i = 0; i < runs; i++) {
    const r = spawnSync(process.execPath, ["--expose-gc", "-e", child], { encoding: "utf8" });
    if (r.status !== 0) throw new Error(`load failed: ${r.stderr.slice(0, 400)}`);
    results.push(JSON.parse(r.stdout.trim().split("\n").pop()));
  }
  const median = (xs) => [...xs].sort((a, b) => a - b)[Math.floor(xs.length / 2)];
  const out = { main: main.replace(process.cwd() + "/", ""), bytes: statSync(main).size, runs, loadMs: Math.round(median(results.map((r) => r.ms))), heapMB: Math.round(median(results.map((r) => r.heapMB))) };
  console.log(JSON.stringify(out));
} finally {
  rmSync(dir, { recursive: true, force: true });
}
