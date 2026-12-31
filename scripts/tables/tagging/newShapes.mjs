// Brief 8 §27.4 and §28.5 (milestone 5C): new shapes for the kinds of a module and each neighbouring setting. Each carries `onlyWith: [neighbour]` and has no weight unless that neighbour is chosen
// as an extra, so defaults never change. A cell (module, kind, neighbour) takes four forms in equal parts, so none holds more than half:
//   "‹word› ‹noun›" ("Water Peak"), "‹noun› of the ‹word›" ("Pike of the Falls"), "‹noun› ‹preposition› the ‹word›" ("Gap above the Beck"), "‹compound› ‹noun›" ("Beckhead Pike").
// The nouns are the module's own: the words its present shared shapes put after a slot. The weights give the neighbour's shapes about as much weight as the rest of the kind has, so that with the
// boost and the source route stepping back, most names lean (§28.2).
import { readFileSync } from "node:fs";
import { URBAN_NEAR, URBAN_HILL_POOL, URBAN_HILL_AWAY, URBAN_RIVER_HEIGHT_POOL, HEIGHT_WORDS, URBAN_RIVER_POOL, URBAN_RIVER_COMPOUNDS, URBAN_RIVER_WORDS, URBAN_RIVER_COMPOUND_WORDS, urbanRiverCultures } from "./urbanRiver.mjs";
import { MODULES, BRITISH_GROUP, EVOKERS, POLITICAL_KINDS, dialectCultures, dialectExclusions, allCultures, SKIP_KINDS, WATER_KINDS, WATER_SKIP_NEIGHBOURS, SECOND_CULTURE, slotOf, slotAfterThe, compoundPool } from "./evokers.mjs";
import { kindsOf, targetKinds, weightsOf, firstSetting, inModule, kindOfRow, isShared, listNames } from "./share.mjs";

const slug = (s) => s.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "");
const PREPS = ["above", "over", "beside", "below", "beyond", "by"];
/** The share of the shape route the shapes that fit a chosen extra hold, once the weights are calibrated (scripts/checks/calibrate-tagging.ts): enough for 45% of names with one extra and 60% with two (§28.2). */
export const SHAPE_SHARE = 0.85;
/** The first guess at a cell's weight, before it is calibrated: as much as the rest of the kind. */
export const GAIN = 1.1;
const calibrated = (() => { try { return JSON.parse(readFileSync("scripts/tables/tagging/weights.json", "utf8")).cells; } catch { return {}; } })();
// §33.2 and §34.2: a sacred place's new shapes each carry a sacred word, spread so none holds more than a quarter of a culture's 40 (Shrine at most 10, Hallowed and Blessed 8 for the British group),
// Shrine leaning to the East Asian cultures and Hallowed and Blessed to the British group by weight. A cell has five slots (adjective, noun, adjective, adjective, noun); the words go round in the patterns below.
const HOLY_GROUPS = [
  { name: "east", c: ["chinese", "japanese", "korean"], adj: ["Holy", "Sacred", "Blessed", "Hallowed"], noun: ["Shrine", "Shrine", "Sanctuary", "Shrine", "Sanctuary", "Shrine", "Shrine", "Sanctuary"], prefer: ["Shrine"] },
  { name: "british", c: BRITISH_GROUP, adj: ["Hallowed", "Blessed", "Holy", "Hallowed", "Blessed", "Sacred"], noun: ["Shrine", "Sanctuary"], prefer: ["Hallowed", "Blessed"] },
  { name: "other", c: undefined, adj: ["Sacred", "Holy", "Hallowed", "Blessed"], noun: ["Sanctuary", "Shrine"], prefer: [] },
];
const PREFERRED = 2;
const FORMS = ["bare", "of", "prep", "compound"];

/** A module kind's nouns: the words after a slot in its shared shapes (not region-bound, not an evoking word), the heaviest three. */
export function nounsOf(rows, module, kind) {
  const setting = MODULES[module].setting;
  const plain = new Map(), regional = new Map();
  for (const r of rows) {
    if (!inModule(r, module) || kindOfRow(r, module) !== kind || r.onlyWith || !isShared(r) || r.bt || r.sty || r.nb) continue;
    const m = /^(?:The )?\{[A-Za-z:@]+\} ([A-Z][a-z]+)$/.exec(r.p);
    if (!m) continue;
    (r.rt ? regional : plain).set(m[1], ((r.rt ? regional : plain).get(m[1]) ?? 0) + (r.w ?? 0));
  }
  const top = (m) => [...m.entries()].sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0])).map(([n]) => n);
  // A kind with fewer than two plain nouns also takes the heaviest region-bound ones (Haugh, Lea): they are ordinary words of the module's shapes.
  return [...top(plain), ...top(regional).filter((n) => !plain.has(n))].slice(0, plain.size >= 2 ? 3 : Math.max(2, plain.size));
}
/** A kind's own generic pool (§29.3): the per-culture noun pool (`nMountainPeak`) its shared and cultural shapes use most, so a new shape takes the culture's own Hause, Bealach or Skarth. The shared
 *  land pools (nLandB to nLandDOld) hold names of things, not the kind's generic, and are left out. */
let poolCulturesCache;
/** The cultures a pool has words for (a word with no `c` is every culture's), by pool. */
function poolCultures() {
  if (poolCulturesCache) return poolCulturesCache;
  const out = {};
  for (const w of JSON.parse(readFileSync("packages/core/src/data/tables/words.json", "utf8")).words) for (const p of w.pool ?? []) if (/^n[A-Z]/.test(p)) { const set = (out[p] ??= new Set()); for (const c of w.c?.length ? w.c : ["*"]) set.add(c); };
  return (poolCulturesCache = out);
}
/** A pool serves a kind when the two cultures the lean is measured for (and every culture without its own) have words in it; a pool without them is no pool for the kind, and its shapes would be dead. */
const served = (pool) => { const c = poolCultures()[pool]; return !!c && (c.has("*") || [SECOND_CULTURE, "norman-british"].every((x) => c.has(x))); };
export function poolOf(rows, module, kind) {
  const setting = MODULES[module].setting;
  const sum = new Map();
  for (const r of rows) {
    if (!inModule(r, module) || kindOfRow(r, module) !== kind || r.onlyWith) continue;
    for (const m of r.p.matchAll(/\{(n[A-Z][A-Za-z]*)(?::[a-z]+)?\}/g)) if (!/^nLand[A-D]/.test(m[1]) && !/^nb/.test(m[1])) sum.set(m[1], (sum.get(m[1]) ?? 0) + (r.w ?? 0));
  }
  return [...sum.entries()].filter(([p]) => served(p)).sort((a, b) => b[1] - a[1] || a[0].localeCompare(b[0]))[0]?.[0];
}
/** A noun that is a plural reads with "The" ("The Water Fells"). */
const isPlural = (n) => /s$/.test(n) && !/(ss|us|is)$/.test(n);

/** §37.3: the urban modules' river shapes draw standing features, not the motion words of the wilds and waters. */
const URBAN_MODULES = new Set(["streetNames", "innNames", "buildingNames", "monumentNames"]);
const urbanRiver = (module, neighbour) => neighbour === "river" && URBAN_MODULES.has(module);
/** §41: and their hill shapes draw the hill words without the ones a town reads otherwise (Bank, Law). */
const urbanHill = (module, neighbour) => neighbour === "hill" && URBAN_MODULES.has(module);

/** The new shapes of the given modules, given the shapes as tagged so far (`config` is the module settings, from config/build.mjs). */
export function newShapes(rows, neighbours, config, modules = Object.keys(MODULES), culture = "norman-british") {
  const out = [];
  for (const module of modules) {
    const main = MODULES[module].setting;
    for (const kind of kindsOf(module, config).map((k) => k.key).filter((k) => !SKIP_KINDS.has(k) && !POLITICAL_KINDS[module]?.has(k))) {
      const pool = (typeof MODULES[module].pool === "object" ? MODULES[module].pool[kind] : MODULES[module].pool) ?? poolOf(rows, module, kind);
      const kindIndex = [...kind].reduce((a, c) => a + c.charCodeAt(0), 0);
      const allNouns = pool ? [`{${pool}}`] : nounsOf(rows, module, kind);
      // A kind that only some eras have (Walk: not the ancient) keeps those eras, so the new shapes do not make it live elsewhere.
      const own = rows.filter((r) => inModule(r, module) && kindOfRow(r, module) === kind && !r.onlyWith);
      const eras = own.length > 0 && own.every((r) => r.e) ? [...new Set(own.flatMap((r) => r.e))] : undefined;
      if (allNouns.length === 0) continue;
      for (const neighbour of neighbours[main]) {
        // A noun the neighbour's own pool holds would read twice ("Bog Bog"): the neighbour's cell leaves it out.
        const used = new Set([...EVOKERS[neighbour].words, ...EVOKERS[neighbour].compounds].map((w) => w.toLowerCase()));
        const nouns = allNouns.filter((n) => pool || !used.has(n.toLowerCase()));
        if (nouns.length === 0) continue;
        if (MODULES[module].file !== "waters" && WATER_KINDS.has(kind) && WATER_SKIP_NEIGHBOURS.has(neighbour)) continue;
        // The rest of the kind's weight while this neighbour is chosen, for the larger of two cultures (Norman & British, and the module's second one).
        const rest = Math.max(...[culture, SECOND_CULTURE].map((c) => { const w = weightsOf(module, kind, neighbour, c, rows); return w.total - w.fit; }));
        const have = Math.max(...[culture, SECOND_CULTURE].map((c) => weightsOf(module, kind, neighbour, c, rows).fit));
        const need = calibrated[`${module}|${kind}|${neighbour}`] ?? Math.max(0, rest * GAIN - have);
        if (need === 0) continue;
        if (MODULES[module].holy) {
          out.push(...holyRows({ module, kind, neighbour, main, need, nouns: nouns[0], kindIndex, ni: neighbours[main].indexOf(neighbour), eras }));
          continue;
        }
        // A pooled kind has one noun (the culture's pool) and two prepositions; a kind without a pool has its own literal nouns (three at most), each in the four forms.
        const forms = pool ? [...FORMS, "prep2"] : FORMS;
        const per = need / (nouns.length * forms.length);
        nouns.forEach((noun, i) => {
          const the = !pool && isPlural(noun) ? "The " : "";
          const slot = urbanRiver(module, neighbour) ? `{${URBAN_RIVER_POOL}}` : urbanHill(module, neighbour) ? `{${URBAN_HILL_POOL}}` : slotOf(neighbour);
          const slotThe = urbanRiver(module, neighbour) || urbanHill(module, neighbour) ? slot : slotAfterThe(neighbour);
          // §42: a preposition takes a place to stand by ("Cairn by the Crag", not "by the Eagle").
          const slotNear = URBAN_MODULES.has(module) && URBAN_NEAR[neighbour] ? `{${URBAN_NEAR[neighbour].pool}}` : slotThe;
          const compoundSlot = urbanRiver(module, neighbour) ? URBAN_RIVER_COMPOUNDS : compoundPool(neighbour);
          const prep = (n) => `${noun} ${PREPS[n % PREPS.length]} the ${urbanRiver(module, neighbour) && /^(above|below)$/.test(PREPS[n % PREPS.length]) ? `{${URBAN_RIVER_HEIGHT_POOL}}` : slotNear}`;
          const patterns = {
            bare: `${the}${slot} ${noun}`,
            of: `${noun} of the ${slotThe}`,
            prep: prep(pool ? 2 * (kindIndex % 3) : i),
            prep2: prep(pool ? 2 * (kindIndex % 3) + 1 : i),
            compound: `${the}{${compoundSlot}} ${noun}`,
          };
          for (const form of forms) {
            const row = { id: `tagging.${module}.${kind}.${neighbour}.${form}.${slug(noun)}`, p: `${MODULES[module].lead ?? ""}${patterns[form]}`, feature: [MODULES[module].feature ?? kind], setting: { [main]: 1 }, onlyWith: [neighbour], w: Math.max(0.1, Math.round(per * 10) / 10), f: "ext", src: "own", from: "tagging/new", ...(eras ? { e: eras } : {}), ...(!pool && dialectExclusions(noun, MODULES[module].file) ? { base: true, c: dialectExclusions(noun, MODULES[module].file) } : {}) };
            // A module of source lists puts its rows in a list of its own file, with the fields that file's rows carry.
            if (MODULES[module].lists) {
              delete row.f; delete row.base; if (MODULES[module].xk) row.xk = [kind];
              Object.assign(row, MODULES[module].row, { c: [...(MODULES[module].row.c ?? []), ...(row.c ?? [])] }); if (row.c.length === 0) delete row.c;
              // A kind may go into several lists (a district shape into each staying function's list), each with the cell's whole weight.
              const targets = MODULES[module].insert?.[kind] ?? [listNames().find((n) => new RegExp(MODULES[module].lists).test(n))];
              for (const t of targets) {
                const r = { ...row, ...(targets.length > 1 ? { id: `${row.id}.${slug(t)}` } : {}), list: listNames().indexOf(t) };
                // §41: a faith building's word follows the faith. Christian states draw the church words only (Kirk and Church at defaults; "Temple by the Strand" read wrong in medieval Scotland), the others the
                // rest of the pool, where the Christian words are not drawn anyway. Two rows, one for each, with the cell's whole weight: a culture draws one of them.
                const split = MODULES[module].faithSplit?.[kind];
                if (split) out.push({ ...r, id: `${r.id}.christian`, c: [...(r.c ?? []), "christian"], bw: split }, { ...r, id: `${r.id}.nonchristian`, c: [...(r.c ?? []), "!christian"] });
                else out.push(r);
              }
              continue;
            }
            out.push(row);
          }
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
  // §29.2: the same seed would hand every culture the same word of a pool, and a name like "Reed Marsh by the Pines" would then be the same name in two cultures. Each culture is given about half of a
  // pool (by a fixed hash of culture and word, no random draw), so the lists differ, the picks differ, and the names with them.
  const cultures = allCultures();
  const hash = (t) => { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };
  const some = (w) => { const allowed = dialectCultures(w); return { c: cultures.filter((k) => (allowed && !allowed.includes(k)) || hash(`${k}|${w}`) >= 0.5).map((k) => `!${k}`) }; }; // exclusions read as open in the coverage count, and the engine honours them
  for (const [setting, { pool, words, compounds }] of Object.entries(EVOKERS)) {
    for (const w of words) out.push({ id: `tagging.${pool}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [pool], setting: { [setting]: 1 }, ...some(w) });
    for (const w of compounds) out.push({ id: `tagging.${compoundPool(setting)}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [compoundPool(setting)], setting: { [setting]: 1 }, ...some(w) });
  }
  // §42: the features the urban "of the" and preposition slots take, each culture's share as above.
  for (const [setting, { pool, words }] of Object.entries(URBAN_NEAR)) for (const w of words) out.push({ id: `tagging.${pool}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [pool], setting: { [setting]: 1 }, ...some(w) });
  // §41: the urban modules' hill words, each culture's share of the hill pool as above.
  for (const w of EVOKERS.hill.words.filter((x) => !URBAN_HILL_AWAY.includes(x))) out.push({ id: `tagging.${URBAN_HILL_POOL}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [URBAN_HILL_POOL], setting: { hill: 1 }, ...some(w) });
  // §37.3: the standing features of the urban modules' river shapes, each culture's own list.
  for (const w of HEIGHT_WORDS) out.push({ id: `tagging.${URBAN_RIVER_HEIGHT_POOL}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [URBAN_RIVER_HEIGHT_POOL], setting: { river: 1 }, c: urbanRiverCultures(w, cultures) });
  for (const w of URBAN_RIVER_WORDS) out.push({ id: `tagging.${URBAN_RIVER_POOL}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [URBAN_RIVER_POOL], setting: { river: 1 }, c: urbanRiverCultures(w, cultures) });
  for (const w of URBAN_RIVER_COMPOUND_WORDS) out.push({ id: `tagging.${URBAN_RIVER_COMPOUNDS}.${slug(w)}`, cat: "feature", forms: { sg: w }, pool: [URBAN_RIVER_COMPOUNDS], setting: { river: 1 }, c: urbanRiverCultures(w, cultures) });
  return out;
}

/** §34.2: the five shapes of a sacred cell, in three groups of cultures, each with its own sacred words. */
function holyRows({ module, kind, neighbour, main, need, nouns: noun, kindIndex, ni, eras }) {
  const all = HOLY_GROUPS.flatMap((g) => g.c ?? []);
  const rows = [];
  for (const g of HOLY_GROUPS) {
    const a = (k) => g.adj[(ni * 3 + k) % g.adj.length], n = (k) => g.noun[(ni * (g.noun.length > 2 ? 2 : 1) + k) % g.noun.length];
    const words = [a(0), n(0), a(1), a(2), n(1)];
    const pat = [
      ["bare", `${words[0]} ${slotOf(neighbour)} ${noun}`],
      ["of", `${words[1]} of the ${slotAfterThe(neighbour)}`],
      ["prep", `${words[2]} ${noun} ${PREPS[2 * (ni % 3)]} the ${slotAfterThe(neighbour)}`],
      ["prep2", `${words[3]} ${noun} ${PREPS[2 * (ni % 3) + 1]} the ${slotAfterThe(neighbour)}`],
      ["compound", `{${compoundPool(neighbour)}} ${words[4]}`],
    ];
    const mult = words.map((w) => (g.prefer.includes(w) ? PREFERRED : 1));
    const per = need / pat.length, norm = pat.length / mult.reduce((x, y) => x + y, 0);
    pat.forEach(([form, p], i) => {
      const c = g.c ? g.c : [...MODULES[module].row.c, ...all.map((x) => `!${x}`)];
      rows.push({ id: `tagging.${module}.${kind}.${neighbour}.${form}.${g.name}`, p, feature: [MODULES[module].feature ?? kind], setting: { [main]: 1 }, onlyWith: [neighbour], w: Math.max(0.1, Math.round(per * mult[i] * norm * 10) / 10), src: "own", from: "tagging/new", ...(eras ? { e: eras } : {}), list: listNames().findIndex((x) => new RegExp(MODULES[module].lists).test(x)), kind: MODULES[module].row.kind, form: MODULES[module].row.form, c });
    });
  }
  return rows;
}
