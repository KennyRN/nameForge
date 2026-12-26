# Style tables, batch 7d: contemporary fantasy, dieselpunk, cyberpunk and post-apocalyptic, and newspapers

The brief is `docs/style-tables-brief.md` (§5, §6.5, §7). The words and shapes are in `scripts/style7d/`: one content file for each style, then `install.mjs`, `settings.mjs`, `papers.mjs` and `fiction.mjs`, run in that order and followed by `npm run tables`. Every script is idempotent. This is the last batch in the brief.

## Where the styles are

- **The modern era** has four worlds: realistic, contemporary fantasy, dieselpunk and post-apocalyptic.
- **The near future** has realistic, space opera, cyberpunk and post-apocalyptic, and **the interstellar era** has realistic, space opera and post-apocalyptic.
- **In the sentence,** the world link lists them all. The setting that was on or off now also holds a further world by name, and a saved setting that was on or off reads as it always did. An era that lacks the chosen world reads its own fantastic one.
- **Groups and bynames** choose a genre. The modern genre offers dieselpunk and post-apocalyptic, and the future offers cyberpunk and post-apocalyptic.
- **Vessels** choose a style in their own sentence. Fifteen new ones complete the four tones: four for contemporary fantasy, four for dieselpunk, five for cyberpunk and two for post-apocalyptic.
- **Not offered** (the reasons are in `lens.json`, `styleNotOffered`):
  - Contemporary fantasy, dieselpunk: stars and space, and hyperspace charts, whose eras they don't reach.
  - Cyberpunk: lands and sea charts, which have no future eras; sky lore, because the city lights hide the stars; stars and space; and hyperspace charts.
  - Post-apocalyptic: stars and space, and hyperspace charts.
  - Supernatural courts: contemporary fantasy alone.
- **Polynesian and Andean** stay closed: every one of the four worlds reads there as the realistic one.

## What a name draws

- **Shares.** Six names in ten take the style's route and four the culture's own (17 in 20 for General).
- **Shared words.** Each style has lists of describing words, owners, peoples and marks (`cfAdj`, `dpOwner`, `cpFolk`, `paMark` and so on), in four tones.
- **Whole names.** Each main kind has eight, two in each tone: about 3,600 in all.
- **Modern roads.** Routes also have motor roads and railways of each style, beside the brief's three main kinds: they are seven modern British routes in ten.
- **Cultures.** Further patterns carry the culture's own towns, people, beasts, crops, trees and gods.
- **No culture's own spirits** stand in contemporary fantasy, only witches, ghosts, vampires, werewolves and wizards.

## Newspapers (§6.5)

- Every culture read the same sixteen English words. The English-language cultures (General, the British ones and American) keep them.
- Each other culture has nine or ten of its own, in English sense: the Agora and the Owl in Greece, the Drum Tower in China, the Windmill in the Netherlands. A mix reads its halves' words.
- **"Mercury"** is a paper in the British cultures and American, and in Rome, whose god he is. It is gone from the rest, General included, and the test that excused it now excuses only the British cultures and American.
- High fantasy, space opera, steampunk and the four new styles each add titles of their own.

## Loanwords

Collins could not be reached from this environment, so no new loanword was taken. Words the tables did not already hold use their English sense: Bell Tower for campanile, Alarm Bell for tocsin, Platform for rostrum, Edict for rescript, Guiding Star for lodestar, Talking Tree for palaver tree, Gourd Harp for kora, Spirit Table for séance, Persona for avatar, Dwarf-Pine for bonsai, and Snow-Beast for yeti.

## Fiction (§5.4)

0 names from urban fantasy, dieselpunk, cyberpunk and post-apocalyptic fiction were added to the fiction section of `real-places.json`. "Akira", "Nightside" and "Walking Dead" were left out, because the tables hold them as a real Japanese name, a word for the dark side of a world, and the sense of "draugr".

## Known and recorded

The brief asks that a style and realistic share at most 30% of a culture's names, that two styles on one era share at most 25%, and that two cultures in one style share at most 40%. None of the three is met everywhere, and `tests/fixtures/style7d-limits.json` records each figure as a ceiling that may not rise.

- **Against realistic.** 13 of 38 modules share more than 30% in contemporary fantasy, 13 in dieselpunk, 13 in post-apocalyptic, and 17 of 34 in cyberpunk.
- **Two styles on the modern era** share between 26% and 91%. Four names in ten come from the culture's own route in each world, and those are the same names; in monuments, the kinds outside the main three add more.
- **Two cultures in one style.** 147 pairs are over 40% in contemporary fantasy, 157 in dieselpunk, 145 in post-apocalyptic and 221 in cyberpunk, most of them in the calendar, sky, desert, deity and event names, and in cyberpunk's streets and routes.

In each cell with several figures the order is contemporary fantasy / dieselpunk / post-apocalyptic; for two styles it is dieselpunk with contemporary fantasy / post-apocalyptic with contemporary fantasy / post-apocalyptic with dieselpunk.

| Module | Shared with realistic | Two styles share | Pairs over 40% | Cyberpunk with realistic | Cyberpunk pairs |
|---|---|---|---|---|---|
| adventureCompanies | 20% / 20% / 21% | 27% / 26% / 29% | 1 / 1 / 1 | 22% | 1 |
| armsNames | 44% / 50% / 50% | 41% / 41% / 60% | 0 / 0 / 0 | 23% | 0 |
| bookNames | 38% / 42% / 42% | 37% / 37% / 57% | 0 / 0 / 0 | 38% | 0 |
| buildingNames | 12% / 12% / 12% | 57% / 56% / 60% | 0 / 0 / 0 | 6% | 0 |
| calendarNames | 35% / 32% / 31% | 34% / 34% / 36% | 30 / 41 / 41 | 28% | 44 |
| coastsIslands | 7% / 7% / 7% | 38% / 46% / 38% | 2 / 2 / 1 | 38% | 6 |
| deityNames | 17% / 17% / 17% | 50% / 50% / 51% | 14 / 14 / 14 | 31% | 12 |
| desertNames | 19% / 19% / 19% | 53% / 57% / 52% | 24 / 29 / 24 | 27% | 41 |
| epithets | 62% / 62% / 62% | 67% / 67% / 69% | 0 / 0 / 0 | 58% | 0 |
| eventNames | 46% / 57% / 58% | 55% / 54% / 65% | 14 / 14 / 14 | 61% | 0 |
| familyNames | 43% / 42% / 42% | 47% / 47% / 48% | 0 / 0 / 0 | 47% | 0 |
| farmland | 6% / 6% / 6% | 35% / 45% / 36% | 0 / 1 / 0 | 38% | 3 |
| forestNames | 9% / 9% / 9% | 38% / 47% / 40% | 1 / 1 / 1 | 26% | 2 |
| grasslandNames | 13% / 14% / 14% | 46% / 54% / 48% | 0 / 0 / 0 | 27% | 1 |
| hillsValleys | 6% / 6% / 6% | 36% / 45% / 35% | 2 / 2 / 1 | 37% | 3 |
| innNames | 9% / 9% / 9% | 58% / 56% / 65% | 0 / 0 / 0 | 11% | 0 |
| lands | 7% / 8% / 8% | 35% / 43% / 39% | 0 / 0 / 0 | – | – |
| martialOrders | 33% / 34% / 34% | 41% / 42% / 54% | 0 / 0 / 0 | 36% | 0 |
| moneyNames | 43% / 43% / 46% | 51% / 50% / 50% | 1 / 1 / 1 | 49% | 0 |
| monumentNames | 45% / 56% / 56% | 73% / 73% / 91% | 0 / 0 / 0 | 13% | 0 |
| moorNames | 8% / 8% / 8% | 37% / 43% / 40% | 1 / 2 / 2 | 23% | 2 |
| mountainNames | 8% / 9% / 9% | 39% / 47% / 40% | 0 / 0 / 0 | 23% | 1 |
| mysticOrders | 28% / 29% / 29% | 49% / 49% / 54% | 0 / 0 / 0 | 37% | 0 |
| peoplesTongues | 100% / 100% / 100% | 100% / 100% / 100% | 0 / 0 / 0 | 100% | 0 |
| powerFactions | 39% / 40% / 39% | 59% / 58% / 62% | 0 / 0 / 0 | 46% | 0 |
| realms | 15% / 15% / 15% | 50% / 53% / 48% | 0 / 0 / 0 | 30% | 15 |
| riversInland | 13% / 13% / 13% | 43% / 51% / 44% | 1 / 1 / 1 | 47% | 1 |
| routeNames | 7% / 8% / 8% | 37% / 37% / 47% | 0 / 1 / 1 | 4% | 32 |
| sacredPlaces | 4% / 4% / 4% | 45% / 45% / 46% | 1 / 1 / 1 | 17% | 9 |
| seaCharts | 8% / 8% / 8% | 33% / 43% / 33% | 2 / 2 / 0 | – | – |
| seasLakes | 10% / 12% / 11% | 40% / 50% / 43% | 0 / 0 / 0 | 45% | 2 |
| skyNames | 30% / 28% / 28% | 32% / 32% / 33% | 44 / 41 / 40 | – | – |
| streetNames | 3% / 3% / 3% | 29% / 26% / 33% | 5 / 2 / 1 | 15% | 45 |
| supernaturalCourts | 0% / – / – | – / – / – | 0 / – / – | – | – |
| titles | 11% / 12% / 12% | 29% / 31% / 30% | 0 / 0 / 0 | 25% | 0 |
| tradeGuilds | 47% / 37% / 38% | 38% / 39% / 58% | 0 / 0 / 0 | 42% | 0 |
| treasureNames | 45% / 51% / 51% | 45% / 45% / 64% | 3 / 0 / 0 | 58% | 0 |
| underworldGroups | 35% / 34% / 33% | 46% / 45% / 51% | 0 / 0 / 0 | 32% | 0 |
| wetlandNames | 10% / 10% / 10% | 40% / 49% / 41% | 1 / 1 / 1 | 23% | 1 |
