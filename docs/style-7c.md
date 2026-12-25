# Style tables, batch 7c: steampunk

The brief is `docs/style-tables-brief.md` (§5, §6.3, §7). The words and shapes are in `scripts/style7c/`; every script is idempotent, and its header says how to run it.

## Where steampunk is

- **The steam age, with the fantastic switch on,** is steampunk in the modules that choose an era. With the switch off it stays the realistic steam age, which nothing here changes.
- **Groups and bynames** choose a genre, not an era, and had no steam age. They have a new genre, steampunk, which also reads the realistic modern words, less the present-day ones.
- **Realms** had no steam age (§6.3). It has one now, in both worlds: empires and their colonies, republics, federations and chartered companies. The Concert and the Convention are invented forms, and only steampunk draws them.
- **Vessels** choose a style in their own sentence. Three new ones, **smog and iron** (grim), **contraption** (light) and **galvanic** (strange), complete steampunk's tones.
- **Not offered:** stars and space, hyperspace charts (steampunk doesn't reach their eras) and supernatural courts (fantasy worlds only). Peoples and tongues has no fantasy switch, so it reads the same in both worlds.
- **Polynesian and Andean** stay closed: they never take the genre, and the fantastic switch does nothing for them.

## What a steampunk name draws

- **Shares.** Six names in ten take the style's route and four the culture's own, in the town modules too (`styleLayer.share.fullShare`).
- **Shared words.** `stAdj`, `stOwner`, `stFolk` and `stMark`, each with four tones: grand, grim, light and strange.
- **Every tone.** Each main kind has patterns, and eight whole names, two in each tone.
- **Cultures.** Further patterns carry the culture's own people, beasts, crops, trees, towns or gods. They weigh more in the modules with few patterns of their own: roads, sacred places, streets, buildings, monuments, gods, calendars and the sky.

## Fiction (§5.4)

28 names from steampunk fiction were added to the fiction section of `real-places.json`. "Amestris" was left out, because it is also a real Persian name that the Persian lists use.

## Known and recorded

The brief asks that a style and realistic share at most 30% of a culture's names, and that two cultures in one style share at most 40%. 9 modules share more than 30% with the realistic steam age (epithets, bookNames, eventNames, treasureNames, moneyNames, monumentNames, powerFactions, familyNames, tradeGuilds), because four names in ten come from the culture's own route, which both worlds have, and the kinds outside a module's main three have no steampunk names of their own. 167 pairs of cultures are over 40%, against 729 in space opera for the same modules; nearly all are in calendarNames, skyNames, deityNames, desertNames. `tests/fixtures/style7c-limits.json` records each module's figures at seeds 1 to 10, and `tests/style7cWorldsA.test.ts` and `tests/style7cWorldsB.test.ts` fail if any of them grows. `npm run check styles -- --worlds steam` prints the pairs.

| Module | Shared with the realistic steam age | Pairs over 40% |
|---|---|---|
| adventureCompanies | 20% | 1 |
| armsNames | 28% | 0 |
| bookNames | 53% | 0 |
| buildingNames | 3% | 0 |
| calendarNames | 30% | 45 |
| coastsIslands | 6% | 0 |
| deityNames | 15% | 36 |
| desertNames | 18% | 21 |
| epithets | 56% | 0 |
| eventNames | 53% | 14 |
| familyNames | 34% | 0 |
| farmland | 5% | 0 |
| forestNames | 9% | 0 |
| grasslandNames | 13% | 0 |
| hillsValleys | 5% | 0 |
| innNames | 2% | 0 |
| lands | 7% | 0 |
| martialOrders | 25% | 0 |
| moneyNames | 39% | 1 |
| monumentNames | 38% | 0 |
| moorNames | 7% | 1 |
| mountainNames | 8% | 0 |
| mysticOrders | 23% | 0 |
| peoplesTongues | 100% | 0 |
| powerFactions | 37% | 0 |
| realms | 5% | 0 |
| riversInland | 13% | 0 |
| routeNames | 12% | 0 |
| sacredPlaces | 4% | 7 |
| seaCharts | 7% | 0 |
| seasLakes | 10% | 0 |
| skyNames | 30% | 39 |
| streetNames | 2% | 1 |
| titles | 11% | 0 |
| tradeGuilds | 34% | 0 |
| treasureNames | 50% | 0 |
| underworldGroups | 25% | 0 |
| wetlandNames | 9% | 1 |
