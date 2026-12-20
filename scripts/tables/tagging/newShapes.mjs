// Brief 8 §27.4 and §28.5 (milestone 5C): new shapes for the kinds of a module and each neighbouring setting. Each carries `onlyWith: [neighbour]` and has no weight unless that neighbour is chosen
// as an extra, so defaults never change. A cell (module, kind, neighbour) takes four forms in equal parts, so none holds more than half:
//   "‹word› ‹noun›" ("Water Peak"), "‹noun› of the ‹word›" ("Pike of the Falls"), "‹noun› ‹preposition› the ‹word›" ("Gap above the Beck"), "‹compound› ‹noun›" ("Beckhead Pike").
// The nouns are the module's own: the words its present shared shapes put after a slot. The weights give the neighbour's shapes about as much weight as the rest of the kind has, so that with the
// boost and the source route stepping back, most names lean (§28.2).
import { readFileSync } from "node:fs";
import { MODULES, EVOKERS, SKIP_KINDS, WATER_KINDS, WATER_SKIP_NEIGHBOURS, SECOND_CULTURE, slotOf, slotAfterThe, compoundPool } from "./evokers.mjs";
import { kindsOf, targetKinds, weightsOf, firstSetting } from "./share.mjs";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const PREPS = ["above", "over", "beside", "below", "beyond", "by"];
/** The share of the shape route the shapes that fit a chosen extra hold, once the weights are calibrated (scripts/checks/calibrate-tagging.ts): enough for 45% of names with one extra and 60% with two (§28.2). */
export const SHAPE_SHARE = 0.85;
/** The first guess at a cell's weight, before it is calibrated: as much as the rest of the kind. */
export const GAIN = 1.1;
const calibrated = (() => { try { return JSON.parse(readFileSync("scripts/tables/tagging/weights.json", "utf8")).cells; } catch { return {}; } })();
const FORMS = ["bare", "of", "prep", "compound"];

/** A module kind's nouns: the words after a slot in its shared shapes (not region-bound, not an evoking word), the heaviest three. */
export function nounsOf(rows, module, kind) {
  const setting = MODULES[module].setting;
  const evokers = new Set(Object.values(EVOKERS).flatMap((e) => e.words.map((w) => w.toLowerCase())));
  const plain = new Map(), regional = new Map();
  for (const r of rows) {
    if (r.list !== undefined || firstSetting(r) !== setting || r.feature[0] !== kind || r.onlyWith || (r.c && !r.base) || r.bt || r.sty || r.nb) continue;
    const m = /^(?:The )?\{[A-Za-z:@]+\} ([A-Z][a-z]+)$/.exec(r.p);
    if (!m || evokers.has(m[1].toLowerCase())) continue;
    (r.rt ? regional : plain).set(m[1], ((r.rt ? regional : plain).get(m[1]) ?? 0) + (r.w ?? 0));
  }
  const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([n]) => n);
  // A kind with fewer than two plain nouns also takes the heaviest region-bound ones (Haugh, Lea): they are ordinary words of the module's shapes.
  return [...top(plain), ...top(regional).filter((n) => !plain.has(n))].slice(0, plain.size >= 2 ? 3 : Math.max(2, plain.size));
}
/** A noun that is a plural reads with "The" ("The Water Fells"). */
const isPlural = (n) => /s$/.test(n) && !/(ss|us|is)$/.test(n);

/** The new shapes of the given modules, given the shapes as tagged so far (`config` is the built config.json). */
export function newShapes(rows, neighbours, config, modules = Object.keys(MODULES), culture = "norman-british") {
  const out = [];
  for (const module of modules) {
    const main = MODULES[module].setting;
    for (const kind of kindsOf(module, config).map((k) => k.key).filter((k) => !SKIP_KINDS.has(k))) {
      const nouns = nounsOf(rows, module, kind);
      // A kind that only some eras have (Walk: not the ancient) keeps those eras, so the new shapes do not make it live elsewhere.
      const own = rows.filter((r) => r.list === undefined && firstSetting(r) === main && r.feature[0] === kind && !r.onlyWith);
      const eras = own.length > 0 && own.every((r) => r.e) ? [...new Set(own.flatMap((r) => r.e))] : undefined;
      if (nouns.length === 0) continue;
      for (const neighbour of neighbours[main]) {
        if (WATER_KINDS.has(kind) && WATER_SKIP_NEIGHBOURS.has(neighbour)) continue;
        // The rest of the kind's weight while this neighbour is chosen, for the larger of two cultures (Norman & British, and the module's second one).
        const rest = Math.max(...[culture, SECOND_CULTURE].map((c) => { const w = weightsOf(module, kind, neighbour, c, rows); return w.total - w.fit; }));
        const have = Math.max(...[culture, SECOND_CULTURE].map((c) => weightsOf(module, kind, neighbour, c, rows).fit));
        const need = calibrated[`${module}|${kind}|${neighbour}`] ?? Math.max(0, rest * GAIN - have);
        if (need === 0) continue;
        const per = need / (nouns.length * FORMS.length);
        nouns.forEach((noun, i) => {
          const the = isPlural(noun) ? "The " : "";
          const patterns = {
            bare: `${the}${slotOf(neighbour)} ${noun}`,
            of: `${noun} of the ${slotAfterThe(neighbour)}`,
            prep: `${noun} ${PREPS[i % PREPS.length]} the ${slotAfterThe(neighbour)}`,
            compound: `${the}{${compoundPool(neighbour)}} ${noun}`,
          };
          for (const form of FORMS) out.push({ id: `tagging.${module}.${kind}.${neighbour}.${form}.${slug(noun)}`, p: patterns[form], feature: [kind], setting: { [main]: 1 }, onlyWith: [neighbour], w: Math.max(0.1, Math.round(per * 10) / 10), f: "ext", src: "own", from: "tagging/new", ...(eras ? { e: eras } : {}) });
        });
      }
    }
  }
  return out;
}
void targetKinds;

/** The evoking words, and the compounds, as word rows: one pool for each neighbour and one of compounds. */
export function evokerWords() {
  const out = [];
  for (const [setting, { pool, words, compounds }] of Object.entries(EVOKERS)) {
    for (const w of words) out.push({ id: `tagging.${pool}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [pool], setting: { [setting]: 1 } });
    for (const w of compounds) out.push({ id: `tagging.${compoundPool(setting)}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [compoundPool(setting)], setting: { [setting]: 1 } });
  }
  return out;
}
