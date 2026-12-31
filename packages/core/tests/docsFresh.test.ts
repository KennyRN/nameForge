// Single tables brief M0.5: a generator's doc output must match the committed copy. The generators run in a scratch copy of the
// tree (they write beside their own scripts), so this never touches the working files. Fix: run the generator and commit the doc.
import { test } from "node:test";
import assert from "node:assert/strict";
import { cpSync, mkdtempSync, readFileSync, rmSync } from "node:fs";
import { spawnSync } from "node:child_process";
import { tmpdir } from "node:os";
import { join } from "node:path";

const GENERATORS: [string, string][] = [
  ["make-north5a.mjs", "docs/northern-europe-5a.md"],
  ["make-north5b.mjs", "docs/northern-europe-5b.md"],
  ["make-tier6a.mjs", "docs/second-tier-6a.md"],
  ["make-tier6b.mjs", "docs/second-tier-6b.md"],
  ["make-doc-6c.mjs", "docs/second-tier-6c.md"],
  ["make-doc-6d.mjs", "docs/second-tier-6d.md"],
];

test("generated review docs match what their generators write", () => {
  const root = mkdtempSync(join(tmpdir(), "nameforge-docs-"));
  try {
    for (const dir of ["scripts", "packages/core/src", "docs"]) cpSync(join(process.cwd(), dir), join(root, dir), { recursive: true });
    const stale: string[] = [];
    for (const [script, doc] of GENERATORS) {
      const run = spawnSync(process.execPath, [join(root, "scripts", script)], { cwd: root, encoding: "utf8" });
      assert.equal(run.status, 0, `${script}: ${run.stderr}`);
      if (readFileSync(join(root, doc), "utf8") !== readFileSync(join(process.cwd(), doc), "utf8")) stale.push(`${doc} (run scripts/${script})`);
    }
    assert.deepEqual(stale, []);
  } finally {
    rmSync(root, { recursive: true, force: true });
  }
});
