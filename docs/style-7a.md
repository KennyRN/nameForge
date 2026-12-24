# Style tables, batch 7a-1: sorting the fantastic words

Written by `scripts/style7a/sort.mjs`. The style tags are in the data: each fantastic entry of `src/data/` names its styles in `sty` (put there by `scripts/style7a/apply-tags.mjs`), and only those styles draw it.

5961 entries carry style tags (3773 rows below, one for each word or pattern with its tags). An entry may count for more than one style. How they were sorted, first rule that fits:

1. Entries for the steam age only, and brass, aether and clockwork words: steampunk.
2. Entries for the near future and interstellar eras only: space opera.
3. Hauntings, witchcraft and the occult: high fantasy and contemporary fantasy.
4. Everything else: high fantasy.

One exception, the owner's decision: stars and space has only future eras, so its five fantastic shapes are tagged space opera. All five fill from `{mythBeast}`, whose words are high fantasy's, so none can be drawn until space opera has words for them.

## Counts by style

| Style | Entries |
|---|---|
| high-fantasy | 5854 |
| contemporary-fantasy | 462 |
| steampunk | 98 |
| space-opera | 8 |

## Counts by module

| Module or list | high-fantasy | contemporary-fantasy | steampunk | space-opera |
|---|---|---|---|---|
| building-names: eraShapes | 0 | 0 | 3 | 0 |
| building-names: kindShapes/civic | 11 | 0 | 0 | 0 |
| building-names: kindShapes/defence | 11 | 0 | 0 | 0 |
| building-names: kindShapes/residence | 11 | 0 | 0 | 0 |
| bynames: epithets/shapes | 33 | 0 | 0 | 0 |
| bynames: family/styleForms | 33 | 0 | 0 | 0 |
| bynames: lists/hfAdj | 31 | 0 | 0 | 0 |
| bynames: lists/hfFolk | 26 | 0 | 0 | 0 |
| bynames: lists/hfMark | 26 | 0 | 0 | 0 |
| bynames: lists/hfOwner | 26 | 0 | 0 | 0 |
| bynames: titles/shapes | 33 | 0 | 0 | 0 |
| coastsIslands | 38 | 0 | 0 | 0 |
| deity-names: domains | 0 | 0 | 1 | 0 |
| deity-names: shapes | 43 | 0 | 5 | 0 |
| desertNames | 11 | 0 | 0 | 0 |
| event-names: shapes | 33 | 0 | 0 | 0 |
| event-names: steampunk | 0 | 0 | 6 | 0 |
| farmland | 38 | 0 | 0 | 0 |
| forestNames | 38 | 0 | 0 | 0 |
| grasslandNames | 38 | 0 | 0 | 0 |
| group-names: families | 231 | 0 | 0 | 0 |
| group-names: lists/hfAdj | 31 | 0 | 0 | 0 |
| group-names: lists/hfFolk | 26 | 0 | 0 | 0 |
| group-names: lists/hfMark | 26 | 0 | 0 | 0 |
| group-names: lists/hfOwner | 26 | 0 | 0 | 0 |
| hillsValleys | 38 | 0 | 0 | 0 |
| inn-names: eraShapes | 0 | 0 | 6 | 0 |
| inn-names: fantastic | 39 | 0 | 0 | 0 |
| lands | 38 | 0 | 0 | 0 |
| money-names: shapes | 35 | 0 | 5 | 0 |
| monument-names: eraShapes | 9 | 0 | 3 | 0 |
| monument-names: kindShapes/statue | 11 | 0 | 0 | 0 |
| monument-names: kindShapes/stone | 11 | 0 | 0 | 0 |
| monument-names: kindShapes/tomb | 11 | 0 | 0 | 0 |
| moorNames | 38 | 0 | 0 | 0 |
| mountainNames | 38 | 0 | 0 | 0 |
| named-things: kindSet | 2 | 0 | 0 | 0 |
| named-things: shapes | 106 | 3 | 3 | 0 |
| north5a: deities/styles | 38 | 0 | 0 | 0 |
| north5a: nChartBank | 38 | 2 | 0 | 0 |
| north5a: nChartChannel | 32 | 11 | 0 | 0 |
| north5a: nChartReef | 44 | 2 | 0 | 0 |
| north5a: nCoastCove | 41 | 1 | 0 | 0 |
| north5a: nCoastHeadland | 35 | 2 | 0 | 0 |
| north5a: nCoastIsland | 38 | 9 | 0 | 0 |
| north5a: nDesertDesert | 15 | 1 | 0 | 0 |
| north5a: nDesertDune | 21 | 1 | 0 | 0 |
| north5a: nDesertRock | 15 | 1 | 0 | 0 |
| north5a: nFarmEnclosure | 33 | 1 | 0 | 0 |
| north5a: nFarmFarm | 38 | 0 | 0 | 0 |
| north5a: nFarmField | 43 | 3 | 0 | 0 |
| north5a: nGrassDown | 33 | 1 | 0 | 0 |
| north5a: nGrassPlain | 52 | 7 | 0 | 0 |
| north5a: nGrassVale | 29 | 0 | 0 | 0 |
| north5a: nHillHill | 46 | 2 | 0 | 0 |
| north5a: nHillRidge | 33 | 0 | 0 | 0 |
| north5a: nHillValley | 35 | 0 | 0 | 0 |
| north5a: nLandC | 214 | 29 | 0 | 0 |
| north5a: nLandD | 0 | 1 | 0 | 0 |
| north5a: nLandsCountry | 38 | 0 | 0 | 0 |
| north5a: nLandsParish | 34 | 21 | 0 | 0 |
| north5a: nLandsShire | 42 | 6 | 0 | 0 |
| north5a: nMoorHill | 37 | 1 | 0 | 0 |
| north5a: nMoorMoor | 44 | 18 | 0 | 0 |
| north5a: nMoorStone | 33 | 2 | 0 | 0 |
| north5a: nMountainPeak | 47 | 2 | 0 | 0 |
| north5a: nMountainRange | 32 | 0 | 0 | 0 |
| north5a: nMountainRidge | 33 | 1 | 0 | 0 |
| north5a: nRiverFalls | 33 | 0 | 0 | 0 |
| north5a: nRiverLake | 48 | 4 | 0 | 0 |
| north5a: nRiverStream | 33 | 5 | 0 | 0 |
| north5a: nRouteC | 201 | 77 | 0 | 0 |
| north5a: nRoutePilgrim | 56 | 2 | 0 | 0 |
| north5a: nRouteRoad | 77 | 26 | 0 | 0 |
| north5a: nRouteTrade | 31 | 3 | 0 | 0 |
| north5a: nSacredBuilt | 38 | 1 | 0 | 0 |
| north5a: nSacredC | 175 | 34 | 0 | 0 |
| north5a: nSacredStone | 37 | 0 | 0 | 0 |
| north5a: nSacredWater | 39 | 3 | 0 | 0 |
| north5a: nSeaBay | 43 | 2 | 0 | 0 |
| north5a: nSeaInlet | 37 | 0 | 0 | 0 |
| north5a: nSeaStrait | 34 | 12 | 0 | 0 |
| north5a: nWaterC | 216 | 38 | 1 | 0 |
| north5a: nWetBog | 36 | 1 | 0 | 0 |
| north5a: nWetIsle | 37 | 0 | 0 | 0 |
| north5a: nWetMarsh | 41 | 4 | 0 | 0 |
| north5a: nWoodClearing | 31 | 3 | 0 | 0 |
| north5a: nWoodForest | 36 | 2 | 0 | 0 |
| north5a: nWoodGrove | 47 | 6 | 0 | 0 |
| north5a: routes/cultureShapes | 38 | 0 | 0 | 0 |
| north5b: nbBuildCivic | 49 | 1 | 0 | 0 |
| north5b: nbBuildDefence | 98 | 8 | 0 | 0 |
| north5b: nbBuildFaith | 71 | 5 | 0 | 0 |
| north5b: nbInnInn | 87 | 10 | 0 | 0 |
| north5b: nbInnTavern | 65 | 3 | 0 | 0 |
| north5b: nbInnWayhouse | 73 | 13 | 0 | 0 |
| north5b: nbMonCross | 71 | 2 | 0 | 0 |
| north5b: nbMonMemorial | 84 | 17 | 0 | 0 |
| north5b: nbMonStone | 72 | 0 | 0 | 0 |
| north5b: nbStreetDistrict | 68 | 15 | 0 | 0 |
| north5b: nbStreetSquare | 69 | 17 | 0 | 0 |
| north5b: nbStreetStreet | 88 | 9 | 0 | 0 |
| places: shapes/farmland | 48 | 0 | 0 | 0 |
| places: shapes/hillsValleys | 48 | 0 | 0 | 0 |
| places: shapes/lands | 60 | 0 | 0 | 0 |
| places: shapes/riversInland | 50 | 0 | 0 | 0 |
| places: shapes/starsSpace | 0 | 0 | 0 | 5 |
| realms: lists/hfAdj | 31 | 0 | 0 | 0 |
| realms: lists/hfFolk | 26 | 0 | 0 | 0 |
| realms: lists/hfMark | 26 | 0 | 0 | 0 |
| realms: lists/hfOwner | 26 | 0 | 0 | 0 |
| realms: styleShapes/military | 11 | 0 | 0 | 0 |
| realms: styleShapes/religious | 11 | 0 | 0 | 0 |
| realms: styleShapes/territorial | 11 | 0 | 0 | 0 |
| riversInland | 38 | 0 | 0 | 0 |
| route-names: shapes/pilgrim | 14 | 1 | 0 | 3 |
| route-names: shapes/rail | 0 | 0 | 7 | 0 |
| route-names: shapes/road | 16 | 1 | 0 | 0 |
| route-names: shapes/trade | 12 | 0 | 0 | 0 |
| seaCharts | 38 | 0 | 0 | 0 |
| seasLakes | 38 | 0 | 0 | 0 |
| settlement-vocab: coinEmblem | 6 | 0 | 4 | 0 |
| settlement-vocab: coinMetal | 5 | 0 | 0 | 0 |
| settlement-vocab: compSteampunk | 0 | 0 | 7 | 0 |
| settlement-vocab: deedTarget | 6 | 1 | 0 | 0 |
| settlement-vocab: divineQuality | 2 | 0 | 0 | 0 |
| settlement-vocab: eraNoun | 0 | 0 | 1 | 0 |
| settlement-vocab: hfAdj | 31 | 0 | 0 | 0 |
| settlement-vocab: hfFolk | 27 | 0 | 0 | 0 |
| settlement-vocab: hfMark | 27 | 0 | 0 | 0 |
| settlement-vocab: hfOwner | 26 | 0 | 0 | 0 |
| settlement-vocab: innItem | 3 | 2 | 0 | 0 |
| settlement-vocab: innPerson | 6 | 0 | 0 | 0 |
| settlement-vocab: moneyFixed:coin | 10 | 1 | 2 | 0 |
| settlement-vocab: moneyFixed:goods | 4 | 0 | 0 | 0 |
| settlement-vocab: moneyFixed:paper | 0 | 0 | 2 | 0 |
| settlement-vocab: moneyFixed:scrip | 0 | 0 | 1 | 0 |
| settlement-vocab: mythBeast | 9 | 0 | 0 | 0 |
| settlement-vocab: mythFuse | 7 | 1 | 0 | 0 |
| settlement-vocab: sacredLand | 2 | 0 | 0 | 0 |
| settlement-vocab: squareFixed | 0 | 0 | 2 | 0 |
| settlement-vocab: steampunkLandmark | 0 | 0 | 9 | 0 |
| settlement-vocab: steampunkMonument | 0 | 0 | 6 | 0 |
| settlement-vocab: streetSteampunk | 0 | 0 | 10 | 0 |
| settlement-vocab: streetTrades | 0 | 0 | 2 | 0 |
| street-names: fantasyDistricts | 11 | 0 | 0 | 0 |
| street-names: squares | 11 | 0 | 0 | 0 |
| street-names: steampunkDistricts | 0 | 0 | 9 | 0 |
| street-names: streets | 11 | 0 | 1 | 0 |
| time-sky: shapes | 60 | 4 | 2 | 0 |
| waters: shapes/coastsIslands | 38 | 0 | 0 | 0 |
| waters: shapes/seaCharts | 36 | 0 | 0 | 0 |
| waters: shapes/seasLakes | 38 | 0 | 0 | 0 |
| wetlandNames | 38 | 0 | 0 | 0 |
| wilds: shapes/desertNames | 38 | 0 | 0 | 0 |
| wilds: shapes/forestNames | 42 | 0 | 0 | 0 |
| wilds: shapes/grasslandNames | 51 | 0 | 0 | 0 |
| wilds: shapes/moorNames | 43 | 0 | 0 | 0 |
| wilds: shapes/mountainNames | 47 | 0 | 0 | 0 |
| wilds: shapes/wetlandNames | 47 | 0 | 0 | 0 |

## High fantasy's own shapes, recounted after Part C

Target 4. **Style shapes** are high fantasy's own, shared by every culture: they carry the style route. A kind with fewer than four takes that fraction of the share (`lens.json` → `styleLayer.fullAt`), and the culture's patterns fill the rest. **Culture-based** shapes are a culture's own fantastic patterns, drawn on the culture route (the 5c frames are not counted). Modules not listed are not recounted here: see the 7a-2 progress section below and docs/coverage.md for what each module has now.

| Module | Style shapes | Culture-based shapes (a culture) |
|---|---|---|
| arms, treasures and books (together) | 106 | 0 |
| calendars and sky (together) | 60 | 0 |
| lands | 60 | 1 |
| grasslandNames | 51 | 1 |
| riversInland | 50 | 1 |
| farmland | 48 | 1 |
| hillsValleys | 48 | 1 |
| mountainNames | 47 | 1 |
| wetlandNames | 47 | 1 |
| deityNames | 43 | 0 |
| moorNames | 43 | 1 |
| forestNames | 42 | 1 |
| monumentNames | 42 | 0 |
| routeNames | 42 | 1 |
| innNames | 39 | 0 |
| coastsIslands | 38 | 1 |
| desertNames | 38 | 1 |
| seasLakes | 38 | 1 |
| seaCharts | 36 | 1 |
| moneyNames | 35 | 0 |
| adventureCompanies | 33 | 0 |
| buildingNames | 33 | 0 |
| martialOrders | 33 | 0 |
| mysticOrders | 33 | 0 |
| powerFactions | 33 | 0 |
| streetNames | 33 | 0 |
| supernaturalCourts | 33 | 0 |
| tradeGuilds | 33 | 0 |
| underworldGroups | 33 | 0 |
| eventNames | 0 | 0 |
| starsSpace | 0 | 0 |

## 7a-2 progress

**Part A (content).**

| Group | State |
|---|---|
| 1. Land and sea (the six wild lands, lands, farmland, hills and valleys, rivers, seas, coasts, sea charts, routes, sacred places) | Done: every module at target (`scripts/style7a/content-land.mjs`) |
| 2. Urban (streets, inns, buildings, monuments, settlement names; the settlement kit is not offered) | Done: streets, inns, buildings and monuments at target (`scripts/style7a/content-urban.mjs`). Settlement names are not offered (brief §6.6, owner 3 December 2026). Committed as 60a1882. |
| 3. Groups, bynames, realms and vehicles (with tribal names, and peoples and tongues) | Session 1 done (e005b15): the seven group modules at target (`scripts/style7a/content-groups.mjs`); session 2a done: ships, aircraft and land vehicles at target (no new script: `vessels.json` and `vehicles-air-land.json` gain the `jolly` style); 2b done: epithets, titles, family names and realms at target (`scripts/style7a/content-bynames.mjs`); 2c done: tribal names and peoples and tongues are marked "not offered" (see below) |
| 4. The rest (money, calendars, sky lore, events, named things, deities) | Done: eight modules at target (`scripts/style7a/content-rest.mjs`); only Parts B and C and the final report remain; the tier 6a–6d baselines were re-recorded (233 fantastic things states each) |

**Correction after group 1 (3 December 2026), committed on its own.** The shared lists are culture-neutral: English folklore beings and English land words moved to the British cultures' own fantastic lists (`scripts/style7a/neutral.mjs`, listed below), each with a neutral shared replacement of the same kind and tone. Three faults of the layer are fixed in the engines (`src/styleFaults.ts`), each in the sweep and in `tests/styleFaults.test.ts`: an unfinished fill ("Fox Lands of the Long"), a phrase name after a preposition ("Spring Above West of the Fen") and shared fills that ignore the culture's own animals ("of the Elephant" in Welsh lands). A style word now appears at most once in ten names of a batch (word spread). The loanwords the group prints are looked up and recorded in `docs/loanwords.md`; 119 creature names read as their English sense in high fantasy (`src/data/creature-english.json`).

**Carry into every later group.** Write only culture-neutral shared entries; an English or other culture-bound word goes in that culture's own list. Look up every loanword before it is used and record it. The sweep and `tests/styleFaults.test.ts` run over the 15 group-1 modules; add each new group's modules to the test's list.

**Done with group 1.** The coverage report counts shared entries only, by main kind and tone; modules a style does not reach read "not offered"; the coverage baseline was re-recorded (owner's approval, 29 November 2026).

**Still to do for later groups.** Add each module's main kinds to `lens.json` → `styleMainKinds` as its group is written (the kinds batches 5b to 5d wrote word lists for). Several modules have no style shapes at all, and some engines (bynames, titles, family names, realms, the group families, vehicles, tribes, peoples, settlement names) do not yet draw through the shared style layer.

**Where groups 3 and 4 stand (surveyed 3 December 2026; high-fantasy shared words/shapes now, all still deferred to 7a-2).** Group 3: tribal names 0/0, peoples and tongues 0/0, epithets 0/0, titles 0/0, family names 0/0, realms 0/0, ships 105/23, aircraft 0/5, land vehicles 0/5, and the seven group modules (mystic orders 0/37, martial orders 0/12, underworld 0/25, trade guilds 0/0, adventure companies 0/19, power factions 0/7, supernatural courts 0/76). Group 4: events 0/0, money 25/2, calendars 0/4, sky lore 0/1, arms 6/16, treasures 1/13, books 1/6, deities 4/0. Each needs its main kinds in `lens.json` → `styleMainKinds`, its engine checked for the style route (`rollStyle`/`routePlans`), and the word spread wired in. Groups 1 and 2 are the pattern: `content-land.mjs`, `content-urban.mjs`.

**Session plan (owner, 3 December 2026), one session and one commit each.** 1: the group modules (done). 2: tribal names, peoples and tongues, epithets, titles, family names, realms, ships, aircraft, land vehicles. 3: group 4 (events, money, calendars, sky lore, arms, treasures, books, deities). 4: Parts B and C, then the full suite and build on the final hash and the batch report. Start line for a session: "Continue 7a-2 from the '7a-2 progress' section of docs/style-7a.md. This session covers only: [modules]. Commit and push at the end, update the progress section, and stop."

**How the group modules are wired (session 1).** `src/groups/engine.ts`: a shape may carry `sty`; `shapeWeight` gives a style shape 0 outside its style; `drawDetailed` rolls `rollStyle` in FH (high fantasy) for the 60/40 route and marks style names so the signature frames leave them; the batch loop takes the word spread. A whole name is a shape with no placeholder (`groups/coverage.ts` counts it as a word); the four hf lists are in `lists` of `group-names.json`. Every shared shape carries `s: ["FH"]` (the groups test counts a shape without it as one of the type's own) and no hf list entry does (it would make the word exclusive to FH in the setting test). A plain tone skips the style route. Names avoid words the setting test holds to other settings (Tomorrow, Parliament, Revel). `tests/fixtures/group-snapshots.json` was re-recorded: 17 high-fantasy states only. The word spread now counts a style word inside a longer hyphenated one (Dragon in Dragon-Crown), which changed some group 1 and 2 fantastic states (5a 561, 5b 97).

**Survey for group 3 session 2 (3 December 2026); none of these five engines draws through the style layer yet, so each needs wiring as well as content. Suggested split into three commits.** (2a) Vessels: ships, aircraft, land vehicles (`src/vessels/engine.ts`, `vessels.json`, `vehicles-air-land.json`). They have a style system of their own (`styles`, `styleShare` 0.6 / 0.85, settings FH and the like) and the coverage adapter counts its entries by style reading, with no kind or tone; ships are at 105/23 but need rows by role (war, merchant, explore as main kinds) and tones, and aircraft and land vehicles (0/5 each) need words. Decide whether the style route there is the existing `styleShare` (keep) or `rollStyle`. (2b) Bynames and realms: epithets, titles, family names (`bynames.json`, three engines in `src/bynames/engine.ts`) and realms (`realms.json`, `shapes`, `characterShapes`). (2c) Tribal names (`tribal-names.json`: templates, vocabulary, collectives) and peoples and tongues (`peoples-tongues.json`: names derived by suffix from a place, so style content needs a different shape: whole peoples and languages as fixed names). Main kinds suggested: epithets character, deeds, mystic; titles rank, office, style; family names patronymic, occupational, clan; realms territorial, religious, military; tribes kin, dynasty, confederation; ships war, merchant, explore; aircraft war, transport, explore; land vehicles locomotive, war, coach (check each against its weights); peoples and tongues has no kinds.

**Session 2a (vessels) as built.** Judgement calls for the owner: the vessels keep their own `styleShare` route (0.6, 0.85 for General) rather than `rollStyle`; `lens.json` → `styleKindless` lists the modules whose style entries serve every main kind (ships, aircraft, land vehicles), because their styles apply whatever the function; the vessels' style tones (heroic grand, dark grim, elven strange…) count as the entries' tones; a new `jolly` style (light) fills the missing light tone; aircraft and land vehicles count their style's names and pool words (the engine draws them) as well as the style shapes. The word spread reaches the batch and the culture-frame step; it counts only the pool words of the vessels' high-fantasy styles that the ordinary lists do not hold (not Saint, Star, Wind), and ships also reject a phrase name after a preposition and, for British cultures, an animal of another land. The styleFaults test runs the vehicles in the fantasy genre.

**Session 2b (bynames and realms) as built.** Epithets, titles and family names: shared shapes (`s: ["FH"]`, `sty`) in `bynames.json` (epithet and title shapes; `family.styleForms` by kind) with the four hf lists in `lists`; `styleRoute` in the engine takes the 60/40 route (a plain tone skips it) and marks style names. Main kinds: epithets character, deeds, mystic; titles rank, office, style; family names patronymic, occupational, place (not clan: that kind is General's only). Realms: `realms.json` → `styleShapes` by character (territorial, religious, military), drawn through `rollStyle` inside `chooseShape`. The word spread reaches the four batches and the culture-frame steps.

**Session 2c (tribes, peoples) as found.** Neither module has a fantasy switch: tribal names have no sentence fields at all (`lens.json` family "none", absent from the offers probe) and peoples and tongues read `fantastic: null` with only the plain world per era. As with settlement names (brief §6.6), no entry written for them could be reached in high fantasy, so their cells read "not offered" (`styleNotOffered`). **For the owner:** if tribes and peoples should offer a fantastic world, that is a feature (a fantasy switch and its sentence field), and their style content then follows; brief §6.2a (7b) already says these modules still draw every fantastic word whatever the style.

**Group 4 as built.** Events (war, battle, era), money (coin, paper, currency), calendars (month, day, festival), sky lore (constellation, light: the sign kind is closed), arms (sword, axe, bow), treasures (crown, ring, jewel), books (chronicle, lore, grimoire) and deities (deity, pantheon): per kind three patterns and eight whole names, tagged high-fantasy, in each module's own table (events, money and deities as shapes with `kind`; calendars and sky as `k`; named things as `m`/`k` shapes). The engines already drew through `routePlans`; the word spread was added to events, money, time and sky, named things and deities (the batch's acceptance check and the culture-frame step), and named things reject an unfinished fill and a phrase name after a preposition in high fantasy. `things/coverage.ts` now reads a shape's tone and whole-name status. Deity patterns use form `era`.

**Owner decisions after group 3 session 2 (3 December 2026).** The `jolly` vessel style stays. The vessels keep their own `styleShare` route: settled, not deferred. Tribal names and peoples and tongues stay "not offered" for high fantasy. **Peoples and tongues will get a fantasy switch in a later brief; tribal names stay realistic only.**

**Scope change (owner, 3 December 2026).** Finish Part A as planned: group 3 session 2, then group 4. Run Parts B and C only for modules outside brief 8 §1.1 (`docs/single-tables-brief.md`, or `claude/single-tables-brief.md` in the claude.ai Project; now in `docs/`). **Parts B and C apply to:** the seven group modules, epithets, titles, family names, realms, ships, aircraft, land vehicles, tribal names, peoples and tongues, money, calendars, sky lore, events, arms, treasures, books and deities. **Held (brief 8 §1.1):** the six wild lands, seas, coasts, sea charts, lands, rivers, hills and valleys, farmland, stars and space, hyperspace charts, route names, sacred places, settlement names, streets, inns, buildings, monuments and the settlement kit. Of the five realistic pairs cells over limit, epithets and sky lore are in scope; streets and rivers are held. Hold Parts B and C for the place and urban modules: they will be redone on the new tables after brief 8's milestone 5. Do not start 7b. The final session therefore runs Parts B and C for the non-place, non-urban modules only, then the full suite on the final hash and the batch report.

**Owner decisions of 3 December 2026.** Realistic faults (phrase names after a preposition in Chinese sacred places, foreign animals in British realistic grasslands, and the Fen words in realistic settlement names) are fixed in Part C's realistic commit, once. Wendigo leaves the American list for the real-names list beside the Thunderbird (to do with group 4's deities or Part C). The remaining sweep items are fixed in the group that owns each module. The full suite runs on the final 7a-2 hash before the batch is reported finished.

**Part B (two cultures share at most 40% under high fantasy) and Part C (no shape over a fifth of a culture's names, seeds 1 to 40).** Done: the limits are in `lens.json` (`styleLimit`, `shapeShare`) and tested in `tests/distinctness.test.ts`; the pairs still over are counted in `styleOverLimit`. The place and town modules followed in brief 8's milestone 5D (`docs/single-tables-brief.md` §44).

## 7a-2 content

Every entry is shared by every culture and tagged `high-fantasy`. A pattern has no tone of its own: its words carry them.

### Near-copies of fiction names, changed

| Was | Now | Too close to |
|---|---|---|
| the Prancing {heraldicBeast} | the {heraldicBeast} Who Sang | the Prancing Pony (Tolkien) |
| the Drunken Dragon | the Dragon With Hiccups | the Green Dragon (Tolkien) |

### Shared words

| Pool | Plain | Grand | Grim | Light | Strange |
|---|---|---|---|---|---|
| hfAdj | Elder, Runed, Oathbound, Warded, Spellbound, Enchanted, Charmed, Ageless | Starlit, Crowned, Everburning, Undying, Gleaming, Hallowed | Hollow, Fallen, Forsaken, Shadowed, Crownless, Wyrm-Scarred | Merry, Lucky, Singing, Honeyed, Laughing | Dreaming, Whispering, Sleepless, Moon-Mad, Wandering, Backward |
| hfOwner | Rune-Smith, Old Seer, Last Mage, Elf-Lord, Wand-Wright, Oath-Keeper | Star Queen, Dragon-Slayer, Griffin Knight, Sun King, Phoenix Queen | Hollow King, Barrow Lord, Oathbreaker, Pale Enchantress, Crownless Queen | Hedge Wizard, Muddled Mage, Sleepy Giant, Jolly Troll, Lucky Squire | Glass Witch, Dream-Reader, Moon Hermit, Clockless Sage, Mirror Queen |
| hfFolk | Fair Folk, Deep Delvers, Old Ones, Rune-Wrights, Wand-Wrights, Hidden People | Elder Kings, Star-Seers, First Mages, Giant-Kings, High Wardens | Oathbreakers, Hollow Host, Drowned Kings, Unforgiven, Wyrm-Cult | Merry Revellers, Hearth Sprites, Wandering Bards, Kindly Giants, Lantern Imps | Moon-Singers, Dream-Walkers, Stone-Singers, Mirror Folk, Unremembered |
| hfMark | Rune, Oath, Spell, Wand, Elfstone, Wardstone | Star-Crown, Dragon-Crown, Phoenix, Sunfire, Griffin-Wing | Wyrm-Bane, Doomrune, Oathbreak, Kingsfall, Ashen Crown | Lucky Rune, Moonmilk, Wishing-Stone, Honey-Spell, Toadstool | Dreamglass, Moonspell, Echo-Rune, Mirrormist, Sleeping Rune |

### English entries moved to the British cultures (99)

Each is kept, restricted to the British cultures (`c: ["british"]`), and replaced in the shared lists by the entry beside it.

| British entry | Shared replacement |
|---|---|
| {mythBeast} Shire | {mythBeast} County |
| {mythBeast} Manor | {mythBeast} Village |
| the Wishing Well of the Pixies | the Wishing Well of the Laughing Maidens |
| Merry Pixies | Merry Revellers |
| Pixie | Moonmilk |
| The {hfAdj} Shires | The {hfAdj} Counties |
| {hfMark} Hundred | {hfMark} County |
| The Wardenry of the High Mages | The Domain of the High Mages |
| The Hollow Hundred | The Hollow County |
| The Gibbet Wyrm Riding | The Gibbet Wyrm District |
| The Pixies' Riding | The Giggling Giants' District |
| The Dumpling Wizard's Hundred | The Dumpling Wizard's County |
| The Hundred of Odd Doors | The County of Odd Doors |
| The Riding That Moves at Midsummer | The District That Moves at Midsummer |
| The Parish of the {hfFolk} | The Township of the {hfFolk} |
| {hfMark} Parish | {hfMark} Township |
| {hfOwner:poss} Parish | {hfOwner:poss} Village |
| Saintless Parish of the Star Spire | The Township of the Star Spire |
| The Parish of the Dragon Bell | The Village of the Dragon Bell |
| Graveghast Parish | Graveghast Village |
| The Parish of Empty Cradles | The Village of Empty Cradles |
| Brownie-under-Thatch | Snoring-under-Thatch |
| Little Spellbinding-in-the-Wold | Little Spellbinding |
| The Parish with Two Midnights | The Village with Two Midnights |
| {hfMark} Beck | {hfMark} Stream |
| {hfOwner:poss} Burn | {hfOwner:poss} Water |
| Wyrmblood Beck | Wyrmblood Stream |
| The Weeping Oath Burn | The Weeping Oath River |
| The {hfAdj} Mere | The {hfAdj} Lake |
| Drowned King's Mere | Drowned King's Lake |
| The Kraken Tarn | The Kraken's Pool |
| The Jolly Kelpie Mere | The Jolly Frog King's Lake |
| The Mere with No Bottom | The Lake with No Bottom |
| {hfMark} Force | {hfMark} Cascade |
| The Hanged Giant's Force | The Hanged Giant's Cascade |
| The Rainbow Pixie Force | The Rainbow Sprite Cascade |
| {hfOwner:poss} Tor | {hfOwner:poss} Crest |
| The Throne Tor of the Elf Kings | The Throne Hill of the Elf Kings |
| Lich Tor | Lich Hill |
| The Pixies' Humpback | The Giggling Giant's Humpback |
| {hfMark} Dale | {hfMark} Valley |
| Sunfire Dale | Sunfire Valley |
| The Dale of Dry Bones | The Valley of Dry Bones |
| Honeyspell Dale | Honeyspell Vale |
| The Dale Where Yesterday Lingers | The Hollow Where Yesterday Lingers |
| {hfOwner:poss} Furlong | {hfOwner:poss} Plot |
| Pixie Turnip Piece | Imp's Turnip Patch |
| The Hobgoblin's Pinfold | The Grumbling Ogre's Pen |
| The {hfAdj} Grange | The {hfAdj} Farmstead |
| {hfOwner:poss} Steading | {hfOwner:poss} Homestead |
| Star-Orchard Grange | Star-Orchard Farm |
| The Golden Hen Manor Farm | The Golden Hen Farm |
| Blackrune Steading | Blackrune Homestead |
| Nightharvest Grange | Nightharvest Farmstead |
| The Pixie Pedlars' Run | The Gnome Pedlars' Run |
| The {hfAdj} Firth | The {hfAdj} Gulf |
| {hfOwner:poss} Ness | {hfOwner:poss} Point |
| Pirate Pixie Cove | Pirate Sprite Cove |
| Honeymead Holm | Honeymead Island |
| Selkie's Cradle | Sea Maiden's Cradle |
| Merrow Frolic Bay | Dolphin Frolic Bay |
| Merry Merrow Gut | Merry Mermaid Passage |
| The Napping Selkie Strand | The Napping Seal Strand |
| The Dancing Pixie Edge | The Dancing Sprite Edge |
| The Wyrm-Blighted Weald | The Wyrm-Blighted Woods |
| The Pixies' Tangle | The Sprites' Tangle |
| The Brownie's Back Garden | The House Spirit's Back Garden |
| The Pixie-Led Heath | The Heath of Wrong Turnings |
| The Pixie Pudding Hill | The Plum Pudding Hill |
| {hfOwner:poss} Howe | {hfOwner:poss} Mound |
| Dragonwatch Howe | Dragonwatch Mound |
| Doom Wyrm Howe | Doom Wyrm Mound |
| The Weeping Wyrm Moss | The Weeping Wyrm Moorland |
| {hfMark} Fen | {hfMark} Swamp |
| The Fen of the Sunken Crown | The Marsh of the Sunken Crown |
| The Moon Queen's Mere-Lands | The Moon Queen's Marshlands |
| The Frog Prince's Fen | The Frog Prince's Marsh |
| The Will-o'-Wisp Dancing Ground | The Marsh-Light Dancing Ground |
| The Fen of Upturned Stars | The Marsh of Upturned Stars |
| The {hfAdj} Eyot | The {hfAdj} Islet |
| {hfOwner:poss} Holm | {hfOwner:poss} Islet |
| The Starlit Sanctuary Holm | The Starlit Sanctuary Islet |
| The Hag Queen's Eyot | The Hag Queen's Islet |
| The Heron Wizard's Holm | The Heron Wizard's Islet |
| The Eyot That Drifts Upstream | The Islet That Drifts Upstream |
| The {hfAdj} Downs | The {hfAdj} Uplands |
| {hfMark} Down | {hfMark} Rise |
| {hfOwner:poss} Down | {hfOwner:poss} Upland |
| The Downs of the Chalk Dragon | The Uplands of the Chalk Dragon |
| The Sunfire Wolds | The Sunfire Uplands |
| The Gallows Wyrm Downs | The Gallows Wyrm Heights |
| The Grave-Wraith Wolds | The Grave-Wraith Uplands |
| The Giant's Picnic Downs | The Giant's Picnic Uplands |
| The Skipping Pixie Wolds | The Skipping Sprite Uplands |
| The Downs That Turn Over | The Uplands That Turn Over |
| {hfMark} Lea | {hfMark} Pasture |
| The Phoenix Lea | The Phoenix Pasture |
| The Bone Blossom Lea | The Bone Blossom Pasture |
| The Lea of Talking Flowers | The Pasture of Talking Flowers |

### Shapes and whole names, by module, kind and tone

| Module | Kind | Patterns | Grand | Grim | Light | Strange |
|---|---|---|---|---|---|---|
| mountainNames | peak | The {hfAdj} Peak; {hfOwner:poss} Horn; Peak of the {hfFolk} | The Throne of Stars; The Phoenix Crown | The Hollow King's Spire; Oathbreaker's Fang | The Giant's Nightcap; Old Griffin's Perch | The Peak That Dreams; The Backward Summit |
| mountainNames | range | The {hfAdj} Mountains; The {hfMark} Heights; Mountains of the {hfFolk} | The Crowns of the Elder Kings; The Dragon-Backed Thrones | The Wyrm's Ribs; The Barrows of Giants | The Sleepy Giant Hills; The Bumbling Troll Heights | The Mountains That Walk; The Teeth of Yesterday |
| mountainNames | ridge | The {hfAdj} Edge; {hfMark} Ridge; {hfOwner:poss} Spine | The Starfire Wall; The High King's Rampart | The Gibbet Wyrm Edge; The Ridge of Broken Oaths | The Dancing Sprite Edge; Troll's Elbow | The Ridge That Hums; The Sleeping Serpent's Back |
| forestNames | forest | The {hfAdj} Forest; The {hfMark} Wood; Forest of the {hfFolk} | The Crownwood of Ages; The Elder Kings' Greenwood | The Forest of Hanging Oaths; The Wyrm-Blighted Woods | The Giggling Wood; The Sprites' Tangle | The Forest That Remembers; The Wood That Walks Home |
| forestNames | grove | The {hfAdj} Grove; {hfOwner:poss} Grove; Grove of the {hfFolk} | The Grove of the Star Throne; The Phoenix Bower | The Hollow King's Copse; The Strangling Elder Grove | The Honeyed Fey Bower; The Tipsy Dryad's Copse | The Grove of Backward Leaves; The Singing Mirror Trees |
| forestNames | clearing | The {hfAdj} Glade; {hfMark} Clearing; {hfOwner:poss} Glade | The Glade of Crowned Stags; The High Moot of Elves | The Glade of Black Rites; The Oathbreaker's Stump | The Fairy Picnic Ground; The Dancing Toadstool Ring | The Clearing Where Time Naps; The Glade That Moves |
| desertNames | desert | The {hfAdj} Waste; The {hfMark} Sands; Desert of the {hfFolk} | The Empire of Glass Sands; The Sun King's Waste | The Bone Wyrm Desert; The Waste of Fallen Thrones | The Djinn's Sandpit; The Merry Mirage | The Desert That Sings at Dusk; The Sea of Sleeping Sands |
| desertNames | dune | The {hfAdj} Dunes; {hfMark} Dunes; {hfOwner:poss} Drifts | The Golden Dragon Dunes; The Sunfire Crests | The Dunes of Buried Hosts; The Shifting Barrows | The Tumbling Imp Dunes; The Camel Wizard's Humps | The Dunes That Crawl; The Whispering Red Crests |
| desertNames | rock | The {hfAdj} Rock; {hfOwner:poss} Pillar; Rock of the {hfFolk} | The Altar of the Sun Wyrm; The Colossus of Dawn | The Skull of the Last Giant; The Oathbreaker's Gibbet Rock | The Djinn's Footstool; The Winking Stone Face | The Floating Anvil; The Rock with No Shadow |
| moorNames | moor | The {hfAdj} Moor; {hfMark} Moor; Moor of the {hfFolk} | The Moor of the Elder Crown; The Starfall Heath | The Barrow-King's Moor; The Weeping Wyrm Moorland | The House Spirit's Back Garden; The Heath of Wrong Turnings | The Moor That Rearranges Itself; The Heath of Second Sight |
| moorNames | hill | The {hfAdj} Hill; {hfOwner:poss} Mound; Hill of the {hfFolk} | The Hill of the Crowned Sleeper; Dragonwatch Mound | The Barrow of the Hollow King; Doom Wyrm Mound | The Plum Pudding Hill; The Snoring Giant | The Hill That Breathes; The Hollow Hill of Echoes |
| moorNames | stone | The {hfAdj} Stone; {hfMark} Stones; {hfOwner:poss} Menhir | The Crowning Stone of Kings; The Starfire Menhir | The Wyrm-Blood Altar; The Stones of the Unforgiven | The Wishing Troll; The Tipsy Dancers | The Stone That Answers; The Uncountable Sisters |
| wetlandNames | marsh | The {hfAdj} Marsh; {hfMark} Swamp; Marsh of the {hfFolk} | The Marsh of the Sunken Crown; The Moon Queen's Marshlands | The Drowned Host Marshes; The Hydra's Wallow | The Frog Prince's Marsh; The Marsh-Light Dancing Ground | The Marsh That Dreams; The Marsh of Upturned Stars |
| wetlandNames | bog | The {hfAdj} Bog; {hfMark} Mire; {hfOwner:poss} Quag | The Bog of Buried Regalia; The Phoenix Egg Mire | The Oathbreakers' Quag; The Swallowing Corpse-King Mire | Old Troll's Bathtub; The Chuckling Mud | The Bog That Gives Things Back; The Mire of Lost Hours |
| wetlandNames | isle | The {hfAdj} Islet; {hfOwner:poss} Islet; Isle of the {hfFolk} | The Isle of the Sleeping Sword; The Starlit Sanctuary Islet | The Hag Queen's Islet; The Isle of Corpse Lanterns | The Heron Wizard's Islet; The Merry Newt Isle | The Islet That Drifts Upstream; The Isle Seen Only Once |
| grasslandNames | plain | The {hfAdj} Plains; {hfMark} Steppe; Plains of the {hfFolk} | The Fields of the Elder Host; The Griffin Kings' Plain | The Plain of a Thousand Barrows; The Wyrm-Burnt Steppe | The Centaurs' Gallop; The Laughing Grass Sea | The Plain Where Echoes Graze; The Grass That Walks by Night |
| grasslandNames | down | The {hfAdj} Uplands; {hfMark} Rise; {hfOwner:poss} Upland | The Uplands of the Chalk Dragon; The Sunfire Uplands | The Gallows Wyrm Heights; The Grave-Wraith Uplands | The Giant's Picnic Uplands; The Skipping Sprite Uplands | The Uplands That Turn Over; The Chalk Figure's Walk |
| grasslandNames | meadow | The {hfAdj} Meadow; {hfMark} Pasture; Meadow of the {hfFolk} | The Coronation Meadow of Elves; The Phoenix Pasture | The Meadow of Silent Knights; The Bone Blossom Pasture | The Unicorns' Nursery; The Buttercup Spell Meadow | The Meadow Always at Noon; The Pasture of Talking Flowers |
| lands | country | The {hfAdj} Realm; The {hfMark} Lands; Realm of the {hfFolk} | The Kingdom of the Dawn Throne; The Elder Dominion | The Blighted Crown Lands; The Realm of the Corpse Lord | The Merry Kingdom of Winks; The Land of Plentiful Pies | The Country That Is Not Mapped; The Realm Behind the Mist |
| lands | shire | The {hfAdj} Counties; {hfMark} County; {hfOwner:poss} Fief | The Griffin Lords' County; The Domain of the High Mages | The Hollow County; The Gibbet Wyrm District | The Giggling Giants' District; The Dumpling Wizard's County | The County of Odd Doors; The District That Moves at Midsummer |
| lands | parish | The Township of the {hfFolk}; {hfMark} Township; {hfOwner:poss} Village | The Township of the Star Spire; The Village of the Dragon Bell | Graveghast Village; The Village of Empty Cradles | Snoring-under-Thatch; Little Spellbinding | Much Dreaming Parva; The Village with Two Midnights |
| farmland | field | The {hfAdj} Field; {hfMark} Acre; {hfOwner:poss} Plot | The Field of the Phoenix Harvest; King's Dragon-Furrow | Wyrm-Salted Acre; The Field of Sown Teeth | Scarecrow Wizard's Patch; Imp's Turnip Patch | The Field That Ploughs Itself; Moonbarley Acre |
| farmland | enclosure | The {hfAdj} Close; {hfMark} Fold; {hfOwner:poss} Paddock | The Griffin Paddock; The Unicorn Stud of Kings | The Bone-Fenced Fold; The Manticore Pen | The Grumbling Ogre's Pen; Dragonling Nursery Close | The Fold with No Gate; The Counting-Sheep Paddock |
| farmland | farm | The {hfAdj} Farmstead; {hfMark} Farm; {hfOwner:poss} Homestead | Star-Orchard Farm; The Golden Hen Farm | Blackrune Homestead; The Farm of the Last Scream | Bumbling Spell Farm; The Giant's Smallholding | Nightharvest Farmstead; The Farm Where Eggs Whisper |
| hillsValleys | hill | The {hfAdj} Hill; {hfOwner:poss} Crest; Hill of the {hfFolk} | The Throne Hill of the Elf Kings; The Dragon Beacon Hill | The Mound of the Hollow King; Corpse-King Hill | Tickled Giant Hill; The Giggling Giant's Humpback | The Hill That Is a Sleeper; The Hill of Doors |
| hillsValleys | ridge | The {hfAdj} Ridge; {hfMark} Edge; {hfOwner:poss} Hogback | The Rampart of the Star Queen; Phoenix Flame Edge | Wyrmbone Ridge; The Edge of Fallen Banners | The Troll's Slide; Wizard's Wobble Ridge | The Ridge That Coils; The Edge of Another World |
| hillsValleys | valley | The {hfAdj} Vale; {hfMark} Valley; Vale of the {hfFolk} | The Vale of Everlasting Kings; Sunfire Valley | The Valley of Dry Bones; Oathbreaker's Bottom | The Vale of Long Naps; Honeyspell Vale | The Valley Without Echoes; The Hollow Where Yesterday Lingers |
| riversInland | stream | The {hfAdj} Brook; {hfMark} Stream; {hfOwner:poss} Water | The Silver Stream of Queens; Dragongold Water | Wyrmblood Stream; The Weeping Oath River | Giggling Nixie Brook; The Wizard's Drip | The Brook That Flows Uphill; Whisperwater |
| riversInland | lake | The {hfAdj} Lake; {hfMark} Water; Lake of the {hfFolk} | The Mirror of the Star Throne; The Lake of the Waiting Sword | Drowned King's Lake; The Kraken's Pool | Mermaid's Paddling Pool; The Jolly Frog King's Lake | The Lake That Dreams of the Sea; The Lake with No Bottom |
| riversInland | falls | The {hfAdj} Falls; {hfMark} Cascade; {hfOwner:poss} Leap | The Crownfall Cataract; Phoenix Veil Falls | The Hanged Giant's Cascade; The Thundering Wyrm Spout | Troll's Shower; The Rainbow Sprite Cascade | The Falls That Rise; The Silent Cataract of Voices |
| seasLakes | sea | The {hfAdj} Sea; The {hfMark} Sea; Sea of the {hfFolk} | The Sea of the Dawn Crown; The Emperor Serpent's Ocean | The Sea of Drowned Banners; The Leviathan's Maw | The Mermaids' Millpond; The Bubbling Sprite Sea | The Sea That Dreams; The Glass-Still Ocean of Voices |
| seasLakes | bay | The {hfAdj} Bay; {hfMark} Bay; {hfOwner:poss} Haven | The Bay of the Golden Fleet of Elves; Sea-Dragon Anchorage | Wreckwyrm Bay; The Bight of Sunken Oaths | Sea Maiden's Cradle; Dolphin Frolic Bay | The Bay Where Tides Stand Still; Moonwrack Bight |
| seasLakes | inlet | The {hfAdj} Gulf; {hfMark} Inlet; {hfOwner:poss} Fjord | The Fjord of the Giant-Kings' Longships; Starfire Sound | Corpse-Light Creek; The Gullet of the Deep Wyrm | Otter Wizard's Creek; The Tickling Tide Inlet | The Inlet That Goes On Forever; Echo-Sleeper Fjord |
| coastsIslands | cove | The {hfAdj} Cove; {hfMark} Cove; {hfOwner:poss} Cove | The Cove of the Silver Swan-Ships; Trident King's Quay | Siren's Boneyard Cove; The Cove of the Wyrm-Banners | Pirate Sprite Cove; The Napping Seal Strand | The Cove Beneath the Waves; Moonshell Hollow Cove |
| coastsIslands | headland | The {hfAdj} Head; {hfOwner:poss} Point; Cape of the {hfFolk} | The Beacon Cape of the Elder Kings; Griffinwatch Head | Wrecker Wyrm Point; The Cape of Last Farewells | Waving Giant Head; The Puffin Mage's Nose | The Headland That Turns Its Face; Cape Mirage-of-Towers |
| coastsIslands | island | The {hfAdj} Isle; {hfOwner:poss} Isle; Isle of the {hfFolk} | The Isle of the Evergreen Throne; The Sapphire Phoenix Isle | The Isle of the Bone Tower; Wyrm-Sleep Rock | The Isle of Dancing Crabs and Wizards; Honeymead Island | The Island That Sails; The Isle That Is a Shell |
| seaCharts | reef | The {hfAdj} Reef; {hfMark} Rocks; {hfOwner:poss} Teeth | The Coral Crown of the Sea King; The Pearl Throne Reef | The Drowned Giant's Knuckles; Shipbane Wyrm Reef | The Mermaid's Comb; Tickle-Keel Ledges | The Reef That Shifts at Night; The Singing Skerries |
| seaCharts | bank | The {hfAdj} Bank; {hfMark} Shoals; {hfOwner:poss} Sands | The Dragon Hoard Bank; Sunfire Gold Shallows | The Graveyard of Oathbreakers' Keels; Wraithwater Shoals | The Walrus Wizard's Wallow; Sandcastle Sprite Bank | The Bank That Is a Sleeping Whale; The Vanishing Moon Shoals |
| seaCharts | channel | The {hfAdj} Channel; {hfMark} Passage; {hfOwner:poss} Gut | The Royal Road of the Swan-Ships; The Starlit Narrows | The Kraken's Throat; The Passage of the Drowned Oath | The Dolphin Bard's Run; Merry Mermaid Passage | The Channel Open One Day in Seven; The Backward-Tide Passage |
| routeNames | road | The {hfAdj} Road; {hfMark} Way; Road of the {hfFolk} | The Processional of the Dragon Throne; The High King's Starway | The Gibbet Road of the Corpse-King; Wyrm-Scorched Way | The Tinker Wizard's Cart Track; Toadstool Lane | The Road That Chooses; The Way with One End |
| routeNames | trade | The {hfAdj} Trade Road; {hfMark} Road; {hfOwner:poss} Way | The Moonsilver Way; The Phoenix Spice Road | The Bone-Merchants' Road; The Cursed Coin Way | The Gnome Pedlars' Run; The Cheese Wizard's Road | The Dream-Traders' Road; The Market Way of Shadows |
| routeNames | pilgrim | The {hfAdj} Pilgrim Way; {hfMark} Path; Path of the {hfFolk} | The Stair to the Throne of Stars; The Ascent of the Elder Flame | The Penance Road of Oathbreakers; The Barefoot Barrow Path | The Merry Hermit's Ramble; The Blistered Bard's Path | The Path Walked Only Backward; The Pilgrimage to Nowhere Twice |
| streetNames | streets | The {hfAdj} Way; {hfMark} Street; {hfOwner:poss} Row | Kingsway of the Dawn Crown; Street of Silver Banners | Gallows Wyrm Lane; The Street of Bone Lamps | Giggling Gnome Row; Wizard's Wobble Lane | The Street That Turns Over; Lane of Borrowed Shadows |
| streetNames | squares | The {hfAdj} Square; {hfMark} Market; Square of the {hfFolk} | Crown Square of the Elder Throne; The Phoenix Plaza | Oathbreakers' Gallows Square; The Square of Hanged Mages | Cheerful Giants' Fair; The Dancing Cobbles | The Square With No Corners; Market of Borrowed Hours |
| streetNames | districts | The {hfAdj} Quarter; {hfMark} Ward; Quarter of the {hfFolk} | The Mages' Citadel Quarter; The Dragon-Crown Heights | The Corpse-King's Ward; Barrow Gate Warren | Merry Lantern Quarter; The Gnomes' Pudding Ward | The Quarter That Wanders; The Ward of Second Moons |
| innNames | inn | the {hfAdj} Hearth; the {hfOwner:poss} Rest; the {hfMark} Lantern | the Star-Crowned Hearth; the Phoenix Gate | the Hollow King's Rest; the Last Candle Before the Barrow | the Snoring Giant; the Wizard's Tea-Cosy | the House That Moves Overnight; the Door With Two Sides |
| innNames | tavern | the {hfAdj} Tankard; the {hfOwner:poss} Cask; the Tankard of the {hfFolk} | the Golden Goblet of Kings; the Dragon-Slayer's Flagon | the Hanged Oath; the Bleeding Cask | the Tipsy Troll; the Merry Mage's Mug | the Bottomless Tankard; the Cup That Remembers |
| innNames | eating | the {hfAdj} Ladle; the {hfOwner:poss} Kitchen; the Table of the {hfFolk} | the Banquet Hall of the Sun King; the Elder Feast | the Wyrm's Last Supper; the Bone-Broth Cauldron | the Dumpling Wizard; the Dancing Spoon | the Table Set for Tomorrow; the Soup of Forgotten Names |
| buildingNames | defence | The {hfAdj} Tower; {hfMark} Keep; {hfOwner:poss} Bastion | The Dawn Citadel of the Elder Kings; The Phoenix Battlements | The Hollow King's Barbican; Wyrm-Scarred Gatehouse | The Grumbling Giants' Gate; The Wizard's Wobbly Turret | The Tower That Leans Away; The Gate That Opens Inward Twice |
| buildingNames | residence | The {hfAdj} House; {hfOwner:poss} Estate; The {hfMark} Hall | The Palace of Nine Thrones; The Sun King's Summer Hall | The Hall of Hanging Oaths; The Barrow-Lord's Estate | The Gnome Cottage of Many Chimneys; The Giggling Gatehouse Lodge | The House With Seven Midnights; The Mansion That Sleeps in Winter |
| buildingNames | civic | The {hfAdj} Council Hall; {hfOwner:poss} Court; The {hfMark} Assembly | The High Council of Mages; The Throne Hall of Stars | The Court of Black Verdicts; The Gallows Assize | The Court of Small Complaints; The Wand-Wrights' Guildhall | The Hall of Unwritten Laws; The Court That Sits Backward |
| monumentNames | statue | The {hfAdj} Statue; Statue of the {hfOwner}; {hfOwner:poss} Colossus | The Colossus of the Sun King; The Phoenix Queen in Silver | The Weeping Statue of the Hollow King; The Chained Giant | The Statue That Winks; The Grumbling Troll in Bronze | The Statue That Moves at Night; The Faceless Queen |
| monumentNames | stone | The {hfAdj} Stone; {hfMark} Stone; Stone of the {hfFolk} | The Coronation Stone of Elf-Kings; The Starfall Obelisk | The Oathbreaker's Stone; The Weeping Gravestone | The Wishing Stone of Frogs; The Dancing Stones of Gnomes | The Stone That Hums Backward; The Stone That Is Always Warm |
| monumentNames | tomb | The {hfAdj} Tomb; {hfOwner:poss} Barrow; Tomb of the {hfFolk} | The Mausoleum of the Dragon Kings; The Tomb of the Last High Mage | The Barrow of the Corpse-King; The Unquiet Crypt | The Old Giant's Napping Mound; The Merry Sleeper's Tomb | The Tomb Found Open Each Dawn; The Barrow With No Door |
| mysticOrders | esoteric | The {hfAdj} Order of {town}; The {town} Lodge; {hfMark} Circle of {town} | The Order of the Throne of Stars; The Sunfire Lodge | The Brotherhood of the Hollow Crown; The Lodge of Broken Oaths | The Merry Order of Honey-Spells; The Society of Tea-Drinking Mages | The Order of the Unwritten Page; The Circle That Meets Yesterday |
| mysticOrders | arcane | The {hfAdj} Conclave of {town}; The {town} Conclave; {hfOwner:poss} Circle of {town} | The High Conclave of Mages; The Wardens of the Elder Flame | The Conclave of Ash and Oath; The Hollow Circle of Binders | The Wand-Wrights' Guild of Wobbles; The Tipsy Sorcerers' Circle | The Conclave of Mirrored Hours; The Circle That Spells Backward |
| mysticOrders | holy | The {hfAdj} Brotherhood of {town}; Order of {town}; {hfMark} Chapter of {town} | The Order of the Dawn Flame; The Chapter of the Starlit Vow | The Order of the Last Candle; The Weeping Chapter of Ashes | The Brothers of the Blessed Pudding; The Merry Pilgrims of the Hearth | The Order of the Silent Bell; The Chapter That Prays Backward |
| martialOrders | unit | The {hfAdj} Legion of {town}; {hfOwner:poss} Company of {town}; The {hfMark} Host of {town} | The Dragon-Crown Legion; The Phoenix Guard | The Hollow Host; The Legion of the Fallen Banners | The Jolly Giants' Marching Band; The Dumpling Lancers | The Legion That Marches in Sleep; The Mirror Host |
| martialOrders | chivalric | The {hfAdj} Knights of {town}; Knights of {town}; Order of the {hfMark} of {town} | The Knights of the Star Throne; The Order of the Dragon-Slayers | The Knights of the Hollow Oath; The Order of the Ashen Crown | The Knights of the Lucky Spur; The Jolly Order of the Gilded Teapot | The Knights Who Guard Nothing; The Order of the Unfinished Quest |
| martialOrders | mercenary | The {hfAdj} Company of {town}; {hfOwner:poss} Lances of {town}; The {hfMark} Blades of {town} | The Golden Griffin Company; The Free Lances of the Sun King | The Wyrm-Scarred Blades; The Company of Black Coin | The Bargain Blades; The Lucky Coin Lances | The Company That Fights for Dreams; The Blades of Borrowed Names |
| underworldGroups | thieves | The {hfAdj} Hand of {town}; The {town} Thieves; {hfMark} Cutpurses of {town} | The Crown-Stealers of the Silver Court; The Guild of Lost Treasuries | The Brotherhood of the Black Purse; The Gallows Hand | The Light-Fingered Gnome Guild; The Jolly Pilferers | The Thieves Who Steal Echoes; The Hand That Takes the Morrow |
| underworldGroups | assassins | The {hfAdj} Knife of {town}; Order of {town} Blade; {hfOwner:poss} Silence of {town} | The Order of the Midnight Crown; The Sunless Blades | The Brotherhood of the Last Breath; The Hollow Knife | The Polite Poisoners' Society; The Cheerful Dagger Club | The Order of the Unseen Hour; The Knife That Is Not There |
| underworldGroups | gang | The {hfAdj} Gang of {town}; {hfOwner:poss} Crew of {town}; The {town} Gang | The Crown Street Lords; The Dragon-Scale Mob | The Gallows Dogs; The Black Wyrm Gang | The Muffin Rascals; The Giggling Gutter Boys | The Gang That Walks Backward; The Mirror Street Mob |
| tradeGuilds | craft | The {hfAdj} Guild of {town}; Guild of {town}; {hfMark} Smiths of {town} | The Guild of Star-Smiths; The Honoured Wand-Wrights | The Guild of Grave-Diggers and Bone-Setters; The Wyrmbone Carvers | The Worshipful Guild of Tipsy Brewers; The Merry Candlemakers | The Guild of Clockless Clockmakers; The Weavers of Coming Cloth |
| tradeGuilds | merchant | The {hfAdj} Trading Company of {town}; {hfOwner:poss} Counting-House of {town}; Merchants of {town} | The Dragon-Hoard Trading Company; The Merchant Princes of the Silver Coast | The Black Ledger Company; The Merchants of the Hollow Coin | The Honest Gnome Haggling House; The Lucky Penny Traders | The Company of Unweighed Goods; The Merchants Who Sell Echoes |
| tradeGuilds | chartered | The {hfAdj} Charter Company of {town}; {hfMark} Chartered Company of {town}; The Chartered Company of {town} | The Royal Charter of the Star Throne; The Honourable Dragon Company | The Company of the Hollow Charter; The Black Seal Company | The Chartered Company of Merry Pedlars; The Very Honourable Hat Company | The Company Chartered by No One; The Charter of Unwritten Seas |
| adventureCompanies | company | The {hfAdj} Company of {town}; {hfOwner:poss} Band of {town}; Company of {town} | The Dragon-Slayers of the Dawn; The Band of the Last Star | The Oathbreaker's Band; The Company of Ash | The Lucky Boots Company; The Bumbling Heroes' Society | The Company That Never Left; The Seekers of the Moving Door |
| adventureCompanies | expedition | The {hfAdj} Expedition from {town}; {hfOwner:poss} Expedition to {town}; The {town} Expedition | The Grand Expedition to the Star Throne; The Phoenix Survey | The Last Expedition to the Hollow Crown; The Doomed Survey of Wyrm Isle | The Teacup Expedition; The Merry Mapmakers' Outing | The Expedition to Yesterday; The Survey of the Walking Hills |
| adventureCompanies | hunters | The {hfAdj} Hunt of {town}; {hfOwner:poss} Hunters of {town}; Hunters of {town} | The Wyrm-Slayers of the High Court; The Griffin Hunters | The Hunters of the Hollow King; The Bone-Gatherers | The Dragon-Chasing Club; The Grumbling Troll Trappers | The Hunters of the Unseen Beast; The Hunt That Never Starts |
| powerFactions | council | The {hfAdj} Council of {town}; Council of {town}; {hfOwner:poss} Court of {town} | The High Council of the Star Throne; The Conclave of Elder Kings | The Council of Hollow Crowns; The Black Seat Council | The Council of Small Grievances; The Dumpling Assembly | The Council That Meets Next Year; The Seated Shadows |
| powerFactions | faction | The {hfAdj} Faction of {town}; {hfMark} Banner of {town}; Faction of {town} | The Sunfire Banner; The Phoenix Throne Faction | The Ashen Crown Faction; The Banner of Broken Oaths | The Lucky Clover Faction; The Merry Kingmakers | The Faction of the Unsigned; The Banner Without Colours |
| powerFactions | secret | The {hfAdj} Cabal of {town}; {hfOwner:poss} Whisper in {town}; Cabal of {town} | The Cabal of the Hidden Throne; The Silver Veil | The Cabal of the Hollow Hand; The Black Whisper | The Secret Society of Cake Lovers; The Cabal of Cheerful Plotters | The Cabal That Forgets Itself; The Whisper Behind the Mirror |
| supernaturalCourts | fey | The {hfAdj} Court of {town}; Court of {town}; {hfOwner:poss} Gathering of {town} | The Court of Everlasting Spring; The Starlit Queen's Court | The Thorn Court of Broken Promises; The Court of the Hidden Barrow | The Merry Gathering of Hearth Sprites; The Court of Giggling Moths | The Court That Dances Backward; The Court of Unremembered Names |
| supernaturalCourts | blood | The {hfAdj} Court of {town}; {hfOwner:poss} House of {town}; House of {town} | The Crimson Throne of Night; The Elder House of the Dusk | The House of Red Dusk; The Court of the Pale Feast | The Garlic-Shy Gathering; The Court of Polite Fangs | The Court That Casts No Reflection; The House of Hourglass Blood |
| supernaturalCourts | pack | The {hfAdj} Pack of {town}; {hfOwner:poss} Hunt of {town}; Pack of {town} | The Moon-Crowned Pack; The Moon-Silver Court | The Pack of the Hollow Moon; The Howling Dead Hunt | The Pack of Cheerful Pups; The Tail-Chasing Hunt | The Pack That Howls at Noon; The Hunt of Borrowed Teeth |
| sacredPlaces | place | the {hfAdj} Shrine; the Sanctum of the {hfFolk}; the {hfMark} Altar; the {hfAdj} {sacredLand} of the {hfFolk} | the Temple of the Throne of Stars; the Sky Altar of the First Mages; the High Sanctum of the Phoenix; the Mountain of the Crowned Flame | the Barrow Shrine of the Hollow King; the Altar of Broken Oaths; the Well of the Weeping Wyrm; the Black Grove of the Unforgiven | the Chapel of the Lucky Toad; the Shrine of Misplaced Spoons; the Wishing Well of the Laughing Maidens; the Hermit Wizard's Kettle Stone | the Shrine That Dreams; the Well of Unasked Questions; the Temple Seen Only by Moonlight; the Stone That Remembers Tomorrow |

## The retagging (the owner's decisions)

The first sorting was unsure of 529 rows. Each is in one of three groups. Ordinary words and real names are set in `scripts/style7a/retag.mjs`. Words tagged by mistake came mostly from one rule, in the 5a noun lists and the 5b lists of streets, inns, buildings and monuments: the ninth word of a list was made fantastic by its place. In the 5b lists a word is now fantastic only with its own mark (`Elf Walk!`).

### Ordinary kinds of thing, now realistic (85), with their eras

| Word | Eras |
|---|---|
| Assembly House | AN-EM |
| Atlantic | all eras |
| Bar Strait | all eras |
| Bone Tower | MD-EM |
| Cave Square | AN-MD |
| Cave Temple | AN-MD |
| Cocoa Board House | MO |
| Coffee Exchange | ST-MO |
| Collector's Residence | EM-MO |
| Comet | all eras |
| Cork Vale | all eras |
| Corsair's Road | MD-ST |
| Council House | MD-IS |
| Drummers' | MD-ST |
| Dungeon | MD-EM |
| Etruscan | all eras |
| Etruscan Plain | all eras |
| Fair Field | all eras |
| Fig Field | all eras |
| Ford House | MD-MO |
| Forest | all eras |
| Gallic Plain | all eras |
| Governor's Mansion | EM-ST |
| Governor's Office | EM-MO |
| Grove Rest | MD-MO |
| Hanging Tree Fort | AN-MD |
| Hearth Hall | AN-MD |
| Heroes' Plain | all eras |
| Heron Marsh | all eras |
| Hippo Bay | all eras |
| Hippo Point | all eras |
| Hog's Back | all eras |
| Horse Stone | all eras |
| Iron Tower | MD-EM |
| Lantern Tower | MD-EM |
| Latin Plain | all eras |
| Lonesome Road Halt | ST-MO |
| Maelstrom Channel | all eras |
| Maelstrom Strait | all eras |
| Magistracy | MD-EM |
| Magistrate's Office | MD-MO |
| Market Hall | MD-IS |
| Mayor's Parlour | ST-IS |
| Mead Tavern | MD-EM |
| Mine Offices | ST-MO |
| Mist Moor | all eras |
| Mistletoe Grove | all eras |
| Moorish Alley | MD-MO |
| Moorish Chapel | MD-IS |
| Moorish Emirate | MD-EM |
| Moorish Field | all eras |
| Moorish Fountain | MD-IS |
| Moorish Plain | all eras |
| Moorish Tavern | MD-IS |
| Moorish Tower | MD-ST |
| Moorish Vale | all eras |
| Mound | all eras |
| Mountain Square | all eras |
| Mountain Temple | AN-MD |
| Museum of Antiquities | ST-IS |
| Navigator's Stone | all eras |
| Oubliette | MD-EM |
| Overseas Province | EM-ST |
| Palace of the Caliph | MD-EM |
| Palace of the Shah | MD-ST |
| Palisade | AN-MD |
| Robber Knight's | MD-EM |
| Saint's Shrine | MD-IS |
| Smugglers' Road | MD-MO |
| Smugglers' Track | MD-MO |
| Snow Pass Halt | MD-MO |
| Spring Mound | all eras |
| Spring Quarter | all eras |
| Spring Shrine | all eras |
| Spring Tavern | MD-MO |
| Summit Cairn | all eras |
| Tiled Fountain | MD-IS |
| Tomb Quarter | MD-MO |
| Totem Post | all eras |
| Wassail House | MD-EM |
| Whirlpool Channel | all eras |
| Wind Valley | all eras |
| Windmill Plain | MD-IS |
| Wreckers' | MD-ST |
| Wreckers' Reef | MD-ST |

### Real famous names, removed and added to the real-names list (1)

- Etruscan League

### Folklore, myth and invention, still fantastic (395)

| Word or pattern | Tags |
|---|---|
| {creature:poss} Cairn | high-fantasy |
| {element}-{edge} | high-fantasy |
| {fanTarget}-Bane | high-fantasy |
| {fixed} | high-fantasy, steampunk |
| {fstSprite} Glade | high-fantasy |
| {heraldicBeast:poss} Road | high-fantasy |
| {mythBeast:poss} Back | high-fantasy |
| {mythBeast:poss} Barrow | high-fantasy |
| {mythBeast:poss} Bones | high-fantasy |
| {mythBeast:poss} Gate | high-fantasy |
| {mythBeast:poss} Lair | high-fantasy |
| {mythBeast:poss} Tooth | high-fantasy |
| {mythBeast} Belt | space-opera |
| {mythBeast} Brook | high-fantasy |
| {mythBeast} Country | high-fantasy |
| {mythBeast} Falls | high-fantasy |
| {mythBeast} Farm | high-fantasy |
| {mythBeast} Field | high-fantasy |
| {mythBeast} Fold | high-fantasy |
| {mythBeast} Gorge | high-fantasy |
| {mythBeast} Green | high-fantasy |
| {mythBeast} Heath | high-fantasy |
| {mythBeast} Hill | high-fantasy |
| {mythBeast} Hollow | high-fantasy |
| {mythBeast} Lake | high-fantasy |
| {mythBeast} Land | high-fantasy |
| {mythBeast} Manor | high-fantasy |
| {mythBeast} March | high-fantasy |
| {mythBeast} Marsh | high-fantasy |
| {mythBeast} Moor | high-fantasy |
| {mythBeast} Nebula | space-opera |
| {mythBeast} Pass |  |
| {mythBeast} Peak | high-fantasy |
| {mythBeast} Plain | high-fantasy |
| {mythBeast} Plains | high-fantasy |
| {mythBeast} Pool | high-fantasy |
| {mythBeast} Province | high-fantasy |
| {mythBeast} Quarry | high-fantasy |
| {mythBeast} Ravine | high-fantasy |
| {mythBeast} Reach | space-opera |
| {mythBeast} Ridge | high-fantasy |
| {mythBeast} Rock | high-fantasy |
| {mythBeast} Shire | high-fantasy |
| {mythBeast} Spring | high-fantasy |
| {mythBeast} Star | space-opera |
| {mythBeast} Stone | high-fantasy |
| {mythBeast} Swamp | high-fantasy |
| {mythBeast} Terraces | high-fantasy |
| {mythBeast} Vale | high-fantasy |
| {mythBeast} World | space-opera |
| {mythFuse} Grove | high-fantasy |
| {mythFuse} Road | high-fantasy |
| {mythFuse}hold | high-fantasy |
| {mythFuse}home | high-fantasy |
| {mythFuse}wood | high-fantasy |
| {nLandC} {nDesertDune} | high-fantasy |
| {nLandC} {nFarmFarm} | high-fantasy |
| {nLandC} {nGrassDown} | high-fantasy |
| {nLandC} {nHillValley} | high-fantasy |
| {nLandC} {nLandD} | high-fantasy |
| {nLandC} {nLandsShire} | high-fantasy |
| {nLandC} {nMoorHill} | high-fantasy |
| {nLandC} {nMountainRidge} | high-fantasy |
| {nLandC} {nRiverLake} | high-fantasy |
| {nLandC} {nWetBog} | high-fantasy |
| {nLandC} {nWoodGrove} | high-fantasy |
| {nRouteC} {nRouteRoad} | high-fantasy |
| {nSacredC} {nSacredD} | high-fantasy |
| {nSacredC} {nSacredWater} | high-fantasy |
| {nWaterC} {nChartReef} | high-fantasy |
| {nWaterC} {nCoastCove} | high-fantasy |
| {nWaterC} {nSeaInlet} | high-fantasy |
| {nWaterC} {nWaterD} | high-fantasy |
| {seaMonster} Bay | high-fantasy |
| {seaMonster} Reef | high-fantasy |
| {seaMonster} Sea | high-fantasy |
| {town} Hold | high-fantasy |
| {town} Riders' Hall | high-fantasy |
| {wildMetal} Hold | high-fantasy |
| Ancestor | high-fantasy |
| Ancestor Lands | high-fantasy |
| Ancestor Pen | high-fantasy |
| Ancestor Quarter | high-fantasy |
| Ancestor Shrine | high-fantasy |
| Ancestors' | high-fantasy |
| Antlered | high-fantasy |
| Ark Guardian | high-fantasy |
| Barrow Dead Mound | high-fantasy |
| Barrow Dead's | high-fantasy |
| Barrow Dead's Howe | high-fantasy |
| Barrow of the {figure} | high-fantasy |
| Bat Lord | high-fantasy |
| Bat Lord Farm | high-fantasy |
| Bat Lord Forest | high-fantasy |
| Bat Lord Hill | high-fantasy |
| Bat Lord Inlet | high-fantasy |
| Bat Lord Island | high-fantasy |
| Bat Lord Isle | high-fantasy |
| Bat Lord Path | high-fantasy |
| Bat Lord Province | high-fantasy |
| Bat Lord Road | high-fantasy |
| Bat Lord Rock | high-fantasy |
| Bat Lord Spur | high-fantasy |
| Bat Lord Stone | high-fantasy |
| Bat Lord Track | high-fantasy |
| Bat Lord's | high-fantasy |
| Bell Under the Sea | high-fantasy |
| Bell Under the Sea Reef | high-fantasy |
| Blue Men | high-fantasy |
| Blue Men's Loch | high-fantasy |
| Blue Men's Reef | high-fantasy |
| Blue Men's Sound | high-fantasy |
| Blue Ox | high-fantasy |
| Blue Wolf | high-fantasy |
| Blue Wolf Statue | high-fantasy |
| Blue Wolf Tavern | high-fantasy |
| Bog Man's Bog | high-fantasy |
| Buried | high-fantasy |
| Buried City | high-fantasy |
| Cailleach's Path | high-fantasy |
| Cailleach's Seat | high-fantasy |
| Cailleach's Stone | high-fantasy |
| Cave Crocodile |  |
| City of {wildMetal} | high-fantasy |
| Cloud Palace |  |
| Colossus of {deity} | high-fantasy |
| Condor Lord |  |
| Dancing Stone | high-fantasy |
| Dead Men's | high-fantasy |
| Death Worm | high-fantasy |
| Death Worm Rock | high-fantasy |
| Devil's Stone | high-fantasy |
| Emperor Under the Mountain's Realm | high-fantasy |
| Fin Folk | high-fantasy |
| Fionn's | high-fantasy |
| Fire | high-fantasy |
| Fire Dance Court |  |
| Flying Dutchman's | high-fantasy |
| Fox Clearing |  |
| Fox Headland |  |
| Fox Hill |  |
| Fox Lake |  |
| Fox Lands |  |
| Fox Marsh |  |
| Fox Pasture |  |
| Fox Path |  |
| Fox Reef |  |
| Fox Ridge |  |
| Fox Road |  |
| Fox Rock |  |
| Fox Track |  |
| Fox's |  |
| Glimmer | high-fantasy |
| Grey Wolf | high-fantasy |
| grimoire | high-fantasy |
| Hall of the {tree:pl} | high-fantasy |
| Halls of {town} | high-fantasy |
| Hobgoblin Green | high-fantasy |
| Hounds' |  |
| Hyena Amba |  |
| Hyena Clearing |  |
| Hyena Dune |  |
| Hyena Field |  |
| Hyena Moor |  |
| Hyena Plain |  |
| Hyena Ridge |  |
| Hyena's |  |
| Jackal Grove |  |
| Jackal Pen |  |
| Jackal Ridge |  |
| Jackal Valley |  |
| Jackal's |  |
| Jaguar |  |
| Lady of the Lake's Isle | high-fantasy |
| Lady's Lake | high-fantasy |
| Lake of the Dead | high-fantasy |
| Lamp Cove | high-fantasy |
| Lantern Bog | high-fantasy |
| Lantern Flat | high-fantasy |
| Lantern Floodplain | high-fantasy |
| Lightning | high-fantasy |
| Lightning Bird | high-fantasy |
| Lightning Bird Statue | high-fantasy |
| Lightning Desert | high-fantasy |
| Lightning Halt | high-fantasy |
| Lightning Hill | high-fantasy |
| Lightning Ridge | high-fantasy |
| Lion of the Hills |  |
| Lion's |  |
| Little People |  |
| Little People Farm |  |
| Little People Forest |  |
| Little People Inlet |  |
| Little People Island |  |
| Little People Isle |  |
| Little People Path |  |
| Little People Province |  |
| Little People Road |  |
| Little People Spur |  |
| Little People Stone |  |
| Little People Track |  |
| Little People's |  |
| Lost | high-fantasy |
| Masked | high-fantasy |
| mirror | high-fantasy |
| Moon | high-fantasy |
| Moon Quarter |  |
| Moon-Dark Eve / Eclipse Feast | high-fantasy |
| Moorish | high-fantasy |
| Moorish Treasure | high-fantasy |
| Mother's | high-fantasy |
| Mother's Acre | high-fantasy |
| Mother's Grove | high-fantasy |
| Mother's Meadow | high-fantasy |
| Mother's Path | high-fantasy |
| Mother's Stone | high-fantasy |
| Mother's Stream | high-fantasy |
| Nicor | high-fantasy |
| Paul Bunyan Statue | high-fantasy |
| Pillars Strait | high-fantasy |
| Plain of Delight | high-fantasy |
| Puma |  |
| Puma Farm |  |
| Puma Forest |  |
| Puma Hill |  |
| Puma Inlet |  |
| Puma Island |  |
| Puma Isle |  |
| Puma Path |  |
| Puma Province |  |
| Puma Road |  |
| Puma Spur |  |
| Puma Stone |  |
| Puma Track |  |
| Quetzal Bay |  |
| Quetzal Bog |  |
| Quetzal Channel |  |
| Quetzal Cove |  |
| Quetzal Falls |  |
| Quetzal Field |  |
| Quetzal King | high-fantasy |
| Quetzal Moor |  |
| Quetzal Path |  |
| Quetzal Range |  |
| Quetzal Road |  |
| Quetzal Spring |  |
| Quetzal Track |  |
| Quetzal Vale |  |
| Quetzal Valley |  |
| Rainmaker's Hut | high-fantasy |
| Raven |  |
| Raven's Road |  |
| Ring of {thingDomain} / Crown of {thingDomain} / the {thingDomain} Stone | high-fantasy |
| Road of the {number} Gods | high-fantasy |
| Salmon of Knowledge Fall | high-fantasy |
| Scarab |  |
| Scarab Clearing |  |
| Scarab Dune |  |
| Scarab Field |  |
| Scarab Isle |  |
| Scarab King | high-fantasy |
| Scarab Range |  |
| Scarab Stone |  |
| Scarab Valley |  |
| Sea Horse Channel |  |
| Sea Horse Inlet |  |
| Sea Horse Reef |  |
| Sea Horse Sound |  |
| Sea Palace |  |
| Sea Wife | high-fantasy |
| Sea Wife's Reef | high-fantasy |
| Sea Wife's Strait | high-fantasy |
| Shades | high-fantasy |
| Shades' | high-fantasy |
| Shades' Alley | high-fantasy |
| Shades' Mountains | high-fantasy |
| Shades' Province | high-fantasy |
| Shades' Tower | high-fantasy |
| Skeleton Desert | high-fantasy |
| Sky | high-fantasy |
| Sky Father's Peak | high-fantasy |
| Sky Palace | high-fantasy |
| Sky Shrine | high-fantasy |
| Sky Square | high-fantasy |
| Sky Well | high-fantasy |
| Sky's | high-fantasy |
| Snow Woman | high-fantasy |
| Spider Clearing |  |
| Spider Dune |  |
| Spider Field |  |
| Spider Pasture |  |
| Spider Ridge |  |
| Spider's Hill |  |
| Spunkie's Moss | high-fantasy |
| Staff of {thingDomain} / Orb of {thingDomain} | high-fantasy |
| Star Path |  |
| Star Path Halt |  |
| Starborn | high-fantasy |
| Starlit Pilgrim Path | high-fantasy |
| Statue of {deity} | high-fantasy |
| Tall-Tale | high-fantasy |
| Tall-Tale Desert | high-fantasy |
| Tall-Tale Farm | high-fantasy |
| Tall-Tale Forest | high-fantasy |
| Tall-Tale Hill | high-fantasy |
| Tall-Tale Inlet | high-fantasy |
| Tall-Tale Island | high-fantasy |
| Tall-Tale Isle | high-fantasy |
| Tall-Tale Path | high-fantasy |
| Tall-Tale Province | high-fantasy |
| Tall-Tale Road | high-fantasy |
| Tall-Tale Spur | high-fantasy |
| Tall-Tale Stone | high-fantasy |
| Tall-Tale Track | high-fantasy |
| the {heraldicBeast:poss} Hoard | high-fantasy |
| The {mythBeast:poss} Waste | high-fantasy |
| The {mythBeast} Mountains | high-fantasy |
| The {mythFuse} Tree | high-fantasy |
| the {quality} Obelisk | high-fantasy |
| The {seaMonster:poss} Deep | high-fantasy |
| The Deep Halls of {town} | high-fantasy |
| the Petrified {creature} | high-fantasy |
| the Stone Knight | high-fantasy |
| Thunder Falls | high-fantasy |
| Thunder Range | high-fantasy |
| Thunder Ridge | high-fantasy |
| Thunder Valley | high-fantasy |
| Tiger's |  |
| Twin Hunter | high-fantasy |
| Twin Hunter Clearing | high-fantasy |
| Twin Hunter Headland | high-fantasy |
| Twin Hunter Hill | high-fantasy |
| Twin Hunter Lake | high-fantasy |
| Twin Hunter Lands | high-fantasy |
| Twin Hunter Marsh | high-fantasy |
| Twin Hunter Pasture | high-fantasy |
| Twin Hunter Path | high-fantasy |
| Twin Hunter Reef | high-fantasy |
| Twin Hunter Ridge | high-fantasy |
| Twin Hunter Road | high-fantasy |
| Twin Hunter Track | high-fantasy |
| Twin Hunter's | high-fantasy |
| Undying | high-fantasy |
| War Band Hills | high-fantasy |
| Water Jaguar | high-fantasy |
| Water Mother | high-fantasy |
| Water Mother Lake | high-fantasy |
| Water Mother Range | high-fantasy |
| Water Mother Ridge | high-fantasy |
| Water Mother Spring | high-fantasy |
| Water Mother Statue | high-fantasy |
| Water Mother's | high-fantasy |
| Water Mother's Marsh | high-fantasy |
| Water Mother's Shrine | high-fantasy |
| Water Palace | high-fantasy |
| Water Puma |  |
| Water Sprite | high-fantasy |
| Water Sprite's Inlet | high-fantasy |
| Water Sprite's Marsh | high-fantasy |
| Water Sprite's Strand | high-fantasy |
| Wave Pillar |  |
| Well of the Seven Heads | high-fantasy |
| Well of the Water Sprites | high-fantasy |
| Well of Wisdom | high-fantasy |
| Whale Rider |  |
| Whispering Stone | high-fantasy |
| White Cattle Meadow |  |
| Wild Man | high-fantasy |
| Wild Man's Grove | high-fantasy |
| Wind | high-fantasy |
| Wind Horse | high-fantasy |
| Wind Horse Camp | high-fantasy |
| Wind Horse Desert | high-fantasy |
| Wind Horse Palace | high-fantasy |
| Wind Horse Pole | high-fantasy |
| Winged | high-fantasy |
| Winged Horse | high-fantasy |
| Wolf Clearing |  |
| Wolf Desert |  |
| Wolf Field |  |
| Wolf Forest |  |
| Wolf Grove |  |
| Wolf Lands |  |
| Wolf Moor |  |
| Wolf Mountain |  |
| Wolf Peak |  |
| Wolf Pen |  |
| Wolf Plain |  |
| Wolf Range |  |
| Wolf Realm |  |
| Wolf Ridge |  |
| Wolf Steppe |  |
| Wolf Stone |  |
| Wolf Stream |  |
| Wolf's |  |

### Real animals, now ordinary in streets, inns, buildings and monuments (53), with their eras

Only mythic beings and animals named as spirits or gods stay fantastic (Blue Wolf, Fox Spirit, Lightning Bird, Wind Horse, Great Serpent).

| Word | Eras |
|---|---|
| Bat Quarter | all eras |
| Boar Post | all eras |
| Boar Track | all eras |
| Condor Pillar | all eras |
| Condor Warriors' Hall | AN-EM |
| Condor Way | all eras |
| Condor's Rest | MD-IS |
| Eagle Pillar | all eras |
| Eagle Quarter | all eras |
| Eagle Warriors' Hall | AN-EM |
| Fox Inn | MD-IS |
| Fox Lane | all eras |
| Fox Square | all eras |
| Fox Tavern | MD-IS |
| Fox's Inn | MD-IS |
| Hyena Lane | all eras |
| Hyena Statue | all eras |
| Hyena's Halt | MD-IS |
| Jackal Statue | all eras |
| Jackal Tower | AN-EM |
| Jaguar Square | all eras |
| Jaguar Statue | all eras |
| Jaguar Warriors' Hall | AN-EM |
| Jaguar Way | all eras |
| Jaguar's Rest | MD-IS |
| Lion Tower | AN-EM |
| Monkey Tavern | MD-IS |
| Puma Quarter | all eras |
| Puma Statue | all eras |
| Quetzal Pillar | all eras |
| Quetzal's Rest | MD-IS |
| Scarab Pillar | all eras |
| Scarab Square | all eras |
| Scarab Tavern | MD-IS |
| Serpent Stone | all eras |
| Serpent Tower | AN-EM |
| Shark Tavern | MD-IS |
| Shark Warriors' Hall | AN-EM |
| Spider Pole | all eras |
| Spider's Tavern | MD-IS |
| Tiger Lane | all eras |
| Tiger Quarter | all eras |
| Tiger Statue | all eras |
| Tiger Tower | AN-EM |
| Tiger's Inn | MD-IS |
| Turtle Rest | MD-IS |
| Turtle Statue | all eras |
| Wolf Lane | all eras |
| Wolf Quarter | all eras |
| Wolf Square | all eras |
| Wolf Statue | all eras |
| Wolf Tower | AN-EM |
| Wolf's Wine House | MD-IS |

### Real animals, now ordinary in the landscape, sea, route and sacred-place lists

A plain animal, alone or with a landscape word, and the real warrior orders. A name that makes the animal a spirit, ruler, parent or mythic being stays fantastic. All take every era, but the warrior orders' names, which take the ancient to early modern eras.

Cave Crocodile, Fox Clearing, Fox Headland, Fox Hill, Fox Lake, Fox Lands, Fox Marsh, Fox Pasture, Fox Path, Fox Reef, Fox Ridge, Fox Road, Fox Rock, Fox Track, Fox's, Hounds', Hyena Amba, Hyena Clearing, Hyena Dune, Hyena Field, Hyena Moor, Hyena Plain, Hyena Ridge, Hyena's, Jackal Grove, Jackal Pen, Jackal Ridge, Jackal Valley, Jackal's, Jaguar, Lion of the Hills, Lion's, Puma, Puma Farm, Puma Forest, Puma Hill, Puma Inlet, Puma Island, Puma Isle, Puma Path, Puma Province, Puma Road, Puma Spur, Puma Stone, Puma Track, Quetzal Bay, Quetzal Bog, Quetzal Channel, Quetzal Cove, Quetzal Falls, Quetzal Field, Quetzal Moor, Quetzal Path, Quetzal Range, Quetzal Road, Quetzal Spring, Quetzal Track, Quetzal Vale, Quetzal Valley, Raven, Raven's Road, Scarab, Scarab Clearing, Scarab Dune, Scarab Field, Scarab Isle, Scarab Range, Scarab Stone, Scarab Valley, Sea Horse Channel, Sea Horse Inlet, Sea Horse Reef, Sea Horse Sound, Spider Clearing, Spider Dune, Spider Field, Spider Pasture, Spider Ridge, Spider's Hill, Tiger's, White Cattle Meadow, Wolf Clearing, Wolf Desert, Wolf Field, Wolf Forest, Wolf Grove, Wolf Lands, Wolf Moor, Wolf Mountain, Wolf Peak, Wolf Pen, Wolf Plain, Wolf Range, Wolf Realm, Wolf Ridge, Wolf Steppe, Wolf Stone, Wolf Stream, Wolf's.

### New folklore words, for review

Added where the retagging left a culture with fewer than three fantastic words in a module it had three or more in. All are plain English or words the tables already use: no loanword was added, so none was looked up.

| Culture | List | New words |
|---|---|---|
| american | nbBuildDefence | Jackalope Gate |
| american | nbInnInn | Giant Lumberjack Lodge |
| arabic | nRouteRoad | Roc Path |
| arabic | nbBuildDefence | Roc Tower |
| arabic-persian | nRouteRoad | Simurgh Road |
| aztec | nChartReef | Mountain Dwarf Reef, Hill Giant Reef |
| aztec | nCoastCove | Mountain Dwarf Beach, Hill Giant Beach |
| aztec | nFarmField | Water Dog Field |
| aztec | nGrassPlain | Hill Giant Lea, Weeping Woman Flat |
| aztec | nHillHill | Water Dog Knoll, Mountain Dwarf Knoll |
| aztec | nLandsShire | Mountain Dwarf Territory |
| aztec | nMoorMoor | Mountain Dwarf Moor |
| aztec | nMountainPeak | Mountain Dwarf Crag, Hill Giant Crag |
| aztec | nRiverLake | Water Dog Water, Mountain Dwarf Water |
| aztec | nSacredWater | Water Dog Well |
| aztec | nSeaBay | Mountain Dwarf Bay |
| aztec | nWetMarsh | Water Dog Marsh, Mountain Dwarf Marsh |
| aztec | nWoodGrove | Weeping Woman Copse |
| aztec | nbBuildDefence | Weeping Woman Tower |
| aztec | nbInnInn | Water Dog Rest |
| aztec | nbMonMemorial | Weeping Woman Statue, Water Dog Statue |
| aztec | nbStreetStreet | Water Dog Way, Mountain Dwarf Way |
| bantu | nDesertDune | Water Python Sands |
| bantu | nFarmField | Forest Ogre Field |
| bantu | nGrassPlain | Giant Lea |
| bantu | nMoorMoor | Cloud Serpent Moor |
| bantu | nRiverLake | Forest Ogre Water |
| bantu | nRouteRoad | Water Python Path |
| bantu | nSacredWater | Forest Ogre Well |
| bantu | nSeaBay | Cloud Serpent Inlet |
| bantu | nWoodGrove | Water Python Copse |
| bantu | nbBuildDefence | Water Python Tower, Forest Ogre Tower |
| bantu | nbMonMemorial | Water Python Statue |
| byzantine | nRouteRoad | Griffin Road |
| byzantine | nbBuildDefence | Griffin Gate, Phoenix Gate |
| celtic | nMoorMoor | Banshee Waste |
| celtic | nWoodGrove | Fairy Spinney |
| celtic | nbBuildDefence | Kelpie Tower, Fairy Tower, Banshee Gate |
| celtic | nbInnInn | Banshee Lodge, Kelpie Lodge, Fairy Lodge |
| celtic | nbMonMemorial | Kelpie Statue, Fairy Statue, Banshee Tablet |
| celtic | nbStreetStreet | Fairy Way, Banshee Walk, Kelpie Walk |
| chinese | nChartReef | Jade Rabbit Rock |
| chinese | nCoastCove | Jade Rabbit Creek |
| chinese | nDesertDune | Immortal Sands |
| chinese | nGrassPlain | Dragon King Flat |
| chinese | nHillHill | Mountain Ghost Knoll |
| chinese | nLandsShire | Jade Rabbit Domain |
| chinese | nMountainPeak | Jade Rabbit Crag |
| chinese | nRiverLake | Mountain Ghost Water |
| chinese | nWetMarsh | Mountain Ghost Marsh |
| chinese | nWoodGrove | Immortal Copse |
| chinese | nbBuildDefence | Immortal Tower |
| chinese | nbInnInn | Jade Rabbit Lodge, Dragon King Lodge |
| chinese | nbStreetStreet | Jade Rabbit Walk |
| cornish | nChartReef | Giant Ledge |
| dutch | nRouteRoad | Water Wolf Path |
| dutch | nbBuildDefence | Water Wolf Tower |
| egyptian | nDesertDune | Ghoul Sands |
| egyptian | nFarmField | Sphinx Acre, Griffin Acre |
| egyptian | nGrassPlain | Phoenix Flat |
| egyptian | nHillHill | Sphinx Hill, Griffin Hill |
| egyptian | nMoorMoor | Griffin Heath |
| egyptian | nMountainPeak | Griffin Crag, Phoenix Crag |
| egyptian | nRiverLake | Sphinx Pool |
| egyptian | nWetMarsh | Sphinx Lake |
| egyptian | nWoodGrove | Ghoul Copse, Sphinx Spinney |
| egyptian | nbBuildDefence | Sphinx Gate, Griffin Gate |
| egyptian | nbInnInn | Griffin Lodge |
| egyptian | nbMonMemorial | Sphinx Memorial, Griffin Memorial |
| egyptian | nbStreetStreet | Griffin Walk, Phoenix Walk |
| ethiopian | nCoastCove | Forest Giant Beach |
| ethiopian | nDesertDune | Serpent King Waste |
| ethiopian | nFarmField | Forest Giant Acre |
| ethiopian | nGrassPlain | Ghost Flat |
| ethiopian | nHillHill | Forest Giant Hill |
| ethiopian | nMoorMoor | Dragon Heath |
| ethiopian | nMountainPeak | Dragon Crag |
| ethiopian | nRiverLake | Forest Giant Pool |
| ethiopian | nRouteRoad | Forest Giant Road |
| ethiopian | nWoodGrove | Serpent King Spinney |
| ethiopian | nbBuildDefence | Forest Giant Gate, Dragon Gate |
| ethiopian | nbInnInn | Dragon Lodge |
| ethiopian | nbMonMemorial | Forest Giant Memorial |
| ethiopian | nbStreetStreet | Dragon Walk |
| french | nGrassPlain | Dragon Plain |
| french | nRouteRoad | Dragon Path |
| french | nbBuildDefence | Fairy Tower |
| greek | nGrassPlain | Satyr Plain |
| greek | nRouteRoad | Nymph Path |
| greek | nbBuildDefence | Nymph Tower |
| greek-byzantine | nGrassPlain | Griffin Flat |
| greek-byzantine | nRouteRoad | Griffin Road |
| iberian | nFarmField | Moorish Maiden Meadow |
| iberian | nGrassPlain | Moorish Maiden Lea, Werewolf Lea |
| iberian | nLandsShire | Moorish Maiden Lordship |
| iberian | nRouteRoad | Giant Path |
| iberian | nSacredWater | Werewolf Spring |
| indian | nbBuildDefence | Rakshasa Gate |
| irish | nChartReef | Pooka Ledge, Pooka Reef |
| irish | nSeaBay | Pooka Basin, Pooka Bay |
| italian | nGrassPlain | Werewolf Lea |
| italian | nLandsShire | Werewolf Lordship |
| italian | nRouteRoad | Witch Path |
| italian | nbBuildDefence | Witch Tower |
| japanese | nbBuildDefence | Water Goblin Gate |
| japanese | nbInnInn | Mountain Goblin Lodge |
| japanese | nbStreetStreet | Mountain Goblin Walk |
| korean | nbBuildDefence | Nine-Tailed Fox Tower, Goblin Gate |
| korean | nbInnInn | Dragon Rest |
| korean | nbMonMemorial | Nine-Tailed Fox Statue, Goblin Memorial |
| korean | nbStreetStreet | Dragon Way, Goblin Walk |
| maya | nChartReef | Stone Giant Reef |
| maya | nCoastCove | Stone Giant Beach |
| maya | nFarmField | Forest Dwarf Field |
| maya | nGrassPlain | Cave Lord Lea |
| maya | nHillHill | Forest Dwarf Knoll |
| maya | nMoorMoor | Stone Giant Moor |
| maya | nMountainPeak | Stone Giant Crag |
| maya | nRiverLake | Forest Dwarf Water |
| maya | nSacredWater | Forest Dwarf Well |
| maya | nSeaBay | Stone Giant Bay |
| maya | nWetMarsh | Forest Dwarf Marsh |
| maya | nbBuildDefence | Cave Lord Fort, Forest Dwarf Tower |
| maya | nbInnInn | Forest Dwarf Rest, Stone Giant Rest |
| maya | nbMonMemorial | Cave Lord Tablet, Forest Dwarf Statue |
| maya | nbStreetStreet | Forest Dwarf Way, Stone Giant Way, Cave Lord Way |
| mongol | nFarmField | Iron Ogre Field, Desert Ghost Field |
| mongol | nGrassPlain | Iron Ogre Plain, Many-Headed Giant Flat |
| mongol | nHillHill | Iron Ogre Knoll |
| mongol | nLandsShire | Desert Ghost Territory |
| mongol | nMoorMoor | Desert Ghost Moor, Many-Headed Giant Heath |
| mongol | nMountainPeak | Desert Ghost Crag, Many-Headed Giant Crag |
| mongol | nRiverLake | Iron Ogre Water |
| mongol | nRouteRoad | Wind Horse Path |
| mongol | nWoodGrove | Wind Horse Copse |
| mongol | nbBuildDefence | Wind Horse Tower |
| mongol | nbStreetStreet | Iron Ogre Way, Many-Headed Giant Walk |
| norse | nChartReef | Kraken Rock |
| norse | nRouteRoad | Giant Road |
| norse | nSeaBay | Kraken Inlet |
| persian | nRouteRoad | Demon Path |
| persian | nbBuildDefence | Simurgh Gate |
| portuguese | nFarmField | Moorish Maiden Field |
| portuguese | nGrassPlain | Moorish Maiden Flat, Mermaid Flat |
| portuguese | nLandsShire | Moorish Maiden Territory |
| portuguese | nRouteRoad | Werewolf Road |
| portuguese | nSacredWater | Mermaid Well |
| portuguese | nSeaBay | Werewolf Bay |
| portuguese | nWetMarsh | Mermaid Marsh |
| portuguese | nbBuildDefence | Werewolf Gate, Moorish Maiden Fort |
| portuguese | nbMonMemorial | Werewolf Memorial |
| roman | nGrassPlain | Griffin Plain |
| roman | nRouteRoad | Faun Path |
| roman | nbBuildDefence | Faun Tower |
| scandinavian | nChartReef | Water Horse Rock |
| scandinavian | nRouteRoad | Water Horse Way |
| scandinavian | nSeaBay | Troll Inlet |
| scandinavian | nbInnInn | Water Horse Rest |
| scottish | nChartReef | Blue Men Ledge |
| slavic | nRouteRoad | Wood Sprite Path |
| slavic | nbBuildDefence | Wood Sprite Tower |
| spanish | nFarmField | Werewolf Meadow |
| spanish | nGrassPlain | Werewolf Lea, Moorish Maiden Lea |
| spanish | nLandsShire | Werewolf Lordship |
| spanish | nRouteRoad | Giant Path |
| spanish | nSacredWater | Moorish Maiden Spring |
| spanish | nbBuildDefence | Giant Tower, Werewolf Gate, Moorish Maiden Gate |
| spanish | nbInnInn | Werewolf Lodge |
| spanish | nbStreetStreet | Werewolf Walk |
| steppe | nDesertDune | Many-Headed Giant Waste |
| steppe | nFarmField | Many-Headed Giant Acre, Winged Horse Meadow |
| steppe | nGrassPlain | Many-Headed Giant Plain, Winged Horse Lea |
| steppe | nHillHill | Winged Horse Hill |
| steppe | nLandsShire | Many-Headed Giant Domain |
| steppe | nMoorMoor | Winged Horse Waste, Wind Horse Waste |
| steppe | nMountainPeak | Wind Horse Peak, Many-Headed Giant Peak |
| steppe | nRiverLake | Winged Horse Lake, Wind Horse Lake |
| steppe | nRouteRoad | Winged Horse Path |
| steppe | nWetMarsh | Winged Horse Marsh |
| steppe | nWoodGrove | Many-Headed Giant Spinney, Winged Horse Grove |
| turkic | nDesertDune | Many-Headed Giant Sands |
| turkic | nFarmField | Phoenix Field, Water Fairy Field |
| turkic | nGrassPlain | Winged Horse Flat, Many-Headed Giant Flat |
| turkic | nHillHill | Phoenix Knoll |
| turkic | nLandsShire | Water Fairy Territory |
| turkic | nMoorMoor | Water Fairy Moor, Winged Horse Heath |
| turkic | nMountainPeak | Water Fairy Crag, Winged Horse Crag |
| turkic | nRiverLake | Phoenix Water, Water Fairy Water |
| turkic | nRouteRoad | Many-Headed Giant Path |
| turkic | nWetMarsh | Phoenix Marsh |
| turkic | nWoodGrove | Many-Headed Giant Copse, Phoenix Copse |
| turkic | nbBuildDefence | Many-Headed Giant Tower, Phoenix Tower |
| turkic | nbInnInn | Phoenix Rest |
| turkic | nbMonMemorial | Many-Headed Giant Statue |
| turkic | nbStreetStreet | Phoenix Way, Winged Horse Walk |
| welsh | nFarmField | Water Monster Acre |
| welsh | nGrassPlain | Water Monster Plain |
| west-african | nDesertDune | Forest Dwarf Sands |
| west-african | nFarmField | Forest Dwarf Field |
| west-african | nGrassPlain | Forest Dwarf Flat |
| west-african | nHillHill | Water Mother Hill |
| west-african | nMoorMoor | Water Mother Heath |
| west-african | nMountainPeak | Spider Trickster Crag |
| west-african | nRiverLake | Water Mother Pool |
| west-african | nRouteRoad | Spider Trickster Way |
| west-african | nWoodGrove | Forest Dwarf Copse |
| west-african | nbBuildDefence | Spider Trickster Fort, Forest Dwarf Fort |
| west-african | nbInnInn | Forest Dwarf Inn |
| west-african | nbMonMemorial | Spider Trickster Tablet |

**Italian lands:** Principality (ordinary, medieval to the steam age) takes the place of the removed Etruscan League. It is an English word, so no look-up was needed.

## Every row

| Word or pattern | Tags | Entries | Files |
|---|---|---|---|
| {creature:poss} Cairn | high-fantasy | 1 | monument-names |
| {cultQual} {form} of the {hfFolk} | high-fantasy | 1 | realms |
| {directionAdj} Airship Road | steampunk | 1 | route-names |
| {element}-{edge} | high-fantasy | 1 | named-things |
| {fanTarget}-Bane | high-fantasy | 1 | named-things |
| {figure} of the Great Engine | steampunk | 1 | deity-names |
| {fixed} | high-fantasy | 2 | money-names |
| {fixed} | steampunk | 3 | money-names |
| {fstSprite} Glade | high-fantasy | 1 | wilds |
| {gearWord}-{coinWord} | steampunk | 1 | money-names |
| {god:poss} Day | high-fantasy | 1 | time-sky |
| {goods} Panic of {year} | steampunk | 1 | event-names |
| {heraldicBeast:poss} Road | high-fantasy | 1 | route-names |
| {hero:poss} {hfMark} Band | high-fantasy | 1 | named-things |
| {hero:poss} {hfMark} Codex | high-fantasy | 1 | named-things |
| {hero:poss} {hfMark}-Bane | high-fantasy | 1 | named-things |
| {hero:poss} {hfMark}-Cleaver | high-fantasy | 1 | named-things |
| {hero:poss} {hfMark}-Lore | high-fantasy | 1 | named-things |
| {hero:poss} {hfMark}-String | high-fantasy | 1 | named-things |
| {hfAdj} Axe of {town} | high-fantasy | 1 | named-things |
| {hfAdj} Bow of {town} | high-fantasy | 1 | named-things |
| {hfAdj} Coin of {town} | high-fantasy | 1 | money-names |
| {hfAdj} Edge of {town} | high-fantasy | 1 | named-things |
| {hfAdj} Gem of {town} | high-fantasy | 1 | named-things |
| {hfAdj} Lord | high-fantasy | 1 | bynames |
| {hfAdj} Note of {town} | high-fantasy | 1 | money-names |
| {hfAdj}vale | high-fantasy | 1 | bynames |
| {hfMark} Acre | high-fantasy | 1 | places |
| {hfMark} Banner of {town} | high-fantasy | 1 | group-names |
| {hfMark} Bay | high-fantasy | 1 | waters |
| {hfMark} Beck | high-fantasy | 1 | places |
| {hfMark} Bond of {town} | high-fantasy | 1 | money-names |
| {hfMark} Cascade | high-fantasy | 1 | places |
| {hfMark} Chapter of {town} | high-fantasy | 1 | group-names |
| {hfMark} Chartered Company of {town} | high-fantasy | 1 | group-names |
| {hfMark} Circle of {town} | high-fantasy | 1 | group-names |
| {hfMark} Clearing | high-fantasy | 1 | wilds |
| {hfMark} County | high-fantasy | 1 | places |
| {hfMark} Cove | high-fantasy | 1 | waters |
| {hfMark} Cutpurses of {town} | high-fantasy | 1 | group-names |
| {hfMark} Dale | high-fantasy | 1 | places |
| {hfMark} Down | high-fantasy | 1 | wilds |
| {hfMark} Dunes | high-fantasy | 1 | wilds |
| {hfMark} Edge | high-fantasy | 1 | places |
| {hfMark} Farm | high-fantasy | 1 | places |
| {hfMark} Fen | high-fantasy | 1 | wilds |
| {hfMark} Fold | high-fantasy | 1 | places |
| {hfMark} Force | high-fantasy | 1 | places |
| {hfMark} Hundred | high-fantasy | 1 | places |
| {hfMark} Inlet | high-fantasy | 1 | waters |
| {hfMark} Keep | high-fantasy | 1 | building-names |
| {hfMark} Lea | high-fantasy | 1 | wilds |
| {hfMark} Mark of {town} | high-fantasy | 1 | money-names |
| {hfMark} Market | high-fantasy | 1 | street-names |
| {hfMark} Mire | high-fantasy | 1 | wilds |
| {hfMark} Moor | high-fantasy | 1 | wilds |
| {hfMark} Night of {town} | high-fantasy | 1 | time-sky |
| {hfMark} Parish | high-fantasy | 1 | places |
| {hfMark} Passage | high-fantasy | 1 | waters |
| {hfMark} Pasture | high-fantasy | 1 | wilds |
| {hfMark} Path | high-fantasy | 1 | route-names |
| {hfMark} Ridge | high-fantasy | 1 | wilds |
| {hfMark} Rise | high-fantasy | 1 | wilds |
| {hfMark} Road | high-fantasy | 1 | route-names |
| {hfMark} Rocks | high-fantasy | 1 | waters |
| {hfMark} Shoals | high-fantasy | 1 | waters |
| {hfMark} Smiths of {town} | high-fantasy | 1 | group-names |
| {hfMark} Steppe | high-fantasy | 1 | wilds |
| {hfMark} Stone | high-fantasy | 1 | monument-names |
| {hfMark} Stones | high-fantasy | 1 | wilds |
| {hfMark} Stream | high-fantasy | 1 | places |
| {hfMark} Street | high-fantasy | 1 | street-names |
| {hfMark} Swamp | high-fantasy | 1 | wilds |
| {hfMark} Township | high-fantasy | 1 | places |
| {hfMark} Valley | high-fantasy | 1 | places |
| {hfMark} Ward | high-fantasy | 1 | street-names |
| {hfMark} Water | high-fantasy | 1 | places |
| {hfMark} Way | high-fantasy | 1 | route-names |
| {hfMark}-Born | high-fantasy | 1 | bynames |
| {hfMark}-Hearted | high-fantasy | 1 | bynames |
| {hfMark}-Keeper | high-fantasy | 1 | bynames |
| {hfMark}-tide of {god} | high-fantasy | 1 | time-sky |
| {hfMark}-Touched | high-fantasy | 1 | bynames |
| {hfMark}hold | high-fantasy | 1 | bynames |
| {hfMark}smith | high-fantasy | 1 | bynames |
| {hfMark}son | high-fantasy | 1 | bynames |
| {hfMark}wood | high-fantasy | 1 | bynames |
| {hfMark}wright | high-fantasy | 1 | bynames |
| {hfOwner:poss} {form} of {place} | high-fantasy | 1 | realms |
| {hfOwner:poss} Band of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Barrow | high-fantasy | 1 | monument-names |
| {hfOwner:poss} Bastion | high-fantasy | 1 | building-names |
| {hfOwner:poss} Burn | high-fantasy | 1 | places |
| {hfOwner:poss} Circle of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Colossus | high-fantasy | 1 | monument-names |
| {hfOwner:poss} Company of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Counting-House of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Court | high-fantasy | 1 | building-names |
| {hfOwner:poss} Court of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Cove | high-fantasy | 1 | waters |
| {hfOwner:poss} Crest | high-fantasy | 1 | places |
| {hfOwner:poss} Crew of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Down | high-fantasy | 1 | wilds |
| {hfOwner:poss} Drifts | high-fantasy | 1 | wilds |
| {hfOwner:poss} Estate | high-fantasy | 1 | building-names |
| {hfOwner:poss} Expedition to {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Fief | high-fantasy | 1 | places |
| {hfOwner:poss} Fjord | high-fantasy | 1 | waters |
| {hfOwner:poss} Furlong | high-fantasy | 1 | places |
| {hfOwner:poss} Gathering of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Glade | high-fantasy | 1 | wilds |
| {hfOwner:poss} Grove | high-fantasy | 1 | wilds |
| {hfOwner:poss} Gut | high-fantasy | 1 | waters |
| {hfOwner:poss} Haven | high-fantasy | 1 | waters |
| {hfOwner:poss} Hogback | high-fantasy | 1 | places |
| {hfOwner:poss} Holm | high-fantasy | 1 | wilds |
| {hfOwner:poss} Homestead | high-fantasy | 1 | places |
| {hfOwner:poss} Horn | high-fantasy | 1 | wilds |
| {hfOwner:poss} House of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Howe | high-fantasy | 1 | wilds |
| {hfOwner:poss} Hunt of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Hunters of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Isle | high-fantasy | 1 | waters |
| {hfOwner:poss} Islet | high-fantasy | 1 | wilds |
| {hfOwner:poss} Lances of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Leap | high-fantasy | 1 | places |
| {hfOwner:poss} Menhir | high-fantasy | 1 | wilds |
| {hfOwner:poss} Mound | high-fantasy | 1 | wilds |
| {hfOwner:poss} Ness | high-fantasy | 1 | waters |
| {hfOwner:poss} Paddock | high-fantasy | 1 | places |
| {hfOwner:poss} Parish | high-fantasy | 1 | places |
| {hfOwner:poss} Penny of {town} | high-fantasy | 1 | money-names |
| {hfOwner:poss} Pillar | high-fantasy | 1 | wilds |
| {hfOwner:poss} Plot | high-fantasy | 1 | places |
| {hfOwner:poss} Point | high-fantasy | 1 | waters |
| {hfOwner:poss} Quag | high-fantasy | 1 | wilds |
| {hfOwner:poss} Row | high-fantasy | 1 | street-names |
| {hfOwner:poss} Sands | high-fantasy | 1 | waters |
| {hfOwner:poss} Silence of {town} | high-fantasy | 1 | group-names |
| {hfOwner:poss} Spine | high-fantasy | 1 | wilds |
| {hfOwner:poss} Steading | high-fantasy | 1 | places |
| {hfOwner:poss} Teeth | high-fantasy | 1 | waters |
| {hfOwner:poss} Tor | high-fantasy | 1 | places |
| {hfOwner:poss} Upland | high-fantasy | 1 | wilds |
| {hfOwner:poss} Village | high-fantasy | 1 | places |
| {hfOwner:poss} Warhost of {place} | high-fantasy | 1 | realms |
| {hfOwner:poss} Water | high-fantasy | 1 | places |
| {hfOwner:poss} Way | high-fantasy | 1 | route-names |
| {hfOwner:poss} Whisper in {town} | high-fantasy | 1 | group-names |
| {mythBeast:poss} Back | high-fantasy | 1 | wilds |
| {mythBeast:poss} Barrow | high-fantasy | 1 | wilds |
| {mythBeast:poss} Bones | high-fantasy | 1 | wilds |
| {mythBeast:poss} Gate | high-fantasy | 1 | wilds |
| {mythBeast:poss} Lair | high-fantasy | 1 | wilds |
| {mythBeast:poss} Tooth | high-fantasy | 1 | wilds |
| {mythBeast} {nMountainPass} | high-fantasy | 1 | wilds |
| {mythBeast} Belt | space-opera | 1 | places |
| {mythBeast} Brook | high-fantasy | 1 | places |
| {mythBeast} Country | high-fantasy | 1 | places |
| {mythBeast} County | high-fantasy | 1 | places |
| {mythBeast} Falls | high-fantasy | 1 | places |
| {mythBeast} Farm | high-fantasy | 1 | places |
| {mythBeast} Field | high-fantasy | 1 | places |
| {mythBeast} Fold | high-fantasy | 1 | places |
| {mythBeast} Gorge | high-fantasy | 1 | wilds |
| {mythBeast} Green | high-fantasy | 1 | places |
| {mythBeast} Heath | high-fantasy | 1 | wilds |
| {mythBeast} Hill | high-fantasy | 1 | places |
| {mythBeast} Hollow | high-fantasy | 1 | places |
| {mythBeast} Lake | high-fantasy | 2 | places, wilds |
| {mythBeast} Land | high-fantasy | 1 | places |
| {mythBeast} Manor | high-fantasy | 1 | places |
| {mythBeast} March | high-fantasy | 1 | places |
| {mythBeast} Marsh | high-fantasy | 1 | wilds |
| {mythBeast} Moor | high-fantasy | 1 | wilds |
| {mythBeast} Nebula | space-opera | 1 | places |
| {mythBeast} Peak | high-fantasy | 1 | wilds |
| {mythBeast} Plain | high-fantasy | 1 | wilds |
| {mythBeast} Plains | high-fantasy | 1 | wilds |
| {mythBeast} Pool | high-fantasy | 1 | places |
| {mythBeast} Province | high-fantasy | 1 | places |
| {mythBeast} Quarry | high-fantasy | 1 | places |
| {mythBeast} Ravine | high-fantasy | 1 | places |
| {mythBeast} Reach | space-opera | 1 | places |
| {mythBeast} Ridge | high-fantasy | 1 | places |
| {mythBeast} Rock | high-fantasy | 1 | wilds |
| {mythBeast} Shire | high-fantasy | 1 | places |
| {mythBeast} Spring | high-fantasy | 1 | places |
| {mythBeast} Star | space-opera | 1 | places |
| {mythBeast} Stone | high-fantasy | 2 | places, wilds |
| {mythBeast} Swamp | high-fantasy | 1 | wilds |
| {mythBeast} Terraces | high-fantasy | 1 | places |
| {mythBeast} Vale | high-fantasy | 1 | places |
| {mythBeast} Village | high-fantasy | 1 | places |
| {mythBeast} World | space-opera | 1 | places |
| {mythFuse} Grove | high-fantasy | 1 | wilds |
| {mythFuse} Road | high-fantasy | 1 | wilds |
| {mythFuse}hold | high-fantasy | 1 | wilds |
| {mythFuse}home | high-fantasy | 1 | wilds |
| {mythFuse}wood | high-fantasy | 1 | wilds |
| {nLandC} {nDesertDune} | high-fantasy | 11 | north5a |
| {nLandC} {nFarmFarm} | high-fantasy | 33 | north5a |
| {nLandC} {nGrassDown} | high-fantasy | 33 | north5a |
| {nLandC} {nHillValley} | high-fantasy | 33 | north5a |
| {nLandC} {nLandD} | high-fantasy | 45 | north5a |
| {nLandC} {nLandsShire} | high-fantasy | 33 | north5a |
| {nLandC} {nMoorHill} | high-fantasy | 33 | north5a |
| {nLandC} {nMountainRidge} | high-fantasy | 33 | north5a |
| {nLandC} {nRiverLake} | high-fantasy | 33 | north5a |
| {nLandC} {nWetBog} | high-fantasy | 33 | north5a |
| {nLandC} {nWoodGrove} | high-fantasy | 33 | north5a |
| {nRouteC} {nRouteRoad} | high-fantasy | 38 | north5a |
| {nSacredC} {nSacredD} | high-fantasy | 5 | north5a |
| {nSacredC} {nSacredWater} | high-fantasy | 33 | north5a |
| {nWaterC} {nChartReef} | high-fantasy | 33 | north5a |
| {nWaterC} {nCoastCove} | high-fantasy | 33 | north5a |
| {nWaterC} {nSeaInlet} | high-fantasy | 33 | north5a |
| {nWaterC} {nWaterD} | high-fantasy | 15 | north5a |
| {place} Exhibition of {year} | steampunk | 1 | event-names |
| {ruler:poss} {hfMark} Annals | high-fantasy | 1 | named-things |
| {ruler:poss} {hfMark} Stone | high-fantasy | 1 | named-things |
| {ruler:poss} {hfMark}-Circlet | high-fantasy | 1 | named-things |
| {seaMonster} Bay | high-fantasy | 1 | waters |
| {seaMonster} Reef | high-fantasy | 1 | waters |
| {seaMonster} Sea | high-fantasy | 1 | waters |
| {steampunkLandmark} | steampunk | 1 | building-names |
| {steampunkMonument} | steampunk | 1 | monument-names |
| {streetSteampunk} | steampunk | 1 | street-names |
| {surname} {steampunkLandmark} | steampunk | 1 | building-names |
| {surname} {steampunkMonument} | steampunk | 1 | monument-names |
| {town} {steampunkLandmark} | steampunk | 1 | building-names |
| {town} {steampunkMonument} | steampunk | 1 | monument-names |
| {town} Hold | high-fantasy | 1 | wilds |
| {town} Overhead | steampunk | 1 | route-names |
| {town} Riders' Hall | high-fantasy | 1 | wilds |
| {town} Skyway | steampunk | 1 | route-names |
| {tree}-day | high-fantasy | 1 | time-sky |
| {tree}-Moon of the {hfFolk} | high-fantasy | 1 | time-sky |
| {wildMetal} Hold | high-fantasy | 1 | wilds |
| Aether | steampunk | 1 | settlement-vocab |
| Aether Crash | steampunk | 1 | event-names |
| Aether Exchange | steampunk | 1 | settlement-vocab |
| Aether Lane {numberWord} | steampunk | 1 | route-names |
| Aether Note | steampunk | 1 | settlement-vocab |
| Aether Obelisk | steampunk | 1 | settlement-vocab |
| Aether Spire | steampunk | 1 | settlement-vocab |
| Aether Terrace | steampunk | 1 | settlement-vocab |
| Aether Works | steampunk | 2 | settlement-vocab, street-names |
| Aethersmiths | steampunk | 1 | settlement-vocab |
| Afrit | high-fantasy | 2 | north5a |
| Afrit Falls | high-fantasy | 2 | north5a |
| Afrit Pen | high-fantasy | 2 | north5a |
| Afrit Ridge | high-fantasy | 2 | north5a |
| Afrit Rock | high-fantasy | 2 | north5a |
| Afrit Stone | high-fantasy | 6 | north5a, north5b |
| Afrit Wadi | high-fantasy | 2 | north5a |
| Afrit's Halt | high-fantasy | 2 | north5b |
| Afrit's Ridge | high-fantasy | 2 | north5a |
| Age of {hfMark} | high-fantasy | 1 | event-names |
| Ageless | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Airship | steampunk | 1 | settlement-vocab |
| Airship Docks | steampunk | 1 | street-names |
| Airship Mast | steampunk | 2 | settlement-vocab |
| Airship Scrip | steampunk | 1 | settlement-vocab |
| Alpine Fairy Meadow | high-fantasy | 1 | north5a |
| Ancestor | high-fantasy | 1 | north5a |
| Ancestor Lands | high-fantasy | 2 | north5a |
| Ancestor Pen | high-fantasy | 1 | north5a |
| Ancestor Quarter | high-fantasy | 1 | north5b |
| Ancestor Shrine | high-fantasy | 1 | north5b |
| Ancestors' | high-fantasy | 2 | north5a |
| Annals of Ash | high-fantasy | 1 | named-things |
| Annals of the {folk} | high-fantasy | 1 | named-things |
| Annals of the Dawn Throne | high-fantasy | 1 | named-things |
| Annals of the Lucky Teapot | high-fantasy | 1 | named-things |
| Annals of Tomorrow | high-fantasy | 1 | named-things |
| Antlered | high-fantasy | 1 | north5a |
| Apsara | high-fantasy | 1 | north5a |
| Apsara Desert | high-fantasy | 1 | north5a |
| Apsara Farm | high-fantasy | 1 | north5a |
| Apsara Forest | high-fantasy | 1 | north5a |
| Apsara Hill | high-fantasy | 1 | north5a |
| Apsara Inlet | high-fantasy | 1 | north5a |
| Apsara Island | high-fantasy | 1 | north5a |
| Apsara Isle | high-fantasy | 1 | north5a |
| Apsara Path | high-fantasy | 1 | north5a |
| Apsara Province | high-fantasy | 1 | north5a |
| Apsara Road | high-fantasy | 1 | north5a |
| Apsara Spur | high-fantasy | 1 | north5a |
| Apsara Stone | high-fantasy | 1 | north5a |
| Apsara Track | high-fantasy | 1 | north5a |
| Archmage of the {hfFolk} | high-fantasy | 1 | bynames |
| Archmage of the Starlit Tower | high-fantasy | 1 | bynames |
| Ark Guardian | high-fantasy | 1 | north5a |
| Ashborn | high-fantasy | 1 | bynames |
| Ashday | high-fantasy | 1 | time-sky |
| Ashen Crown | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Ashen Debt Note | high-fantasy | 1 | money-names |
| Ashfall Vigil | high-fantasy | 1 | time-sky |
| Ashgrave | high-fantasy | 1 | bynames |
| Ashmonth | high-fantasy | 1 | time-sky |
| Axe of the {folk} | high-fantasy | 1 | named-things |
| Backward | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Backward Moon | high-fantasy | 1 | time-sky |
| Band of Second Fingers | high-fantasy | 1 | named-things |
| Banshee | high-fantasy, contemporary-fantasy | 1 | north5a |
| Banshee Gate | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Lane | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Lodge | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Quarter | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Tablet | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Walk | high-fantasy, contemporary-fantasy | 1 | north5b |
| Banshee Waste | high-fantasy, contemporary-fantasy | 1 | north5a |
| Banshee's | high-fantasy, contemporary-fantasy | 2 | north5a |
| Barrow Dead Mound | high-fantasy | 1 | north5b |
| Barrow Dead's | high-fantasy | 2 | north5a |
| Barrow Dead's Howe | high-fantasy | 1 | north5a |
| Barrow Dragon Green | high-fantasy | 1 | north5b |
| Barrow Dragon Rest | high-fantasy | 1 | north5b |
| Barrow Dragon Stone | high-fantasy | 1 | north5b |
| Barrow Gate Warren | high-fantasy | 1 | street-names |
| Barrow Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Barrow Lord | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Barrow of the {figure} | high-fantasy | 1 | monument-names |
| Barrow-Cleaver | high-fantasy | 1 | named-things |
| Barrowson | high-fantasy | 1 | bynames |
| Basilisk | high-fantasy | 2 | settlement-vocab |
| Basilisk Green | high-fantasy | 1 | north5b |
| Basilisk Hall | high-fantasy | 1 | north5b |
| Basilisk Inn | high-fantasy | 1 | north5b |
| Basilisk Lane | high-fantasy | 1 | north5b |
| Basilisk Rest | high-fantasy | 1 | north5b |
| Basilisk Shrine | high-fantasy | 1 | north5b |
| Basilisk Statue | high-fantasy | 1 | north5b |
| Basilisk Stone | high-fantasy | 1 | north5b |
| Basilisk Tavern | high-fantasy | 1 | north5b |
| Bat Lord | high-fantasy | 1 | north5a |
| Bat Lord Farm | high-fantasy | 1 | north5a |
| Bat Lord Forest | high-fantasy | 1 | north5a |
| Bat Lord Hill | high-fantasy | 1 | north5a |
| Bat Lord Inlet | high-fantasy | 1 | north5a |
| Bat Lord Island | high-fantasy | 1 | north5a |
| Bat Lord Isle | high-fantasy | 1 | north5a |
| Bat Lord Path | high-fantasy | 1 | north5a |
| Bat Lord Province | high-fantasy | 1 | north5a |
| Bat Lord Road | high-fantasy | 1 | north5a |
| Bat Lord Rock | high-fantasy | 1 | north5a |
| Bat Lord Spur | high-fantasy | 1 | north5a |
| Bat Lord Stone | high-fantasy | 1 | north5a |
| Bat Lord Track | high-fantasy | 1 | north5a |
| Bat Lord's | high-fantasy | 1 | north5a |
| Battle of {hfOwner:poss} Hill | high-fantasy | 1 | event-names |
| Bell Under the Sea | high-fantasy | 1 | north5a |
| Bell Under the Sea Reef | high-fantasy | 1 | north5a |
| Beloved of the Court Jesters | high-fantasy | 1 | bynames |
| Bigfoot Hall | high-fantasy | 1 | north5b |
| Bigfoot Lane | high-fantasy | 1 | north5b |
| Bigfoot Tavern | high-fantasy | 1 | north5b |
| Bird of Fortune Pillar | high-fantasy | 2 | north5b |
| Bird of Fortune Quarter | high-fantasy | 2 | north5b |
| Bird of Fortune Tower | high-fantasy | 2 | north5b |
| Bird-Woman Inn | high-fantasy | 1 | north5b |
| Bird-Woman Shrine | high-fantasy | 1 | north5b |
| Bird-Woman Statue | high-fantasy | 1 | north5b |
| Biscuit Day | high-fantasy | 1 | time-sky |
| Black Dog | high-fantasy, contemporary-fantasy | 2 | north5a |
| Black Dog Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Black Dog's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Black Shuck | high-fantasy, contemporary-fantasy | 1 | north5a |
| Black Shuck Head | high-fantasy, contemporary-fantasy | 1 | north5a |
| Blackrune Homestead | high-fantasy | 1 | places |
| Blackrune Steading | high-fantasy | 1 | places |
| Blade of the {folk} | high-fantasy | 1 | named-things |
| Blue Men | high-fantasy | 1 | north5a |
| Blue Men Hall | high-fantasy | 1 | north5b |
| Blue Men Lane | high-fantasy | 1 | north5b |
| Blue Men Ledge | high-fantasy | 1 | north5a |
| Blue Men Tavern | high-fantasy | 1 | north5b |
| Blue Men's Loch | high-fantasy | 1 | north5a |
| Blue Men's Reef | high-fantasy | 1 | north5a |
| Blue Men's Sound | high-fantasy | 1 | north5a |
| Blue Ox | high-fantasy | 1 | north5a |
| Blue Wolf | high-fantasy | 1 | north5a |
| Blue Wolf Statue | high-fantasy | 1 | north5b |
| Blue Wolf Tavern | high-fantasy | 1 | north5b |
| Bog Goddess's Bog | high-fantasy | 1 | north5a |
| Bog Man's Bog | high-fantasy | 1 | north5a |
| Bog Spirit's Bog | high-fantasy | 1 | north5a |
| Bog Troll's Bog | high-fantasy | 2 | north5a |
| Boggart | high-fantasy, contemporary-fantasy | 1 | north5a |
| Boggart Bog | high-fantasy, contemporary-fantasy | 1 | north5a |
| Boiler Yard | steampunk | 1 | settlement-vocab |
| Boneshaper | high-fantasy | 1 | bynames |
| Bow of the {folk} | high-fantasy | 1 | named-things |
| Brass {emblem} | steampunk | 1 | money-names |
| Brass Line | steampunk | 1 | route-names |
| Brass Observatory | steampunk | 1 | settlement-vocab |
| Brass Parade | steampunk | 1 | settlement-vocab |
| Brass Quarter | steampunk | 1 | street-names |
| Brass Revolution | steampunk | 1 | event-names |
| Brass Titan | steampunk | 1 | settlement-vocab |
| Brownie | high-fantasy | 1 | north5a |
| Brownie Farm | high-fantasy | 3 | north5a |
| Brownie Tavern | high-fantasy | 1 | north5b |
| Brownie Tower | high-fantasy | 1 | north5b |
| Brownie-under-Thatch | high-fantasy | 1 | places |
| Brownie's | high-fantasy | 1 | north5a |
| Brownie's Field | high-fantasy | 1 | north5a |
| Brownie's Glade | high-fantasy | 1 | north5a |
| Brownie's Shieling | high-fantasy | 1 | north5a |
| Brownie's Yard | high-fantasy | 1 | north5a |
| Bumbleford | high-fantasy | 1 | bynames |
| Bumbling Spell Farm | high-fantasy | 1 | places |
| Buried | high-fantasy | 11 | north5a |
| Buried City | high-fantasy | 1 | north5a |
| Bush Spirit Pillar | high-fantasy | 1 | north5b |
| Bush Spirit Quarter | high-fantasy | 1 | north5b |
| Bush Spirit Tower | high-fantasy | 1 | north5b |
| Cabal of {town} | high-fantasy | 1 | group-names |
| Cailleach's Path | high-fantasy | 1 | north5a |
| Cailleach's Seat | high-fantasy | 1 | north5a |
| Cailleach's Stone | high-fantasy | 1 | north5a |
| Cakewright | high-fantasy | 1 | bynames |
| Cape Mirage-of-Towers | high-fantasy | 1 | waters |
| Cape of the {hfFolk} | high-fantasy | 1 | waters |
| Cave Lord Fort | high-fantasy | 1 | north5b |
| Cave Lord Lea | high-fantasy | 1 | north5a |
| Cave Lord Tablet | high-fantasy | 1 | north5b |
| Cave Lord Way | high-fantasy | 1 | north5b |
| Celestial Dancer Pillar | high-fantasy | 1 | north5b |
| Celestial Dancer Quarter | high-fantasy | 1 | north5b |
| Celestial Dancer Tower | high-fantasy | 1 | north5b |
| Cellar Sprite Pillar | high-fantasy | 1 | north5b |
| Cellar Sprite Quarter | high-fantasy | 1 | north5b |
| Cellar Sprite Tower | high-fantasy | 1 | north5b |
| Cenote Serpent | high-fantasy | 1 | north5a |
| Centaur | high-fantasy | 2 | north5a |
| Centaur Hall | high-fantasy | 2 | north5b |
| Centaur Lane | high-fantasy | 2 | north5b |
| Centaur Tavern | high-fantasy | 2 | north5b |
| Centaur's Ring | high-fantasy | 2 | north5a |
| Centaurs' | high-fantasy | 1 | north5a |
| Chalk Giant's Down | high-fantasy | 1 | north5a |
| Charmed | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Cheerful Giants' Fair | high-fantasy | 1 | street-names |
| Chief Dumpling Wizard | high-fantasy | 1 | bynames |
| Child of the {hfFolk} | high-fantasy | 1 | bynames |
| Christmas Goblin | high-fantasy | 1 | north5a |
| Circlet of Ashes | high-fantasy | 1 | named-things |
| Circlet of Unmade Kings | high-fantasy | 1 | named-things |
| City of {wildMetal} | high-fantasy | 1 | wilds |
| Clock Tower | steampunk | 1 | settlement-vocab |
| Clockless Sage | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Clockmakers' Row | steampunk | 1 | street-names |
| Clockmender | high-fantasy | 1 | bynames |
| Clockwork Colossus | steampunk | 1 | settlement-vocab |
| Clockwork Crown | steampunk | 1 | settlement-vocab |
| Clockwork Tower | steampunk | 1 | settlement-vocab |
| Cloud Man Inn | high-fantasy | 1 | north5b |
| Cloud Man Pillar | high-fantasy | 1 | north5b |
| Cloud Man Quarter | high-fantasy | 1 | north5b |
| Cloud Man Shrine | high-fantasy | 1 | north5b |
| Cloud Man Statue | high-fantasy | 1 | north5b |
| Cloud Man Tower | high-fantasy | 1 | north5b |
| Cloud Serpent Inlet | high-fantasy | 1 | north5a |
| Cloud Serpent Moor | high-fantasy | 1 | north5a |
| Cobra Guardian Green | high-fantasy | 1 | north5b |
| Cobra Guardian Rest | high-fantasy | 1 | north5b |
| Cobra Guardian Stone | high-fantasy | 1 | north5b |
| Codex of Cheerful Hexes | high-fantasy | 1 | named-things |
| Codex of Hollow Names | high-fantasy | 1 | named-things |
| Codex of the Elder Flame | high-fantasy | 1 | named-things |
| Codex of the Unwritten Spell | high-fantasy | 1 | named-things |
| Cog | steampunk | 1 | settlement-vocab |
| Cog Alley | steampunk | 1 | settlement-vocab |
| {town} Coinage of the {hfFolk} | high-fantasy | 1 | money-names |
| Colossus of {deity} | high-fantasy | 1 | monument-names |
| Combe of the Piskies | high-fantasy | 1 | north5a |
| Company of {town} | high-fantasy | 1 | group-names |
| Corpse Candle Pillar | high-fantasy | 1 | north5b |
| Corpse Candle Quarter | high-fantasy | 1 | north5b |
| Corpse Candle Tower | high-fantasy | 1 | north5b |
| Corpse Spirit Hall | high-fantasy | 1 | north5b |
| Corpse Spirit Lane | high-fantasy | 1 | north5b |
| Corpse Spirit Tavern | high-fantasy | 1 | north5b |
| Corpse-King Hill | high-fantasy | 1 | places |
| Corpse-King Tor | high-fantasy | 1 | places |
| Corpse-Light Creek | high-fantasy | 1 | waters |
| Council of {town} | high-fantasy | 1 | group-names |
| Court of {town} | high-fantasy | 1 | group-names |
| Crossroads Haunt | high-fantasy, contemporary-fantasy | 13 | north5b |
| Crown Bill of the Dawn | high-fantasy | 1 | money-names |
| Crown of the {folk} | high-fantasy | 1 | named-things |
| Crown of the Star Throne | high-fantasy | 1 | named-things |
| Crown Square of the Elder Throne | high-fantasy | 1 | street-names |
| Crowned | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Crowned by the Stars | high-fantasy | 1 | bynames |
| Crownhaven | high-fantasy | 1 | bynames |
| Crownless | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Crownless Queen | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Crownmoon | high-fantasy | 1 | time-sky |
| Crownsday | high-fantasy | 1 | time-sky |
| Crownsmith | high-fantasy | 1 | bynames |
| Crownson | high-fantasy | 1 | bynames |
| Crystal Ball | high-fantasy, contemporary-fantasy | 1 | settlement-vocab |
| Cursed | high-fantasy, contemporary-fantasy | 1 | north5a |
| Cursed Lamp | high-fantasy, contemporary-fantasy | 1 | north5a |
| Cursed Tomb | high-fantasy, contemporary-fantasy | 1 | north5a |
| Cyclops Green | high-fantasy | 1 | north5b |
| Cyclops Rest | high-fantasy | 1 | north5b |
| Cyclops Stone | high-fantasy | 1 | north5b |
| Dancing Stone | high-fantasy | 1 | north5a |
| Dawnfire Festival | high-fantasy | 1 | time-sky |
| Dead Men's | high-fantasy | 1 | north5a |
| Death Worm | high-fantasy | 1 | north5a |
| Death Worm Green | high-fantasy | 1 | north5b |
| Death Worm Pillar | high-fantasy | 1 | north5b |
| Death Worm Quarter | high-fantasy | 1 | north5b |
| Death Worm Rest | high-fantasy | 1 | north5b |
| Death Worm Rock | high-fantasy | 1 | north5a |
| Death Worm Stone | high-fantasy | 1 | north5b |
| Death Worm Tower | high-fantasy | 1 | north5b |
| Deep Delvers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Defender of the Last Biscuit | high-fantasy | 1 | bynames |
| Demon | high-fantasy | 2 | north5a, settlement-vocab |
| Demon Desert | high-fantasy | 1 | north5a |
| Demon Field | high-fantasy | 1 | north5a |
| Demon Lands | high-fantasy | 1 | north5a |
| Demon Moor | high-fantasy | 1 | north5a |
| Demon Path | high-fantasy | 1 | north5a |
| Demon Pen | high-fantasy | 1 | north5a |
| Demon Plain | high-fantasy | 1 | north5a |
| Demon Quarter | high-fantasy | 1 | north5b |
| Demon Range | high-fantasy | 1 | north5a |
| Demon Stone | high-fantasy | 3 | north5a, north5b |
| Demon Stream | high-fantasy | 1 | north5a |
| Demon Tower | high-fantasy | 1 | north5b |
| Demon's | high-fantasy | 2 | north5a |
| Demon's Hill | high-fantasy | 1 | north5a |
| Demon's Isle | high-fantasy | 1 | north5a |
| Demon's Peak | high-fantasy | 1 | north5a |
| Demon's Tea House | high-fantasy | 1 | north5b |
| Desert Ghost Crag | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert Ghost Field | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert Ghost Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert Ghost Territory | high-fantasy, contemporary-fantasy | 1 | north5a |
| Desert of the {hfFolk} | high-fantasy | 1 | wilds |
| Devil's Stone | high-fantasy | 1 | north5a |
| Difference Engine Hall | steampunk | 1 | settlement-vocab |
| Djinn | high-fantasy | 2 | north5a |
| Djinn Alley | high-fantasy | 2 | north5b |
| Djinn Desert | high-fantasy | 2 | north5a |
| Djinn Farm | high-fantasy | 2 | north5a |
| Djinn Grove | high-fantasy | 2 | north5a |
| Djinn Inn | high-fantasy | 1 | north5b |
| Djinn Kingdom | high-fantasy | 2 | north5a |
| Djinn Lake | high-fantasy | 2 | north5a |
| Djinn Mountain | high-fantasy | 2 | north5a |
| Djinn Pasture | high-fantasy | 2 | north5a |
| Djinn Pillar | high-fantasy | 2 | north5b |
| Djinn Range | high-fantasy | 2 | north5a |
| Djinn Shrine | high-fantasy | 3 | north5b |
| Djinn Spring | high-fantasy | 2 | north5a |
| Djinn Statue | high-fantasy | 1 | north5b |
| Djinn's | high-fantasy | 4 | north5a |
| Djinn's Hill | high-fantasy | 4 | north5a |
| Djinn's Inn | high-fantasy | 2 | north5b |
| Djinn's Isle | high-fantasy | 2 | north5a |
| Dolphin Frolic Bay | high-fantasy | 1 | waters |
| Doom Wyrm Howe | high-fantasy | 1 | wilds |
| Doom Wyrm Mound | high-fantasy | 1 | wilds |
| Doomrune | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dragon | high-fantasy | 14 | north5a, settlement-vocab |
| Dragon Crag | high-fantasy | 1 | north5a |
| Dragon Crown | high-fantasy | 1 | settlement-vocab |
| Dragon Gate | high-fantasy | 1 | north5b |
| Dragon Green | high-fantasy | 1 | north5b |
| Dragon Hall | high-fantasy | 1 | north5b |
| Dragon Heath | high-fantasy | 1 | north5a |
| Dragon Inn | high-fantasy | 1 | north5b |
| Dragon King | high-fantasy | 2 | north5a |
| Dragon King Flat | high-fantasy | 1 | north5a |
| Dragon King Lodge | high-fantasy | 1 | north5b |
| Dragon King's | high-fantasy | 1 | north5a |
| Dragon King's Bay | high-fantasy | 1 | north5a |
| Dragon King's Bog | high-fantasy | 1 | north5a |
| Dragon King's Channel | high-fantasy | 1 | north5a |
| Dragon King's Cove | high-fantasy | 1 | north5a |
| Dragon King's Falls | high-fantasy | 1 | north5a |
| Dragon King's Field | high-fantasy | 1 | north5a |
| Dragon King's Moor | high-fantasy | 1 | north5a |
| Dragon King's Path | high-fantasy | 1 | north5a |
| Dragon King's Range | high-fantasy | 1 | north5a |
| Dragon King's Road | high-fantasy | 1 | north5a |
| Dragon King's Spring | high-fantasy | 1 | north5a |
| Dragon King's Track | high-fantasy | 1 | north5a |
| Dragon King's Vale | high-fantasy | 1 | north5a |
| Dragon King's Valley | high-fantasy | 1 | north5a |
| Dragon Lake | high-fantasy | 2 | north5a |
| Dragon Lane | high-fantasy | 2 | north5b |
| Dragon Lodge | high-fantasy | 1 | north5b |
| Dragon Memorial | high-fantasy | 1 | north5b |
| Dragon Moon / Witch Moon / Ghost Moon | high-fantasy, contemporary-fantasy | 1 | time-sky |
| Dragon Path | high-fantasy | 1 | north5a |
| Dragon Pillar | high-fantasy | 1 | north5b |
| Dragon Plain | high-fantasy | 1 | north5a |
| Dragon Point | high-fantasy | 1 | north5a |
| Dragon Quarter | high-fantasy | 3 | north5b |
| Dragon Rest | high-fantasy | 2 | north5b |
| Dragon Scale | high-fantasy | 1 | settlement-vocab |
| Dragon Sovereign | high-fantasy | 1 | money-names |
| Dragon Statue | high-fantasy | 1 | north5b |
| Dragon Stone | high-fantasy | 2 | north5b |
| Dragon Tower | high-fantasy | 5 | north5b |
| Dragon Walk | high-fantasy | 1 | north5b |
| Dragon Way | high-fantasy | 1 | north5b |
| Dragon-Crown | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dragon-Gold | high-fantasy | 1 | settlement-vocab |
| Dragon-Slayer | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dragon's | high-fantasy | 13 | north5a |
| Dragon's Back | high-fantasy | 22 | north5a |
| Dragon's Falls | high-fantasy | 7 | north5a |
| Dragon's Grove | high-fantasy | 1 | north5a |
| Dragon's Hill | high-fantasy | 1 | north5a |
| Dragon's Road | high-fantasy | 1 | north5a |
| Dragon's Spine | high-fantasy | 1 | north5a |
| Dragon's Weir | high-fantasy | 1 | north5a |
| Dragonday | high-fantasy | 1 | time-sky |
| Dragongold Water | high-fantasy | 1 | places |
| Dragonling Nursery Close | high-fantasy | 1 | places |
| Dragonwatch Howe | high-fantasy | 1 | wilds |
| Dragonwatch Mound | high-fantasy | 1 | wilds |
| Dream-Reader | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dream-Walkers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dreamglass | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dreaming | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Dreamwright | high-fantasy | 1 | bynames |
| Drowned | high-fantasy | 23 | north5a |
| Drowned Bell | high-fantasy | 1 | north5a |
| Drowned Bell Head | high-fantasy | 2 | north5a |
| Drowned Camp | high-fantasy | 1 | north5a |
| Drowned Castle | high-fantasy | 1 | north5a |
| Drowned Church | high-fantasy | 2 | north5a |
| Drowned Church Creek | high-fantasy | 1 | north5a |
| Drowned City | high-fantasy | 18 | north5a |
| Drowned City of Ys | high-fantasy | 1 | north5a |
| Drowned Estuary | high-fantasy | 1 | north5a |
| Drowned Hall | high-fantasy | 1 | north5a |
| Drowned Hundred | high-fantasy | 1 | north5a |
| Drowned Inlet | high-fantasy | 19 | north5a |
| Drowned Isle | high-fantasy | 11 | north5a |
| Drowned King's Lake | high-fantasy | 1 | places |
| Drowned King's Mere | high-fantasy | 1 | places |
| Drowned Kingdom | high-fantasy | 2 | north5a |
| Drowned Kingdom Bay | high-fantasy | 1 | north5a |
| Drowned Kings | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Drowned Land | high-fantasy | 1 | north5a |
| Drowned Land Bank | high-fantasy | 3 | north5a |
| Drowned Land Bay | high-fantasy | 2 | north5a |
| Drowned Land Inlet | high-fantasy | 1 | north5a |
| Drowned Plain | high-fantasy | 1 | north5a |
| Drowned Quarter | high-fantasy | 1 | north5b |
| Drowned Reef | high-fantasy | 21 | north5a |
| Drowned Road | high-fantasy | 1 | north5a |
| Drowned Rock | high-fantasy | 1 | north5a |
| Drowned Sailors' Cross | high-fantasy | 1 | north5b |
| Drowned Temple | high-fantasy | 2 | north5a |
| Drowned Tower | high-fantasy | 1 | north5b |
| Drowned Town | high-fantasy | 4 | north5a |
| Drowned Town Bank | high-fantasy | 1 | north5a |
| Drowned Town Dyke | high-fantasy | 1 | north5a |
| Drowned Village | high-fantasy | 2 | north5a |
| Druid | high-fantasy | 1 | settlement-vocab |
| Druids' | high-fantasy | 1 | north5a |
| Dwarf | high-fantasy | 2 | north5a, settlement-vocab |
| Dwarf Castle | high-fantasy | 1 | north5b |
| Dwarf-Mark | high-fantasy | 1 | settlement-vocab |
| Eagle Spirit Inn | high-fantasy | 1 | north5b |
| Eagle Spirit Pillar | high-fantasy | 1 | north5b |
| Eagle Spirit Quarter | high-fantasy | 1 | north5b |
| Eagle Spirit Shrine | high-fantasy | 1 | north5b |
| Eagle Spirit Statue | high-fantasy | 1 | north5b |
| Eagle Spirit Tower | high-fantasy | 1 | north5b |
| Earth Spider Pillar | high-fantasy | 1 | north5b |
| Earth Spider Quarter | high-fantasy | 1 | north5b |
| Earth Spider Tower | high-fantasy | 1 | north5b |
| Echo Day | high-fantasy | 1 | time-sky |
| Echo Penny | high-fantasy | 1 | money-names |
| Echo-Rune | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Echo-Sleeper Fjord | high-fantasy | 1 | waters |
| Edge of Yesterday | high-fantasy | 1 | named-things |
| Elder | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Elder Kings | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Elf | high-fantasy | 8 | north5a, settlement-vocab |
| Elf Alley | high-fantasy | 1 | north5b |
| Elf Chapel | high-fantasy | 2 | north5a, north5b |
| Elf Cross | high-fantasy | 1 | north5b |
| Elf Dale | high-fantasy | 1 | north5a |
| Elf Dell | high-fantasy | 1 | north5a |
| Elf Field | high-fantasy | 6 | north5a |
| Elf Glade | high-fantasy | 1 | north5a |
| Elf Grove | high-fantasy | 2 | north5a |
| Elf Head | high-fantasy | 1 | north5a |
| Elf Hills | high-fantasy | 1 | north5a |
| Elf Hollow | high-fantasy | 1 | north5a |
| Elf Inn | high-fantasy | 1 | north5b |
| Elf Lane | high-fantasy | 1 | north5b |
| Elf Meadow | high-fantasy | 3 | north5a |
| Elf Mere | high-fantasy | 1 | north5a |
| Elf Pasture | high-fantasy | 1 | north5a |
| Elf Path | high-fantasy | 2 | north5a |
| Elf Ring | high-fantasy | 2 | north5a |
| Elf Stone | high-fantasy | 3 | north5a, north5b |
| Elf Tavern | high-fantasy | 1 | north5b |
| Elf Vale | high-fantasy | 1 | north5a |
| Elf Walk | high-fantasy | 1 | north5b |
| Elf-Leaf | high-fantasy | 1 | settlement-vocab |
| Elf-Lord | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Elf-Silver | high-fantasy | 1 | settlement-vocab |
| Elfstone | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Emperor Under the Mountain's Realm | high-fantasy | 1 | north5a |
| Enchanted | high-fantasy | 26 | bynames, group-names, north5a, realms, settlement-vocab |
| Enchanted Church | high-fantasy | 9 | north5a |
| Enchanted Cove | high-fantasy | 11 | north5a |
| Enchanted Farm | high-fantasy | 11 | north5a |
| Enchanted Forest | high-fantasy | 8 | north5a |
| Enchanted Grove | high-fantasy | 2 | north5a |
| Enchanted Inn | high-fantasy | 4 | north5b |
| Enchanted Kingdom | high-fantasy | 1 | north5a |
| Enchanted Lake | high-fantasy | 12 | north5a |
| Enchanted Maid | high-fantasy | 1 | north5a |
| Enchanted Meadow | high-fantasy | 1 | north5a |
| Enchanted Moor | high-fantasy | 2 | north5a |
| Enchanted Moor Green | high-fantasy | 2 | north5b |
| Enchanted Moor Rest | high-fantasy | 2 | north5b |
| Enchanted Moor Stone | high-fantasy | 2 | north5b |
| Enchanted Mountains | high-fantasy | 6 | north5a |
| Enchanted Pasture | high-fantasy | 10 | north5a |
| Enchanted Shrine | high-fantasy | 7 | north5a |
| Enchanted Temple | high-fantasy | 3 | north5a |
| Enchanted Valley | high-fantasy | 11 | north5a |
| Enchanted Way | high-fantasy | 21 | north5a |
| Enchantress | high-fantasy | 1 | settlement-vocab |
| Engine Bond | steampunk | 1 | settlement-vocab |
| Engine Hall | steampunk | 1 | settlement-vocab |
| Engine Memorial | steampunk | 1 | settlement-vocab |
| Engine Quarter | steampunk | 1 | street-names |
| Engine Riots | steampunk | 1 | event-names |
| Erlking | high-fantasy | 1 | north5a |
| Erlking Hall | high-fantasy | 1 | north5b |
| Erlking Inn | high-fantasy | 1 | north5b |
| Erlking Lane | high-fantasy | 1 | north5b |
| Erlking Statue | high-fantasy | 1 | north5b |
| Erlking's | high-fantasy | 2 | north5a |
| Erlking's Grove | high-fantasy | 1 | north5a |
| Erlking's Road | high-fantasy | 1 | north5a |
| Everburning | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Exhibition Day / Engine Day / Aether Night | steampunk | 1 | time-sky |
| Exhibition Quarter | steampunk | 1 | street-names |
| Exhibition Square | steampunk | 1 | settlement-vocab |
| Faction of {town} | high-fantasy | 1 | group-names |
| Fair Folk | high-fantasy | 6 | bynames, group-names, north5a, realms, settlement-vocab |
| Fair Folk Green | high-fantasy | 1 | north5b |
| Fair Folk Inn | high-fantasy | 1 | north5b |
| Fair Folk Rest | high-fantasy | 1 | north5b |
| Fair Folk Shrine | high-fantasy | 1 | north5b |
| Fair Folk Statue | high-fantasy | 1 | north5b |
| Fair Folk Stone | high-fantasy | 1 | north5b |
| Fair Folk's Dairy | high-fantasy | 1 | north5a |
| Fair Folk's Marsh | high-fantasy | 1 | north5a |
| Fair Folk's Pasture | high-fantasy | 1 | north5a |
| Fair Folk's Stream | high-fantasy | 1 | north5a |
| Fair Folk's Wood | high-fantasy | 1 | north5a |
| Fairy | high-fantasy | 13 | north5a |
| Fairy Alley | high-fantasy | 1 | north5b |
| Fairy Chapel | high-fantasy | 5 | north5a, north5b |
| Fairy Croft | high-fantasy | 1 | north5a |
| Fairy Cross | high-fantasy | 3 | north5b |
| Fairy Demesne | high-fantasy | 1 | north5a |
| Fairy Field | high-fantasy | 5 | north5a |
| Fairy Fold | high-fantasy | 2 | north5a |
| Fairy Fort | high-fantasy | 1 | north5a |
| Fairy Fort Green | high-fantasy | 1 | north5b |
| Fairy Fort Shrine | high-fantasy | 1 | north5b |
| Fairy Fountain | high-fantasy | 1 | north5a |
| Fairy Gold | high-fantasy | 1 | settlement-vocab |
| Fairy Head | high-fantasy | 1 | north5a |
| Fairy Hill | high-fantasy | 2 | north5a |
| Fairy Hill Rest | high-fantasy | 1 | north5b |
| Fairy Host Green | high-fantasy | 1 | north5b |
| Fairy Host Rest | high-fantasy | 1 | north5b |
| Fairy Host Stone | high-fantasy | 1 | north5b |
| Fairy Hound Green | high-fantasy | 2 | north5b |
| Fairy Hound Rest | high-fantasy | 2 | north5b |
| Fairy Hound Stone | high-fantasy | 2 | north5b |
| Fairy Hound's Path | high-fantasy | 1 | north5a |
| Fairy Isle | high-fantasy | 2 | north5a |
| Fairy Kingdom | high-fantasy | 1 | north5a |
| Fairy Kirk | high-fantasy | 1 | north5a |
| Fairy Knowe | high-fantasy | 2 | north5a |
| Fairy Knowe Grove | high-fantasy | 1 | north5a |
| Fairy Land | high-fantasy | 1 | north5a |
| Fairy Lodge | high-fantasy | 1 | north5b |
| Fairy Marsh | high-fantasy | 1 | north5a |
| Fairy Mound | high-fantasy | 1 | north5a |
| Fairy Pasture | high-fantasy | 1 | north5a |
| Fairy Path | high-fantasy | 2 | north5a |
| Fairy Peak | high-fantasy | 1 | north5a |
| Fairy Rest | high-fantasy | 1 | north5b |
| Fairy Ring | high-fantasy | 8 | north5a, north5b |
| Fairy Road | high-fantasy | 3 | north5a |
| Fairy Spinney | high-fantasy | 1 | north5a |
| Fairy Statue | high-fantasy | 1 | north5b |
| Fairy Strath | high-fantasy | 1 | north5a |
| Fairy Tavern | high-fantasy | 1 | north5b |
| Fairy Territory | high-fantasy | 1 | north5a |
| Fairy Thorn Grove | high-fantasy | 1 | north5a |
| Fairy Tower | high-fantasy | 2 | north5b |
| Fairy Vale | high-fantasy | 4 | north5a |
| Fairy Way | high-fantasy | 1 | north5b |
| Fairy Wood | high-fantasy | 1 | north5a |
| Fallen | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Faun Path | high-fantasy | 1 | north5a |
| Faun Tower | high-fantasy | 1 | north5b |
| Faun's Ring | high-fantasy | 1 | north5a |
| Feast of {god} | high-fantasy | 1 | time-sky |
| Feastday | high-fantasy | 1 | time-sky |
| Fen Fiend Pillar | high-fantasy | 1 | north5b |
| Fen Fiend Quarter | high-fantasy | 1 | north5b |
| Fen Fiend Tower | high-fantasy | 1 | north5b |
| Fenrir's Fen | high-fantasy | 1 | north5a |
| Festival of Walking Mirrors | high-fantasy | 1 | time-sky |
| Fey | high-fantasy | 1 | settlement-vocab |
| Fey Road | high-fantasy | 1 | route-names |
| Fin Folk | high-fantasy | 1 | north5a |
| Fionn's | high-fantasy | 1 | north5a |
| Fire | high-fantasy | 1 | north5a |
| Fire Serpent Pillar | high-fantasy | 1 | north5b |
| Fire Serpent Quarter | high-fantasy | 1 | north5b |
| Fire Serpent Tower | high-fantasy | 1 | north5b |
| Fire Spirit | high-fantasy | 1 | north5a |
| Firebird Pillar | high-fantasy | 1 | north5b |
| Firebird Quarter | high-fantasy | 1 | north5b |
| Firebird Tower | high-fantasy | 1 | north5b |
| First Mages | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Floating Island | high-fantasy | 1 | settlement-vocab |
| Flying Dutchman's | high-fantasy | 1 | north5a |
| Forest Dwarf Copse | high-fantasy | 1 | north5a |
| Forest Dwarf Field | high-fantasy | 2 | north5a |
| Forest Dwarf Flat | high-fantasy | 1 | north5a |
| Forest Dwarf Fort | high-fantasy | 1 | north5b |
| Forest Dwarf Inn | high-fantasy | 1 | north5b |
| Forest Dwarf Knoll | high-fantasy | 1 | north5a |
| Forest Dwarf Marsh | high-fantasy | 1 | north5a |
| Forest Dwarf Rest | high-fantasy | 1 | north5b |
| Forest Dwarf Sands | high-fantasy | 1 | north5a |
| Forest Dwarf Statue | high-fantasy | 1 | north5b |
| Forest Dwarf Tower | high-fantasy | 1 | north5b |
| Forest Dwarf Water | high-fantasy | 1 | north5a |
| Forest Dwarf Way | high-fantasy | 1 | north5b |
| Forest Dwarf Well | high-fantasy | 1 | north5a |
| Forest Ghoul Hall | high-fantasy | 1 | north5b |
| Forest Ghoul Lane | high-fantasy | 1 | north5b |
| Forest Ghoul Tavern | high-fantasy | 1 | north5b |
| Forest Giant Acre | high-fantasy | 1 | north5a |
| Forest Giant Beach | high-fantasy | 1 | north5a |
| Forest Giant Gate | high-fantasy | 1 | north5b |
| Forest Giant Hill | high-fantasy | 1 | north5a |
| Forest Giant Memorial | high-fantasy | 1 | north5b |
| Forest Giant Pool | high-fantasy | 1 | north5a |
| Forest Giant Road | high-fantasy | 1 | north5a |
| Forest Lord Inn | high-fantasy | 1 | north5b |
| Forest Lord Shrine | high-fantasy | 1 | north5b |
| Forest Lord Statue | high-fantasy | 1 | north5b |
| Forest Maiden | high-fantasy | 1 | north5a |
| Forest Maiden Pillar | high-fantasy | 1 | north5b |
| Forest Maiden Quarter | high-fantasy | 1 | north5b |
| Forest Maiden Tower | high-fantasy | 1 | north5b |
| Forest Maiden's | high-fantasy | 2 | north5a |
| Forest of the {hfFolk} | high-fantasy | 1 | wilds |
| Forest Ogre Field | high-fantasy | 1 | north5a |
| Forest Ogre Tower | high-fantasy | 1 | north5b |
| Forest Ogre Water | high-fantasy | 1 | north5a |
| Forest Ogre Well | high-fantasy | 1 | north5a |
| Forest Spirit | high-fantasy | 3 | north5a |
| Forest Spirit's | high-fantasy | 2 | north5a |
| Forest Woman Hall | high-fantasy | 1 | north5b |
| Forest Woman Lane | high-fantasy | 1 | north5b |
| Forest Woman Tavern | high-fantasy | 1 | north5b |
| Forsaken | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Fox Spirit | high-fantasy | 2 | north5a |
| Fox Spirit Bank | high-fantasy | 1 | north5a |
| Fox Spirit Domain | high-fantasy | 1 | north5a |
| Fox Spirit Enclosure | high-fantasy | 1 | north5a |
| Fox Spirit Green | high-fantasy | 1 | north5b |
| Fox Spirit Grove | high-fantasy | 1 | north5a |
| Fox Spirit Path | high-fantasy | 1 | north5a |
| Fox Spirit Peak | high-fantasy | 1 | north5a |
| Fox Spirit Plain | high-fantasy | 1 | north5a |
| Fox Spirit Rest | high-fantasy | 1 | north5b |
| Fox Spirit Road | high-fantasy | 1 | north5a |
| Fox Spirit Shrine | high-fantasy | 2 | north5a, north5b |
| Fox Spirit Statue | high-fantasy | 1 | north5b |
| Fox Spirit Stone | high-fantasy | 2 | north5a, north5b |
| Fox Spirit Strait | high-fantasy | 1 | north5a |
| Fox Spirit Stream | high-fantasy | 1 | north5a |
| Fox Spirit Track | high-fantasy | 1 | north5a |
| Frost Giant Hall | high-fantasy | 1 | north5b |
| Frost Giant Lane | high-fantasy | 1 | north5b |
| Frost Giant Tavern | high-fantasy | 1 | north5b |
| Frost Giants' Realm | high-fantasy | 2 | north5a |
| Frost Giants' Wall | high-fantasy | 1 | north5a |
| Gallows Wyrm Lane | high-fantasy | 1 | street-names |
| Gargoyle Hall | high-fantasy | 1 | north5b |
| Gargoyle Lane | high-fantasy | 1 | north5b |
| Gargoyle Tavern | high-fantasy | 1 | north5b |
| Gaslight Arcade | steampunk | 1 | settlement-vocab |
| Gaslight District | steampunk | 1 | street-names |
| Gasometer | steampunk | 1 | settlement-vocab |
| Gasometer Tower | steampunk | 1 | settlement-vocab |
| Gasworks Lane | steampunk | 1 | settlement-vocab |
| Gear | steampunk | 1 | settlement-vocab |
| Gear Day | steampunk | 1 | time-sky |
| Gearwrights | steampunk | 1 | settlement-vocab |
| Ghost | high-fantasy, contemporary-fantasy | 30 | north5a, settlement-vocab |
| Ghost Bank | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Close | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Domain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Dune | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Enclosure | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Flat | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Grove | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Hound Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Marker | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Memorial | high-fantasy, contemporary-fantasy | 11 | north5b |
| Ghost Moor | high-fantasy, contemporary-fantasy | 12 | north5a |
| Ghost Path | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Peak | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Plain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Procession | high-fantasy, contemporary-fantasy | 2 | north5a |
| Ghost Quarter | high-fantasy, contemporary-fantasy | 12 | north5b |
| Ghost Road | high-fantasy, contemporary-fantasy | 24 | north5a, north5b, route-names |
| Ghost Ship | high-fantasy, contemporary-fantasy | 2 | north5a |
| Ghost Ship Channel | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Ship Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Shrine | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Stone | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Strait | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Stream | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghost Town Saloon | high-fantasy, contemporary-fantasy | 1 | north5b |
| Ghost Track | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ghoul | high-fantasy | 2 | north5a |
| Ghoul Clearing | high-fantasy | 2 | north5a |
| Ghoul Copse | high-fantasy | 1 | north5a |
| Ghoul Desert | high-fantasy | 2 | north5a |
| Ghoul Dune | high-fantasy | 2 | north5a |
| Ghoul Field | high-fantasy | 2 | north5a |
| Ghoul Forest | high-fantasy | 2 | north5a |
| Ghoul Lands | high-fantasy | 2 | north5a |
| Ghoul Plain | high-fantasy | 2 | north5a |
| Ghoul Quarter | high-fantasy | 2 | north5b |
| Ghoul Sands | high-fantasy | 1 | north5a |
| Ghoul Tower | high-fantasy | 2 | north5b |
| Ghoul Valley | high-fantasy | 2 | north5a |
| Ghoul's | high-fantasy | 4 | north5a |
| Ghoul's Cafe | high-fantasy | 2 | north5b |
| Giant | high-fantasy | 22 | north5a, settlement-vocab |
| Giant Lea | high-fantasy | 1 | north5a |
| Giant Ledge | high-fantasy | 1 | north5a |
| Giant Lumberjack Lodge | high-fantasy | 1 | north5b |
| Giant Path | high-fantasy | 2 | north5a |
| Giant Road | high-fantasy | 1 | north5a |
| Giant Snake | high-fantasy | 1 | north5a |
| Giant Tower | high-fantasy | 1 | north5b |
| Giant-Kings | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Giant-Splitter | high-fantasy | 1 | named-things |
| Giant's | high-fantasy | 22 | north5a |
| Giant's Altar | high-fantasy | 6 | north5a, north5b |
| Giant's Back | high-fantasy | 8 | north5a |
| Giant's Barrow | high-fantasy | 3 | north5a |
| Giant's Bed | high-fantasy | 1 | north5a |
| Giant's Cairn | high-fantasy | 2 | north5a, north5b |
| Giant's Chair | high-fantasy | 1 | north5a |
| Giant's Cross | high-fantasy | 14 | north5a, north5b |
| Giant's Dune | high-fantasy | 1 | north5a |
| Giant's Fall | high-fantasy | 2 | north5a |
| Giant's Falls | high-fantasy | 1 | north5a |
| Giant's Fold | high-fantasy | 12 | north5a |
| Giant's Gorge | high-fantasy | 1 | north5a |
| Giant's Grave | high-fantasy | 3 | north5a |
| Giant's Green | high-fantasy | 1 | north5b |
| Giant's Halt | high-fantasy | 2 | north5b |
| Giant's Hill | high-fantasy | 30 | north5a |
| Giant's Leap | high-fantasy | 2 | north5a |
| Giant's Peak | high-fantasy | 10 | north5a |
| Giant's Pillar | high-fantasy | 2 | north5b |
| Giant's Quoit | high-fantasy | 1 | north5a |
| Giant's Ridge | high-fantasy | 2 | north5a |
| Giant's Road | high-fantasy | 1 | route-names |
| Giant's Rock | high-fantasy | 3 | north5a |
| Giant's Seat | high-fantasy | 5 | north5a |
| Giant's Stone | high-fantasy | 36 | north5a, north5b |
| Giant's Tower | high-fantasy | 1 | north5b |
| Giants' | high-fantasy | 20 | north5a |
| Giants' Chain | high-fantasy | 1 | north5a |
| Giants' Dunes | high-fantasy | 1 | north5a |
| Giants' Hills | high-fantasy | 1 | north5a |
| Giants' Mountains | high-fantasy | 2 | north5a |
| Giants' Range | high-fantasy | 2 | north5a |
| Giants' Square | high-fantasy | 1 | north5b |
| Gibbet Day | high-fantasy | 1 | time-sky |
| Giggling Gnome Row | high-fantasy | 1 | street-names |
| Giggling Nixie Brook | high-fantasy | 1 | places |
| Glass Arcade | steampunk | 1 | street-names |
| Glass Exhibition Palace | steampunk | 1 | settlement-vocab |
| Glass Witch | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Glasshouse | steampunk | 1 | settlement-vocab |
| Gleaming | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Glen of the Fair Folk | high-fantasy | 2 | north5a |
| Glimmer | high-fantasy | 1 | settlement-vocab |
| Gnome Hall | high-fantasy | 1 | north5b |
| Gnome Inn | high-fantasy | 1 | north5b |
| Gnome Lane | high-fantasy | 2 | north5b |
| Gnome Shrine | high-fantasy | 1 | north5b |
| Gnome Statue | high-fantasy | 1 | north5b |
| Gnome Tavern | high-fantasy | 1 | north5b |
| Gnome's Garden | high-fantasy | 1 | north5a |
| Goblin | high-fantasy | 1 | settlement-vocab |
| Goblin Gate | high-fantasy | 1 | north5b |
| Goblin Memorial | high-fantasy | 1 | north5b |
| Goblin Walk | high-fantasy | 1 | north5b |
| Goblin's | high-fantasy | 2 | north5a |
| Gorgon Inn | high-fantasy | 1 | north5b |
| Gorgon Shrine | high-fantasy | 1 | north5b |
| Gorgon Statue | high-fantasy | 1 | north5b |
| Grave-Lore | high-fantasy | 1 | named-things |
| Graveghast Parish | high-fantasy | 1 | places |
| Graveghast Village | high-fantasy | 1 | places |
| Gravewright | high-fantasy | 1 | bynames |
| Great Orrery | steampunk | 1 | settlement-vocab |
| Great Serpent | high-fantasy | 2 | north5a |
| Great Serpent Bank | high-fantasy | 1 | north5a |
| Great Serpent Domain | high-fantasy | 1 | north5a |
| Great Serpent Dune | high-fantasy | 1 | north5a |
| Great Serpent Enclosure | high-fantasy | 1 | north5a |
| Great Serpent Grove | high-fantasy | 1 | north5a |
| Great Serpent Path | high-fantasy | 1 | north5a |
| Great Serpent Peak | high-fantasy | 1 | north5a |
| Great Serpent Plain | high-fantasy | 1 | north5a |
| Great Serpent Road | high-fantasy | 1 | north5a |
| Great Serpent Shrine | high-fantasy | 1 | north5a |
| Great Serpent Stone | high-fantasy | 1 | north5a |
| Great Serpent Strait | high-fantasy | 1 | north5a |
| Great Serpent Stream | high-fantasy | 1 | north5a |
| Great Serpent Tavern | high-fantasy | 1 | north5b |
| Great Serpent Temple | high-fantasy | 1 | north5b |
| Great Serpent Track | high-fantasy | 1 | north5a |
| Great Serpent Way | high-fantasy | 1 | north5b |
| Great Serpent's | high-fantasy | 2 | north5a |
| Green Man | high-fantasy | 1 | north5a |
| Green Man Hall | high-fantasy | 1 | north5b |
| Green Man Lane | high-fantasy | 1 | north5b |
| Green Man Tavern | high-fantasy | 1 | north5b |
| Green Man's | high-fantasy | 2 | north5a |
| Green Man's Path | high-fantasy | 1 | north5a |
| Green Man's Wood | high-fantasy | 1 | north5a |
| Grendel-Kin | high-fantasy | 1 | north5a |
| Grey Wolf | high-fantasy | 2 | north5a |
| Griffin | high-fantasy | 1 | settlement-vocab |
| Griffin Acre | high-fantasy | 1 | north5a |
| Griffin Crag | high-fantasy | 1 | north5a |
| Griffin Flat | high-fantasy | 1 | north5a |
| Griffin Gate | high-fantasy | 2 | north5b |
| Griffin Heath | high-fantasy | 1 | north5a |
| Griffin Hill | high-fantasy | 1 | north5a |
| Griffin Knight | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Griffin Lodge | high-fantasy | 1 | north5b |
| Griffin Memorial | high-fantasy | 1 | north5b |
| Griffin Noble | high-fantasy | 1 | settlement-vocab |
| Griffin Plain | high-fantasy | 1 | north5a |
| Griffin Road | high-fantasy | 2 | north5a |
| Griffin Walk | high-fantasy | 1 | north5b |
| Griffin-Wing | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Griffinwatch Head | high-fantasy | 1 | waters |
| grimoire | high-fantasy | 1 | named-things |
| Grimoire of the {folk} | high-fantasy | 1 | named-things |
| Griot's Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Grove of the {hfFolk} | high-fantasy | 1 | wilds |
| Guardian Spirit Pillar | high-fantasy | 1 | north5b |
| Guardian Spirit Quarter | high-fantasy | 1 | north5b |
| Guardian Spirit Tower | high-fantasy | 1 | north5b |
| Guild of {town} | high-fantasy | 1 | group-names |
| Hag | high-fantasy, contemporary-fantasy | 2 | north5a |
| Hag's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hairy Dwarf | high-fantasy | 1 | north5a |
| Half-Man Green | high-fantasy | 1 | north5b |
| Half-Man Rest | high-fantasy | 1 | north5b |
| Half-Man Stone | high-fantasy | 1 | north5b |
| Hall of the {tree:pl} | high-fantasy | 1 | wilds |
| Hallowed | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Halls of {town} | high-fantasy | 1 | wilds |
| Hanging Stones of the Giants | high-fantasy | 1 | north5a |
| Harpy Pillar | high-fantasy | 1 | north5b |
| Harpy Quarter | high-fantasy | 1 | north5b |
| Harpy Tower | high-fantasy | 1 | north5b |
| Haunt | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted | high-fantasy, contemporary-fantasy | 3 | north5a |
| Haunted Chapel | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Clearing | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Falls | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Green | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Headland | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Hill | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Hotel | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Lake | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Lands | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Mansion | high-fantasy, contemporary-fantasy | 1 | north5b |
| Haunted Marsh | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Parish | high-fantasy, contemporary-fantasy | 18 | north5a |
| Haunted Pasture | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Path | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Pool | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Reef | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Ridge | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Rock | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Square | high-fantasy, contemporary-fantasy | 16 | north5b |
| Haunted Track | high-fantasy, contemporary-fantasy | 1 | north5a |
| Haunted Village | high-fantasy, contemporary-fantasy | 1 | north5a |
| Headless Mule Pillar | high-fantasy | 1 | north5b |
| Headless Mule Quarter | high-fantasy | 1 | north5b |
| Headless Mule Tower | high-fantasy | 1 | north5b |
| Headless Rider Hall | high-fantasy | 1 | north5b |
| Headless Rider Lane | high-fantasy | 1 | north5b |
| Headless Rider Tavern | high-fantasy | 1 | north5b |
| Hearth Sprite Green | high-fantasy | 1 | north5b |
| Hearth Sprite Rest | high-fantasy | 1 | north5b |
| Hearth Sprite Stone | high-fantasy | 1 | north5b |
| Hearth Sprites | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Hedge Wizard | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Heir to Ashes | high-fantasy | 1 | bynames |
| Heir to the {hfMark} Throne | high-fantasy | 1 | bynames |
| Hellhound | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hellhound's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Hewer of Echoes | high-fantasy | 1 | named-things |
| Hidden | high-fantasy | 3 | north5a |
| Hidden Church | high-fantasy | 2 | north5a, north5b |
| Hidden City | high-fantasy | 1 | north5a |
| Hidden Combe | high-fantasy | 1 | north5a |
| Hidden Dale | high-fantasy | 2 | north5a |
| Hidden Empire | high-fantasy | 1 | north5a |
| Hidden People | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Hidden Valley | high-fantasy | 3 | north5a |
| High Warden of the Elder Flame | high-fantasy | 1 | bynames |
| High Wardens | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Highland Giant Inn | high-fantasy | 1 | north5b |
| Highland Giant Shrine | high-fantasy | 1 | north5b |
| Highland Giant Statue | high-fantasy | 1 | north5b |
| Hill Fairy Rest | high-fantasy | 1 | north5b |
| Hill Giant Beach | high-fantasy | 1 | north5a |
| Hill Giant Crag | high-fantasy | 1 | north5a |
| Hill Giant Lea | high-fantasy | 1 | north5a |
| Hill Giant Reef | high-fantasy | 1 | north5a |
| Hill of the {hfFolk} | high-fantasy | 2 | places, wilds |
| Hill of the Sidhe Folk | high-fantasy | 1 | north5a |
| Hippo Queen | high-fantasy | 2 | north5a |
| Hippo Queen's Channel | high-fantasy | 1 | north5a |
| Hippo Queen's Marsh | high-fantasy | 2 | north5a |
| Hob | high-fantasy | 2 | north5a |
| Hob's | high-fantasy | 2 | north5a |
| Hob's Acre | high-fantasy | 1 | north5a |
| Hob's Close | high-fantasy | 1 | north5a |
| Hob's Cove | high-fantasy | 1 | north5a |
| Hob's Fold | high-fantasy | 1 | north5a |
| Hob's Hollow | high-fantasy | 2 | north5a |
| Hobgoblin Green | high-fantasy | 2 | north5a, north5b |
| Hobgoblin Rest | high-fantasy | 1 | north5b |
| Hobgoblin Stone | high-fantasy | 1 | north5b |
| Hobman | high-fantasy | 1 | north5a |
| Hobman's Isle | high-fantasy | 1 | north5a |
| Hollow | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Hollow Band | high-fantasy | 1 | named-things |
| Hollow Bond | high-fantasy | 1 | money-names |
| Hollow Host | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Hollow King | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Hollow Moon | high-fantasy | 1 | time-sky |
| Hollow Penny | high-fantasy | 1 | money-names |
| Hollowmoor | high-fantasy | 1 | bynames |
| Holy {form} of {place} | high-fantasy | 1 | realms |
| Honey-Spell | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Honeyed | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Honeymead Holm | high-fantasy | 1 | waters |
| Honeymead Island | high-fantasy | 1 | waters |
| Honeyspell Dale | high-fantasy | 1 | places |
| Honeyspell Vale | high-fantasy | 1 | places |
| Horned God | high-fantasy | 1 | north5a |
| Horned God's Back | high-fantasy | 1 | north5a |
| Horned God's Ridge | high-fantasy | 1 | north5a |
| Horned God's Shrine | high-fantasy | 1 | north5a |
| Horned God's Wood | high-fantasy | 1 | north5a |
| Horse Goddess's Down | high-fantasy | 1 | north5a |
| Horse Goddess's Farm | high-fantasy | 1 | north5a |
| Horse Goddess's Road | high-fantasy | 1 | north5a |
| House Goblin | high-fantasy | 1 | north5a |
| House Goblin Green | high-fantasy | 1 | north5b |
| House Goblin Rest | high-fantasy | 1 | north5b |
| House Goblin Stone | high-fantasy | 1 | north5b |
| House of {town} | high-fantasy | 1 | group-names |
| House Spirit Green | high-fantasy | 1 | north5b |
| House Spirit Rest | high-fantasy | 1 | north5b |
| House Spirit Stone | high-fantasy | 1 | north5b |
| House Sprite Inn | high-fantasy | 1 | north5b |
| House Sprite Shrine | high-fantasy | 1 | north5b |
| House Sprite Statue | high-fantasy | 1 | north5b |
| Huldre Hall | high-fantasy | 1 | north5b |
| Huldre Lane | high-fantasy | 1 | north5b |
| Huldre Tavern | high-fantasy | 1 | north5b |
| Hunters of {town} | high-fantasy | 1 | group-names |
| Hyena Man Inn | high-fantasy | 1 | north5b |
| Hyena Man Shrine | high-fantasy | 1 | north5b |
| Hyena Man Statue | high-fantasy | 1 | north5b |
| Hyena Spirit | high-fantasy | 1 | north5a |
| Ice Phantom | high-fantasy, contemporary-fantasy | 1 | north5a |
| Immortal | high-fantasy | 1 | north5a |
| Immortal Bank | high-fantasy | 1 | north5a |
| Immortal Copse | high-fantasy | 1 | north5a |
| Immortal Domain | high-fantasy | 1 | north5a |
| Immortal Dune | high-fantasy | 1 | north5a |
| Immortal Enclosure | high-fantasy | 1 | north5a |
| Immortal Grove | high-fantasy | 1 | north5a |
| Immortal Path | high-fantasy | 1 | north5a |
| Immortal Peak | high-fantasy | 1 | north5a |
| Immortal Plain | high-fantasy | 1 | north5a |
| Immortal Road | high-fantasy | 1 | north5a |
| Immortal Sands | high-fantasy | 1 | north5a |
| Immortal Shrine | high-fantasy | 1 | north5a |
| Immortal Stone | high-fantasy | 1 | north5a |
| Immortal Strait | high-fantasy | 1 | north5a |
| Immortal Stream | high-fantasy | 1 | north5a |
| Immortal Tower | high-fantasy | 1 | north5b |
| Immortal Track | high-fantasy | 1 | north5a |
| Immortal's | high-fantasy | 1 | north5a |
| Immortal's Halt | high-fantasy | 1 | north5b |
| Immortal's Pillar | high-fantasy | 1 | north5b |
| Immortals' Shrine | high-fantasy | 1 | north5b |
| Imp's Turnip Patch | high-fantasy | 1 | places |
| Imperial Air Road | steampunk | 1 | route-names |
| Iron Giant | high-fantasy | 1 | north5a |
| Iron Ogre Field | high-fantasy | 1 | north5a |
| Iron Ogre Knoll | high-fantasy | 1 | north5a |
| Iron Ogre Plain | high-fantasy | 1 | north5a |
| Iron Ogre Water | high-fantasy | 1 | north5a |
| Iron Ogre Way | high-fantasy | 1 | north5b |
| Iron-Eating Beast Green | high-fantasy | 1 | north5b |
| Iron-Eating Beast Rest | high-fantasy | 1 | north5b |
| Iron-Eating Beast Stone | high-fantasy | 1 | north5b |
| Isle of the {hfFolk} | high-fantasy | 2 | waters, wilds |
| Isle of the Blessed | high-fantasy | 2 | north5a |
| Isle of the Dead | high-fantasy | 1 | north5a |
| Isle of the Dead Kings | high-fantasy | 1 | north5a |
| Isle of the Drowned Bell | high-fantasy | 1 | north5a |
| Isle of the Ever Young | high-fantasy | 1 | north5a |
| Isle of the Selkies | high-fantasy | 1 | north5a |
| Jackal Spirit | high-fantasy | 1 | north5a |
| Jackalope Gate | high-fantasy | 1 | north5b |
| Jade Maiden | high-fantasy | 1 | north5a |
| Jade Rabbit Crag | high-fantasy | 1 | north5a |
| Jade Rabbit Creek | high-fantasy | 1 | north5a |
| Jade Rabbit Domain | high-fantasy | 1 | north5a |
| Jade Rabbit Lodge | high-fantasy | 1 | north5b |
| Jade Rabbit Rock | high-fantasy | 1 | north5a |
| Jade Rabbit Walk | high-fantasy | 1 | north5b |
| Jaguar Spirit Green | high-fantasy | 2 | north5b |
| Jaguar Spirit Rest | high-fantasy | 2 | north5b |
| Jaguar Spirit Stone | high-fantasy | 2 | north5b |
| Jewel of the {folk} | high-fantasy | 1 | named-things |
| Jolly Hewer | high-fantasy | 1 | named-things |
| Jolly Troll | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Justice Lion Hall | high-fantasy | 1 | north5b |
| Justice Lion Lane | high-fantasy | 1 | north5b |
| Justice Lion Tavern | high-fantasy | 1 | north5b |
| Keeper of the {hfMark} Gate | high-fantasy | 1 | bynames |
| Keeper of the {hfMark} Hoard | high-fantasy | 1 | bynames |
| Keeper of the Dragon Crown | high-fantasy | 1 | bynames |
| Keeper of the Hollow Vault | high-fantasy | 1 | bynames |
| Keeper of the Lost Midnights | high-fantasy | 1 | bynames |
| Keeper of the Lucky Spoons | high-fantasy | 1 | bynames |
| Kelpie | high-fantasy | 2 | north5a |
| Kelpie Hall | high-fantasy | 1 | north5b |
| Kelpie Inn | high-fantasy | 1 | north5b |
| Kelpie Lodge | high-fantasy | 1 | north5b |
| Kelpie Statue | high-fantasy | 1 | north5b |
| Kelpie Stone | high-fantasy | 1 | north5b |
| Kelpie Tower | high-fantasy | 1 | north5b |
| Kelpie Walk | high-fantasy | 1 | north5b |
| Kelpie Wood | high-fantasy | 1 | north5a |
| Kelpie Wynd | high-fantasy | 1 | north5b |
| Kelpie's | high-fantasy | 2 | north5a |
| Kelpie's Burn | high-fantasy | 1 | north5a |
| Kelpie's Leap | high-fantasy | 2 | north5a |
| Kelpie's Marsh | high-fantasy | 1 | north5a |
| Kelpie's Road | high-fantasy | 1 | north5a |
| Kettlesmith | high-fantasy | 1 | bynames |
| Kindly Giants | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| King's Dragon-Furrow | high-fantasy | 1 | places |
| Kingdom Under the Hill | high-fantasy | 1 | north5a |
| Kingsfall | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Kingsway of the Dawn Crown | high-fantasy | 1 | street-names |
| Knights of {town} | high-fantasy | 1 | group-names |
| Knocker | high-fantasy | 1 | north5a |
| Knocker Hall | high-fantasy | 1 | north5b |
| Knocker Memorial | high-fantasy | 1 | north5b |
| Knocker Row | high-fantasy | 1 | north5b |
| Knocker Tavern | high-fantasy | 1 | north5b |
| Knockers' | high-fantasy | 2 | north5a |
| Knockers' Farm | high-fantasy | 1 | north5a |
| Knockers' Glade | high-fantasy | 1 | north5a |
| Kobold | high-fantasy | 3 | north5a |
| Kobold Chapel | high-fantasy | 1 | north5a |
| Kobold Cross | high-fantasy | 1 | north5b |
| Kobold Farm | high-fantasy | 1 | north5a |
| Kobold Land | high-fantasy | 1 | north5a |
| Kobold Quarter | high-fantasy | 1 | north5b |
| Kobold Rest | high-fantasy | 1 | north5b |
| Kobold Shrine | high-fantasy | 1 | north5b |
| Kobold Square | high-fantasy | 1 | north5b |
| Kobold's | high-fantasy | 1 | north5a |
| Kobold's Clearing | high-fantasy | 1 | north5a |
| Kobold's Path | high-fantasy | 1 | north5a |
| Kraken | high-fantasy | 3 | north5a, settlement-vocab |
| Kraken Inlet | high-fantasy | 1 | north5a |
| Kraken Rock | high-fantasy | 1 | north5a |
| Kraken's Bank | high-fantasy | 2 | north5a |
| Kraken's Fjord | high-fantasy | 2 | north5a |
| Kylin | high-fantasy | 1 | north5a |
| Kylin Desert | high-fantasy | 1 | north5a |
| Kylin Farm | high-fantasy | 1 | north5a |
| Kylin Forest | high-fantasy | 1 | north5a |
| Kylin Hall | high-fantasy | 1 | north5b |
| Kylin Hill | high-fantasy | 1 | north5a |
| Kylin Inlet | high-fantasy | 1 | north5a |
| Kylin Island | high-fantasy | 1 | north5a |
| Kylin Isle | high-fantasy | 1 | north5a |
| Kylin Lane | high-fantasy | 1 | north5b |
| Kylin Path | high-fantasy | 1 | north5a |
| Kylin Province | high-fantasy | 1 | north5a |
| Kylin Road | high-fantasy | 1 | north5a |
| Kylin Spur | high-fantasy | 1 | north5a |
| Kylin Stone | high-fantasy | 1 | north5a |
| Kylin Tavern | high-fantasy | 1 | north5b |
| Kylin Track | high-fantasy | 1 | north5a |
| Lady of the Lake's Isle | high-fantasy | 1 | north5a |
| Lady's Lake | high-fantasy | 1 | north5a |
| Lagoon Queen | high-fantasy | 1 | north5a |
| Lake Dragon | high-fantasy | 1 | north5a |
| Lake Giant | high-fantasy | 3 | north5a |
| Lake Maiden Hall | high-fantasy | 1 | north5b |
| Lake Maiden Lane | high-fantasy | 1 | north5b |
| Lake Maiden Pillar | high-fantasy | 1 | north5b |
| Lake Maiden Quarter | high-fantasy | 1 | north5b |
| Lake Maiden Tavern | high-fantasy | 1 | north5b |
| Lake Maiden Tower | high-fantasy | 1 | north5b |
| Lake Monster | high-fantasy | 2 | north5a |
| Lake Monster Pillar | high-fantasy | 1 | north5b |
| Lake Monster Quarter | high-fantasy | 1 | north5b |
| Lake Monster Tower | high-fantasy | 1 | north5b |
| Lake of the {hfFolk} | high-fantasy | 1 | places |
| Lake of the Dead | high-fantasy | 1 | north5a |
| Lake Serpent | high-fantasy | 2 | north5a |
| Lake Serpent Inn | high-fantasy | 1 | north5b |
| Lake Serpent Shrine | high-fantasy | 1 | north5b |
| Lake Serpent Statue | high-fantasy | 1 | north5b |
| Lake Spirit | high-fantasy | 1 | north5a |
| Lamia | high-fantasy | 2 | north5a |
| Lamia's | high-fantasy | 1 | north5a |
| Lamia's Grove | high-fantasy | 1 | north5a |
| Lamia's Marsh | high-fantasy | 1 | north5a |
| Lamia's Shrine | high-fantasy | 1 | north5b |
| Lamia's Tavern | high-fantasy | 1 | north5b |
| Lamp Cove | high-fantasy | 2 | north5a |
| Lamp Spirit Inn | high-fantasy | 2 | north5b |
| Lamp Spirit Shrine | high-fantasy | 2 | north5b |
| Lamp Spirit Statue | high-fantasy | 2 | north5b |
| Lamplight Row | steampunk | 1 | settlement-vocab |
| Land of the Dead | high-fantasy | 1 | north5a |
| Land of the Ever Young | high-fantasy | 1 | north5a |
| Land of the Mother | high-fantasy | 1 | north5a |
| Land Under the Hill | high-fantasy | 1 | north5a |
| Lane of Borrowed Shadows | high-fantasy | 1 | street-names |
| Lantern Bog | high-fantasy | 17 | north5a |
| Lantern Flat | high-fantasy | 4 | north5a |
| Lantern Floodplain | high-fantasy | 1 | north5a |
| Lantern Imps | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Last Mage | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Laughing | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Leprechaun Hall | high-fantasy | 1 | north5b |
| Leprechaun Tavern | high-fantasy | 1 | north5b |
| Leprechaun's Farm | high-fantasy | 1 | north5a |
| Ley Line | contemporary-fantasy | 1 | north5a |
| Light Elf Inn | high-fantasy | 1 | north5b |
| Light Elf Shrine | high-fantasy | 1 | north5b |
| Light Elf Statue | high-fantasy | 1 | north5b |
| Light of the Eternal Dawn | high-fantasy | 1 | bynames |
| Lightning | high-fantasy | 1 | north5a |
| Lightning Bird | high-fantasy | 1 | north5a |
| Lightning Bird Statue | high-fantasy | 1 | north5b |
| Lightning Desert | high-fantasy | 1 | north5a |
| Lightning Halt | high-fantasy | 1 | north5b |
| Lightning Hill | high-fantasy | 2 | north5a |
| Lightning Ridge | high-fantasy | 1 | north5a |
| Lightning Spire | steampunk | 1 | settlement-vocab |
| Lindworm Inn | high-fantasy | 1 | north5b |
| Lindworm Shrine | high-fantasy | 1 | north5b |
| Lindworm Statue | high-fantasy | 1 | north5b |
| Lion Spirit Pillar | high-fantasy | 1 | north5b |
| Lion Spirit Quarter | high-fantasy | 1 | north5b |
| Lion Spirit Tower | high-fantasy | 1 | north5b |
| Lion-Eagle Inn | high-fantasy | 1 | north5b |
| Lion-Eagle Shrine | high-fantasy | 1 | north5b |
| Lion-Eagle Statue | high-fantasy | 1 | north5b |
| Little Monk Pillar | high-fantasy | 1 | north5b |
| Little Monk Quarter | high-fantasy | 1 | north5b |
| Little Monk Tower | high-fantasy | 1 | north5b |
| Little People Pillar | high-fantasy | 1 | north5b |
| Little People Quarter | high-fantasy | 1 | north5b |
| Little People Tower | high-fantasy | 1 | north5b |
| Little Spellbinding | high-fantasy | 1 | places |
| Little Spellbinding-in-the-Wold | high-fantasy | 1 | places |
| Loch Monster's Loch | high-fantasy | 1 | north5a |
| Lord of the {hfMark} {sacredLand} | high-fantasy | 1 | deity-names |
| Lord of the Hollow Barrow | high-fantasy | 1 | bynames |
| Lord of the Unwritten Hours | high-fantasy | 1 | bynames |
| Lore of Backward Things | high-fantasy | 1 | named-things |
| Lore of the {folk} | high-fantasy | 1 | named-things |
| Lost | high-fantasy | 5 | north5a |
| Lost Caliphate | high-fantasy | 2 | north5a |
| Lost Caravan | high-fantasy | 1 | north5a |
| Lost Empire | high-fantasy | 3 | north5a |
| Lost Fleet | high-fantasy | 1 | north5a |
| Lost Fleet Square | high-fantasy | 1 | north5b |
| Lost Fleet Tavern | high-fantasy | 1 | north5b |
| Lost Great Khanate | high-fantasy | 1 | north5a |
| Lost Khanate | high-fantasy | 2 | north5a |
| Lost Kingdom | high-fantasy | 12 | north5a |
| Lost Land | high-fantasy | 3 | north5a |
| Lost Mine | high-fantasy | 1 | north5a |
| Lost Plain | high-fantasy | 2 | north5a |
| Lost Province | high-fantasy | 1 | north5a |
| Lost Valley | high-fantasy | 1 | north5a |
| Lucky | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Lucky Pebble of Kings | high-fantasy | 1 | named-things |
| Lucky Rune | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Lucky Squire | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Lucky Twang | high-fantasy | 1 | named-things |
| Lumber Giant | high-fantasy | 1 | north5a |
| Lumber Giant Bay | high-fantasy | 1 | north5a |
| Lumber Giant Bog | high-fantasy | 1 | north5a |
| Lumber Giant Channel | high-fantasy | 1 | north5a |
| Lumber Giant Cove | high-fantasy | 1 | north5a |
| Lumber Giant Falls | high-fantasy | 1 | north5a |
| Lumber Giant Field | high-fantasy | 1 | north5a |
| Lumber Giant Moor | high-fantasy | 1 | north5a |
| Lumber Giant Path | high-fantasy | 1 | north5a |
| Lumber Giant Range | high-fantasy | 1 | north5a |
| Lumber Giant Road | high-fantasy | 1 | north5a |
| Lumber Giant Spring | high-fantasy | 1 | north5a |
| Lumber Giant Track | high-fantasy | 1 | north5a |
| Lumber Giant Vale | high-fantasy | 1 | north5a |
| Lumber Giant Valley | high-fantasy | 1 | north5a |
| Lumber Giant's | high-fantasy | 2 | north5a |
| Lyonnesse | high-fantasy | 1 | north5a |
| Lyonnesse Isle | high-fantasy | 1 | north5a |
| Lyonnesse Land | high-fantasy | 1 | north5a |
| Lyonnesse Sound | high-fantasy | 1 | north5a |
| Maiden Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Manticore Green | high-fantasy | 1 | north5b |
| Manticore Hall | high-fantasy | 1 | north5b |
| Manticore Lane | high-fantasy | 1 | north5b |
| Manticore Rest | high-fantasy | 1 | north5b |
| Manticore Stone | high-fantasy | 1 | north5b |
| Manticore Tavern | high-fantasy | 1 | north5b |
| Many-Headed Giant Acre | high-fantasy | 1 | north5a |
| Many-Headed Giant Copse | high-fantasy | 1 | north5a |
| Many-Headed Giant Crag | high-fantasy | 1 | north5a |
| Many-Headed Giant Domain | high-fantasy | 1 | north5a |
| Many-Headed Giant Flat | high-fantasy | 2 | north5a |
| Many-Headed Giant Heath | high-fantasy | 1 | north5a |
| Many-Headed Giant Path | high-fantasy | 1 | north5a |
| Many-Headed Giant Peak | high-fantasy | 1 | north5a |
| Many-Headed Giant Plain | high-fantasy | 1 | north5a |
| Many-Headed Giant Sands | high-fantasy | 1 | north5a |
| Many-Headed Giant Spinney | high-fantasy | 1 | north5a |
| Many-Headed Giant Statue | high-fantasy | 1 | north5b |
| Many-Headed Giant Tower | high-fantasy | 1 | north5b |
| Many-Headed Giant Walk | high-fantasy | 1 | north5b |
| Many-Headed Giant Waste | high-fantasy | 1 | north5a |
| Marid | high-fantasy | 2 | north5a |
| Marid Bank | high-fantasy | 2 | north5a |
| Marid Cape | high-fantasy | 2 | north5a |
| Marid Hall | high-fantasy | 2 | north5b |
| Marid Lane | high-fantasy | 2 | north5b |
| Marid Stream | high-fantasy | 2 | north5a |
| Marid Tavern | high-fantasy | 2 | north5b |
| Marid's Bay | high-fantasy | 2 | north5a |
| Marid's Marsh | high-fantasy | 2 | north5a |
| Market of Borrowed Hours | high-fantasy | 1 | street-names |
| Marsh Dragon Inn | high-fantasy | 1 | north5b |
| Marsh Dragon Shrine | high-fantasy | 1 | north5b |
| Marsh Dragon Statue | high-fantasy | 1 | north5b |
| Marsh Light Inn | high-fantasy | 1 | north5b |
| Marsh Light Shrine | high-fantasy | 1 | north5b |
| Marsh Light Statue | high-fantasy | 1 | north5b |
| Marsh of the {hfFolk} | high-fantasy | 1 | wilds |
| Masked | high-fantasy | 1 | north5a |
| Master of the {hfAdj} Hall | high-fantasy | 1 | bynames |
| Master of the Clockless Court | high-fantasy | 1 | bynames |
| Master of the Royal Teapot | high-fantasy | 1 | bynames |
| Master of the Star Court | high-fantasy | 1 | bynames |
| Meadow of the {hfFolk} | high-fantasy | 1 | wilds |
| Merchants of {town} | high-fantasy | 1 | group-names |
| Mermaid | high-fantasy | 9 | north5a |
| Mermaid Bay | high-fantasy | 2 | north5a |
| Mermaid Cape | high-fantasy | 4 | north5a |
| Mermaid Channel | high-fantasy | 2 | north5a |
| Mermaid Chapel | high-fantasy | 1 | north5b |
| Mermaid Flat | high-fantasy | 1 | north5a |
| Mermaid Hall | high-fantasy | 1 | north5b |
| Mermaid Island | high-fantasy | 2 | north5a |
| Mermaid Lane | high-fantasy | 1 | north5b |
| Mermaid Marsh | high-fantasy | 1 | north5a |
| Mermaid Queen | high-fantasy | 1 | north5a |
| Mermaid Tavern | high-fantasy | 1 | north5b |
| Mermaid Well | high-fantasy | 1 | north5a |
| Mermaid's | high-fantasy | 2 | north5a |
| Mermaid's Alley | high-fantasy | 1 | north5b |
| Mermaid's Bank | high-fantasy | 2 | north5a |
| Mermaid's Bay | high-fantasy | 2 | north5a |
| Mermaid's Channel | high-fantasy | 1 | north5a |
| Mermaid's Cove | high-fantasy | 5 | north5a |
| Mermaid's Creek | high-fantasy | 1 | north5a |
| Mermaid's Headland | high-fantasy | 2 | north5a |
| Mermaid's Inn | high-fantasy | 1 | north5b |
| Mermaid's Paddling Pool | high-fantasy | 1 | places |
| Mermaid's Reach | high-fantasy | 1 | north5a |
| Mermaid's Strand | high-fantasy | 2 | north5a |
| Mermaid's Stream | high-fantasy | 1 | north5a |
| Merrow | high-fantasy | 1 | north5a |
| Merrow Frolic Bay | high-fantasy | 1 | waters |
| Merry | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Merry Farthing | high-fantasy | 1 | money-names |
| Merry IOU | high-fantasy | 1 | money-names |
| Merry Lantern Quarter | high-fantasy | 1 | street-names |
| Merry Lore | high-fantasy | 1 | named-things |
| Merry Mermaid Passage | high-fantasy | 1 | waters |
| Merry Merrow Gut | high-fantasy | 1 | waters |
| Merry Pixies | high-fantasy | 1 | settlement-vocab |
| Merry Revellers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Merryborn | high-fantasy | 1 | bynames |
| Merrymoon | high-fantasy | 1 | time-sky |
| Merrywell | high-fantasy | 1 | bynames |
| Midwinter Goblin Hall | high-fantasy | 1 | north5b |
| Midwinter Goblin Inn | high-fantasy | 1 | north5b |
| Midwinter Goblin Lane | high-fantasy | 1 | north5b |
| Midwinter Goblin Shrine | high-fantasy | 1 | north5b |
| Midwinter Goblin Statue | high-fantasy | 1 | north5b |
| Midwinter Goblin Tavern | high-fantasy | 1 | north5b |
| Mine Sprite Inn | high-fantasy | 1 | north5b |
| Mine Sprite Shrine | high-fantasy | 1 | north5b |
| Mine Sprite Statue | high-fantasy | 1 | north5b |
| mirror | high-fantasy | 1 | named-things |
| Mirror Folk | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Mirror Mark | high-fantasy | 1 | money-names |
| Mirror Queen | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Mirrorday | high-fantasy | 1 | time-sky |
| Mirrormist | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Mirrormonth | high-fantasy | 1 | time-sky |
| Mirrorson | high-fantasy | 1 | bynames |
| Mirrorwater | high-fantasy | 1 | bynames |
| Moon | high-fantasy | 1 | settlement-vocab |
| Moon Hermit | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Moon-Dark Eve / Eclipse Feast | high-fantasy | 1 | time-sky |
| Moon-Mad | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Moon-Singers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Moonbarley Acre | high-fantasy | 1 | places |
| Moonmilk | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Moonshell Hollow Cove | high-fantasy | 1 | waters |
| Moonsilver | high-fantasy | 1 | settlement-vocab |
| Moonspell | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Moonwrack Bight | high-fantasy | 1 | waters |
| Moor of the {hfFolk} | high-fantasy | 1 | wilds |
| Moorish | high-fantasy | 4 | north5a |
| Moorish Maiden Field | high-fantasy | 1 | north5a |
| Moorish Maiden Flat | high-fantasy | 1 | north5a |
| Moorish Maiden Fort | high-fantasy | 1 | north5b |
| Moorish Maiden Gate | high-fantasy | 1 | north5b |
| Moorish Maiden Lea | high-fantasy | 2 | north5a |
| Moorish Maiden Lordship | high-fantasy | 1 | north5a |
| Moorish Maiden Meadow | high-fantasy | 1 | north5a |
| Moorish Maiden Spring | high-fantasy | 1 | north5a |
| Moorish Maiden Territory | high-fantasy | 1 | north5a |
| Moorish Queen | high-fantasy | 2 | north5a |
| Moorish Queen's Marsh | high-fantasy | 2 | north5a |
| Moorish Queen's Stream | high-fantasy | 2 | north5a |
| Moorish Treasure | high-fantasy | 2 | north5a |
| Mother Goddess | high-fantasy | 1 | north5a |
| Mother's | high-fantasy | 1 | north5a |
| Mother's Acre | high-fantasy | 1 | north5a |
| Mother's Grove | high-fantasy | 1 | north5a |
| Mother's Meadow | high-fantasy | 1 | north5a |
| Mother's Path | high-fantasy | 1 | north5a |
| Mother's Stone | high-fantasy | 1 | north5a |
| Mother's Stream | high-fantasy | 1 | north5a |
| Mound Spirit | high-fantasy | 1 | north5a |
| Mountain Dwarf Bay | high-fantasy | 1 | north5a |
| Mountain Dwarf Beach | high-fantasy | 1 | north5a |
| Mountain Dwarf Crag | high-fantasy | 1 | north5a |
| Mountain Dwarf Knoll | high-fantasy | 1 | north5a |
| Mountain Dwarf Marsh | high-fantasy | 1 | north5a |
| Mountain Dwarf Moor | high-fantasy | 1 | north5a |
| Mountain Dwarf Reef | high-fantasy | 1 | north5a |
| Mountain Dwarf Territory | high-fantasy | 1 | north5a |
| Mountain Dwarf Water | high-fantasy | 1 | north5a |
| Mountain Dwarf Way | high-fantasy | 1 | north5b |
| Mountain Ghost Knoll | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mountain Ghost Marsh | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mountain Ghost Water | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mountain Goblin | high-fantasy | 1 | north5a |
| Mountain Goblin Clearing | high-fantasy | 1 | north5a |
| Mountain Goblin Headland | high-fantasy | 1 | north5a |
| Mountain Goblin Hill | high-fantasy | 1 | north5a |
| Mountain Goblin Lake | high-fantasy | 1 | north5a |
| Mountain Goblin Lands | high-fantasy | 1 | north5a |
| Mountain Goblin Lodge | high-fantasy | 1 | north5b |
| Mountain Goblin Marsh | high-fantasy | 1 | north5a |
| Mountain Goblin Pasture | high-fantasy | 1 | north5a |
| Mountain Goblin Path | high-fantasy | 1 | north5a |
| Mountain Goblin Pillar | high-fantasy | 1 | north5b |
| Mountain Goblin Reef | high-fantasy | 1 | north5a |
| Mountain Goblin Ridge | high-fantasy | 1 | north5a |
| Mountain Goblin Road | high-fantasy | 1 | north5a |
| Mountain Goblin Square | high-fantasy | 1 | north5b |
| Mountain Goblin Tavern | high-fantasy | 1 | north5b |
| Mountain Goblin Track | high-fantasy | 1 | north5a |
| Mountain Goblin Walk | high-fantasy | 1 | north5b |
| Mountain Goblin's | high-fantasy | 2 | north5a |
| Mountain Spirit | high-fantasy | 2 | north5a |
| Mountain Spirit Green | high-fantasy | 2 | north5b |
| Mountain Spirit Rest | high-fantasy | 2 | north5b |
| Mountain Spirit Shrine | high-fantasy | 1 | north5b |
| Mountain Spirit Stone | high-fantasy | 2 | north5b |
| Mountain Spirit's Halt | high-fantasy | 1 | north5b |
| Mountain-Spirit Clearing | high-fantasy | 1 | north5a |
| Mountain-Spirit Headland | high-fantasy | 1 | north5a |
| Mountain-Spirit Hill | high-fantasy | 1 | north5a |
| Mountain-Spirit Lake | high-fantasy | 1 | north5a |
| Mountain-Spirit Lands | high-fantasy | 1 | north5a |
| Mountain-Spirit Marsh | high-fantasy | 1 | north5a |
| Mountain-Spirit Pasture | high-fantasy | 1 | north5a |
| Mountain-Spirit Path | high-fantasy | 1 | north5a |
| Mountain-Spirit Reef | high-fantasy | 1 | north5a |
| Mountain-Spirit Ridge | high-fantasy | 1 | north5a |
| Mountain-Spirit Road | high-fantasy | 1 | north5a |
| Mountain-Spirit Track | high-fantasy | 1 | north5a |
| Mountains of the {hfFolk} | high-fantasy | 1 | wilds |
| Much Dreaming Parva | high-fantasy | 1 | places |
| Muddled Mage | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Mummy | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy Desert | high-fantasy, contemporary-fantasy | 2 | north5a |
| Mummy Forest | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy Lands | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy Plain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Mummy's | high-fantasy, contemporary-fantasy | 2 | north5a |
| Mummy's Alley | high-fantasy, contemporary-fantasy | 1 | north5b |
| Mummy's Chapel | high-fantasy, contemporary-fantasy | 1 | north5b |
| Mummy's Rest | high-fantasy, contemporary-fantasy | 1 | north5b |
| Naga | high-fantasy | 1 | north5a |
| Naga Bank | high-fantasy | 1 | north5a |
| Naga Domain | high-fantasy | 1 | north5a |
| Naga Dune | high-fantasy | 1 | north5a |
| Naga Enclosure | high-fantasy | 1 | north5a |
| Naga Grove | high-fantasy | 1 | north5a |
| Naga Path | high-fantasy | 1 | north5a |
| Naga Peak | high-fantasy | 1 | north5a |
| Naga Plain | high-fantasy | 1 | north5a |
| Naga Queen | high-fantasy | 1 | north5a |
| Naga Road | high-fantasy | 1 | north5a |
| Naga Shrine | high-fantasy | 2 | north5a, north5b |
| Naga Statue | high-fantasy | 1 | north5b |
| Naga Stone | high-fantasy | 2 | north5a, north5b |
| Naga Strait | high-fantasy | 1 | north5a |
| Naga Stream | high-fantasy | 1 | north5a |
| Naga Track | high-fantasy | 1 | north5a |
| Naga's | high-fantasy | 2 | north5a |
| Naga's Lane | high-fantasy | 1 | north5b |
| Naga's Tavern | high-fantasy | 1 | north5b |
| Neraidas' Forest | high-fantasy | 1 | north5a |
| Nereid Green | high-fantasy | 1 | north5b |
| Nereid Pillar | high-fantasy | 1 | north5b |
| Nereid Quarter | high-fantasy | 1 | north5b |
| Nereid Rest | high-fantasy | 1 | north5b |
| Nereid Stone | high-fantasy | 1 | north5b |
| Nereid Tower | high-fantasy | 1 | north5b |
| Nicor | high-fantasy | 1 | north5a |
| Night of Hollow Kings | high-fantasy | 1 | time-sky |
| Night of the Fair Folk / Night of the Wild Hunt / Night of Ghosts | high-fantasy, contemporary-fantasy | 1 | time-sky |
| Night Owl Spirit Inn | high-fantasy | 1 | north5b |
| Night Owl Spirit Shrine | high-fantasy | 1 | north5b |
| Night Owl Spirit Statue | high-fantasy | 1 | north5b |
| Nightharvest Farmstead | high-fantasy | 1 | places |
| Nightharvest Grange | high-fantasy | 1 | places |
| Nile Spirit | high-fantasy | 1 | north5a |
| Nile Spirit Lake | high-fantasy | 1 | north5a |
| Nile Spirit Spring | high-fantasy | 1 | north5a |
| Nine-Tailed Farm | high-fantasy | 1 | north5a |
| Nine-Tailed Forest | high-fantasy | 1 | north5a |
| Nine-Tailed Fox | high-fantasy | 1 | north5a |
| Nine-Tailed Fox Statue | high-fantasy | 1 | north5b |
| Nine-Tailed Fox Tower | high-fantasy | 1 | north5b |
| Nine-Tailed Hill | high-fantasy | 1 | north5a |
| Nine-Tailed Inlet | high-fantasy | 1 | north5a |
| Nine-Tailed Island | high-fantasy | 1 | north5a |
| Nine-Tailed Isle | high-fantasy | 1 | north5a |
| Nine-Tailed Path | high-fantasy | 1 | north5a |
| Nine-Tailed Province | high-fantasy | 1 | north5a |
| Nine-Tailed Road | high-fantasy | 1 | north5a |
| Nine-Tailed Spur | high-fantasy | 1 | north5a |
| Nine-Tailed Stone | high-fantasy | 1 | north5a |
| Nine-Tailed Track | high-fantasy | 1 | north5a |
| Nix's Lake | high-fantasy | 1 | north5a |
| Nixie Green | high-fantasy | 1 | north5b |
| Nixie Hall | high-fantasy | 1 | north5b |
| Nixie Lane | high-fantasy | 1 | north5b |
| Nixie Rest | high-fantasy | 1 | north5b |
| Nixie Stone | high-fantasy | 1 | north5b |
| Nixie Tavern | high-fantasy | 1 | north5b |
| Nixie's Beck | high-fantasy | 2 | north5a |
| Nixie's Brook | high-fantasy | 1 | north5a |
| Nixie's Stream | high-fantasy | 1 | north5a |
| Nixie's Tarn | high-fantasy | 2 | north5a |
| {town} Note of the {hfFolk} | high-fantasy | 1 | money-names |
| Note of Unwritten Value | high-fantasy | 1 | money-names |
| Nymph | high-fantasy | 2 | north5a |
| Nymph Path | high-fantasy | 1 | north5a |
| Nymph Tower | high-fantasy | 1 | north5b |
| Nymph's | high-fantasy | 4 | north5a |
| Nymph's Alley | high-fantasy | 2 | north5b |
| Nymph's Field | high-fantasy | 2 | north5a |
| Nymph's Grove | high-fantasy | 2 | north5a |
| Nymph's Inn | high-fantasy | 2 | north5b |
| Nymph's Marsh | high-fantasy | 2 | north5a |
| Nymph's Shrine | high-fantasy | 2 | north5b |
| Nymph's Stream | high-fantasy | 2 | north5a |
| Nymph's Vale | high-fantasy | 2 | north5a |
| Nymphs' Forest | high-fantasy | 2 | north5a |
| Oath | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Oath-Keeper | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Oathbound | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Oathbreak | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Oathbreaker | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Oathbreaker's Bottom | high-fantasy | 1 | places |
| Oathbreaker's Fang | high-fantasy | 1 | wilds |
| Oathbreakers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Oathbreakers' Gallows Square | high-fantasy | 1 | street-names |
| Obsidian | high-fantasy | 1 | north5a |
| Obsidian Farm | high-fantasy | 1 | north5a |
| Obsidian Forest | high-fantasy | 1 | north5a |
| Obsidian Hill | high-fantasy | 1 | north5a |
| Obsidian Inlet | high-fantasy | 1 | north5a |
| Obsidian Island | high-fantasy | 1 | north5a |
| Obsidian Isle | high-fantasy | 1 | north5a |
| Obsidian Lord | high-fantasy | 1 | north5a |
| Obsidian Path | high-fantasy | 1 | north5a |
| Obsidian Province | high-fantasy | 1 | north5a |
| Obsidian Road | high-fantasy | 1 | north5a |
| Obsidian Rock | high-fantasy | 1 | north5a |
| Obsidian Spur | high-fantasy | 1 | north5a |
| Obsidian Stone | high-fantasy | 1 | north5a |
| Obsidian Track | high-fantasy | 1 | north5a |
| of the {hfFolk} | high-fantasy | 1 | bynames |
| Ogre Hall | high-fantasy | 1 | north5b |
| Ogre Lane | high-fantasy | 1 | north5b |
| Ogre Tavern | high-fantasy | 1 | north5b |
| Old Gods | high-fantasy | 2 | north5a |
| Old Gods' | high-fantasy | 2 | north5a |
| Old Gods' Grove | high-fantasy | 1 | north5a |
| Old Griffin's Perch | high-fantasy | 1 | wilds |
| Old Ones | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Old Poky | high-fantasy | 1 | named-things |
| Old Seer | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Old Troll's Bathtub | high-fantasy | 1 | wilds |
| One-Eyed Giant | high-fantasy | 1 | north5a |
| One-Eyed Giant Hall | high-fantasy | 2 | north5b |
| One-Eyed Giant Lane | high-fantasy | 2 | north5b |
| One-Eyed Giant Tavern | high-fantasy | 2 | north5b |
| One-Eyed Giantess Inn | high-fantasy | 1 | north5b |
| One-Eyed Giantess Shrine | high-fantasy | 1 | north5b |
| One-Eyed Giantess Statue | high-fantasy | 1 | north5b |
| Oni | high-fantasy | 1 | north5a |
| Oni Bay | high-fantasy | 1 | north5a |
| Oni Bog | high-fantasy | 1 | north5a |
| Oni Channel | high-fantasy | 1 | north5a |
| Oni Cove | high-fantasy | 1 | north5a |
| Oni Falls | high-fantasy | 1 | north5a |
| Oni Field | high-fantasy | 1 | north5a |
| Oni Moor | high-fantasy | 1 | north5a |
| Oni Path | high-fantasy | 1 | north5a |
| Oni Quarter | high-fantasy | 1 | north5b |
| Oni Range | high-fantasy | 1 | north5a |
| Oni Road | high-fantasy | 1 | north5a |
| Oni Spring | high-fantasy | 1 | north5a |
| Oni Tower | high-fantasy | 1 | north5b |
| Oni Track | high-fantasy | 1 | north5a |
| Oni Vale | high-fantasy | 1 | north5a |
| Oni Valley | high-fantasy | 1 | north5a |
| Oni's | high-fantasy | 1 | north5a |
| Order of {town} | high-fantasy | 1 | group-names |
| Order of {town} Blade | high-fantasy | 1 | group-names |
| Order of the {hfMark} of {town} | high-fantasy | 1 | group-names |
| Orichalc | high-fantasy | 1 | settlement-vocab |
| Orrery Hall | steampunk | 1 | settlement-vocab |
| Otherworld | high-fantasy | 5 | north5a |
| Otherworld Channel | high-fantasy | 1 | north5a |
| Otherworld Glade | high-fantasy | 1 | north5a |
| Otherworld Isle | high-fantasy | 1 | north5a |
| Otherworld Marsh | high-fantasy | 1 | north5a |
| Otherworld Mountains | high-fantasy | 1 | north5a |
| Otherworld Realm | high-fantasy | 1 | north5a |
| Otherworld Road | high-fantasy | 1 | north5a |
| Otherworld Vale | high-fantasy | 1 | north5a |
| Otherworld Valley | high-fantasy | 1 | north5a |
| Otter Wizard's Creek | high-fantasy | 1 | waters |
| Owl Messenger Pillar | high-fantasy | 1 | north5b |
| Owl Messenger Quarter | high-fantasy | 1 | north5b |
| Owl Messenger Tower | high-fantasy | 1 | north5b |
| Owl Spirit Inn | high-fantasy | 1 | north5b |
| Owl Spirit Shrine | high-fantasy | 1 | north5b |
| Owl Spirit Statue | high-fantasy | 1 | north5b |
| Pack of {town} | high-fantasy | 1 | group-names |
| Pale Enchantress | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Parish of the Fair Folk | high-fantasy | 1 | north5a |
| Path of the {hfFolk} | high-fantasy | 1 | route-names |
| Paul Bunyan Statue | high-fantasy | 1 | north5b |
| Peak of the {hfFolk} | high-fantasy | 1 | wilds |
| Pearl Maiden | high-fantasy | 4 | north5a |
| Pearl Queen | high-fantasy | 2 | north5a |
| Pentacle | high-fantasy, contemporary-fantasy | 1 | settlement-vocab |
| Peri | high-fantasy | 2 | north5a |
| Peri Bank | high-fantasy | 1 | north5a |
| Peri Bay | high-fantasy | 1 | north5a |
| Peri Cape | high-fantasy | 1 | north5a |
| Peri Clearing | high-fantasy | 1 | north5a |
| Peri Farm | high-fantasy | 3 | north5a |
| Peri Forest | high-fantasy | 1 | north5a |
| Peri Fountain | high-fantasy | 2 | north5a |
| Peri Grove | high-fantasy | 2 | north5a |
| Peri Kingdom | high-fantasy | 3 | north5a |
| Peri Lake | high-fantasy | 3 | north5a |
| Peri Lane | high-fantasy | 1 | north5b |
| Peri Pasture | high-fantasy | 3 | north5a |
| Peri Shrine | high-fantasy | 3 | north5b |
| Peri Spring | high-fantasy | 1 | north5a |
| Peri Statue | high-fantasy | 1 | north5b |
| Peri Valley | high-fantasy | 3 | north5a |
| Peri's | high-fantasy | 2 | north5a |
| Peri's Alley | high-fantasy | 2 | north5b |
| Peri's Dune | high-fantasy | 2 | north5a |
| Peri's Hill | high-fantasy | 1 | north5a |
| Peri's Inn | high-fantasy | 1 | north5b |
| Peri's Isle | high-fantasy | 2 | north5a |
| Peri's Khan | high-fantasy | 2 | north5b |
| Peri's Marsh | high-fantasy | 1 | north5a |
| Peri's Rock | high-fantasy | 1 | north5a |
| Phantom | high-fantasy, contemporary-fantasy | 59 | north5a |
| Phantom Barge | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Boat | high-fantasy, contemporary-fantasy | 2 | north5a |
| Phantom Canoe | high-fantasy, contemporary-fantasy | 3 | north5a |
| Phantom Caravel | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Channel | high-fantasy, contemporary-fantasy | 10 | north5a |
| Phantom Coach | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Dhow | high-fantasy, contemporary-fantasy | 3 | north5a |
| Phantom District | high-fantasy, contemporary-fantasy | 1 | north5b |
| Phantom Dromon | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Dugout | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Galleon | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Galley | high-fantasy, contemporary-fantasy | 3 | north5a |
| Phantom Hound | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Island | high-fantasy, contemporary-fantasy | 9 | north5a |
| Phantom Junk | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Narrows | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phantom Ship | high-fantasy, contemporary-fantasy | 5 | north5a |
| Phantom Steamboat | steampunk | 1 | north5a |
| Phantom Strait | high-fantasy, contemporary-fantasy | 9 | north5a |
| Phantom Trireme | high-fantasy, contemporary-fantasy | 2 | north5a |
| Phantom's Alley | high-fantasy, contemporary-fantasy | 1 | north5b |
| Phantom's Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Pharaoh's Phantom Realm | high-fantasy, contemporary-fantasy | 1 | north5a |
| Phoenix | high-fantasy | 5 | bynames, group-names, realms, settlement-vocab |
| Phoenix Copse | high-fantasy | 1 | north5a |
| Phoenix Crag | high-fantasy | 1 | north5a |
| Phoenix Feather | high-fantasy | 1 | settlement-vocab |
| Phoenix Field | high-fantasy | 1 | north5a |
| Phoenix Flame Edge | high-fantasy | 1 | places |
| Phoenix Flat | high-fantasy | 1 | north5a |
| Phoenix Gate | high-fantasy | 1 | north5b |
| Phoenix Knoll | high-fantasy | 1 | north5a |
| Phoenix Marsh | high-fantasy | 1 | north5a |
| Phoenix Queen | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Phoenix Rest | high-fantasy | 1 | north5b |
| Phoenix Statue | high-fantasy | 2 | north5b |
| Phoenix Tower | high-fantasy | 1 | north5b |
| Phoenix Veil Falls | high-fantasy | 1 | places |
| Phoenix Walk | high-fantasy | 1 | north5b |
| Phoenix Water | high-fantasy | 1 | north5a |
| Phoenix Way | high-fantasy | 1 | north5b |
| Pilgrim Stars | space-opera | 1 | route-names |
| Pillars Strait | high-fantasy | 10 | north5a |
| Pirate Pixie Cove | high-fantasy | 1 | waters |
| Pirate Sprite Cove | high-fantasy | 1 | waters |
| Pisky | high-fantasy | 3 | north5a |
| Pisky Croft | high-fantasy | 1 | north5a |
| Pisky Cross | high-fantasy | 1 | north5b |
| Pisky Field | high-fantasy | 1 | north5a |
| Pisky Green | high-fantasy | 1 | north5a |
| Pisky Inn | high-fantasy | 1 | north5b |
| Pisky Lane | high-fantasy | 1 | north5b |
| Pisky Pasture | high-fantasy | 1 | north5a |
| Pisky Path | high-fantasy | 1 | north5a |
| Pisky Rest | high-fantasy | 1 | north5b |
| Pisky Shrine | high-fantasy | 1 | north5b |
| Pisky Wood | high-fantasy | 1 | north5a |
| Pisky-led Path | high-fantasy | 1 | north5a |
| Pisky's Brook | high-fantasy | 1 | north5a |
| Pisky's Marsh | high-fantasy | 1 | north5a |
| Piston | steampunk | 1 | settlement-vocab |
| Piston Street | steampunk | 1 | settlement-vocab |
| Pixie | high-fantasy | 1 | settlement-vocab |
| Pixie Close | high-fantasy | 1 | north5a |
| Pixie Turnip Piece | high-fantasy | 1 | places |
| Plain of Delight | high-fantasy | 1 | north5a |
| Plains of the {hfFolk} | high-fantasy | 1 | wilds |
| Pneumatic Exchange | steampunk | 2 | settlement-vocab |
| Pneumatic Line | steampunk | 1 | route-names |
| Pneumatic Row | steampunk | 1 | settlement-vocab |
| Pooka | high-fantasy | 2 | north5a |
| Pooka Basin | high-fantasy | 1 | north5a |
| Pooka Bay | high-fantasy | 1 | north5a |
| Pooka Ledge | high-fantasy | 1 | north5a |
| Pooka Reef | high-fantasy | 1 | north5a |
| Pooka's | high-fantasy | 1 | north5a |
| Pooka's Glade | high-fantasy | 1 | north5a |
| Pooka's Moor | high-fantasy | 1 | north5a |
| Pooka's Road | high-fantasy | 1 | north5a |
| Pooka's Stream | high-fantasy | 1 | north5a |
| Quarter of the {hfFolk} | high-fantasy | 1 | street-names |
| Quetzal King | high-fantasy | 1 | north5a |
| Raccoon Dog Hall | high-fantasy | 1 | north5b |
| Raccoon Dog Lane | high-fantasy | 1 | north5b |
| Raccoon Dog Tavern | high-fantasy | 1 | north5b |
| Rain Queen | high-fantasy | 1 | north5a |
| Rainmaker's Hut | high-fantasy | 1 | north5b |
| Rakshasa | high-fantasy | 1 | north5a |
| Rakshasa Bay | high-fantasy | 1 | north5a |
| Rakshasa Bog | high-fantasy | 1 | north5a |
| Rakshasa Channel | high-fantasy | 1 | north5a |
| Rakshasa Cove | high-fantasy | 1 | north5a |
| Rakshasa Falls | high-fantasy | 1 | north5a |
| Rakshasa Field | high-fantasy | 1 | north5a |
| Rakshasa Gate | high-fantasy | 1 | north5b |
| Rakshasa Moor | high-fantasy | 1 | north5a |
| Rakshasa Path | high-fantasy | 1 | north5a |
| Rakshasa Quarter | high-fantasy | 1 | north5b |
| Rakshasa Range | high-fantasy | 1 | north5a |
| Rakshasa Road | high-fantasy | 1 | north5a |
| Rakshasa Spring | high-fantasy | 1 | north5a |
| Rakshasa Tower | high-fantasy | 1 | north5b |
| Rakshasa Track | high-fantasy | 1 | north5a |
| Rakshasa Vale | high-fantasy | 1 | north5a |
| Rakshasa Valley | high-fantasy | 1 | north5a |
| Realm of the {hfFolk} | high-fantasy | 1 | places |
| Red Dragon Inn | high-fantasy | 1 | north5b |
| Red Dragon Shrine | high-fantasy | 1 | north5b |
| Red Dragon Statue | high-fantasy | 1 | north5b |
| Revenant | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant's | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant's Ring | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenant's Tavern | high-fantasy, contemporary-fantasy | 1 | north5b |
| Revenant's Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Revenants' | high-fantasy, contemporary-fantasy | 1 | north5a |
| Revenants' Realm | high-fantasy, contemporary-fantasy | 1 | north5a |
| Ring of {thingDomain} / Crown of {thingDomain} / the {thingDomain} Stone | high-fantasy | 1 | named-things |
| Ring of Cheerful Fortunes | high-fantasy | 1 | named-things |
| Ring of Dawn Fire | high-fantasy | 1 | named-things |
| Ring of the {folk} | high-fantasy | 1 | named-things |
| River Beast Pillar | high-fantasy | 1 | north5b |
| River Beast Quarter | high-fantasy | 1 | north5b |
| River Beast Tower | high-fantasy | 1 | north5b |
| River Ghost | high-fantasy, contemporary-fantasy | 2 | north5a |
| River Giant | high-fantasy | 1 | north5a |
| River Imp | high-fantasy | 2 | north5a |
| River Imp Farm | high-fantasy | 1 | north5a |
| River Imp Forest | high-fantasy | 1 | north5a |
| River Imp Hill | high-fantasy | 1 | north5a |
| River Imp Inlet | high-fantasy | 1 | north5a |
| River Imp Island | high-fantasy | 1 | north5a |
| River Imp Isle | high-fantasy | 1 | north5a |
| River Imp Path | high-fantasy | 1 | north5a |
| River Imp Province | high-fantasy | 1 | north5a |
| River Imp Road | high-fantasy | 1 | north5a |
| River Imp Spur | high-fantasy | 1 | north5a |
| River Imp Stone | high-fantasy | 2 | north5a, north5b |
| River Imp Track | high-fantasy | 1 | north5a |
| River Imp's Halt | high-fantasy | 1 | north5b |
| River Serpent | high-fantasy | 3 | north5a |
| Road of the {hfFolk} | high-fantasy | 1 | route-names |
| Road of the {number} Gods | high-fantasy | 1 | route-names |
| Road of the {number} Suns | space-opera | 1 | route-names |
| Road Under the Hill | high-fantasy | 1 | route-names |
| Roc | high-fantasy | 1 | settlement-vocab |
| Roc Path | high-fantasy | 1 | north5a |
| Roc Tower | high-fantasy | 1 | north5b |
| Rock of the {hfFolk} | high-fantasy | 1 | wilds |
| Rose Queen | high-fantasy | 1 | north5a |
| Rune | high-fantasy | 5 | bynames, group-names, realms, settlement-vocab |
| Rune Coin | high-fantasy | 1 | settlement-vocab |
| Rune-Smith | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Rune-Wrights | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Runed | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Rusalka Hall | high-fantasy | 1 | north5b |
| Rusalka Lane | high-fantasy | 1 | north5b |
| Rusalka Tavern | high-fantasy | 1 | north5b |
| Saintless Parish of the Star Spire | high-fantasy | 1 | places |
| Salmon of Knowledge Fall | high-fantasy | 1 | north5a |
| Sand Queen | high-fantasy | 2 | north5a |
| Sand Troll's Dune | high-fantasy | 2 | north5a |
| Sandcastle Sprite Bank | high-fantasy | 1 | waters |
| Satyr Plain | high-fantasy | 1 | north5a |
| Satyr's Tavern | high-fantasy | 2 | north5b |
| Scarab King | high-fantasy | 1 | north5a |
| Scarab Spirit Inn | high-fantasy | 1 | north5b |
| Scarab Spirit Shrine | high-fantasy | 1 | north5b |
| Scarab Spirit Statue | high-fantasy | 1 | north5b |
| Scarecrow Wizard's Patch | high-fantasy | 1 | places |
| Scourge of the Fallen Realms | high-fantasy | 1 | bynames |
| Sea Beast Green | high-fantasy | 1 | north5b |
| Sea Beast Rest | high-fantasy | 1 | north5b |
| Sea Beast Stone | high-fantasy | 1 | north5b |
| Sea Demon | high-fantasy | 1 | north5a |
| Sea Devil Inn | high-fantasy | 1 | north5b |
| Sea Devil Shrine | high-fantasy | 1 | north5b |
| Sea Devil Statue | high-fantasy | 1 | north5b |
| Sea Djinn | high-fantasy | 2 | north5a |
| Sea Dragon | high-fantasy | 4 | north5a |
| Sea Dragon's Strait | high-fantasy | 1 | north5a |
| Sea Giant | high-fantasy | 14 | north5a |
| Sea Giant Hall | high-fantasy | 1 | north5b |
| Sea Giant Lane | high-fantasy | 1 | north5b |
| Sea Giant Pillar | high-fantasy | 1 | north5b |
| Sea Giant Quarter | high-fantasy | 1 | north5b |
| Sea Giant Tavern | high-fantasy | 1 | north5b |
| Sea Giant Tower | high-fantasy | 1 | north5b |
| Sea God's Bay | high-fantasy | 1 | north5a |
| Sea God's Head | high-fantasy | 1 | north5a |
| Sea God's Reef | high-fantasy | 1 | north5a |
| Sea God's Strait | high-fantasy | 1 | north5a |
| Sea Hag | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Hag's Reef | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Hag's Strait | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Immortal | high-fantasy | 1 | north5a |
| Sea Maiden Inn | high-fantasy | 1 | north5b |
| Sea Maiden Island | high-fantasy | 1 | north5a |
| Sea Maiden Shrine | high-fantasy | 1 | north5b |
| Sea Maiden Statue | high-fantasy | 1 | north5b |
| Sea Maiden's Cradle | high-fantasy | 1 | waters |
| Sea Monster | high-fantasy | 2 | north5a |
| Sea Nymph | high-fantasy | 2 | north5a |
| Sea of the {hfFolk} | high-fantasy | 1 | waters |
| Sea Oni | high-fantasy | 1 | north5a |
| Sea Peri | high-fantasy | 1 | north5a |
| Sea Rakshasa | high-fantasy | 1 | north5a |
| Sea Serpent | high-fantasy | 15 | north5a |
| Sea Serpent Green | high-fantasy | 1 | north5b |
| Sea Serpent Pillar | high-fantasy | 1 | north5b |
| Sea Serpent Quarter | high-fantasy | 1 | north5b |
| Sea Serpent Rest | high-fantasy | 1 | north5b |
| Sea Serpent Stone | high-fantasy | 1 | north5b |
| Sea Serpent Tower | high-fantasy | 1 | north5b |
| Sea Serpent's Bay | high-fantasy | 2 | north5a |
| Sea Spirit | high-fantasy | 1 | north5a |
| Sea Sprite Green | high-fantasy | 1 | north5b |
| Sea Sprite Rest | high-fantasy | 1 | north5b |
| Sea Sprite Stone | high-fantasy | 1 | north5b |
| Sea Trickster Goblin | high-fantasy | 1 | north5a |
| Sea Troll | high-fantasy | 2 | north5a |
| Sea Troll Inn | high-fantasy | 1 | north5b |
| Sea Troll Shrine | high-fantasy | 1 | north5b |
| Sea Troll Statue | high-fantasy | 1 | north5b |
| Sea Troll's Ness | high-fantasy | 2 | north5a |
| Sea Troll's Reef | high-fantasy | 2 | north5a |
| Sea Wife | high-fantasy | 1 | north5a |
| Sea Wife's Reef | high-fantasy | 1 | north5a |
| Sea Wife's Strait | high-fantasy | 1 | north5a |
| Sea Witch | high-fantasy, contemporary-fantasy | 1 | north5a |
| Sea Wyrm | high-fantasy | 1 | north5a |
| Sea Wyrm's Mouth | high-fantasy | 1 | north5a |
| Sea-Dragon Anchorage | high-fantasy | 1 | waters |
| Selkie | high-fantasy | 3 | north5a |
| Selkie Green | high-fantasy | 1 | north5b |
| Selkie Hall | high-fantasy | 1 | north5b |
| Selkie Lane | high-fantasy | 1 | north5b |
| Selkie Memorial | high-fantasy | 1 | north5b |
| Selkie Shrine | high-fantasy | 1 | north5b |
| Selkie Tavern | high-fantasy | 1 | north5b |
| Selkie's | high-fantasy | 1 | north5a |
| Selkie's Bay | high-fantasy | 1 | north5a |
| Selkie's Cradle | high-fantasy | 1 | waters |
| Selkie's Links | high-fantasy | 1 | north5a |
| Selkie's Mull | high-fantasy | 1 | north5a |
| Serpent Dragon Pillar | high-fantasy | 1 | north5b |
| Serpent Dragon Quarter | high-fantasy | 1 | north5b |
| Serpent Dragon Tower | high-fantasy | 1 | north5b |
| Serpent King | high-fantasy | 1 | north5a |
| Serpent King Hall | high-fantasy | 1 | north5b |
| Serpent King Lane | high-fantasy | 1 | north5b |
| Serpent King Spinney | high-fantasy | 1 | north5a |
| Serpent King Tavern | high-fantasy | 1 | north5b |
| Serpent King Waste | high-fantasy | 1 | north5a |
| Serpent Queen | high-fantasy | 2 | north5a |
| Shades | high-fantasy | 3 | north5a |
| Shades' | high-fantasy | 2 | north5a |
| Shades' Alley | high-fantasy | 1 | north5b |
| Shades' Mountains | high-fantasy | 1 | north5a |
| Shades' Province | high-fantasy | 1 | north5a |
| Shades' Tower | high-fantasy | 1 | north5b |
| Shadowed | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Shape-Shifter Hall | high-fantasy | 1 | north5b |
| Shape-Shifter Lane | high-fantasy | 1 | north5b |
| Shape-Shifter Tavern | high-fantasy | 1 | north5b |
| Ship Kobold Green | high-fantasy | 1 | north5b |
| Ship Kobold Rest | high-fantasy | 1 | north5b |
| Ship Kobold Stone | high-fantasy | 1 | north5b |
| Shipbane Wyrm Reef | high-fantasy | 1 | waters |
| Shrine of Elves | high-fantasy | 1 | north5b |
| Shrine of the Spark | steampunk | 1 | deity-names |
| Sibyl's Green | high-fantasy | 1 | north5b |
| Sibyl's Rest | high-fantasy | 1 | north5b |
| Sibyl's Stone | high-fantasy | 1 | north5b |
| Silver Fish Queen | high-fantasy | 1 | north5a |
| Simurgh | high-fantasy | 1 | north5a |
| Simurgh Falls | high-fantasy | 1 | north5a |
| Simurgh Gate | high-fantasy | 1 | north5b |
| Simurgh Grove | high-fantasy | 1 | north5a |
| Simurgh Pillar | high-fantasy | 1 | north5b |
| Simurgh Ridge | high-fantasy | 1 | north5a |
| Simurgh Road | high-fantasy | 1 | north5a |
| Simurgh Vale | high-fantasy | 1 | north5a |
| Simurgh's Dune | high-fantasy | 1 | north5a |
| Simurgh's Halt | high-fantasy | 1 | north5b |
| Simurgh's Ridge | high-fantasy | 1 | north5a |
| Singing | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Siren | high-fantasy | 8 | north5a |
| Siren Bank | high-fantasy | 4 | north5a |
| Siren Bay | high-fantasy | 2 | north5a |
| Siren Cape | high-fantasy | 1 | north5a |
| Siren Channel | high-fantasy | 8 | north5a |
| Siren Cove | high-fantasy | 4 | north5a |
| Siren Green | high-fantasy | 1 | north5b |
| Siren Island | high-fantasy | 8 | north5a |
| Siren Pillar | high-fantasy | 1 | north5b |
| Siren Quarter | high-fantasy | 1 | north5b |
| Siren Rest | high-fantasy | 1 | north5b |
| Siren Stone | high-fantasy | 1 | north5b |
| Siren Tower | high-fantasy | 1 | north5b |
| Siren's Bank | high-fantasy | 8 | north5a |
| Siren's Bay | high-fantasy | 8 | north5a |
| Siren's Boneyard Cove | high-fantasy | 1 | waters |
| Siren's Headland | high-fantasy | 8 | north5a |
| Skeleton Desert | high-fantasy | 2 | north5a |
| Sky | high-fantasy | 1 | north5a |
| Sky Father's Peak | high-fantasy | 1 | north5a |
| Sky Palace | high-fantasy | 1 | north5b |
| Sky Shrine | high-fantasy | 1 | north5b |
| Sky Spirit | high-fantasy | 1 | north5a |
| Sky Square | high-fantasy | 1 | north5b |
| Sky Well | high-fantasy | 1 | settlement-vocab |
| Sky's | high-fantasy | 1 | north5a |
| Sleeping General | high-fantasy | 1 | north5a |
| Sleeping Giant | high-fantasy | 1 | north5a |
| Sleeping Giant's Hill | high-fantasy | 1 | north5a |
| Sleeping Hero | high-fantasy | 1 | north5a |
| Sleeping Pharaoh | high-fantasy | 1 | north5a |
| Sleeping Rune | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Sleeping Sage | high-fantasy | 1 | north5a |
| Sleeping Samurai | high-fantasy | 1 | north5a |
| Sleeping Scholar | high-fantasy | 1 | north5a |
| Sleeping Volcano | high-fantasy | 1 | north5a |
| Sleepless | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Sleepy Giant | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Smog End | steampunk | 1 | street-names |
| Smog Lane | steampunk | 1 | settlement-vocab |
| Smog Years | steampunk | 1 | event-names |
| Smugglers' Ghost Cove | high-fantasy, contemporary-fantasy | 1 | north5a |
| Smugglers' Ghost Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Snake Fairy Pillar | high-fantasy | 1 | north5b |
| Snake Fairy Quarter | high-fantasy | 1 | north5b |
| Snake Fairy Tower | high-fantasy | 1 | north5b |
| Snake Queen Green | high-fantasy | 2 | north5b |
| Snake Queen Rest | high-fantasy | 2 | north5b |
| Snake Queen Stone | high-fantasy | 2 | north5b |
| Snoring-under-Thatch | high-fantasy | 1 | places |
| Snow Woman | high-fantasy | 1 | north5a |
| Snow Woman Green | high-fantasy | 1 | north5b |
| Snow Woman Rest | high-fantasy | 1 | north5b |
| Snow Woman Stone | high-fantasy | 1 | north5b |
| Soul Bird Hall | high-fantasy | 1 | north5b |
| Soul Bird Lane | high-fantasy | 1 | north5b |
| Soul Bird Tavern | high-fantasy | 1 | north5b |
| Sovereign of the Unmapped Lands | high-fantasy | 1 | bynames |
| Speaker to the {hfFolk} | high-fantasy | 1 | bynames |
| Spell | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Spell Shard | high-fantasy | 1 | settlement-vocab |
| Spellbound | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Sphinx | high-fantasy | 1 | north5a |
| Sphinx Acre | high-fantasy | 1 | north5a |
| Sphinx Farm | high-fantasy | 1 | north5a |
| Sphinx Gate | high-fantasy | 1 | north5b |
| Sphinx Halt | high-fantasy | 1 | north5b |
| Sphinx Hill | high-fantasy | 3 | north5a |
| Sphinx Lake | high-fantasy | 1 | north5a |
| Sphinx Memorial | high-fantasy | 1 | north5b |
| Sphinx Mountain | high-fantasy | 1 | north5a |
| Sphinx Pasture | high-fantasy | 1 | north5a |
| Sphinx Pool | high-fantasy | 1 | north5a |
| Sphinx Rock | high-fantasy | 1 | north5a |
| Sphinx Spinney | high-fantasy | 1 | north5a |
| Sphinx Stone | high-fantasy | 2 | north5a, north5b |
| Sphinx's | high-fantasy | 1 | north5a |
| Spider Trickster | high-fantasy | 1 | north5a |
| Spider Trickster Crag | high-fantasy | 1 | north5a |
| Spider Trickster Fort | high-fantasy | 1 | north5b |
| Spider Trickster Tablet | high-fantasy | 1 | north5b |
| Spider Trickster Way | high-fantasy | 1 | north5a |
| Spirit | high-fantasy | 1 | north5a |
| Spirit Arm | high-fantasy | 1 | north5a |
| Spirit Bank | high-fantasy | 3 | north5a |
| Spirit Bay | high-fantasy | 1 | north5a |
| Spirit Clearing | high-fantasy | 2 | north5a |
| Spirit Cove | high-fantasy | 4 | north5a |
| Spirit Desert | high-fantasy | 1 | north5a |
| Spirit Dune | high-fantasy | 2 | north5a |
| Spirit Falls | high-fantasy | 2 | north5a |
| Spirit Farm | high-fantasy | 3 | north5a |
| Spirit Forest | high-fantasy | 3 | north5a |
| Spirit Halt | high-fantasy | 1 | north5b |
| Spirit Isle | high-fantasy | 3 | north5a |
| Spirit Kingdom | high-fantasy | 2 | north5a |
| Spirit Lake | high-fantasy | 1 | north5a |
| Spirit Lands | high-fantasy | 1 | north5a |
| Spirit Mountain | high-fantasy | 1 | north5a |
| Spirit Pasture | high-fantasy | 1 | north5a |
| Spirit Path | high-fantasy | 1 | north5b |
| Spirit Plain | high-fantasy | 1 | north5a |
| Spirit Plateau | high-fantasy | 1 | north5a |
| Spirit Pole | high-fantasy | 1 | north5b |
| Spirit Quarter | high-fantasy | 1 | north5b |
| Spirit Ridge | high-fantasy | 1 | north5a |
| Spirit Road | high-fantasy | 1 | route-names |
| Spirit Savanna | high-fantasy | 1 | north5a |
| Spirit Scrub | high-fantasy | 1 | north5a |
| Spirit Spring | high-fantasy | 1 | north5a |
| Spirit Tavern | high-fantasy | 1 | north5b |
| Spirit Trail Halt | high-fantasy | 1 | north5b |
| Spirit Valley | high-fantasy | 3 | north5a |
| Spirit's | high-fantasy | 3 | north5a |
| Spirit's Halt | high-fantasy | 2 | north5b |
| Spirit's Rest | high-fantasy | 1 | north5b |
| Spunkie's Moss | high-fantasy | 1 | north5a |
| Square of the {hfFolk} | high-fantasy | 1 | street-names |
| Staff of {thingDomain} / Orb of {thingDomain} | high-fantasy | 1 | named-things |
| Star of the Elder Throne | high-fantasy | 1 | named-things |
| Star Queen | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Star-Crown | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Star-Iron | high-fantasy | 1 | settlement-vocab |
| Star-Lore | high-fantasy | 1 | named-things |
| Star-Orchard Farm | high-fantasy | 1 | places |
| Star-Orchard Grange | high-fantasy | 1 | places |
| Star-Seers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Star-Throne Note | high-fantasy | 1 | money-names |
| Starborn | high-fantasy | 2 | bynames, settlement-vocab |
| Starcrown Feast | high-fantasy | 1 | time-sky |
| Starfall | high-fantasy | 2 | bynames, time-sky |
| Starfall Axe | high-fantasy | 1 | named-things |
| Starfire Crown | high-fantasy | 1 | money-names |
| Starfire Sound | high-fantasy | 1 | waters |
| Starforger | high-fantasy | 1 | bynames |
| Starlit | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Starlit Pilgrim Path | high-fantasy | 1 | north5a |
| Starlit Way | space-opera | 1 | route-names |
| Starshot | high-fantasy | 1 | named-things |
| Statue of {deity} | high-fantasy | 1 | monument-names |
| Statue of the {hfOwner} | high-fantasy | 1 | monument-names |
| Steam Sovereign | steampunk | 1 | settlement-vocab |
| steampunk | steampunk | 1 | deity-names |
| Stone Giant Bay | high-fantasy | 1 | north5a |
| Stone Giant Beach | high-fantasy | 1 | north5a |
| Stone Giant Crag | high-fantasy | 1 | north5a |
| Stone Giant Moor | high-fantasy | 1 | north5a |
| Stone Giant Reef | high-fantasy | 1 | north5a |
| Stone Giant Rest | high-fantasy | 1 | north5b |
| Stone Giant Way | high-fantasy | 1 | north5b |
| Stone Guardian | high-fantasy | 1 | north5a |
| Stone Guardian Bay | high-fantasy | 1 | north5a |
| Stone Guardian Bog | high-fantasy | 1 | north5a |
| Stone Guardian Channel | high-fantasy | 1 | north5a |
| Stone Guardian Cove | high-fantasy | 1 | north5a |
| Stone Guardian Falls | high-fantasy | 1 | north5a |
| Stone Guardian Field | high-fantasy | 1 | north5a |
| Stone Guardian Moor | high-fantasy | 1 | north5a |
| Stone Guardian Path | high-fantasy | 1 | north5a |
| Stone Guardian Range | high-fantasy | 1 | north5a |
| Stone Guardian Road | high-fantasy | 1 | north5a |
| Stone Guardian Spring | high-fantasy | 1 | north5a |
| Stone Guardian Track | high-fantasy | 1 | north5a |
| Stone Guardian Vale | high-fantasy | 1 | north5a |
| Stone Guardian Valley | high-fantasy | 1 | north5a |
| Stone Lion Pillar | high-fantasy | 1 | north5b |
| Stone Lion Quarter | high-fantasy | 1 | north5b |
| Stone Lion Tower | high-fantasy | 1 | north5b |
| Stone of the {hfFolk} | high-fantasy | 1 | monument-names |
| Stone-Singers | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Storm Giant | high-fantasy | 2 | north5a |
| Storm Serpent Green | high-fantasy | 1 | north5b |
| Storm Serpent Rest | high-fantasy | 1 | north5b |
| Storm Serpent Stone | high-fantasy | 1 | north5b |
| Street of Silver Banners | high-fantasy | 1 | street-names |
| String of Moonlight | high-fantasy | 1 | named-things |
| Sun Crow Inn | high-fantasy | 1 | north5b |
| Sun Crow Shrine | high-fantasy | 1 | north5b |
| Sun Crow Statue | high-fantasy | 1 | north5b |
| Sun Heron Pillar | high-fantasy | 1 | north5b |
| Sun Heron Quarter | high-fantasy | 1 | north5b |
| Sun Heron Tower | high-fantasy | 1 | north5b |
| Sun King | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Sunfall Edge | high-fantasy | 1 | named-things |
| Sunfire | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Sunfire Bow | high-fantasy | 1 | named-things |
| Sunfire Dale | high-fantasy | 1 | places |
| Sunfire Gold Shallows | high-fantasy | 1 | waters |
| Sunfire Valley | high-fantasy | 1 | places |
| Sunken Bell | high-fantasy | 2 | north5a |
| Sunken Bell Bank | high-fantasy | 1 | north5a |
| Sunken Isle | high-fantasy | 1 | north5a |
| Sunken Isle Bank | high-fantasy | 1 | north5a |
| Sunken Kingdom | high-fantasy | 1 | north5a |
| Sunken Kingdom Bank | high-fantasy | 1 | north5a |
| Sunken Town Bay | high-fantasy | 1 | north5a |
| Sunken Town Isle | high-fantasy | 1 | north5a |
| Swamp Beast Green | high-fantasy | 1 | north5b |
| Swamp Beast Rest | high-fantasy | 1 | north5b |
| Swamp Beast Stone | high-fantasy | 1 | north5b |
| Tall Tale Giant Inn | high-fantasy | 1 | north5b |
| Tall Tale Giant Shrine | high-fantasy | 1 | north5b |
| Tall Tale Giant Statue | high-fantasy | 1 | north5b |
| Tall-Tale | high-fantasy | 1 | north5a |
| Tall-Tale Desert | high-fantasy | 1 | north5a |
| Tall-Tale Farm | high-fantasy | 1 | north5a |
| Tall-Tale Forest | high-fantasy | 1 | north5a |
| Tall-Tale Giant | high-fantasy | 1 | north5a |
| Tall-Tale Hill | high-fantasy | 1 | north5a |
| Tall-Tale Inlet | high-fantasy | 1 | north5a |
| Tall-Tale Island | high-fantasy | 1 | north5a |
| Tall-Tale Isle | high-fantasy | 1 | north5a |
| Tall-Tale Path | high-fantasy | 1 | north5a |
| Tall-Tale Province | high-fantasy | 1 | north5a |
| Tall-Tale Road | high-fantasy | 1 | north5a |
| Tall-Tale Spur | high-fantasy | 1 | north5a |
| Tall-Tale Stone | high-fantasy | 1 | north5a |
| Tall-Tale Track | high-fantasy | 1 | north5a |
| Teapot Fair | high-fantasy | 1 | time-sky |
| Teapot Groat | high-fantasy | 1 | money-names |
| Teapot Promise | high-fantasy | 1 | money-names |
| Teapotson | high-fantasy | 1 | bynames |
| Tear of the Hollow King | high-fantasy | 1 | named-things |
| Teatime | high-fantasy | 1 | time-sky |
| the {animal} Host | high-fantasy | 1 | deity-names |
| the {animal}-Crowned | high-fantasy | 1 | deity-names |
| the {beast} of the {hfFolk} | high-fantasy | 1 | time-sky |
| the {colour} Cog | steampunk | 1 | inn-names |
| the {god:poss} {beast} | high-fantasy | 1 | time-sky |
| the {god:poss} {colour} Comet | high-fantasy | 1 | time-sky |
| the {heraldicBeast:poss} Hoard | high-fantasy | 1 | inn-names |
| the {heraldicBeast} Who Sang | high-fantasy | 1 | inn-names |
| the {hfAdj} | high-fantasy | 1 | bynames |
| the {hfAdj} {beast} | high-fantasy | 1 | time-sky |
| the {hfAdj} {colour} Star | high-fantasy | 1 | time-sky |
| The {hfAdj} {crop} Festival | high-fantasy | 1 | time-sky |
| The {hfAdj} {crop} Moon | high-fantasy | 1 | time-sky |
| The {hfAdj} {form} of {place} | high-fantasy | 1 | realms |
| the {hfAdj} {sacredLand} of the {hfFolk} | high-fantasy | 1 | deity-names |
| The {hfAdj} Age | high-fantasy | 1 | event-names |
| The {hfAdj} Bank | high-fantasy | 1 | waters |
| The {hfAdj} Bay | high-fantasy | 1 | waters |
| The {hfAdj} Bog | high-fantasy | 1 | wilds |
| The {hfAdj} Brook | high-fantasy | 1 | places |
| The {hfAdj} Brotherhood of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Cabal of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Channel | high-fantasy | 1 | waters |
| The {hfAdj} Charter Company of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Chronicle of {town} | high-fantasy | 1 | named-things |
| The {hfAdj} Close | high-fantasy | 1 | places |
| The {hfAdj} Company of {town} | high-fantasy | 2 | group-names |
| The {hfAdj} Conclave of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Council Hall | high-fantasy | 1 | building-names |
| The {hfAdj} Council of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Counties | high-fantasy | 1 | places |
| the {hfAdj} Court of {sacredLand} | high-fantasy | 1 | deity-names |
| The {hfAdj} Court of {town} | high-fantasy | 2 | group-names |
| The {hfAdj} Cove | high-fantasy | 1 | waters |
| The {hfAdj} Crown of {town} | high-fantasy | 1 | named-things |
| The {hfAdj} Day of {god} | high-fantasy | 1 | time-sky |
| The {hfAdj} Downs | high-fantasy | 1 | wilds |
| The {hfAdj} Dunes | high-fantasy | 1 | wilds |
| The {hfAdj} Edge | high-fantasy | 1 | wilds |
| The {hfAdj} Expedition from {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Eyot | high-fantasy | 1 | wilds |
| The {hfAdj} Faction of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Falls | high-fantasy | 1 | places |
| The {hfAdj} Farmstead | high-fantasy | 1 | places |
| The {hfAdj} Field | high-fantasy | 1 | places |
| The {hfAdj} Firth | high-fantasy | 1 | waters |
| The {hfAdj} Forest | high-fantasy | 1 | wilds |
| The {hfAdj} Gang of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Glade | high-fantasy | 1 | wilds |
| The {hfAdj} Grange | high-fantasy | 1 | places |
| The {hfAdj} Grimoire of {town} | high-fantasy | 1 | named-things |
| The {hfAdj} Grove | high-fantasy | 1 | wilds |
| The {hfAdj} Guild of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Gulf | high-fantasy | 1 | waters |
| The {hfAdj} Hand of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Head | high-fantasy | 1 | waters |
| the {hfAdj} Hearth | high-fantasy | 1 | inn-names |
| The {hfAdj} Hill | high-fantasy | 2 | places, wilds |
| The {hfAdj} House | high-fantasy | 1 | building-names |
| The {hfAdj} Hunt of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Isle | high-fantasy | 1 | waters |
| The {hfAdj} Islet | high-fantasy | 1 | wilds |
| The {hfAdj} Knife of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Knights of {town} | high-fantasy | 1 | group-names |
| the {hfAdj} Ladle | high-fantasy | 1 | inn-names |
| The {hfAdj} Lake | high-fantasy | 1 | places |
| The {hfAdj} Legion of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Lore of {town} | high-fantasy | 1 | named-things |
| the {hfAdj} Majesty | high-fantasy | 1 | bynames |
| The {hfAdj} Marches of {place} | high-fantasy | 1 | realms |
| The {hfAdj} Marsh | high-fantasy | 1 | wilds |
| The {hfAdj} Meadow | high-fantasy | 1 | wilds |
| The {hfAdj} Mere | high-fantasy | 1 | places |
| The {hfAdj} Moor | high-fantasy | 1 | wilds |
| The {hfAdj} Mountains | high-fantasy | 1 | wilds |
| the {hfAdj} One of the {sacredLand} | high-fantasy | 1 | deity-names |
| The {hfAdj} Order of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Pack of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Peak | high-fantasy | 1 | wilds |
| The {hfAdj} Pilgrim Way | high-fantasy | 1 | route-names |
| The {hfAdj} Plains | high-fantasy | 1 | wilds |
| The {hfAdj} Quarter | high-fantasy | 1 | street-names |
| The {hfAdj} Realm | high-fantasy | 1 | places |
| The {hfAdj} Reef | high-fantasy | 1 | waters |
| The {hfAdj} Ridge | high-fantasy | 1 | places |
| The {hfAdj} Ring of {town} | high-fantasy | 1 | named-things |
| The {hfAdj} Road | high-fantasy | 1 | route-names |
| The {hfAdj} Rock | high-fantasy | 1 | wilds |
| The {hfAdj} Sanctuary of {place} | high-fantasy | 1 | realms |
| The {hfAdj} Sea | high-fantasy | 1 | waters |
| the {hfAdj} Seer | high-fantasy | 1 | bynames |
| The {hfAdj} Shires | high-fantasy | 1 | places |
| the {hfAdj} Shrine | high-fantasy | 1 | deity-names |
| The {hfAdj} Square | high-fantasy | 1 | street-names |
| The {hfAdj} Standard of {town} | high-fantasy | 1 | money-names |
| The {hfAdj} Statue | high-fantasy | 1 | monument-names |
| The {hfAdj} Stone | high-fantasy | 2 | monument-names, wilds |
| the {hfAdj} Tankard | high-fantasy | 1 | inn-names |
| The {hfAdj} Tomb | high-fantasy | 1 | monument-names |
| The {hfAdj} Tower | high-fantasy | 1 | building-names |
| The {hfAdj} Trade Road | high-fantasy | 1 | route-names |
| The {hfAdj} Trading Company of {town} | high-fantasy | 1 | group-names |
| The {hfAdj} Uplands | high-fantasy | 1 | wilds |
| The {hfAdj} Vale | high-fantasy | 1 | places |
| The {hfAdj} Waste | high-fantasy | 1 | wilds |
| The {hfAdj} Way | high-fantasy | 1 | street-names |
| the {hfAdj} Wayfarer | high-fantasy | 1 | bynames |
| The {hfFolk} War | high-fantasy | 1 | event-names |
| the {hfFolk}'s {colour} Lantern | high-fantasy | 1 | time-sky |
| the {hfMark} Altar | high-fantasy | 1 | deity-names |
| The {hfMark} Assembly | high-fantasy | 1 | building-names |
| The {hfMark} Banner-Lands of {place} | high-fantasy | 1 | realms |
| The {hfMark} Blades of {town} | high-fantasy | 1 | group-names |
| The {hfMark} Hall | high-fantasy | 1 | building-names |
| The {hfMark} Heights | high-fantasy | 1 | wilds |
| The {hfMark} Host of {town} | high-fantasy | 1 | group-names |
| The {hfMark} Lands | high-fantasy | 1 | places |
| the {hfMark} Lantern | high-fantasy | 1 | inn-names |
| The {hfMark} Mint of {town} | high-fantasy | 1 | money-names |
| The {hfMark} Sands | high-fantasy | 1 | wilds |
| The {hfMark} Sea | high-fantasy | 1 | waters |
| The {hfMark} See of {place} | high-fantasy | 1 | realms |
| The {hfMark} Wood | high-fantasy | 1 | wilds |
| the {hfMark}-Bearer | high-fantasy | 1 | bynames |
| the {hfOwner:poss} Cask | high-fantasy | 1 | inn-names |
| the {hfOwner:poss} Kitchen | high-fantasy | 1 | inn-names |
| the {hfOwner:poss} Rest | high-fantasy | 1 | inn-names |
| The {mythBeast:poss} Waste | high-fantasy | 1 | wilds |
| The {mythBeast} Mountains | high-fantasy | 1 | wilds |
| The {mythFuse} Tree | high-fantasy | 1 | wilds |
| the {quality} Obelisk | high-fantasy | 1 | monument-names |
| the {sacredQuality} Engine | steampunk | 1 | deity-names |
| The {seaMonster:poss} Deep | high-fantasy | 1 | waters |
| The {town} Conclave | high-fantasy | 1 | group-names |
| The {town} Expedition | high-fantasy | 1 | group-names |
| The {town} Gang | high-fantasy | 1 | group-names |
| The {town} Lodge | high-fantasy | 1 | group-names |
| The {town} Thieves | high-fantasy | 1 | group-names |
| the Aether and Anchor | steampunk | 1 | inn-names |
| The Age Between Ages | high-fantasy | 1 | event-names |
| The Age of Ashes | high-fantasy | 1 | event-names |
| The Age of Dragons | high-fantasy | 1 | event-names |
| The Age of Good Soup | high-fantasy | 1 | event-names |
| The Age of the {hfFolk} | high-fantasy | 1 | event-names |
| the Altar of Broken Oaths | high-fantasy | 1 | deity-names |
| The Altar of the Sun Wyrm | high-fantasy | 1 | wilds |
| The Ascent of the Elder Flame | high-fantasy | 1 | route-names |
| the Ashen Comet | high-fantasy | 1 | time-sky |
| The Ashen Crown Faction | high-fantasy | 1 | group-names |
| The Ashen Dominion | high-fantasy | 1 | realms |
| The Ashen Siege Years | high-fantasy | 1 | event-names |
| The Ashen Theocracy | high-fantasy | 1 | realms |
| The Axe That Remembers | high-fantasy | 1 | named-things |
| the Backward | high-fantasy | 1 | bynames |
| The Backward Summit | high-fantasy | 1 | wilds |
| The Backward Years | high-fantasy | 1 | event-names |
| The Backward-Tide Passage | high-fantasy | 1 | waters |
| The Band of the Last Star | high-fantasy | 1 | group-names |
| The Bank That Is a Sleeping Whale | high-fantasy | 1 | waters |
| The Banner of Broken Oaths | high-fantasy | 1 | group-names |
| The Banner Without Colours | high-fantasy | 1 | group-names |
| the Banquet Hall of the Sun King | high-fantasy | 1 | inn-names |
| The Barefoot Barrow Path | high-fantasy | 1 | route-names |
| The Bargain Blades | high-fantasy | 1 | group-names |
| the Barrow Lamp | high-fantasy | 1 | time-sky |
| The Barrow of the Corpse-King | high-fantasy | 1 | monument-names |
| The Barrow of the Hollow King | high-fantasy | 1 | wilds |
| the Barrow Shrine of the Hollow King | high-fantasy | 1 | deity-names |
| The Barrow With No Door | high-fantasy | 1 | monument-names |
| The Barrow-King's Moor | high-fantasy | 1 | wilds |
| The Barrow-Lord's Estate | high-fantasy | 1 | building-names |
| the Barrow-Robber | high-fantasy | 1 | bynames |
| The Barrows of Giants | high-fantasy | 1 | wilds |
| The Battle at the Edge of Morning | high-fantasy | 1 | event-names |
| The Battle No One Remembers | high-fantasy | 1 | event-names |
| The Battle of Broken Oaths | high-fantasy | 1 | event-names |
| The Battle of the {hfAdj} Ford | high-fantasy | 1 | event-names |
| The Battle of the Burnt Pies | high-fantasy | 1 | event-names |
| The Battle of the Silver Plain | high-fantasy | 1 | event-names |
| The Bay of the Golden Fleet of Elves | high-fantasy | 1 | waters |
| The Bay Where Tides Stand Still | high-fantasy | 1 | waters |
| The Beacon Cape of the Elder Kings | high-fantasy | 1 | waters |
| The Bight of Sunken Oaths | high-fantasy | 1 | waters |
| The Biscuit War | high-fantasy | 1 | event-names |
| The Black Grimoire of Bones | high-fantasy | 1 | named-things |
| the Black Grove of the Unforgiven | high-fantasy | 1 | deity-names |
| The Black Ledger Company | high-fantasy | 1 | group-names |
| The Black Seal Company | high-fantasy | 1 | group-names |
| The Black Seat Council | high-fantasy | 1 | group-names |
| The Black Treasury | high-fantasy | 1 | money-names |
| The Black Whisper | high-fantasy | 1 | group-names |
| The Black Wyrm Gang | high-fantasy | 1 | group-names |
| The Blade That Hums | high-fantasy | 1 | named-things |
| The Blades of Borrowed Names | high-fantasy | 1 | group-names |
| the Bleeding Cask | high-fantasy | 1 | inn-names |
| The Blighted Crown Lands | high-fantasy | 1 | places |
| The Blistered Bard's Path | high-fantasy | 1 | route-names |
| The Bog of Buried Regalia | high-fantasy | 1 | wilds |
| The Bog That Gives Things Back | high-fantasy | 1 | wilds |
| The Bone Blossom Lea | high-fantasy | 1 | wilds |
| The Bone Blossom Pasture | high-fantasy | 1 | wilds |
| The Bone Wyrm Desert | high-fantasy | 1 | wilds |
| the Bone-Broth Cauldron | high-fantasy | 1 | inn-names |
| The Bone-Fenced Fold | high-fantasy | 1 | places |
| The Bone-Gatherers | high-fantasy | 1 | group-names |
| The Bone-Merchants' Road | high-fantasy | 1 | route-names |
| the Bone-Reader | high-fantasy | 1 | bynames |
| The Book of Days Not Yet Lived | high-fantasy | 1 | named-things |
| the Bottomless Tankard | high-fantasy | 1 | inn-names |
| The Bow That Never Misses Twice | high-fantasy | 1 | named-things |
| the Brass {beast} / Aether {object} | steampunk | 1 | named-things |
| the Brass {creature} | steampunk | 1 | inn-names |
| the Brass {pantheonNoun} | steampunk | 1 | deity-names |
| The Brook That Flows Uphill | high-fantasy | 1 | places |
| The Brotherhood of the Black Purse | high-fantasy | 1 | group-names |
| The Brotherhood of the Hollow Crown | high-fantasy | 1 | group-names |
| The Brotherhood of the Last Breath | high-fantasy | 1 | group-names |
| The Brothers of the Blessed Pudding | high-fantasy | 1 | group-names |
| The Brownie's Back Garden | high-fantasy | 1 | wilds |
| The Bubbling Sprite Sea | high-fantasy | 1 | waters |
| The Bumbling Heroes' Society | high-fantasy | 1 | group-names |
| The Bumbling Troll Heights | high-fantasy | 1 | wilds |
| The Buttercup Spell Meadow | high-fantasy | 1 | wilds |
| The Cabal of Cheerful Plotters | high-fantasy | 1 | group-names |
| The Cabal of the Hidden Throne | high-fantasy | 1 | group-names |
| The Cabal of the Hollow Hand | high-fantasy | 1 | group-names |
| The Cabal That Forgets Itself | high-fantasy | 1 | group-names |
| The Camel Wizard's Humps | high-fantasy | 1 | wilds |
| The Cape of Last Farewells | high-fantasy | 1 | waters |
| The Centaurs' Gallop | high-fantasy | 1 | wilds |
| The Chained Giant | high-fantasy | 1 | monument-names |
| The Chalk Figure's Walk | high-fantasy | 1 | wilds |
| The Channel Open One Day in Seven | high-fantasy | 1 | waters |
| the Chapel of the Lucky Toad | high-fantasy | 1 | deity-names |
| The Chapter of the Starlit Vow | high-fantasy | 1 | group-names |
| The Chapter That Prays Backward | high-fantasy | 1 | group-names |
| The Charter of Unwritten Seas | high-fantasy | 1 | group-names |
| The Chartered Company of {town} | high-fantasy | 1 | group-names |
| The Chartered Company of Merry Pedlars | high-fantasy | 1 | group-names |
| The Cheerful Dagger Club | high-fantasy | 1 | group-names |
| The Cheerful Edge | high-fantasy | 1 | named-things |
| The Cheerful Mint | high-fantasy | 1 | money-names |
| The Cheerful Sanctuary | high-fantasy | 1 | realms |
| The Cheese Wizard's Road | high-fantasy | 1 | route-names |
| The Chronicle of Hollow Crowns | high-fantasy | 1 | named-things |
| The Chuckling Mud | high-fantasy | 1 | wilds |
| The Church of the Unwritten Hour | high-fantasy | 1 | realms |
| The Circle That Meets Yesterday | high-fantasy | 1 | group-names |
| The Circle That Spells Backward | high-fantasy | 1 | group-names |
| The Clearing Where Time Naps | high-fantasy | 1 | wilds |
| the Clock That Dreams | high-fantasy | 1 | time-sky |
| the Clockwork {creature} | steampunk | 1 | inn-names |
| the Clockwork {figure} | steampunk | 1 | deity-names |
| the Clockwork {object} | steampunk | 1 | named-things |
| The Coin of Tomorrow's Weight | high-fantasy | 1 | money-names |
| The Colossus of Dawn | high-fantasy | 1 | wilds |
| The Colossus of the Sun King | high-fantasy | 1 | monument-names |
| The Company Chartered by No One | high-fantasy | 1 | group-names |
| The Company of Ash | high-fantasy | 1 | group-names |
| The Company of Black Coin | high-fantasy | 1 | group-names |
| The Company of the Hollow Charter | high-fantasy | 1 | group-names |
| The Company of Unweighed Goods | high-fantasy | 1 | group-names |
| The Company That Fights for Dreams | high-fantasy | 1 | group-names |
| The Company That Never Left | high-fantasy | 1 | group-names |
| The Conclave of Ash and Oath | high-fantasy | 1 | group-names |
| The Conclave of Elder Kings | high-fantasy | 1 | group-names |
| The Conclave of Mirrored Hours | high-fantasy | 1 | group-names |
| the Copper Kettle and Boiler | steampunk | 1 | inn-names |
| The Coral Crown of the Sea King | high-fantasy | 1 | waters |
| The Coronation Meadow of Elves | high-fantasy | 1 | wilds |
| The Coronation Stone of Elf-Kings | high-fantasy | 1 | monument-names |
| The Corpse-King's Ward | high-fantasy | 1 | street-names |
| the Corpse-Whisperer | high-fantasy | 1 | bynames |
| The Council of Hollow Crowns | high-fantasy | 1 | group-names |
| The Council of Small Grievances | high-fantasy | 1 | group-names |
| The Council That Meets Next Year | high-fantasy | 1 | group-names |
| The Counting-Sheep Paddock | high-fantasy | 1 | places |
| The Country That Is Not Mapped | high-fantasy | 1 | places |
| The County of Odd Doors | high-fantasy | 1 | places |
| The Court of Black Verdicts | high-fantasy | 1 | building-names |
| The Court of Everlasting Spring | high-fantasy | 1 | group-names |
| The Court of Giggling Moths | high-fantasy | 1 | group-names |
| The Court of Polite Fangs | high-fantasy | 1 | group-names |
| The Court of Small Complaints | high-fantasy | 1 | building-names |
| the Court of Stars | high-fantasy | 1 | deity-names |
| The Court of the Hidden Barrow | high-fantasy | 1 | group-names |
| The Court of the Pale Feast | high-fantasy | 1 | group-names |
| The Court of Unremembered Names | high-fantasy | 1 | group-names |
| The Court That Casts No Reflection | high-fantasy | 1 | group-names |
| The Court That Dances Backward | high-fantasy | 1 | group-names |
| The Court That Sits Backward | high-fantasy | 1 | building-names |
| The Cove Beneath the Waves | high-fantasy | 1 | waters |
| The Cove of the Silver Swan-Ships | high-fantasy | 1 | waters |
| The Cove of the Wyrm-Banners | high-fantasy | 1 | waters |
| The Crimson Throne of Night | high-fantasy | 1 | group-names |
| The Crown No One Wears | high-fantasy | 1 | named-things |
| The Crown of Cheese | high-fantasy | 1 | named-things |
| the Crown Star | high-fantasy | 1 | time-sky |
| The Crown Street Lords | high-fantasy | 1 | group-names |
| The Crown-Cleaver | high-fantasy | 1 | named-things |
| The Crown-Stealers of the Silver Court | high-fantasy | 1 | group-names |
| The Crownfall Cataract | high-fantasy | 1 | places |
| The Crowning Stone of Kings | high-fantasy | 1 | wilds |
| The Crowns of the Elder Kings | high-fantasy | 1 | wilds |
| The Crownwood of Ages | high-fantasy | 1 | wilds |
| the Cup That Remembers | high-fantasy | 1 | inn-names |
| The Cursed Coin Way | high-fantasy | 1 | route-names |
| The Dale of Dry Bones | high-fantasy | 1 | places |
| The Dale Where Yesterday Lingers | high-fantasy | 1 | places |
| The Dancing Cobbles | high-fantasy | 1 | street-names |
| The Dancing Pixie Edge | high-fantasy | 1 | wilds |
| the Dancing Spoon | high-fantasy | 1 | inn-names |
| The Dancing Sprite Edge | high-fantasy | 1 | wilds |
| The Dancing Stones of Gnomes | high-fantasy | 1 | monument-names |
| the Dancing Teapot | high-fantasy | 1 | time-sky |
| The Dancing Toadstool Ring | high-fantasy | 1 | wilds |
| the Dawn Beacon | high-fantasy | 1 | time-sky |
| The Dawn Circlet | high-fantasy | 1 | named-things |
| The Dawn Citadel of the Elder Kings | high-fantasy | 1 | building-names |
| the Dawn-Crowned Queen | high-fantasy | 1 | deity-names |
| The Deep Halls of {town} | high-fantasy | 1 | wilds |
| The Desert That Sings at Dusk | high-fantasy | 1 | wilds |
| The District That Moves at Midsummer | high-fantasy | 1 | places |
| The Djinn's Footstool | high-fantasy | 1 | wilds |
| The Djinn's Sandpit | high-fantasy | 1 | wilds |
| The Dolphin Bard's Run | high-fantasy | 1 | waters |
| The Domain of the High Mages | high-fantasy | 1 | places |
| The Dominion of the Elder Throne | high-fantasy | 1 | realms |
| The Doomed Survey of Wyrm Isle | high-fantasy | 1 | group-names |
| the Door With Two Sides | high-fantasy | 1 | inn-names |
| the Door-Walker | high-fantasy | 1 | bynames |
| The Downs of the Chalk Dragon | high-fantasy | 1 | wilds |
| The Downs That Turn Over | high-fantasy | 1 | wilds |
| The Dragon Beacon Hill | high-fantasy | 1 | places |
| The Dragon Hoard Bank | high-fantasy | 1 | waters |
| The Dragon Standard | high-fantasy | 1 | money-names |
| the Dragon With Hiccups | high-fantasy | 1 | inn-names |
| The Dragon-Backed Thrones | high-fantasy | 1 | wilds |
| The Dragon-Chasing Club | high-fantasy | 1 | group-names |
| the Dragon-Crown | high-fantasy | 1 | time-sky |
| The Dragon-Crown Heights | high-fantasy | 1 | street-names |
| The Dragon-Crown Legion | high-fantasy | 1 | group-names |
| The Dragon-Crown Legions | high-fantasy | 1 | realms |
| The Dragon-Crown War | high-fantasy | 1 | event-names |
| The Dragon-Heart Gem | high-fantasy | 1 | named-things |
| The Dragon-Hoard Trading Company | high-fantasy | 1 | group-names |
| The Dragon-Scale Mob | high-fantasy | 1 | group-names |
| the Dragon-Slayer | high-fantasy | 1 | bynames |
| the Dragon-Slayer's Flagon | high-fantasy | 1 | inn-names |
| The Dragon-Slayers of the Dawn | high-fantasy | 1 | group-names |
| the Dragon's {skyBodyPart} / the Wyrm / the Unicorn / the Witch's {skyObject} / the Giant's {skyObject} | high-fantasy, contemporary-fantasy | 1 | time-sky |
| The Dream-Traders' Road | high-fantasy | 1 | route-names |
| the Dream-Wright | high-fantasy | 1 | bynames |
| The Drowned Giant's Knuckles | high-fantasy | 1 | waters |
| The Drowned Host Marshes | high-fantasy | 1 | wilds |
| The Drowned Isle of {town} | high-fantasy | 1 | waters |
| the Drowned King | high-fantasy | 1 | monument-names |
| The Dumpling Assembly | high-fantasy | 1 | group-names |
| The Dumpling Lancers | high-fantasy | 1 | group-names |
| The Dumpling Legions | high-fantasy | 1 | realms |
| the Dumpling Thief | high-fantasy | 1 | bynames |
| the Dumpling Wizard | high-fantasy | 1 | inn-names |
| The Dumpling Wizard's County | high-fantasy | 1 | places |
| The Dumpling Wizard's Hundred | high-fantasy | 1 | places |
| The Dunes of Buried Hosts | high-fantasy | 1 | wilds |
| The Dunes That Crawl | high-fantasy | 1 | wilds |
| The Edge of Another World | high-fantasy | 1 | places |
| The Edge of Fallen Banners | high-fantasy | 1 | places |
| The Elder Dominion | high-fantasy | 1 | places |
| the Elder Feast | high-fantasy | 1 | inn-names |
| The Elder House of the Dusk | high-fantasy | 1 | group-names |
| The Elder Kings' Greenwood | high-fantasy | 1 | wilds |
| the Elder Pantheon | high-fantasy | 1 | deity-names |
| The Emperor Serpent's Ocean | high-fantasy | 1 | waters |
| The Empire of Glass Sands | high-fantasy | 1 | wilds |
| The Expedition to Yesterday | high-fantasy | 1 | group-names |
| The Eyot That Drifts Upstream | high-fantasy | 1 | wilds |
| The Faceless Queen | high-fantasy | 1 | monument-names |
| The Faction of the Unsigned | high-fantasy | 1 | group-names |
| The Fairy Picnic Ground | high-fantasy | 1 | wilds |
| The Fall of the {hfMark} Gate | high-fantasy | 1 | event-names |
| The Falls That Rise | high-fantasy | 1 | places |
| The Farm of the Last Scream | high-fantasy | 1 | places |
| The Farm Where Eggs Whisper | high-fantasy | 1 | places |
| The Fen of the Sunken Crown | high-fantasy | 1 | wilds |
| The Fen of Upturned Stars | high-fantasy | 1 | wilds |
| The Field of Sown Teeth | high-fantasy | 1 | places |
| The Field of the Phoenix Harvest | high-fantasy | 1 | places |
| The Field That Ploughs Itself | high-fantasy | 1 | places |
| The Fields of the Elder Host | high-fantasy | 1 | wilds |
| The Fjord of the Giant-Kings' Longships | high-fantasy | 1 | waters |
| The Floating Anvil | high-fantasy | 1 | wilds |
| The Fold with No Gate | high-fantasy | 1 | places |
| The Forest of Hanging Oaths | high-fantasy | 1 | wilds |
| The Forest That Remembers | high-fantasy | 1 | wilds |
| The Free Lances of the Sun King | high-fantasy | 1 | group-names |
| The Frog Prince's Fen | high-fantasy | 1 | wilds |
| The Frog Prince's Marsh | high-fantasy | 1 | wilds |
| The Gallows Assize | high-fantasy | 1 | building-names |
| The Gallows Dogs | high-fantasy | 1 | group-names |
| The Gallows Hand | high-fantasy | 1 | group-names |
| The Gallows Wyrm Downs | high-fantasy | 1 | wilds |
| The Gallows Wyrm Heights | high-fantasy | 1 | wilds |
| The Gang That Walks Backward | high-fantasy | 1 | group-names |
| The Garlic-Shy Gathering | high-fantasy | 1 | group-names |
| the Gaslight Rooms | steampunk | 1 | inn-names |
| The Gate That Opens Inward Twice | high-fantasy | 1 | building-names |
| The Gem That Dreams | high-fantasy | 1 | named-things |
| the Giant-Tickler | high-fantasy | 1 | bynames |
| The Giant's Nightcap | high-fantasy | 1 | wilds |
| The Giant's Picnic Downs | high-fantasy | 1 | wilds |
| The Giant's Picnic Uplands | high-fantasy | 1 | wilds |
| The Giant's Smallholding | high-fantasy | 1 | places |
| The Gibbet Road of the Corpse-King | high-fantasy | 1 | route-names |
| The Gibbet Wyrm District | high-fantasy | 1 | places |
| The Gibbet Wyrm Edge | high-fantasy | 1 | wilds |
| The Gibbet Wyrm Riding | high-fantasy | 1 | places |
| the Giggling Comet | high-fantasy | 1 | time-sky |
| The Giggling Gatehouse Lodge | high-fantasy | 1 | building-names |
| The Giggling Giant's Humpback | high-fantasy | 1 | places |
| The Giggling Giants' District | high-fantasy | 1 | places |
| The Giggling Gutter Boys | high-fantasy | 1 | group-names |
| The Giggling Opal | high-fantasy | 1 | named-things |
| the Giggling Oracle | high-fantasy | 1 | bynames |
| The Giggling Wood | high-fantasy | 1 | wilds |
| The Glade of Black Rites | high-fantasy | 1 | wilds |
| The Glade of Crowned Stags | high-fantasy | 1 | wilds |
| The Glade That Moves | high-fantasy | 1 | wilds |
| The Glass-Still Ocean of Voices | high-fantasy | 1 | waters |
| The Gnome Cottage of Many Chimneys | high-fantasy | 1 | building-names |
| The Gnome Pedlars' Run | high-fantasy | 1 | route-names |
| The Gnomes' Pudding Ward | high-fantasy | 1 | street-names |
| the Goblin's Rest | high-fantasy | 1 | inn-names |
| the God Who Walks Backward | high-fantasy | 1 | deity-names |
| the Gods Between | high-fantasy | 1 | deity-names |
| the Gods of Ash | high-fantasy | 1 | deity-names |
| The Golden Age of Mages | high-fantasy | 1 | event-names |
| The Golden Dragon Dunes | high-fantasy | 1 | wilds |
| the Golden Goblet of Kings | high-fantasy | 1 | inn-names |
| The Golden Griffin Company | high-fantasy | 1 | group-names |
| The Golden Hen Farm | high-fantasy | 1 | places |
| The Golden Hen Manor Farm | high-fantasy | 1 | places |
| The Grand Expedition to the Star Throne | high-fantasy | 1 | group-names |
| The Grass That Walks by Night | high-fantasy | 1 | wilds |
| The Grave-Wraith Uplands | high-fantasy | 1 | wilds |
| The Grave-Wraith Wolds | high-fantasy | 1 | wilds |
| The Graveyard of Oathbreakers' Keels | high-fantasy | 1 | waters |
| The Griffin Hunters | high-fantasy | 1 | group-names |
| The Griffin Kings' Plain | high-fantasy | 1 | wilds |
| The Griffin Lords' County | high-fantasy | 1 | places |
| The Griffin Paddock | high-fantasy | 1 | places |
| The Grimoire of Wobbly Wands | high-fantasy | 1 | named-things |
| The Grimoire That Reads You | high-fantasy | 1 | named-things |
| The Grove of Backward Leaves | high-fantasy | 1 | wilds |
| The Grove of the Star Throne | high-fantasy | 1 | wilds |
| The Grumbling Giants' Gate | high-fantasy | 1 | building-names |
| The Grumbling Ogre's Pen | high-fantasy | 1 | places |
| The Grumbling Troll in Bronze | high-fantasy | 1 | monument-names |
| The Grumbling Troll Trappers | high-fantasy | 1 | group-names |
| The Guild of Clockless Clockmakers | high-fantasy | 1 | group-names |
| The Guild of Grave-Diggers and Bone-Setters | high-fantasy | 1 | group-names |
| The Guild of Lost Treasuries | high-fantasy | 1 | group-names |
| The Guild of Star-Smiths | high-fantasy | 1 | group-names |
| The Gullet of the Deep Wyrm | high-fantasy | 1 | waters |
| The Hag Queen's Eyot | high-fantasy | 1 | wilds |
| The Hag Queen's Islet | high-fantasy | 1 | wilds |
| The Hall of Hanging Oaths | high-fantasy | 1 | building-names |
| The Hall of Unwritten Laws | high-fantasy | 1 | building-names |
| The Hand That Takes the Morrow | high-fantasy | 1 | group-names |
| The Hanged Giant's Cascade | high-fantasy | 1 | places |
| The Hanged Giant's Force | high-fantasy | 1 | places |
| the Hanged Oath | high-fantasy | 1 | inn-names |
| The Headland That Turns Its Face | high-fantasy | 1 | waters |
| The Headsman's Last | high-fantasy | 1 | named-things |
| the Hearth Council | high-fantasy | 1 | deity-names |
| The Heath of Second Sight | high-fantasy | 1 | wilds |
| The Heath of Wrong Turnings | high-fantasy | 1 | wilds |
| the Hermit Wizard's Kettle Stone | high-fantasy | 1 | deity-names |
| The Heron Wizard's Holm | high-fantasy | 1 | wilds |
| The Heron Wizard's Islet | high-fantasy | 1 | wilds |
| The High Conclave of Mages | high-fantasy | 1 | group-names |
| The High Council of Mages | high-fantasy | 1 | building-names |
| The High Council of the Star Throne | high-fantasy | 1 | group-names |
| The High King's Rampart | high-fantasy | 1 | wilds |
| The High King's Starway | high-fantasy | 1 | route-names |
| The High Lore of Mages | high-fantasy | 1 | named-things |
| The High Moot of Elves | high-fantasy | 1 | wilds |
| the High Sanctum of the Phoenix | high-fantasy | 1 | deity-names |
| the High Seer | high-fantasy | 1 | bynames |
| The Hill of Doors | high-fantasy | 1 | places |
| The Hill of the Crowned Sleeper | high-fantasy | 1 | wilds |
| The Hill That Breathes | high-fantasy | 1 | wilds |
| The Hill That Is a Sleeper | high-fantasy | 1 | places |
| The Hobgoblin's Pinfold | high-fantasy | 1 | places |
| the Hollow | high-fantasy | 1 | bynames |
| The Hollow Circle of Binders | high-fantasy | 1 | group-names |
| The Hollow County | high-fantasy | 1 | places |
| The Hollow Hill of Echoes | high-fantasy | 1 | wilds |
| the Hollow Host | high-fantasy | 1 | deity-names |
| The Hollow Host | high-fantasy | 1 | group-names |
| The Hollow Hundred | high-fantasy | 1 | places |
| the Hollow King | high-fantasy | 1 | time-sky |
| The Hollow King's Barbican | high-fantasy | 1 | building-names |
| The Hollow King's Copse | high-fantasy | 1 | wilds |
| The Hollow King's Crown | high-fantasy | 1 | named-things |
| the Hollow King's Rest | high-fantasy | 1 | inn-names |
| The Hollow King's Spire | high-fantasy | 1 | wilds |
| The Hollow Knife | high-fantasy | 1 | group-names |
| the Hollow Lord | high-fantasy | 1 | deity-names |
| The Hollow Tithe | high-fantasy | 1 | money-names |
| The Hollow Where Yesterday Lingers | high-fantasy | 1 | places |
| The Holy Bakery-State | high-fantasy | 1 | realms |
| The Honest Gnome Haggling House | high-fantasy | 1 | group-names |
| The Honeyed Fey Bower | high-fantasy | 1 | wilds |
| The Honourable Dragon Company | high-fantasy | 1 | group-names |
| The Honoured Wand-Wrights | high-fantasy | 1 | group-names |
| The Host That Never Halts | high-fantasy | 1 | realms |
| The House of Hourglass Blood | high-fantasy | 1 | group-names |
| The House of Red Dusk | high-fantasy | 1 | group-names |
| The House Spirit's Back Garden | high-fantasy | 1 | wilds |
| the House That Moves Overnight | high-fantasy | 1 | inn-names |
| The House With Seven Midnights | high-fantasy | 1 | building-names |
| The Howling Dead Hunt | high-fantasy | 1 | group-names |
| The Hundred of Odd Doors | high-fantasy | 1 | places |
| The Hunt of Borrowed Teeth | high-fantasy | 1 | group-names |
| The Hunt That Never Starts | high-fantasy | 1 | group-names |
| The Hunters of the Hollow King | high-fantasy | 1 | group-names |
| The Hunters of the Unseen Beast | high-fantasy | 1 | group-names |
| The Hydra's Wallow | high-fantasy | 1 | wilds |
| The Inlet That Goes On Forever | high-fantasy | 1 | waters |
| The Iron Wyrm Host | high-fantasy | 1 | realms |
| The Island That Sails | high-fantasy | 1 | waters |
| The Isle of Corpse Lanterns | high-fantasy | 1 | wilds |
| The Isle of Dancing Crabs and Wizards | high-fantasy | 1 | waters |
| The Isle of the Bone Tower | high-fantasy | 1 | waters |
| The Isle of the Evergreen Throne | high-fantasy | 1 | waters |
| The Isle of the Sleeping Sword | high-fantasy | 1 | wilds |
| The Isle Seen Only Once | high-fantasy | 1 | wilds |
| The Isle That Is a Shell | high-fantasy | 1 | waters |
| The Islet That Drifts Upstream | high-fantasy | 1 | wilds |
| The Jolly Frog King's Lake | high-fantasy | 1 | places |
| The Jolly Giants' Marching Band | high-fantasy | 1 | group-names |
| The Jolly Hat of Kings | high-fantasy | 1 | named-things |
| The Jolly Kelpie Mere | high-fantasy | 1 | places |
| the Jolly Lantern | high-fantasy | 1 | deity-names |
| The Jolly Marching Realm | high-fantasy | 1 | realms |
| The Jolly Order of the Gilded Teapot | high-fantasy | 1 | group-names |
| The Jolly Pilferers | high-fantasy | 1 | group-names |
| The Kingdom Behind the Door | high-fantasy | 1 | realms |
| The Kingdom of Buttered Toast | high-fantasy | 1 | realms |
| The Kingdom of the Dawn Throne | high-fantasy | 1 | places |
| the Kingsbane | high-fantasy | 1 | bynames |
| The Knife That Is Not There | high-fantasy | 1 | group-names |
| The Knights of the Hollow Oath | high-fantasy | 1 | group-names |
| The Knights of the Lucky Spur | high-fantasy | 1 | group-names |
| The Knights of the Star Throne | high-fantasy | 1 | group-names |
| The Knights Who Guard Nothing | high-fantasy | 1 | group-names |
| The Kraken Tarn | high-fantasy | 1 | places |
| The Kraken's Pool | high-fantasy | 1 | places |
| The Kraken's Throat | high-fantasy | 1 | waters |
| the Lady of Last Breaths | high-fantasy | 1 | deity-names |
| The Lake of the Waiting Sword | high-fantasy | 1 | places |
| The Lake That Dreams of the Sea | high-fantasy | 1 | places |
| The Lake with No Bottom | high-fantasy | 1 | places |
| The Land of Plentiful Pies | high-fantasy | 1 | places |
| the Last Candle Before the Barrow | high-fantasy | 1 | inn-names |
| The Last Expedition to the Hollow Crown | high-fantasy | 1 | group-names |
| The Last Oath | high-fantasy | 1 | named-things |
| The Laughing Grass Sea | high-fantasy | 1 | wilds |
| the Laughing Hearth-Mother | high-fantasy | 1 | deity-names |
| The Lea of Talking Flowers | high-fantasy | 1 | wilds |
| The Legion of the Fallen Banners | high-fantasy | 1 | group-names |
| The Legion That Marches in Sleep | high-fantasy | 1 | group-names |
| The Leviathan's Maw | high-fantasy | 1 | waters |
| The Light-Fingered Gnome Guild | high-fantasy | 1 | group-names |
| The Lodge of Broken Oaths | high-fantasy | 1 | group-names |
| The Long Night of Kings | high-fantasy | 1 | event-names |
| The Lore of Good Soup | high-fantasy | 1 | named-things |
| The Lore of the Barrow-Kings | high-fantasy | 1 | named-things |
| The Lore That Rewrites Itself | high-fantasy | 1 | named-things |
| The Lucky Boots Company | high-fantasy | 1 | group-names |
| The Lucky Clover Faction | high-fantasy | 1 | group-names |
| The Lucky Coin Lances | high-fantasy | 1 | group-names |
| The Lucky Penny Traders | high-fantasy | 1 | group-names |
| The Lucky Ring of Wishes | high-fantasy | 1 | named-things |
| the Lucky-Fingered | high-fantasy | 1 | bynames |
| The Mages' Citadel Quarter | high-fantasy | 1 | street-names |
| The Mansion That Sleeps in Winter | high-fantasy | 1 | building-names |
| The Manticore Pen | high-fantasy | 1 | places |
| The Marches of Fallen Banners | high-fantasy | 1 | realms |
| The Marches of Sleeping Soldiers | high-fantasy | 1 | realms |
| The Market Way of Shadows | high-fantasy | 1 | route-names |
| The Marsh of the Sunken Crown | high-fantasy | 1 | wilds |
| The Marsh of Upturned Stars | high-fantasy | 1 | wilds |
| The Marsh That Dreams | high-fantasy | 1 | wilds |
| The Marsh-Light Dancing Ground | high-fantasy | 1 | wilds |
| The Mausoleum of the Dragon Kings | high-fantasy | 1 | monument-names |
| The Meadow Always at Noon | high-fantasy | 1 | wilds |
| The Meadow of Silent Knights | high-fantasy | 1 | wilds |
| The Merchant Princes of the Silver Coast | high-fantasy | 1 | group-names |
| The Merchants of the Hollow Coin | high-fantasy | 1 | group-names |
| The Merchants Who Sell Echoes | high-fantasy | 1 | group-names |
| The Mere with No Bottom | high-fantasy | 1 | places |
| The Mermaid's Comb | high-fantasy | 1 | waters |
| The Mermaids' Millpond | high-fantasy | 1 | waters |
| the Merry | high-fantasy | 1 | bynames |
| The Merry Candlemakers | high-fantasy | 1 | group-names |
| The Merry Century | high-fantasy | 1 | event-names |
| The Merry Chronicle of Dumplings | high-fantasy | 1 | named-things |
| The Merry Gathering of Hearth Sprites | high-fantasy | 1 | group-names |
| The Merry Hat Parade | high-fantasy | 1 | time-sky |
| The Merry Hermit's Ramble | high-fantasy | 1 | route-names |
| The Merry Kingdom of Winks | high-fantasy | 1 | places |
| The Merry Kingmakers | high-fantasy | 1 | group-names |
| the Merry Lantern | high-fantasy | 1 | time-sky |
| the Merry Mage's Mug | high-fantasy | 1 | inn-names |
| The Merry Mapmakers' Outing | high-fantasy | 1 | group-names |
| The Merry Mirage | high-fantasy | 1 | wilds |
| The Merry Newt Isle | high-fantasy | 1 | wilds |
| The Merry Order of Honey-Spells | high-fantasy | 1 | group-names |
| The Merry Pilgrims of the Hearth | high-fantasy | 1 | group-names |
| the Merry Powers | high-fantasy | 1 | deity-names |
| The Merry Sleeper's Tomb | high-fantasy | 1 | monument-names |
| The Mire of Lost Hours | high-fantasy | 1 | wilds |
| The Mirror Bond | high-fantasy | 1 | money-names |
| The Mirror Host | high-fantasy | 1 | group-names |
| The Mirror of the Star Throne | high-fantasy | 1 | places |
| the Mirror Queen | high-fantasy | 1 | time-sky |
| The Mirror Street Mob | high-fantasy | 1 | group-names |
| the Mirror-Speaker | high-fantasy | 1 | bynames |
| The Moon Queen's Marshlands | high-fantasy | 1 | wilds |
| The Moon Queen's Mere-Lands | high-fantasy | 1 | wilds |
| the Moon That Walks | high-fantasy | 1 | time-sky |
| The Moon-Crowned Pack | high-fantasy | 1 | group-names |
| The Moon-Silver Court | high-fantasy | 1 | group-names |
| the Moonless Mage | high-fantasy | 1 | bynames |
| The Moonsilver Way | high-fantasy | 1 | route-names |
| The Moor of the Elder Crown | high-fantasy | 1 | wilds |
| The Moor That Rearranges Itself | high-fantasy | 1 | wilds |
| The Mound of the Hollow King | high-fantasy | 1 | places |
| the Mountain of the Crowned Flame | high-fantasy | 1 | deity-names |
| The Mountains That Walk | high-fantasy | 1 | wilds |
| The Muffin Rascals | high-fantasy | 1 | group-names |
| The Napping Seal Strand | high-fantasy | 1 | waters |
| The Napping Selkie Strand | high-fantasy | 1 | waters |
| The Night That Repeats | high-fantasy | 1 | time-sky |
| the Oathbreaker | high-fantasy | 1 | bynames |
| The Oathbreaker's Band | high-fantasy | 1 | group-names |
| The Oathbreaker's Gibbet Rock | high-fantasy | 1 | wilds |
| The Oathbreaker's Stone | high-fantasy | 1 | monument-names |
| The Oathbreaker's Stump | high-fantasy | 1 | wilds |
| The Oathbreakers' Quag | high-fantasy | 1 | wilds |
| The Old Giant's Napping Mound | high-fantasy | 1 | monument-names |
| The Order of the Ashen Crown | high-fantasy | 1 | group-names |
| The Order of the Dawn Flame | high-fantasy | 1 | group-names |
| The Order of the Dragon-Slayers | high-fantasy | 1 | group-names |
| The Order of the Last Candle | high-fantasy | 1 | group-names |
| The Order of the Midnight Crown | high-fantasy | 1 | group-names |
| The Order of the Silent Bell | high-fantasy | 1 | group-names |
| The Order of the Throne of Stars | high-fantasy | 1 | group-names |
| The Order of the Unfinished Quest | high-fantasy | 1 | group-names |
| The Order of the Unseen Hour | high-fantasy | 1 | group-names |
| The Order of the Unwritten Page | high-fantasy | 1 | group-names |
| The Order-State of the Last Candle | high-fantasy | 1 | realms |
| The Pack of Cheerful Pups | high-fantasy | 1 | group-names |
| The Pack of the Hollow Moon | high-fantasy | 1 | group-names |
| The Pack That Howls at Noon | high-fantasy | 1 | group-names |
| The Palace of Nine Thrones | high-fantasy | 1 | building-names |
| The Parish of Empty Cradles | high-fantasy | 1 | places |
| The Parish of the {hfFolk} | high-fantasy | 1 | places |
| The Parish of the Dragon Bell | high-fantasy | 1 | places |
| The Parish with Two Midnights | high-fantasy | 1 | places |
| The Passage of the Drowned Oath | high-fantasy | 1 | waters |
| The Pasture of Talking Flowers | high-fantasy | 1 | wilds |
| The Path Walked Only Backward | high-fantasy | 1 | route-names |
| The Peak That Dreams | high-fantasy | 1 | wilds |
| The Pearl Throne Reef | high-fantasy | 1 | waters |
| The Penance Road of Oathbreakers | high-fantasy | 1 | route-names |
| the Petrified {creature} | high-fantasy | 1 | monument-names |
| The Phoenix Battlements | high-fantasy | 1 | building-names |
| The Phoenix Bower | high-fantasy | 1 | wilds |
| The Phoenix Crown | high-fantasy | 1 | wilds |
| The Phoenix Egg Mire | high-fantasy | 1 | wilds |
| the Phoenix Gate | high-fantasy | 1 | inn-names |
| The Phoenix Guard | high-fantasy | 1 | group-names |
| The Phoenix Lea | high-fantasy | 1 | wilds |
| The Phoenix Marches | high-fantasy | 1 | realms |
| The Phoenix Pasture | high-fantasy | 1 | wilds |
| The Phoenix Plaza | high-fantasy | 1 | street-names |
| The Phoenix Queen in Silver | high-fantasy | 1 | monument-names |
| The Phoenix Spice Road | high-fantasy | 1 | route-names |
| The Phoenix Survey | high-fantasy | 1 | group-names |
| The Phoenix Throne Faction | high-fantasy | 1 | group-names |
| The Pilgrimage to Nowhere Twice | high-fantasy | 1 | route-names |
| The Pixie Pedlars' Run | high-fantasy | 1 | route-names |
| The Pixie Pudding Hill | high-fantasy | 1 | wilds |
| The Pixie-Led Heath | high-fantasy | 1 | wilds |
| The Pixies' Humpback | high-fantasy | 1 | places |
| The Pixies' Riding | high-fantasy | 1 | places |
| The Pixies' Tangle | high-fantasy | 1 | wilds |
| The Plain of a Thousand Barrows | high-fantasy | 1 | wilds |
| The Plain Where Echoes Graze | high-fantasy | 1 | wilds |
| The Plum Pudding Hill | high-fantasy | 1 | wilds |
| The Polite Poisoners' Society | high-fantasy | 1 | group-names |
| The Processional of the Dragon Throne | high-fantasy | 1 | route-names |
| The Puffin Mage's Nose | high-fantasy | 1 | waters |
| The Quarter That Wanders | high-fantasy | 1 | street-names |
| The Radiant See | high-fantasy | 1 | realms |
| The Rainbow Pixie Force | high-fantasy | 1 | places |
| The Rainbow Sprite Cascade | high-fantasy | 1 | places |
| The Rampart of the Star Queen | high-fantasy | 1 | places |
| The Realm Behind the Mist | high-fantasy | 1 | places |
| The Realm of Hollow Crowns | high-fantasy | 1 | realms |
| The Realm of Tea and Thunder | high-fantasy | 1 | realms |
| The Realm of the Corpse Lord | high-fantasy | 1 | places |
| The Realm of Walking Hills | high-fantasy | 1 | realms |
| The Reef That Shifts at Night | high-fantasy | 1 | waters |
| The Ridge of Broken Oaths | high-fantasy | 1 | wilds |
| The Ridge That Coils | high-fantasy | 1 | places |
| The Ridge That Hums | high-fantasy | 1 | wilds |
| The Riding That Moves at Midsummer | high-fantasy | 1 | places |
| The Ring of Broken Oaths | high-fantasy | 1 | named-things |
| The Ring That Is Always Cold | high-fantasy | 1 | named-things |
| The Road That Chooses | high-fantasy | 1 | route-names |
| The Rock with No Shadow | high-fantasy | 1 | wilds |
| The Royal Charter of the Star Throne | high-fantasy | 1 | group-names |
| The Royal Road of the Swan-Ships | high-fantasy | 1 | waters |
| The Sacred Throne of the Dawn Flame | high-fantasy | 1 | realms |
| the Sanctum of the {hfFolk} | high-fantasy | 1 | deity-names |
| The Sapphire Phoenix Isle | high-fantasy | 1 | waters |
| The Sea of Drowned Banners | high-fantasy | 1 | waters |
| The Sea of Sleeping Sands | high-fantasy | 1 | wilds |
| The Sea of the Dawn Crown | high-fantasy | 1 | waters |
| The Sea That Dreams | high-fantasy | 1 | waters |
| The Seated Shadows | high-fantasy | 1 | group-names |
| The Secret Society of Cake Lovers | high-fantasy | 1 | group-names |
| The Seekers of the Moving Door | high-fantasy | 1 | group-names |
| the Seven of {sacredLand} | high-fantasy | 1 | deity-names |
| The Shifting Barrows | high-fantasy | 1 | wilds |
| the Shrine of Misplaced Spoons | high-fantasy | 1 | deity-names |
| the Shrine That Dreams | high-fantasy | 1 | deity-names |
| The Siege of Starfall Keep | high-fantasy | 1 | event-names |
| The Silent Cataract of Voices | high-fantasy | 1 | places |
| The Silent See | high-fantasy | 1 | realms |
| The Silent String | high-fantasy | 1 | named-things |
| The Silver Stream of Queens | high-fantasy | 1 | places |
| The Silver Veil | high-fantasy | 1 | group-names |
| The Singing Mirror Trees | high-fantasy | 1 | wilds |
| The Singing Skerries | high-fantasy | 1 | waters |
| The Skipping Pixie Wolds | high-fantasy | 1 | wilds |
| The Skipping Sprite Uplands | high-fantasy | 1 | wilds |
| The Skirmish of the Tipsy Giants | high-fantasy | 1 | event-names |
| The Skull of the Last Giant | high-fantasy | 1 | wilds |
| the Sky Altar of the First Mages | high-fantasy | 1 | deity-names |
| The Slaughter at Wyrm's Barrow | high-fantasy | 1 | event-names |
| the Sleeping Giant | high-fantasy | 1 | monument-names |
| The Sleeping Serpent's Back | high-fantasy | 1 | wilds |
| The Sleepy Giant Hills | high-fantasy | 1 | wilds |
| the Snoring Giant | high-fantasy | 1 | inn-names |
| The Snoring Giant | high-fantasy | 1 | wilds |
| The Society of Tea-Drinking Mages | high-fantasy | 1 | group-names |
| the Soup of Forgotten Names | high-fantasy | 1 | inn-names |
| The Sprites' Tangle | high-fantasy | 1 | wilds |
| The Square of Hanged Mages | high-fantasy | 1 | street-names |
| The Square With No Corners | high-fantasy | 1 | street-names |
| The Stair to the Throne of Stars | high-fantasy | 1 | route-names |
| The Star Band | high-fantasy | 1 | named-things |
| the Star That Winks Back | high-fantasy | 1 | time-sky |
| the Star Throne | high-fantasy | 1 | time-sky |
| the Star-Crowned | high-fantasy | 1 | bynames |
| the Star-Crowned Hearth | high-fantasy | 1 | inn-names |
| the Star-Reader | high-fantasy | 1 | bynames |
| The Star-Spell Grimoire | high-fantasy | 1 | named-things |
| The Starfall Heath | high-fantasy | 1 | wilds |
| The Starfall Obelisk | high-fantasy | 1 | monument-names |
| the Starfather | high-fantasy | 1 | deity-names |
| The Starfire Menhir | high-fantasy | 1 | wilds |
| The Starfire Wall | high-fantasy | 1 | wilds |
| The Starlit Chronicle | high-fantasy | 1 | named-things |
| The Starlit Crown | high-fantasy | 1 | realms |
| The Starlit Mint | high-fantasy | 1 | money-names |
| The Starlit Narrows | high-fantasy | 1 | waters |
| The Starlit Queen's Court | high-fantasy | 1 | group-names |
| The Starlit Sanctuary Holm | high-fantasy | 1 | wilds |
| The Starlit Sanctuary Islet | high-fantasy | 1 | wilds |
| The Statue That Moves at Night | high-fantasy | 1 | monument-names |
| The Statue That Winks | high-fantasy | 1 | monument-names |
| the Stone Knight | high-fantasy | 1 | monument-names |
| The Stone of Second Sight | high-fantasy | 1 | named-things |
| The Stone That Answers | high-fantasy | 1 | wilds |
| The Stone That Hums Backward | high-fantasy | 1 | monument-names |
| The Stone That Is Always Warm | high-fantasy | 1 | monument-names |
| the Stone That Remembers Tomorrow | high-fantasy | 1 | deity-names |
| The Stones of the Unforgiven | high-fantasy | 1 | wilds |
| The Strangling Elder Grove | high-fantasy | 1 | wilds |
| The Street of Bone Lamps | high-fantasy | 1 | street-names |
| The Street That Turns Over | high-fantasy | 1 | street-names |
| The Sun King's Summer Hall | high-fantasy | 1 | building-names |
| The Sun King's Waste | high-fantasy | 1 | wilds |
| The Sunfire Banner | high-fantasy | 1 | group-names |
| The Sunfire Crests | high-fantasy | 1 | wilds |
| The Sunfire Lodge | high-fantasy | 1 | group-names |
| The Sunfire Uplands | high-fantasy | 1 | wilds |
| The Sunfire Wolds | high-fantasy | 1 | wilds |
| The Sunless Blades | high-fantasy | 1 | group-names |
| The Survey of the Walking Hills | high-fantasy | 1 | group-names |
| The Swallowing Corpse-King Mire | high-fantasy | 1 | wilds |
| the Table of the {hfFolk} | high-fantasy | 1 | inn-names |
| the Table Set for Tomorrow | high-fantasy | 1 | inn-names |
| The Tail-Chasing Hunt | high-fantasy | 1 | group-names |
| the Tankard of the {hfFolk} | high-fantasy | 1 | inn-names |
| the Tea-Leaf Prophet | high-fantasy | 1 | bynames |
| The Teacup Expedition | high-fantasy | 1 | group-names |
| The Teapot Standard | high-fantasy | 1 | money-names |
| The Teeth of Yesterday | high-fantasy | 1 | wilds |
| the Temple of the Throne of Stars | high-fantasy | 1 | deity-names |
| the Temple Seen Only by Moonlight | high-fantasy | 1 | deity-names |
| The Thieves Who Steal Echoes | high-fantasy | 1 | group-names |
| The Thorn Court of Broken Promises | high-fantasy | 1 | group-names |
| The Throne Hall of Stars | high-fantasy | 1 | building-names |
| The Throne Hill of the Elf Kings | high-fantasy | 1 | places |
| The Throne of Stars | high-fantasy | 1 | wilds |
| The Throne Tor of the Elf Kings | high-fantasy | 1 | places |
| The Thundering Wyrm Spout | high-fantasy | 1 | places |
| The Tickling Tide Inlet | high-fantasy | 1 | waters |
| The Tinker Wizard's Cart Track | high-fantasy | 1 | route-names |
| The Tipsy Dancers | high-fantasy | 1 | wilds |
| The Tipsy Dryad's Copse | high-fantasy | 1 | wilds |
| the Tipsy Griffin | high-fantasy | 1 | time-sky |
| The Tipsy Sorcerers' Circle | high-fantasy | 1 | group-names |
| the Tipsy Troll | high-fantasy | 1 | inn-names |
| The Tomb Found Open Each Dawn | high-fantasy | 1 | monument-names |
| The Tomb of the Last High Mage | high-fantasy | 1 | monument-names |
| The Tower That Leans Away | high-fantasy | 1 | building-names |
| The Township of the {hfFolk} | high-fantasy | 1 | places |
| The Township of the Star Spire | high-fantasy | 1 | places |
| the Troll and Toadstool | high-fantasy | 1 | inn-names |
| The Troll's Slide | high-fantasy | 1 | places |
| The Tumbling Imp Dunes | high-fantasy | 1 | wilds |
| the Twice-Born | high-fantasy | 1 | bynames |
| the Unbowed | high-fantasy | 1 | bynames |
| The Uncountable Sisters | high-fantasy | 1 | wilds |
| The Unicorn Stud of Kings | high-fantasy | 1 | places |
| The Unicorns' Nursery | high-fantasy | 1 | wilds |
| the Unnamed Hour | high-fantasy | 1 | deity-names |
| The Unquiet Crypt | high-fantasy | 1 | monument-names |
| The Unweighed Standard | high-fantasy | 1 | money-names |
| the Unwritten Choir | high-fantasy | 1 | deity-names |
| The Uplands of the Chalk Dragon | high-fantasy | 1 | wilds |
| The Uplands That Turn Over | high-fantasy | 1 | wilds |
| The Vale of Everlasting Kings | high-fantasy | 1 | places |
| The Vale of Long Naps | high-fantasy | 1 | places |
| The Valley of Dry Bones | high-fantasy | 1 | places |
| The Valley Without Echoes | high-fantasy | 1 | places |
| The Vanishing Moon Shoals | high-fantasy | 1 | waters |
| The Very Honourable Hat Company | high-fantasy | 1 | group-names |
| The Village of Empty Cradles | high-fantasy | 1 | places |
| The Village of the Dragon Bell | high-fantasy | 1 | places |
| The Village with Two Midnights | high-fantasy | 1 | places |
| The Walrus Wizard's Wallow | high-fantasy | 1 | waters |
| The Wand-Wrights' Guild of Wobbles | high-fantasy | 1 | group-names |
| The Wand-Wrights' Guildhall | high-fantasy | 1 | building-names |
| The War of Hollow Kings | high-fantasy | 1 | event-names |
| The War of Sleeping Banners | high-fantasy | 1 | event-names |
| The War of the {hfAdj} Crown | high-fantasy | 1 | event-names |
| The War of the Dawn Throne | high-fantasy | 1 | event-names |
| The War of the Lost Teapot | high-fantasy | 1 | event-names |
| The War That Was Never Declared | high-fantasy | 1 | event-names |
| The Ward of Second Moons | high-fantasy | 1 | street-names |
| The Wardenry of the High Mages | high-fantasy | 1 | places |
| The Wardens of the Elder Flame | high-fantasy | 1 | group-names |
| The Waste of Fallen Thrones | high-fantasy | 1 | wilds |
| The Way with One End | high-fantasy | 1 | route-names |
| The Weavers of Coming Cloth | high-fantasy | 1 | group-names |
| The Weeping Chapter of Ashes | high-fantasy | 1 | group-names |
| The Weeping Gravestone | high-fantasy | 1 | monument-names |
| The Weeping Oath Burn | high-fantasy | 1 | places |
| The Weeping Oath River | high-fantasy | 1 | places |
| The Weeping Statue of the Hollow King | high-fantasy | 1 | monument-names |
| The Weeping Wyrm Moorland | high-fantasy | 1 | wilds |
| The Weeping Wyrm Moss | high-fantasy | 1 | wilds |
| the Well of the Weeping Wyrm | high-fantasy | 1 | deity-names |
| the Well of Unasked Questions | high-fantasy | 1 | deity-names |
| The Whisper Behind the Mirror | high-fantasy | 1 | group-names |
| The Whispering Red Crests | high-fantasy | 1 | wilds |
| The Will-o'-Wisp Dancing Ground | high-fantasy | 1 | wilds |
| The Winking Stone Face | high-fantasy | 1 | wilds |
| The Wishing Stone of Frogs | high-fantasy | 1 | monument-names |
| The Wishing Troll | high-fantasy | 1 | wilds |
| the Wishing Well of the Laughing Maidens | high-fantasy | 1 | deity-names |
| the Wishing Well of the Pixies | high-fantasy | 1 | deity-names |
| the Witch's {object} / the Giant's {object} | high-fantasy, contemporary-fantasy | 3 | named-things |
| the Wizard's {item} | high-fantasy | 1 | inn-names |
| The Wizard's Drip | high-fantasy | 1 | places |
| the Wizard's Tea-Cosy | high-fantasy | 1 | inn-names |
| The Wizard's Wobbly Turret | high-fantasy | 1 | building-names |
| The Wood That Walks Home | high-fantasy | 1 | wilds |
| The Worshipful Guild of Tipsy Brewers | high-fantasy | 1 | group-names |
| The Wyrm-Blighted Weald | high-fantasy | 1 | wilds |
| The Wyrm-Blighted Woods | high-fantasy | 1 | wilds |
| The Wyrm-Blood Altar | high-fantasy | 1 | wilds |
| the Wyrm-Breaker | high-fantasy | 1 | bynames |
| The Wyrm-Burnt Steppe | high-fantasy | 1 | wilds |
| The Wyrm-Scarred Blades | high-fantasy | 1 | group-names |
| The Wyrm-Slayers of the High Court | high-fantasy | 1 | group-names |
| The Wyrm's Blood Ruby | high-fantasy | 1 | named-things |
| the Wyrm's Eye | high-fantasy | 1 | time-sky |
| the Wyrm's Last Supper | high-fantasy | 1 | inn-names |
| The Wyrm's Ribs | high-fantasy | 1 | wilds |
| The Wyrmbone Carvers | high-fantasy | 1 | group-names |
| Thunder Beast Inn | high-fantasy | 1 | north5b |
| Thunder Beast Shrine | high-fantasy | 1 | north5b |
| Thunder Beast Statue | high-fantasy | 1 | north5b |
| Thunder Falls | high-fantasy | 1 | north5a |
| Thunder Range | high-fantasy | 1 | north5a |
| Thunder Ridge | high-fantasy | 1 | north5a |
| Thunder Valley | high-fantasy | 1 | north5a |
| Tickle-Keel Ledges | high-fantasy | 1 | waters |
| Tickled Giant Hill | high-fantasy | 1 | places |
| Tipsy Archer's Bow | high-fantasy | 1 | named-things |
| Titan | high-fantasy | 2 | north5a |
| Titan's | high-fantasy | 2 | north5a |
| Titan's Back | high-fantasy | 4 | north5a |
| Titan's Falls | high-fantasy | 2 | north5a |
| Titan's Fountain | high-fantasy | 2 | north5a |
| Titan's Tower | high-fantasy | 2 | north5b |
| Titans' | high-fantasy | 2 | north5a |
| Titans' Mountains | high-fantasy | 2 | north5a |
| Titans' Realm | high-fantasy | 2 | north5a |
| Toadstool | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Toadstool Lane | high-fantasy | 1 | route-names |
| Tokoloshe Hall | high-fantasy | 1 | north5b |
| Tokoloshe Lane | high-fantasy | 1 | north5b |
| Tokoloshe Tavern | high-fantasy | 1 | north5b |
| Tomb of the {hfFolk} | high-fantasy | 1 | monument-names |
| Tortoise Trickster Green | high-fantasy | 1 | north5b |
| Tortoise Trickster Rest | high-fantasy | 1 | north5b |
| Tortoise Trickster Stone | high-fantasy | 1 | north5b |
| Transactions of the {town} {society} / Proceedings of the {town} {society} | steampunk | 1 | named-things |
| Treasure Guardian | high-fantasy | 3 | north5a |
| Treasure Guardian Chapel | high-fantasy | 1 | north5a |
| Treasure Guardian Grove | high-fantasy | 1 | north5a |
| Treasure Guardian Moor | high-fantasy | 1 | north5a |
| Treasure Guardian's Bog | high-fantasy | 1 | north5a |
| Treasure Guardian's Road | high-fantasy | 1 | north5a |
| Treasure Serpent Inn | high-fantasy | 1 | north5b |
| Treasure Serpent Shrine | high-fantasy | 1 | north5b |
| Treasure Serpent Statue | high-fantasy | 1 | north5b |
| Tree Spirit Inn | high-fantasy | 1 | north5b |
| Tree Spirit Shrine | high-fantasy | 1 | north5b |
| Tree Spirit Statue | high-fantasy | 1 | north5b |
| Trickster Goblin | high-fantasy | 1 | north5a |
| Trickster Goblin Bank | high-fantasy | 1 | north5a |
| Trickster Goblin Domain | high-fantasy | 1 | north5a |
| Trickster Goblin Enclosure | high-fantasy | 1 | north5a |
| Trickster Goblin Grove | high-fantasy | 1 | north5a |
| Trickster Goblin Path | high-fantasy | 1 | north5a |
| Trickster Goblin Peak | high-fantasy | 1 | north5a |
| Trickster Goblin Pillar | high-fantasy | 1 | north5b |
| Trickster Goblin Plain | high-fantasy | 1 | north5a |
| Trickster Goblin Road | high-fantasy | 1 | north5a |
| Trickster Goblin Shrine | high-fantasy | 1 | north5a |
| Trickster Goblin Square | high-fantasy | 1 | north5b |
| Trickster Goblin Stone | high-fantasy | 1 | north5a |
| Trickster Goblin Strait | high-fantasy | 1 | north5a |
| Trickster Goblin Stream | high-fantasy | 1 | north5a |
| Trickster Goblin Tavern | high-fantasy | 1 | north5b |
| Trickster Goblin Track | high-fantasy | 1 | north5a |
| Trickster Goblin's | high-fantasy | 2 | north5a |
| Trickster Grove | high-fantasy | 1 | north5a |
| Trickster Pen | high-fantasy | 1 | north5a |
| Trickster Rock | high-fantasy | 1 | north5a |
| Trickster Stone | high-fantasy | 3 | north5a, north5b |
| Trickster Valley | high-fantasy | 1 | north5a |
| Trickster's | high-fantasy | 2 | north5a |
| Trickster's Alley | high-fantasy | 1 | north5b |
| Trickster's Mountain | high-fantasy | 1 | north5a |
| Trickster's Rest | high-fantasy | 1 | north5b |
| Trident King's Quay | high-fantasy | 1 | waters |
| Triton | high-fantasy | 1 | north5a |
| Triton's Fountain | high-fantasy | 1 | north5a |
| Triton's Stream | high-fantasy | 1 | north5a |
| Troll | high-fantasy | 8 | north5a, settlement-vocab |
| Troll Castle | high-fantasy | 1 | north5b |
| Troll Cross | high-fantasy | 2 | north5b |
| Troll Fell | high-fantasy | 1 | north5a |
| Troll Fold | high-fantasy | 2 | north5a |
| Troll Forest | high-fantasy | 2 | north5a |
| Troll Fort | high-fantasy | 1 | north5b |
| Troll Green | high-fantasy | 1 | north5b |
| Troll Hall | high-fantasy | 2 | north5b |
| Troll Hills | high-fantasy | 1 | north5a |
| Troll Holm | high-fantasy | 2 | north5a |
| Troll Inlet | high-fantasy | 1 | north5a |
| Troll Land | high-fantasy | 2 | north5a |
| Troll Lodge | high-fantasy | 1 | north5b |
| Troll Moor | high-fantasy | 1 | north5a |
| Troll Mountain | high-fantasy | 1 | north5a |
| Troll Pasture | high-fantasy | 2 | north5a |
| Troll Quarter | high-fantasy | 2 | north5b |
| Troll Rest | high-fantasy | 1 | north5b |
| Troll Road | high-fantasy | 1 | north5a |
| Troll Rock | high-fantasy | 2 | north5a |
| Troll Shrine | high-fantasy | 1 | north5b |
| Troll Skerry | high-fantasy | 2 | north5a |
| Troll Square | high-fantasy | 1 | north5b |
| Troll Stone | high-fantasy | 2 | north5b |
| Troll's | high-fantasy | 2 | north5a |
| Troll's Back | high-fantasy | 2 | north5a |
| Troll's Copper | high-fantasy | 1 | settlement-vocab |
| Troll's Elbow | high-fantasy | 1 | wilds |
| Troll's Glade | high-fantasy | 1 | north5a |
| Troll's Shower | high-fantasy | 1 | places |
| Troll's Waste | high-fantasy | 2 | north5a |
| Twice-Hill | high-fantasy | 1 | bynames |
| Twiceborn | high-fantasy | 1 | bynames |
| Twin Hunter | high-fantasy | 1 | north5a |
| Twin Hunter Clearing | high-fantasy | 1 | north5a |
| Twin Hunter Headland | high-fantasy | 1 | north5a |
| Twin Hunter Hill | high-fantasy | 1 | north5a |
| Twin Hunter Lake | high-fantasy | 1 | north5a |
| Twin Hunter Lands | high-fantasy | 1 | north5a |
| Twin Hunter Marsh | high-fantasy | 1 | north5a |
| Twin Hunter Pasture | high-fantasy | 1 | north5a |
| Twin Hunter Path | high-fantasy | 1 | north5a |
| Twin Hunter Reef | high-fantasy | 1 | north5a |
| Twin Hunter Ridge | high-fantasy | 1 | north5a |
| Twin Hunter Road | high-fantasy | 1 | north5a |
| Twin Hunter Track | high-fantasy | 1 | north5a |
| Twin Hunter's | high-fantasy | 2 | north5a |
| Underworld | high-fantasy | 3 | north5a |
| Underworld Bank | high-fantasy | 1 | north5a |
| Underworld Canoe | high-fantasy | 1 | north5a |
| Underworld Domain | high-fantasy | 1 | north5a |
| Underworld Dune | high-fantasy | 1 | north5a |
| Underworld Enclosure | high-fantasy | 1 | north5a |
| Underworld Grove | high-fantasy | 1 | north5a |
| Underworld Path | high-fantasy | 1 | north5a |
| Underworld Peak | high-fantasy | 1 | north5a |
| Underworld Plain | high-fantasy | 1 | north5a |
| Underworld Road | high-fantasy | 1 | north5a |
| Underworld Road Halt | high-fantasy | 1 | north5b |
| Underworld Shrine | high-fantasy | 1 | north5a |
| Underworld Stone | high-fantasy | 1 | north5a |
| Underworld Strait | high-fantasy | 1 | north5a |
| Underworld Stream | high-fantasy | 1 | north5a |
| Underworld Track | high-fantasy | 1 | north5a |
| Undying | high-fantasy | 5 | bynames, group-names, realms, settlement-vocab |
| Unforgiven | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Unicorn | high-fantasy | 1 | settlement-vocab |
| Unicorn Hair | high-fantasy | 1 | settlement-vocab |
| Unremembered | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Vale of the {hfFolk} | high-fantasy | 1 | places |
| Valhalla Hall | high-fantasy | 1 | north5b |
| Valkyrie | high-fantasy | 1 | north5a |
| Valkyrie Pillar | high-fantasy | 1 | north5b |
| Valkyrie Quarter | high-fantasy | 1 | north5b |
| Valkyrie Tower | high-fantasy | 1 | north5b |
| Valkyrie's | high-fantasy | 2 | north5a |
| Valkyrie's Hall | high-fantasy | 1 | north5a |
| Valkyrie's Path | high-fantasy | 1 | north5a |
| Valkyrie's Road | high-fantasy | 1 | north5a |
| Valley of the Elves | high-fantasy | 3 | north5a |
| Vanishing Lake | high-fantasy | 1 | north5a |
| Vermilion Bird Inn | high-fantasy | 1 | north5b |
| Vermilion Bird Shrine | high-fantasy | 1 | north5b |
| Vermilion Bird Statue | high-fantasy | 1 | north5b |
| Voice of the {hfFolk} | high-fantasy | 1 | bynames |
| Voice of the Silent Sea | high-fantasy | 1 | bynames |
| Walking Dead | high-fantasy, contemporary-fantasy | 2 | north5a |
| Walking Dead Lane | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wand | high-fantasy | 5 | bynames, group-names, realms, settlement-vocab |
| Wand-Wright | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Wand-Wrights | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Wandering | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Wandering Bards | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| War Band Hills | high-fantasy | 1 | north5a |
| War of the {hfMark} | high-fantasy | 1 | event-names |
| Warded | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Warden of the {hfFolk} | high-fantasy | 2 | bynames |
| Warden of the Black Gibbet | high-fantasy | 1 | bynames |
| Warden of the Last Gate | high-fantasy | 1 | bynames |
| Warden of the Lucky Teapot | high-fantasy | 1 | bynames |
| Warden of the Moving Door | high-fantasy | 1 | bynames |
| Wardstone | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Warrior's Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Warriors' | high-fantasy | 1 | north5a |
| Washerwoman Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Water Bull's Muir | high-fantasy | 1 | north5a |
| Water Dog Field | high-fantasy | 1 | north5a |
| Water Dog Knoll | high-fantasy | 1 | north5a |
| Water Dog Marsh | high-fantasy | 1 | north5a |
| Water Dog Rest | high-fantasy | 1 | north5b |
| Water Dog Statue | high-fantasy | 1 | north5b |
| Water Dog Water | high-fantasy | 1 | north5a |
| Water Dog Way | high-fantasy | 1 | north5b |
| Water Dog Well | high-fantasy | 1 | north5a |
| Water Fairy Crag | high-fantasy | 1 | north5a |
| Water Fairy Field | high-fantasy | 1 | north5a |
| Water Fairy Moor | high-fantasy | 1 | north5a |
| Water Fairy Territory | high-fantasy | 1 | north5a |
| Water Fairy Water | high-fantasy | 1 | north5a |
| Water Goblin Gate | high-fantasy | 1 | north5b |
| Water Goddess | high-fantasy | 1 | north5a |
| Water Goddess's Fall | high-fantasy | 1 | north5a |
| Water Goddess's Spring | high-fantasy | 1 | north5a |
| Water Horse | high-fantasy | 3 | north5a |
| Water Horse Channel | high-fantasy | 1 | north5a |
| Water Horse Inlet | high-fantasy | 1 | north5a |
| Water Horse Pillar | high-fantasy | 1 | north5b |
| Water Horse Quarter | high-fantasy | 1 | north5b |
| Water Horse Rest | high-fantasy | 1 | north5b |
| Water Horse Rock | high-fantasy | 1 | north5a |
| Water Horse Tower | high-fantasy | 1 | north5b |
| Water Horse Way | high-fantasy | 1 | north5a |
| Water Jaguar | high-fantasy | 1 | north5a |
| Water Lily Maiden | high-fantasy | 1 | north5a |
| Water Maiden | high-fantasy | 2 | north5a |
| Water Maiden's | high-fantasy | 1 | north5a |
| Water Maiden's Bank | high-fantasy | 1 | north5a |
| Water Maiden's Bay | high-fantasy | 1 | north5a |
| Water Maiden's Channel | high-fantasy | 1 | north5a |
| Water Maiden's Headland | high-fantasy | 1 | north5a |
| Water Maiden's Marsh | high-fantasy | 1 | north5a |
| Water Maiden's Spring | high-fantasy | 1 | north5a |
| Water Maiden's Stream | high-fantasy | 1 | north5a |
| Water Man Pillar | high-fantasy | 1 | north5b |
| Water Man Quarter | high-fantasy | 1 | north5b |
| Water Man Tower | high-fantasy | 1 | north5b |
| Water Monster Acre | high-fantasy | 1 | north5a |
| Water Monster Hall | high-fantasy | 1 | north5b |
| Water Monster Lane | high-fantasy | 1 | north5b |
| Water Monster Plain | high-fantasy | 1 | north5a |
| Water Monster Tavern | high-fantasy | 1 | north5b |
| Water Mother | high-fantasy | 2 | north5a |
| Water Mother Heath | high-fantasy | 1 | north5a |
| Water Mother Hill | high-fantasy | 1 | north5a |
| Water Mother Lake | high-fantasy | 1 | north5a |
| Water Mother Pool | high-fantasy | 1 | north5a |
| Water Mother Range | high-fantasy | 1 | north5a |
| Water Mother Ridge | high-fantasy | 1 | north5a |
| Water Mother Spring | high-fantasy | 1 | north5a |
| Water Mother Statue | high-fantasy | 1 | north5b |
| Water Mother's | high-fantasy | 1 | north5a |
| Water Mother's Marsh | high-fantasy | 1 | north5a |
| Water Mother's Shrine | high-fantasy | 1 | north5b |
| Water Nymph | high-fantasy | 1 | north5a |
| Water Nymph's | high-fantasy | 2 | north5a |
| Water Nymph's Field | high-fantasy | 1 | north5a |
| Water Nymph's Fountain | high-fantasy | 1 | north5a |
| Water Nymph's Grove | high-fantasy | 1 | north5a |
| Water Nymph's Marsh | high-fantasy | 1 | north5a |
| Water Nymph's Stream | high-fantasy | 1 | north5a |
| Water Nymph's Vale | high-fantasy | 1 | north5a |
| Water Palace | high-fantasy | 1 | north5b |
| Water Python Copse | high-fantasy | 1 | north5a |
| Water Python Path | high-fantasy | 1 | north5a |
| Water Python Sands | high-fantasy | 1 | north5a |
| Water Python Statue | high-fantasy | 1 | north5b |
| Water Python Tower | high-fantasy | 1 | north5b |
| Water Spirit | high-fantasy | 5 | north5a |
| Water Spirit Spring | high-fantasy | 1 | north5a |
| Water Spirit Stream | high-fantasy | 1 | north5a |
| Water Spirit Tavern | high-fantasy | 1 | north5b |
| Water Spirit's | high-fantasy | 2 | north5a |
| Water Spirit's Fen | high-fantasy | 1 | north5a |
| Water Spirit's Fountain | high-fantasy | 1 | north5a |
| Water Spirit's Marsh | high-fantasy | 1 | north5a |
| Water Spirit's Swamp | high-fantasy | 1 | north5a |
| Water Sprite | high-fantasy | 4 | north5a |
| Water Sprite's Inlet | high-fantasy | 1 | north5a |
| Water Sprite's Marsh | high-fantasy | 1 | north5a |
| Water Sprite's Strand | high-fantasy | 1 | north5a |
| Water Wight | high-fantasy, contemporary-fantasy | 1 | north5a |
| Water Witch's Pool | high-fantasy, contemporary-fantasy | 1 | north5a |
| Water Wolf Path | high-fantasy | 1 | north5a |
| Water Wolf Tower | high-fantasy | 1 | north5b |
| Wave Giant | high-fantasy | 1 | north5a |
| Wave Maiden | high-fantasy | 1 | north5a |
| Waving Giant Head | high-fantasy | 1 | waters |
| Weeping Woman | high-fantasy, contemporary-fantasy | 2 | north5a |
| Weeping Woman Copse | high-fantasy, contemporary-fantasy | 1 | north5a |
| Weeping Woman Flat | high-fantasy, contemporary-fantasy | 1 | north5a |
| Weeping Woman Statue | high-fantasy, contemporary-fantasy | 1 | north5b |
| Weeping Woman Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Weeping Woman's | high-fantasy, contemporary-fantasy | 2 | north5a |
| Well of the Fair Folk | high-fantasy | 2 | north5a |
| Well of the Piskies | high-fantasy | 1 | north5a |
| Well of the Seven Heads | high-fantasy | 1 | north5a |
| Well of the Water Sprites | high-fantasy | 1 | north5a |
| Well of Wisdom | high-fantasy | 3 | north5a |
| Werewolf | high-fantasy, contemporary-fantasy | 3 | north5a |
| Werewolf Bay | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Gate | high-fantasy, contemporary-fantasy | 2 | north5b |
| Werewolf Lea | high-fantasy, contemporary-fantasy | 3 | north5a |
| Werewolf Lodge | high-fantasy, contemporary-fantasy | 1 | north5b |
| Werewolf Lordship | high-fantasy, contemporary-fantasy | 2 | north5a |
| Werewolf Meadow | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Werewolf Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Spring | high-fantasy, contemporary-fantasy | 1 | north5a |
| Werewolf Walk | high-fantasy, contemporary-fantasy | 1 | north5b |
| Whispering | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Whispering Stone | high-fantasy | 3 | north5b |
| Whisperwater | high-fantasy | 1 | places |
| White Lady | high-fantasy, contemporary-fantasy | 2 | north5a |
| White Lady's Grove | high-fantasy, contemporary-fantasy | 2 | north5a |
| White Lady's Stream | high-fantasy, contemporary-fantasy | 2 | north5a |
| Wight's | high-fantasy, contemporary-fantasy | 4 | north5a |
| Wight's Bank | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Barrow | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Bay | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Brook | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Cross | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Farm | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Fen | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Memorial | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Moor | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Road | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Shrine | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wight's Well | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wight's Wood | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wild Hunt | high-fantasy | 5 | north5a |
| Wild Hunt Forest | high-fantasy | 1 | north5a |
| Wild Hunt Tavern | high-fantasy | 3 | north5b |
| Wild Hunt's | high-fantasy | 4 | north5a |
| Wild Hunt's Road | high-fantasy | 1 | north5a |
| Wild Man | high-fantasy | 4 | north5a |
| Wild Man Hall | high-fantasy | 1 | north5b |
| Wild Man Inn | high-fantasy | 1 | north5b |
| Wild Man Lane | high-fantasy | 1 | north5b |
| Wild Man Shrine | high-fantasy | 1 | north5b |
| Wild Man Statue | high-fantasy | 1 | north5b |
| Wild Man Tavern | high-fantasy | 1 | north5b |
| Wild Man's Grove | high-fantasy | 3 | north5a |
| Will-o'-the-Wisp | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Fen | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Inn | high-fantasy | 1 | north5b |
| Will-o'-the-Wisp Marsh | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Mire | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Moor | high-fantasy | 1 | north5a |
| Will-o'-the-Wisp Shrine | high-fantasy | 1 | north5b |
| Will-o'-the-Wisp Statue | high-fantasy | 1 | north5b |
| Wind | high-fantasy | 1 | north5a |
| Wind Horse | high-fantasy | 1 | north5a |
| Wind Horse Camp | high-fantasy | 1 | north5b |
| Wind Horse Copse | high-fantasy | 1 | north5a |
| Wind Horse Desert | high-fantasy | 1 | north5a |
| Wind Horse Lake | high-fantasy | 1 | north5a |
| Wind Horse Palace | high-fantasy | 1 | north5b |
| Wind Horse Path | high-fantasy | 1 | north5a |
| Wind Horse Peak | high-fantasy | 1 | north5a |
| Wind Horse Pole | high-fantasy | 1 | north5b |
| Wind Horse Tower | high-fantasy | 1 | north5b |
| Wind Horse Waste | high-fantasy | 1 | north5a |
| Wind Spirit Inn | high-fantasy | 1 | north5b |
| Wind Spirit Shrine | high-fantasy | 1 | north5b |
| Wind Spirit Statue | high-fantasy | 1 | north5b |
| Winged | high-fantasy | 6 | north5a |
| Winged Horse | high-fantasy | 2 | north5a |
| Winged Horse Crag | high-fantasy | 1 | north5a |
| Winged Horse Flat | high-fantasy | 1 | north5a |
| Winged Horse Grove | high-fantasy | 1 | north5a |
| Winged Horse Heath | high-fantasy | 1 | north5a |
| Winged Horse Hill | high-fantasy | 1 | north5a |
| Winged Horse Lake | high-fantasy | 1 | north5a |
| Winged Horse Lea | high-fantasy | 1 | north5a |
| Winged Horse Marsh | high-fantasy | 1 | north5a |
| Winged Horse Meadow | high-fantasy | 1 | north5a |
| Winged Horse Path | high-fantasy | 1 | north5a |
| Winged Horse Walk | high-fantasy | 1 | north5b |
| Winged Horse Waste | high-fantasy | 1 | north5a |
| Winged Serpent Hall | high-fantasy | 2 | north5b |
| Winged Serpent Lane | high-fantasy | 2 | north5b |
| Winged Serpent Tavern | high-fantasy | 2 | north5b |
| Wishing-Stone | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Witch | high-fantasy, contemporary-fantasy | 3 | north5a, settlement-vocab |
| Witch Month / Dragon Month / Fair Folk Month | high-fantasy, contemporary-fantasy | 1 | time-sky |
| Witch Path | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch Penny | high-fantasy, contemporary-fantasy | 1 | settlement-vocab |
| Witch Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Witch Way | high-fantasy, contemporary-fantasy | 1 | route-names |
| Witch's | high-fantasy, contemporary-fantasy | 4 | north5a |
| Witch's Alley | high-fantasy, contemporary-fantasy | 2 | north5b |
| Witch's Chapel | high-fantasy, contemporary-fantasy | 2 | north5b |
| Witch's Fountain | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Grove | high-fantasy, contemporary-fantasy | 2 | north5a |
| Witch's Inn | high-fantasy, contemporary-fantasy | 1 | north5b |
| Witch's Marsh | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Ring | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Stone | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Stream | high-fantasy, contemporary-fantasy | 1 | north5a |
| Witch's Tavern | high-fantasy, contemporary-fantasy | 1 | north5b |
| Witch's Tower | high-fantasy, contemporary-fantasy | 1 | north5b |
| Wizard | high-fantasy | 2 | settlement-vocab |
| Wizard's Penny | high-fantasy | 1 | settlement-vocab |
| Wizard's Wobble Lane | high-fantasy | 1 | street-names |
| Wizard's Wobble Ridge | high-fantasy | 1 | places |
| Wolf Mother | high-fantasy | 1 | north5a |
| Wolf Mother's | high-fantasy | 1 | north5a |
| Wood Spirit | high-fantasy | 1 | north5a |
| Wood Spirit's | high-fantasy | 1 | north5a |
| Wood Sprite Path | high-fantasy | 1 | north5a |
| Wood Sprite Tower | high-fantasy | 1 | north5b |
| Wood Wife Pillar | high-fantasy | 1 | north5b |
| Wood Wife Quarter | high-fantasy | 1 | north5b |
| Wood Wife Tower | high-fantasy | 1 | north5b |
| Wood-Chopper Supreme | high-fantasy | 1 | named-things |
| Wraithwater Shoals | high-fantasy | 1 | waters |
| Wreck Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wrecker Wyrm Point | high-fantasy | 1 | waters |
| Wrecker's Ghost | high-fantasy, contemporary-fantasy | 1 | north5a |
| Wreckwyrm Bay | high-fantasy | 1 | waters |
| Wyrm | high-fantasy | 5 | north5a, settlement-vocab |
| Wyrm Channel | high-fantasy | 1 | north5a |
| Wyrm Down | high-fantasy | 1 | north5a |
| Wyrm Falls | high-fantasy | 1 | north5a |
| Wyrm Hill | high-fantasy | 1 | north5a |
| Wyrm Isle | high-fantasy | 2 | north5a |
| Wyrm Kingdom | high-fantasy | 1 | north5a |
| Wyrm Ridge | high-fantasy | 1 | north5a |
| Wyrm Strait | high-fantasy | 1 | north5a |
| Wyrm Tithe | high-fantasy | 1 | money-names |
| Wyrm Tower | high-fantasy | 1 | north5b |
| Wyrm-Bane | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Wyrm-Biter | high-fantasy | 1 | named-things |
| Wyrm-Cult | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Wyrm-Feather Bow | high-fantasy | 1 | named-things |
| Wyrm-Salted Acre | high-fantasy | 1 | places |
| Wyrm-Scarred | high-fantasy | 4 | bynames, group-names, realms, settlement-vocab |
| Wyrm-Scarred Gatehouse | high-fantasy | 1 | building-names |
| Wyrm-Scorched Way | high-fantasy | 1 | route-names |
| Wyrm-Sleep Rock | high-fantasy | 1 | waters |
| Wyrm's | high-fantasy | 2 | north5a |
| Wyrmblood Beck | high-fantasy | 1 | places |
| Wyrmblood Stream | high-fantasy | 1 | places |
| Wyrmbone Ridge | high-fantasy | 1 | places |
| Wyvern | high-fantasy | 2 | settlement-vocab |
| Wyvern Pillar | high-fantasy | 1 | north5b |
| Wyvern Quarter | high-fantasy | 1 | north5b |
| Wyvern Tower | high-fantasy | 1 | north5b |
| Yaksha | high-fantasy | 1 | north5a |
| Yaksha Clearing | high-fantasy | 1 | north5a |
| Yaksha Headland | high-fantasy | 1 | north5a |
| Yaksha Hill | high-fantasy | 1 | north5a |
| Yaksha Lake | high-fantasy | 1 | north5a |
| Yaksha Lands | high-fantasy | 1 | north5a |
| Yaksha Marsh | high-fantasy | 1 | north5a |
| Yaksha Pasture | high-fantasy | 1 | north5a |
| Yaksha Path | high-fantasy | 1 | north5a |
| Yaksha Pillar | high-fantasy | 1 | north5b |
| Yaksha Reef | high-fantasy | 1 | north5a |
| Yaksha Ridge | high-fantasy | 1 | north5a |
| Yaksha Road | high-fantasy | 1 | north5a |
| Yaksha Rock | high-fantasy | 1 | north5a |
| Yaksha Square | high-fantasy | 1 | north5b |
| Yaksha Track | high-fantasy | 1 | north5a |
| Yaksha's | high-fantasy | 2 | north5a |
| Yaksha's Rest | high-fantasy | 1 | north5b |
| Zar | high-fantasy | 1 | north5a |
| Zar Desert | high-fantasy | 1 | north5a |
| Zar Falls | high-fantasy | 1 | north5a |
| Zar Farm | high-fantasy | 1 | north5a |
| Zar Forest | high-fantasy | 1 | north5a |
| Zar Grove | high-fantasy | 1 | north5a |
| Zar Island | high-fantasy | 1 | north5a |
| Zar Kingdom | high-fantasy | 1 | north5a |
| Zar Lands | high-fantasy | 1 | north5a |
| Zar Pasture | high-fantasy | 1 | north5a |
| Zar Pen | high-fantasy | 1 | north5a |
| Zar Pillar | high-fantasy | 1 | north5b |
| Zar Quarter | high-fantasy | 1 | north5b |
| Zar Range | high-fantasy | 1 | north5a |
| Zar Ridge | high-fantasy | 1 | north5a |
| Zar Rock | high-fantasy | 1 | north5a |
| Zar Spirit | high-fantasy | 1 | north5a |
| Zar Spring | high-fantasy | 1 | north5a |
| Zar Square | high-fantasy | 1 | north5b |
| Zar Stone | high-fantasy | 3 | north5a, north5b |
| Zar Valley | high-fantasy | 2 | north5a |
| Zar's | high-fantasy | 2 | north5a |
| Zar's Hill | high-fantasy | 2 | north5a |
| Zar's House | high-fantasy | 1 | north5b |
| Zar's Isle | high-fantasy | 1 | north5a |
| Zar's Tavern | high-fantasy | 1 | north5b |
