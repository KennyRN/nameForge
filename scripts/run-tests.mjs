// Bundles tests/*.test.ts and packages/core/tests/*.test.ts with esbuild and runs them with Node's built-in test runner.
// `obsidian` resolves to tests/stubs/obsidian.ts, a minimal stand-in.
import esbuild from "esbuild";
import { tablesAsText } from "./esbuild-tables.mjs";
import { spawnSync } from "node:child_process";
import { mkdtempSync, readdirSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { basename, join, resolve } from "node:path";

const testFiles = [...readdirSync("tests").map((file) => join("tests", file)), ...readdirSync("packages/core/tests").map((file) => join("packages", "core", "tests", file))];
const entryPoints = testFiles
  .filter((path) => path.endsWith(".test.ts") && (!process.env.ONLY || basename(path).includes(process.env.ONLY)))
  .map((path) => ({ in: path, out: basename(path).replace(/\.ts$/, "") }));
const outdir = mkdtempSync(join(tmpdir(), "nameforge-tests-"));

try {
  await esbuild.build({
    entryPoints,
    outdir,
    bundle: true,
    plugins: [tablesAsText],
    platform: "node",
    format: "esm",
    alias: { obsidian: resolve("tests", "stubs", "obsidian.ts") },
    outExtension: { ".js": ".mjs" },
    logLevel: "warning",
  });
  const files = readdirSync(outdir).map((file) => join(outdir, file));
  const { status } = spawnSync(process.execPath, ["--test", ...(process.env.REPORTER ? [`--test-reporter=${process.env.REPORTER}`] : []), ...files], { stdio: "inherit" });
  process.exitCode = status ?? 1;
} finally {
  rmSync(outdir, { recursive: true, force: true });
}
