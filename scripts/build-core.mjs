// Builds nameforge-core: node scripts/build-core.mjs <outdir>. Two parts, so that a host shows the line-up at once and loads the engines on first use: index.js, and the generators it imports when asked.
// It stops if the package reaches for Obsidian, the screen, the network, storage or code made at run time, or for any package but itself.
import esbuild from "esbuild";
import { tablesAsText } from "./esbuild-tables.mjs";
import { relative, resolve } from "node:path";
import { pathToFileURL } from "node:url";

/** Globals the package may not read. esbuild's `define` replaces only a real use of the global, not a word in a comment, a string or a local name. */
const FORBIDDEN = ["window", "document", "navigator", "self", "fetch", "XMLHttpRequest", "WebSocket", "EventSource", "localStorage", "sessionStorage", "indexedDB", "caches", "eval", "Function", "require", "process", "importScripts"];
const MARK = "__forbidden_";

export async function buildCore({ entry = "src/core/index.ts", outdir, write = true }) {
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

if (process.argv[1] && import.meta.url === pathToFileURL(resolve(process.argv[1])).href) {
  const [outdir, entry] = process.argv.slice(2);
  if (!outdir) throw new Error("Say where to build it: node scripts/build-core.mjs <outdir>");
  try {
    console.log(JSON.stringify(await buildCore({ outdir, ...(entry ? { entry } : {}) }), null, 1));
  } catch (error) {
    console.error(error instanceof Error ? error.message : error);
    process.exitCode = 1;
  }
}
