// Runs a TypeScript check in scripts/checks with esbuild, as scripts/run-tests.mjs runs the tests:
//   node scripts/checks/run.mjs pairs --seeds 11-15
//   node scripts/checks/run.mjs sweep
import esbuild from "esbuild";
import { spawnSync } from "node:child_process";
import { mkdtempSync, rmSync } from "node:fs";
import { tmpdir } from "node:os";
import { join, resolve } from "node:path";

const [name, ...rest] = process.argv.slice(2);
if (!name) { console.error("usage: node scripts/checks/run.mjs <pairs|sweep> [args]"); process.exit(2); }
const outdir = mkdtempSync(join(tmpdir(), "nameforge-check-"));
try {
  await esbuild.build({
    entryPoints: [join("scripts", "checks", `${name}.ts`)],
    outfile: join(outdir, `${name}.mjs`),
    bundle: true, platform: "node", format: "esm", logLevel: "warning",
    alias: { obsidian: resolve("tests", "stubs", "obsidian.ts") },
  });
  const { status } = spawnSync(process.execPath, [join(outdir, `${name}.mjs`), ...rest], { stdio: "inherit" });
  process.exitCode = status ?? 1;
} finally {
  rmSync(outdir, { recursive: true, force: true });
}
