# Style tables, batch 7b: space opera and science fiction

The brief is `docs/style-tables-brief.md` (§5.2, §5.3, §5.4, §6.2, §6.2a, §7). The words and shapes are in `scripts/style7b/`; every script is idempotent, and its header says how to run it.

## What a future world draws

The near future and the interstellar era have two worlds. The fantastic one is **space opera**. The plain one is **science fiction**, which the data tags `realistic`. Each is now a style layer of its own, as high fantasy is, and neither draws the other's words. No other plain world has a layer, so nothing before the near future changes, apart from the craft and arms names below.

- **Shares.** A name takes the style's route six times in ten, and the culture's four. The town modules' share of three in ten is high fantasy's only (`styleLayer.share.fullShare`).
- **Shared words.** Space opera has `soAdj`, `soOwner`, `soFolk` and `soMark`; science fiction has the same four under `sf`, with `sfCode` for survey codes and asset tags.
- **Every tone.** Each main kind has patterns, and eight whole names, two in each of the four tones.
- **Cultures.** About half the patterns carry the culture's own people, beasts, crops or founders, so that two cultures in one world do not read alike. `{town}` is mostly a star in the future, which no culture owns, so routes and arms use people instead.
- **Arms.** Two future arms in three are guns, so guns, cannon, knives and armour have future names as well as the brief's three main kinds.
- **Old saves.** A saved sentence set to a future era with the fantastic switch left on now gives space opera.

## The three future modules

Stars and space, hyperspace charts and spacecraft had no words of any culture's own. `scripts/style7b/content-cultures.mjs` gives 40 cultures 15 or 16 words and four sets of frames each (`src/data/north7b.json`). The target is 12 words and four shapes (`targets.future` in `lens.json`).

## Craft and arms names (§6.2)

A name made only of the lists every culture draws (Endeavour, The Hawk, Beast-Bane) is now given by two cultures, chosen by the name itself. A culture that has the word in a list of its own comes first, and General keeps them all. A culture whose tradition leans on a family of arms names keeps the whole family: Norse deeds and kennings, for example, and Arabic by-names.

This changes ships, aircraft, land vehicles, spacecraft and arms in every era. Share of names given by more than two cultures at one seed, seeds 1 to 3:

| Module | Before | After |
|---|---|---|
| Ships | 28% | 12% |
| Aircraft | 34% | 13% |
| Land vehicles | 31% | 10% |
| Spacecraft | 38% | 16% |
| Arms | 26% | 10% |

Two new vessel styles, **star feud** (grim) and **star rogue** (light), complete space opera's tones. A vessel's style is chosen in its own sentence, so the vessel modules read the same in both future worlds until one is picked.

## Peoples, tribes and courts (§6.2a)

- **Peoples and tongues** draw only space opera's fantastic words in a future era, so there is no Dragon Tongue among the stars. The module has no fantasy switch yet; the owner has put that in a later brief.
- **Tribal names** have no era and no style to sort by, and stay as they are (owner, 3 December 2026).
- **Supernatural courts** are offered in fantasy worlds only, and are marked not offered in space opera.

## Fiction (§5.4)

139 names were added to the fiction section of `real-places.json`, and `tests/fictionNames.test.ts` checks every new name against it.

## Known and recorded

The brief asks that the two worlds share at most 25% of a culture's names, and that two cultures in one world share at most 40%. Many modules do not meet that. Four names in ten come from the culture's own route, which both worlds have, and the kinds outside a module's main three have no future names yet. `tests/fixtures/style7b-limits.json` records each module's figures at seeds 1 to 10, and `tests/style7bWorldsA.test.ts` and `tests/style7bWorldsB.test.ts` fail if any of them grows. `npm run check styles` prints the pairs.

| Module | Both worlds share | Pairs over 40%: space opera | Pairs over 40%: science fiction |
|---|---|---|---|
| adventureCompanies | 29% | 1 | 1 |
| aircraft | 100% | 0 | 0 |
| armsNames | 24% | 0 | 1 |
| bookNames | 46% | 0 | 0 |
| buildingNames | 13% | 95 | 37 |
| calendarNames | 33% | 56 | 51 |
| coastsIslands | 33% | 2 | 5 |
| deityNames | 31% | 30 | 16 |
| desertNames | 25% | 36 | 38 |
| epithets | 69% | 0 | 0 |
| eventNames | 64% | 14 | 10 |
| familyNames | 50% | 0 | 0 |
| farmland | 30% | 2 | 2 |
| forestNames | 25% | 1 | 4 |
| grasslandNames | 25% | 1 | 2 |
| hillsValleys | 31% | 1 | 3 |
| innNames | 21% | 1 | 0 |
| landVehicles | 100% | 0 | 0 |
| lands | 3% | 1 | 0 |
| martialOrders | 52% | 0 | 0 |
| moneyNames | 51% | 1 | 1 |
| monumentNames | 14% | 0 | 2 |
| moorNames | 21% | 2 | 2 |
| mountainNames | 23% | 1 | 2 |
| mysticOrders | 49% | 0 | 0 |
| peoplesTongues | 100% | 0 | 0 |
| powerFactions | 63% | 0 | 0 |
| realms | 51% | 14 | 0 |
| riversInland | 40% | 1 | 1 |
| routeNames | 7% | 191 | 198 |
| sacredPlaces | 24% | 15 | 27 |
| seaCharts | 3% | 8 | 0 |
| seasLakes | 41% | 1 | 2 |
| ships | 100% | 0 | 0 |
| skyNames | 35% | 67 | 70 |
| spacecraft | 100% | 0 | 0 |
| starsSpace | 31% | 0 | 0 |
| streetNames | 16% | 186 | 302 |
| supernaturalCourts | 0% | 0 | 0 |
| titles | 28% | 0 | 0 |
| tradeGuilds | 63% | 0 | 0 |
| treasureNames | 46% | 0 | 0 |
| underworldGroups | 46% | 0 | 0 |
| wetlandNames | 23% | 1 | 1 |
