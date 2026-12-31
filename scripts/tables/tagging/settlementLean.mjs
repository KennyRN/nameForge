// Brief 8 §31.4 and §32.3 (milestone 5C, batch 4, group 3): settlement names lean to their neighbour. By a river a settlement is a ford, a bridge or a mouth; by the coast a haven or a
// sea-town; by a hill a head or a top. Two parts:
//  - the world cultures' templates that already name one ("Mouth of the {#river}", "{adj} Headland", "{animal} Hill") are tagged with the setting they fit, so an extra boosts them as it
//    boosts any row (§24.2);
//  - each world culture gains templates written for the three extras (`onlyWith`), in its own list `settlement-extras:<culture>`, which the world engine adds while one is chosen
//    (packages/core/src/world/engine.ts). They are plain English words in four forms over the culture's own adjectives, animals and trees, so cultures stay apart. Each culture takes five of each
//    setting's words by a fixed hash (no random draw, §29.2).
// The British and colonial grammars lean through their generics instead (lens.json → settings.settlementLean).

/** The words of each setting's new templates. Plain English. */
export const LEAN_WORDS = {
  river: ["Ford", "Bridge", "Mouth", "Ferry", "Weir", "Mill", "Bridges"],
  coast: ["Haven", "Port", "Harbour", "Cove", "Bay", "Strand", "Quay"],
  hill: ["Head", "Top", "Hill", "Brow", "Heights", "Crest", "Edge"],
};
/** Words that read only after a name of their own ("Mouth of the Wolves" is not a town by a river): no "of the" or adjective form. */
const NAMED_ONLY = new Set(["Mouth", "Bridges", "Heights"]);
const PER_CULTURE = 5;
const HILL_WORDS = new Set(["Head", "Top", "Hill", "Brow", "Heights", "Crest", "Edge"]);
/** The existing template words that fit each setting (the slots `{#river}`, `{river}`, `{port}`, `{harbour}` and `{hill}` count as their words). */
const FITS = {
  river: /\b(Ford|Fords|Bridge|Bridges|Mouth|Confluence|Ferry|Weir|River)\b|\{#?river[}:]/,
  coast: /\b(Haven|Port|Harbour|Bay|Cove|Headland|Strand|Shore|Sea|Quay)\b|\{(port|harbour)[}:]/,
  hill: /\b(Hill|Hills|Head|Top|Brow|Heights|Ridge|Crest)\b|\{hill[}:]/,
};
/** Hamlet to city; a great city only for the words a great city is named for (a port, a harbour, a bridge, a mouth, heights). */
const SIZES = ["hamlet", "village", "town", "city"];
const GREAT = new Set(["Port", "Harbour", "Haven", "Bridge", "Bridges", "Mouth", "Heights"]);
const hash = (t) => { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

/** The words of one culture for one setting: five of seven, the lowest hashes. */
export function leanWordsOf(culture, setting) {
  return [...LEAN_WORDS[setting]].sort((a, b) => hash(`${culture}|${setting}|${a}`) - hash(`${culture}|${setting}|${b}`)).slice(0, PER_CULTURE);
}

/**
 * The forms of a word over the lists the world cultures hold: a modifier ("Black Ford", "Oak Ford", "North Ford"), "of the" ("Ford of the Wolves") and a person's ("Duncan's Ford", "Ford of
 * Fergus"). A form whose list a culture lacks is skipped by the engine, so each culture draws the forms its lists allow (the Chinese their directions and beasts, the Egyptians their colours).
 */
function formsOf(word) {
  // A mouth is a creature's or a tree's ("Otter Mouth", "Alder Mouth"), not a colour's or a direction's.
  const modifiers = (word === "Mouth" ? ["animal", "tree", "beast"] : ["animal", "tree", "beast", "direction", "colour"]).map((k) => `{${k}} ${word}`);
  if (NAMED_ONLY.has(word)) return modifiers;
  // A hill's top or brow is a person's ("Donald's Brow"), never "of" one ("Top of Heinrich").
  const person = HILL_WORDS.has(word) ? [`{name:pos} ${word}`] : [`{name:pos} ${word}`, `${word} of {name}`];
  return [`{adj} ${word}`, ...modifiers, `${word} of the {animal:pl}`, ...person];
}

/** The list name of a culture's extras templates. */
export const leanList = (culture) => `settlement-extras:${culture}`;

/**
 * Tags the world and settlement template rows that fit a setting (in place), and returns the new templates. `rows` are the settlement shapes of `buildSettlement`, before their lists
 * become indexes.
 */
export function settlementLean(rows) {
  const cultures = new Set();
  const counts = { tagged: {}, added: 0 };
  for (const r of rows) {
    if (r.src !== "world" && r.src !== "settlement") continue;
    for (const c of r.c ?? []) cultures.add(c);
    // Templates with a weight (a size map's rows carry `sz` and only gate a template).
    if (r.sz !== undefined || r.onlyWith) continue;
    const fits = Object.keys(FITS).filter((s) => FITS[s].test(r.p));
    if (fits.length === 0) continue;
    r.setting = { ...r.setting, ...Object.fromEntries(fits.map((s) => [s, 1])) };
    for (const s of fits) counts.tagged[s] = (counts.tagged[s] ?? 0) + 1;
  }
  const added = [];
  for (const culture of [...cultures].sort()) {
    for (const setting of Object.keys(LEAN_WORDS)) {
      for (const word of leanWordsOf(culture, setting)) {
        for (const p of formsOf(word)) {
          const list = leanList(culture);
          added.push({ id: `settlement-extras.${culture}.${setting}.${p.toLowerCase().replace(/[^a-z0-9]+/g, "-").replace(/^-|-$/g, "")}`, p, feature: ["settlement"], setting: { urban: 1, [setting]: 1 }, onlyWith: [setting], c: [culture], sz: GREAT.has(word) ? [...SIZES, "great"] : SIZES, w: 1, src: "world", list, from: list });
        }
      }
    }
  }
  counts.added = added.length;
  return { added, counts };
}
