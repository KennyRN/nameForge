Clear the last faults from the 6d rounds in nameForge before brief 7. Then commit and sync. `CLAUDE.md` applies throughout; read only the files named here.

Supplied with this prompt: nothing new. Record the decisions below as a dated §16 amendment (27 November 2026) to `docs/second-tier-tables-brief.md`.

## 1. Sacred places use each culture's own fills and saints

At seed 3, Greek sacred places borrow English towns and saints: "Temple Rock of Stonemere", "Standing Stone of Elmgate", "Altar of Ashwater", "Healing Spring of Saint Aldric", "Healing Spring of Saint Mildred". The saint test checks only the five 6d cultures.

- **Own fills.** Every culture's sacred places draw place fills only from its own settlement names, as the other modules already do.
- **Own saints.** Every culture draws saints only from its own list and only in its Christian eras.
- **Every culture in the tests.** Extend `tests/saints.test.ts` and the own-fill guard to every culture and every era the module offers.
- **Stone circles where they belong.** "Standing Stone" and "Stone Circle" follow the same rule: only cultures with standing stones draw them.

## 2. Polynesian and Andean realms

The sensitive gates are closed, but Polynesian realms still use sacred wording: "Province of the Marae of Sāmiuela", "Colony of Broad Sacred Ground", "Principality of Long Sacred Ground". Remove sacred words (marae, sacred ground, holy, temple and the like) from both cultures' realm, land and group lists. Then sweep every module for them in those two cultures, and add the sweep to the sensitive-gate test.

## 3. Name faults the sweep doesn't yet catch

Seeds 1–3, every module, `people: real`:

| Fault | Count | Examples |
|---|---|---|
| Unfinished possessive | 17 | "Shrine of the Hermit's", "Chapel of the Chief's", "Hermitage of the Druids'" |
| A phrase name inside another name | 9 | "Stone of Near the Woods", "Watcher of Under the Tamarind Tree", "Street to Near the Springs", "Shrine Steps to Below the Castle" |
| A plural possessive followed by a singular one | 14 | "Pilgrims' Saint's Way", "Drovers' Satrap's Causeway", "Chandlers' Chief's Quarter" |
| Missing article or stacked words | – | "Holy Enclosure of Baths", "Free Peasant Golden Lookout's Standing Stone" |

- **The rule for the plural-then-singular case.** A name may have an owner in front of a plural possessive name ("Elvira's Pilgrims' Lodge"), but not a plural possessive in front of a singular one.
- **Fix the shapes.** Repair only the faulty names; no other name may move.
- **Add each to the sweep and to a test.** Add each fault as a pattern in `scripts/checks/sweep.ts` and as a test.

## 4. Left over from the tools prompt

- **Colonial realm names.** Fix the bug that has kept them from ever being offered, so they appear only for colonial cultures in their colonial eras. List the six recorded entries that change.
- **Deity-like titles owning places.** Titles such as "the Bronze Mother" or "the Father of the Hearth" after "of" in a place name break the place-or-person rule, just as "They Who" did. Treat them the same way, and add a sweep pattern for a deity-like title after "of" in place names.

## Report

Keep it short. Include:

- **Sync:** the final hash and the full suite result on it.
- **Counts:** each fault's count before and after, and the baseline diff counts by fixture and culture.
- **Sacred places:** ten names, seed 3, for Greek, Japanese, Welsh and Polynesian.
- **Polynesian realms:** ten names, seed 3.
- **Colonial realms:** the six changed entries.
- **Sweep:** its output on the final commit.
- **Judgement calls:** anywhere you had to make one.
