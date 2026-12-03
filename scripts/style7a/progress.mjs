// Batch 7a-2: the "7a-2 progress" section and the list of the new content in docs/style-7a.md (written by sort.mjs). Keep PROGRESS up to date at every commit: a fresh session
// continues from it.
import { LAND, NEAR_COPIES, POOLS, SACRED } from "./content-land.mjs";
import { MOVED } from "./neutral.mjs";
import { URBAN } from "./content-urban.mjs";
import { GROUPS } from "./content-groups.mjs";

const cell = (t) => t.replace(/\|/g, "/");

const PROGRESS = `## 7a-2 progress

**Part A (content).**

| Group | State |
|---|---|
| 1. Land and sea (the six wild lands, lands, farmland, hills and valleys, rivers, seas, coasts, sea charts, routes, sacred places) | Done: every module at target (\`scripts/style7a/content-land.mjs\`) |
| 2. Urban (streets, inns, buildings, monuments, settlement names; the settlement kit is not offered) | Done: streets, inns, buildings and monuments at target (\`scripts/style7a/content-urban.mjs\`). Settlement names are not offered (brief §6.6, owner 3 December 2026). Committed as 60a1882. |
| 3. Groups, bynames, realms and vehicles (with tribal names, and peoples and tongues) | Session 1 done (e005b15): the seven group modules at target (\`scripts/style7a/content-groups.mjs\`); session 2 (tribal names, peoples and tongues, epithets, titles, family names, realms, ships, aircraft, land vehicles) to do |
| 4. The rest (money, calendars, sky lore, events, named things, deities) | To do |

**Correction after group 1 (3 December 2026), committed on its own.** The shared lists are culture-neutral: English folklore beings and English land words moved to the British cultures' own fantastic lists (\`scripts/style7a/neutral.mjs\`, listed below), each with a neutral shared replacement of the same kind and tone. Three faults of the layer are fixed in the engines (\`src/styleFaults.ts\`), each in the sweep and in \`tests/styleFaults.test.ts\`: an unfinished fill ("Fox Lands of the Long"), a phrase name after a preposition ("Spring Above West of the Fen") and shared fills that ignore the culture's own animals ("of the Elephant" in Welsh lands). A style word now appears at most once in ten names of a batch (word spread). The loanwords the group prints are looked up and recorded in \`docs/loanwords.md\`; 119 creature names read as their English sense in high fantasy (\`src/data/creature-english.json\`).

**Carry into every later group.** Write only culture-neutral shared entries; an English or other culture-bound word goes in that culture's own list. Look up every loanword before it is used and record it. The sweep and \`tests/styleFaults.test.ts\` run over the 15 group-1 modules; add each new group's modules to the test's list.

**Done with group 1.** The coverage report counts shared entries only, by main kind and tone; modules a style does not reach read "not offered"; the coverage baseline was re-recorded (owner's approval, 29 November 2026).

**Still to do for later groups.** Add each module's main kinds to \`lens.json\` → \`styleMainKinds\` as its group is written (the kinds batches 5b to 5d wrote word lists for). Several modules have no style shapes at all, and some engines (bynames, titles, family names, realms, the group families, vehicles, tribes, peoples, settlement names) do not yet draw through the shared style layer.

**Where groups 3 and 4 stand (surveyed 3 December 2026; high-fantasy shared words/shapes now, all still deferred to 7a-2).** Group 3: tribal names 0/0, peoples and tongues 0/0, epithets 0/0, titles 0/0, family names 0/0, realms 0/0, ships 105/23, aircraft 0/5, land vehicles 0/5, and the seven group modules (mystic orders 0/37, martial orders 0/12, underworld 0/25, trade guilds 0/0, adventure companies 0/19, power factions 0/7, supernatural courts 0/76). Group 4: events 0/0, money 25/2, calendars 0/4, sky lore 0/1, arms 6/16, treasures 1/13, books 1/6, deities 4/0. Each needs its main kinds in \`lens.json\` → \`styleMainKinds\`, its engine checked for the style route (\`rollStyle\`/\`routePlans\`), and the word spread wired in. Groups 1 and 2 are the pattern: \`content-land.mjs\`, \`content-urban.mjs\`.

**Session plan (owner, 3 December 2026), one session and one commit each.** 1: the group modules (done). 2: tribal names, peoples and tongues, epithets, titles, family names, realms, ships, aircraft, land vehicles. 3: group 4 (events, money, calendars, sky lore, arms, treasures, books, deities). 4: Parts B and C, then the full suite and build on the final hash and the batch report. Start line for a session: "Continue 7a-2 from the '7a-2 progress' section of docs/style-7a.md. This session covers only: [modules]. Commit and push at the end, update the progress section, and stop."

**How the group modules are wired (session 1).** \`src/groups/engine.ts\`: a shape may carry \`sty\`; \`shapeWeight\` gives a style shape 0 outside its style; \`drawDetailed\` rolls \`rollStyle\` in FH (high fantasy) for the 60/40 route and marks style names so the signature frames leave them; the batch loop takes the word spread. A whole name is a shape with no placeholder (\`groups/coverage.ts\` counts it as a word); the four hf lists are in \`lists\` of \`group-names.json\`. Every shared shape carries \`s: ["FH"]\` (the groups test counts a shape without it as one of the type's own) and no hf list entry does (it would make the word exclusive to FH in the setting test). A plain tone skips the style route. Names avoid words the setting test holds to other settings (Tomorrow, Parliament, Revel). \`tests/fixtures/group-snapshots.json\` was re-recorded: 17 high-fantasy states only. The word spread now counts a style word inside a longer hyphenated one (Dragon in Dragon-Crown), which changed some group 1 and 2 fantastic states (5a 561, 5b 97).

**Survey for group 3 session 2 (3 December 2026); none of these five engines draws through the style layer yet, so each needs wiring as well as content. Suggested split into three commits.** (2a) Vessels: ships, aircraft, land vehicles (\`src/vessels/engine.ts\`, \`vessels.json\`, \`vehicles-air-land.json\`). They have a style system of their own (\`styles\`, \`styleShare\` 0.6 / 0.85, settings FH and the like) and the coverage adapter counts its entries by style reading, with no kind or tone; ships are at 105/23 but need rows by role (war, merchant, explore as main kinds) and tones, and aircraft and land vehicles (0/5 each) need words. Decide whether the style route there is the existing \`styleShare\` (keep) or \`rollStyle\`. (2b) Bynames and realms: epithets, titles, family names (\`bynames.json\`, three engines in \`src/bynames/engine.ts\`) and realms (\`realms.json\`, \`shapes\`, \`characterShapes\`). (2c) Tribal names (\`tribal-names.json\`: templates, vocabulary, collectives) and peoples and tongues (\`peoples-tongues.json\`: names derived by suffix from a place, so style content needs a different shape: whole peoples and languages as fixed names). Main kinds suggested: epithets character, deeds, mystic; titles rank, office, style; family names patronymic, occupational, clan; realms territorial, religious, military; tribes kin, dynasty, confederation; ships war, merchant, explore; aircraft war, transport, explore; land vehicles locomotive, war, coach (check each against its weights); peoples and tongues has no kinds.

**Scope change (owner, 3 December 2026).** Finish Part A as planned: group 3 session 2, then group 4. Run Parts B and C only for modules outside brief 8 §1.1 (\`docs/single-tables-brief.md\`, or \`claude/single-tables-brief.md\` in the claude.ai Project; now in \`docs/\`). **Parts B and C apply to:** the seven group modules, epithets, titles, family names, realms, ships, aircraft, land vehicles, tribal names, peoples and tongues, money, calendars, sky lore, events, arms, treasures, books and deities. **Held (brief 8 §1.1):** the six wild lands, seas, coasts, sea charts, lands, rivers, hills and valleys, farmland, stars and space, hyperspace charts, route names, sacred places, settlement names, streets, inns, buildings, monuments and the settlement kit. Of the five realistic pairs cells over limit, epithets and sky lore are in scope; streets and rivers are held. Hold Parts B and C for the place and urban modules: they will be redone on the new tables after brief 8's milestone 5. Do not start 7b. The final session therefore runs Parts B and C for the non-place, non-urban modules only, then the full suite on the final hash and the batch report.

**Owner decisions of 3 December 2026.** Realistic faults (phrase names after a preposition in Chinese sacred places, foreign animals in British realistic grasslands, and the Fen words in realistic settlement names) are fixed in Part C's realistic commit, once. Wendigo leaves the American list for the real-names list beside the Thunderbird (to do with group 4's deities or Part C). The remaining sweep items are fixed in the group that owns each module. The full suite runs on the final 7a-2 hash before the batch is reported finished.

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
  for (const [module, types] of Object.entries(GROUPS)) for (const [kind, spec] of Object.entries(types)) out.push(row(module, kind, ...spec));
  out.push(row("sacredPlaces", "place", ...SACRED), "");
  return out;
}
