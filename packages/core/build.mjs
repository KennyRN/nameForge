// Builds nameforge-core into dist/, with its type declarations and icons/*.svg: npm run build -w nameforge-core. Another folder and entry can be named, for the code alone: node packages/core/build.mjs <outdir> [entry].
// The code is in two parts, so that a host shows the line-up at once and loads the engines on first use: index.js, and the generators it imports when asked.
// It stops if the package reaches for Obsidian, the screen, the network, storage or code made at run time, or for any package but itself.
import esbuild from "esbuild";
import { tablesAsText } from "../../scripts/esbuild-tables.mjs";
import { spawnSync } from "node:child_process";
import { copyFileSync, existsSync, mkdirSync, readdirSync, readFileSync, rmSync, writeFileSync } from "node:fs";
import { dirname, join, relative, resolve } from "node:path";
import { fileURLToPath, pathToFileURL } from "node:url";

const HERE = dirname(fileURLToPath(import.meta.url));

/** Globals the package may not read. esbuild's `define` replaces only a real use of the global, not a word in a comment, a string or a local name. */
const FORBIDDEN = ["window", "document", "navigator", "self", "fetch", "XMLHttpRequest", "WebSocket", "EventSource", "localStorage", "sessionStorage", "indexedDB", "caches", "eval", "Function", "require", "process", "importScripts"];
const MARK = "__forbidden_";

export async function buildCore({ entry = join(HERE, "src/index.ts"), outdir, write = true }) {
  const result = await esbuild.build({
    entryPoints: { index: entry },
    outdir,
    bundle: true,
    splitting: true,
    format: "esm",
    target: "es2020",
    platform: "neutral",
    plugins: [tablesAsText],
    define: Object.fromEntries(FORBIDDEN.map((name) => [name, `${MARK}${name}`])),
    chunkNames: "[name]-[hash]",
    metafile: true,
    write: false,
    logLevel: "silent",
  });
  const problems = [];
  const outputs = Object.entries(result.metafile.outputs);
  for (const [path, output] of outputs) {
    const text = result.outputFiles.find((f) => relative(process.cwd(), f.path) === relative(process.cwd(), resolve(path))).text;
    for (const name of FORBIDDEN) if (text.includes(`${MARK}${name}`)) problems.push(`${path} uses ${name}`);
    for (const i of output.imports) if (i.external) problems.push(`${path} imports ${i.path}`);
  }
  if (problems.length > 0) throw new Error(`nameforge-core isn't self-contained:\n${problems.join("\n")}`);
  if (write) await esbuild.build({ entryPoints: { index: entry }, outdir, bundle: true, splitting: true, format: "esm", target: "es2020", platform: "neutral", plugins: [tablesAsText], chunkNames: "[name]-[hash]", logLevel: "warning" });
  // What importing the package loads before anything is asked of it.
  const first = outputs.find(([path]) => path.endsWith("index.js"));
  const loaded = new Set();
  const follow = (path) => {
    if (loaded.has(path)) return;
    loaded.add(path);
    for (const i of result.metafile.outputs[path].imports) if (i.kind === "import-statement") follow(i.path);
  };
  follow(first[0]);
  const files = [...loaded].flatMap((p) => Object.keys(result.metafile.outputs[p].inputs));
  return { files, bytes: Object.fromEntries(outputs.map(([p, o]) => [p, o.bytes])), startBytes: [...loaded].reduce((n, p) => n + result.metafile.outputs[p].bytes, 0) };
}

/** The package as it ships: the code, its types, the icons as files, and the licences. */
async function buildPackage() {
  const dist = join(HERE, "dist"), icons = join(HERE, "icons");
  for (const dir of [dist, icons]) rmSync(dir, { recursive: true, force: true });
  const report = await buildCore({ outdir: dist });
  const { status } = spawnSync(process.execPath, [fileURLToPath(new URL("bin/tsc", import.meta.resolve("typescript/package.json"))), "-p", join(HERE, "tsconfig.json")], { stdio: "inherit" });
  if (status !== 0) throw new Error("nameforge-core's types don't compile");
  // tsc leaves relative imports without their extension, which strict hosts refuse.
  for (const file of readdirSync(dist, { recursive: true }).filter((f) => f.endsWith(".d.ts"))) {
    const path = join(dist, file);
    const full = (from) => {
      if (existsSync(join(dirname(path), `${from}.d.ts`))) return `${from}.js`;
      if (existsSync(join(dirname(path), from, "index.d.ts"))) return `${from}/index.js`;
      throw new Error(`${file} needs ${from}, which isn't in the package`);
    };
    writeFileSync(path, readFileSync(path, "utf8").replace(/((?:from |import\()")(\.[^"]*)"/g, (_, before, from) => `${before}${full(from)}"`));
  }
  const { GENERATOR_ICONS } = await import(pathToFileURL(join(dist, "index.js")).href);
  mkdirSync(icons);
  for (const { id, svg } of Object.values(GENERATOR_ICONS)) writeFileSync(join(icons, `${id}.svg`), `${svg}\n`);
  for (const file of ["LICENCE", "LICENCES - Third Party"]) copyFileSync(join(HERE, "../..", file), join(HERE, file));
  return report;
}

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [outdir, entry] = process.argv.slice(2);
  try {
    if (outdir) console.log(JSON.stringify(await buildCore({ outdir, ...(entry ? { entry } : {}) }), null, 1));
    else console.log(`nameforge-core: ${Math.round((await buildPackage()).startBytes / 1000)} KB to start, the generators on first use`);
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
