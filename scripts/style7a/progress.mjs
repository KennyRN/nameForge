// Batch 7a-2: the "7a-2 progress" section and the list of the new content in docs/style-7a.md (written by sort.mjs). Keep PROGRESS up to date at every commit: a fresh session
// continues from it.
import { LAND, NEAR_COPIES, POOLS, SACRED } from "./content-land.mjs";
import { MOVED } from "./neutral.mjs";
import { URBAN } from "./content-urban.mjs";

const cell = (t) => t.replace(/\|/g, "/");

const PROGRESS = `## 7a-2 progress

**Part A (content).**

| Group | State |
|---|---|
| 1. Land and sea (the six wild lands, lands, farmland, hills and valleys, rivers, seas, coasts, sea charts, routes, sacred places) | Done: every module at target (\`scripts/style7a/content-land.mjs\`) |
| 2. Urban (streets, inns, buildings, monuments, settlement names; the settlement kit is not offered) | Done: streets, inns, buildings and monuments at target (\`scripts/style7a/content-urban.mjs\`). Settlement names have no fantasy switch (they are not in the offers probe), so the cell reads "not offered" (owner to confirm). |
| 3. Groups, bynames, realms and vehicles (with tribal names, and peoples and tongues) | To do |
| 4. The rest (money, calendars, sky lore, events, named things, deities) | To do |

**Correction after group 1 (3 December 2026), committed on its own.** The shared lists are culture-neutral: English folklore beings and English land words moved to the British cultures' own fantastic lists (\`scripts/style7a/neutral.mjs\`, listed below), each with a neutral shared replacement of the same kind and tone. Three faults of the layer are fixed in the engines (\`src/styleFaults.ts\`), each in the sweep and in \`tests/styleFaults.test.ts\`: an unfinished fill ("Fox Lands of the Long"), a phrase name after a preposition ("Spring Above West of the Fen") and shared fills that ignore the culture's own animals ("of the Elephant" in Welsh lands). A style word now appears at most once in ten names of a batch (word spread). The loanwords the group prints are looked up and recorded in \`docs/loanwords.md\`; 119 creature names read as their English sense in high fantasy (\`src/data/creature-english.json\`).

**Carry into every later group.** Write only culture-neutral shared entries; an English or other culture-bound word goes in that culture's own list. Look up every loanword before it is used and record it. The sweep and \`tests/styleFaults.test.ts\` run over the 15 group-1 modules; add each new group's modules to the test's list.

**Done with group 1.** The coverage report counts shared entries only, by main kind and tone; modules a style does not reach read "not offered"; the coverage baseline was re-recorded (owner's approval, 29 November 2026).

**Still to do for later groups.** Add each module's main kinds to \`lens.json\` → \`styleMainKinds\` as its group is written (the kinds batches 5b to 5d wrote word lists for). Several modules have no style shapes at all, and some engines (bynames, titles, family names, realms, the group families, vehicles, tribes, peoples, settlement names) do not yet draw through the shared style layer.

**Part B (two cultures share at most 40% under high fantasy).** Not started: \`styleLimit\` is not yet in \`lens.json\` or the distinctness test. The starting point given by the owner: 98 of 20,544 pairs over 40% at seeds 1 to 10, in deserts (now excluded), arms and armour, treasures and regalia, and sky names. Group 1's content changes the land and sea figures, so measure again.

**Part C (no shape over a fifth of a culture's names, seeds 1 to 40).** Not started.
`;

export const progress72 = () => [...PROGRESS.split("\n")];

export function content72() {
  const out = ["## 7a-2 content", "", "Every entry is shared by every culture and tagged `high-fantasy`. A pattern has no tone of its own: its words carry them.", "", "### Near-copies of fiction names, changed", "", "| Was | Now | Too close to |", "|---|---|---|", ...NEAR_COPIES.map((r) => `| ${r.map(cell).join(" | ")} |`), "", "### Shared words", "", "| Pool | Plain | Grand | Grim | Light | Strange |", "|---|---|---|---|---|---|"];
  for (const [pool, spec] of Object.entries(POOLS)) out.push(`| ${pool} | ${spec.split(";").map((p) => p.split("|").join(", ")).join(" | ")} |`);
  out.push("", `### English entries moved to the British cultures (${MOVED.length})`, "", "Each is kept, restricted to the British cultures (`c: [\"british\"]`), and replaced in the shared lists by the entry beside it.", "", "| British entry | Shared replacement |", "|---|---|", ...MOVED.map(([a, b]) => `| ${cell(a)} | ${cell(b)} |`));
  out.push("", "### Shapes and whole names, by module, kind and tone", "", "| Module | Kind | Patterns | Grand | Grim | Light | Strange |", "|---|---|---|---|---|---|---|");
  const row = (module, kind, patterns, names) => `| ${module} | ${kind} | ${patterns.split("|").map(cell).join("; ")} | ${names.split(";").map((p) => p.split("|").join("; ")).join(" | ")} |`;
  for (const [module, kinds] of Object.entries(LAND)) for (const [kind, spec] of Object.entries(kinds)) out.push(row(module, kind, ...spec));
  for (const [module, kinds] of Object.entries(URBAN)) for (const [kind, spec] of Object.entries(kinds)) out.push(row({ streets: "streetNames", inns: "innNames", buildings: "buildingNames", monuments: "monumentNames" }[module], kind, ...spec));
  out.push(row("sacredPlaces", "place", ...SACRED), "");
  return out;
}
