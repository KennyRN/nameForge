// Brief 8 §27.4 (milestone 5C, batch 1): new shapes for the cells of the target that tagging alone leaves short. Each is "‹evoking word› ‹noun›" or "The ‹evoking word› ‹noun›" for one main kind
// and one neighbouring setting, carries `onlyWith: [neighbour]`, and has no weight unless that neighbour is chosen as an extra, so defaults never change.
// The weights are set so the neighbour's rows hold 25% of the kind's weight (a little over, so the test is never at the edge) for the kind's shared shapes and for Norman & British's.
import { WILD_LANDS, mainKinds, weightsOf } from "./share.mjs";
import { EVOKERS, NOUNS, slotOf } from "./evokers.mjs";

export const TARGET = 0.25;
const MARGIN = 1.05;
const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");

/** The new shapes for batch 1, given the shapes as tagged so far (`config` is the built config.json). */
export function newShapes(rows, neighbours, config, culture = "norman-british") {
  const out = [];
  for (const module of Object.keys(WILD_LANDS)) {
    const main = WILD_LANDS[module];
    for (const kind of mainKinds(module, rows, config)) for (const neighbour of neighbours[main]) {
      const s = weightsOf(module, kind, neighbour, undefined, rows);
      const b = weightsOf(module, kind, neighbour, culture, rows);
      // The new rows join both totals: (fit + n) / (total + n) >= TARGET.
      const need = (w) => Math.max(0, (TARGET * w.total - w.fit) / (1 - TARGET));
      const n = Math.max(need(s), need(b)) * MARGIN;
      if (n === 0) continue;
      const nouns = NOUNS[module][kind].map((x) => (typeof x === "string" ? { n: x } : x));
      // Each noun takes two shapes: bare (two thirds of its share) and with "The" (one third).
      const per = n / nouns.length;
      for (const { n: noun, the } of nouns) {
        const slot = slotOf(neighbour);
        const forms = the ? [[`The ${slot} ${noun}`, 1]] : [[`${slot} ${noun}`, 2 / 3], [`The ${slot} ${noun}`, 1 / 3]];
        for (const [p, share] of forms) {
          out.push({ id: `tagging.${module}.${kind}.${neighbour}.${slug(p)}`, p, feature: [kind], setting: { [main]: 1 }, onlyWith: [neighbour], w: Math.round(per * share * 10 + 0.4999) / 10, f: "ext", src: "own", from: "tagging/batch1" });
        }
      }
    }
  }
  return out;
}

/** The evoking words as word rows, one pool for each neighbour (forest takes the tree slot). */
export function evokerWords() {
  const out = [];
  for (const [setting, { pool, words }] of Object.entries(EVOKERS)) for (const w of words) out.push({ id: `tagging.${pool}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [pool], setting: { [setting]: 1 } });
  return out;
}
