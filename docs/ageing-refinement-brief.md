# Name ageing and name takeover refinement – brief

**Status:** agreed with Kenny, 14 November 2026. A change to one engine file, with its tests. It can land at any point before the nameForge core brief, which then moves it with everything else.

Name ageing and name takeover share one engine, `src/ageing/engine.ts`. This brief refines that engine so that both modules give better names. Nothing in the modal, the sentences, the pill, the presets or the insert formats changes.

The engine, its new tests and the re-recorded fixture are **supplied, finished and tested**. This brief says what changed and why, so the code can be maintained; the work for the coding agent is small (§13).

---

## 0. Decisions

| Topic | Decision |
|---|---|
| Scope | `src/ageing/engine.ts` only. Its public functions keep their names and signatures; two take an optional extra argument (§2.4) |
| Wear | Aged names get shorter with depth, as real ones do (Londinium → London). Agreed |
| First sounds | A word keeps its first sound unless the target has no word that starts that way. Agreed, knowing it rules out leaps like Eboracum → York |
| Old seeds | The same seed gives different names from before. The ageing regression fixture is re-recorded once (§12); history seeds do not reproduce old output. Agreed |
| Nothing found | A light ageing into a very different pack now gives its nearest forms with a notice, instead of nothing (§11) |
| Takeover | Same engine, same refinements, plus limits on endings and growth (§6.2, §9.4) |
| Parked | §14 |

### 0.1 Why

Measured on eight packs of 118 to 233 names (30 sources × 3 depths × 3 seeds for ageing; 400 adoptions for takeover), old engine against new:

| Measure | Old | New |
|---|---|---|
| Ageing: first letter kept | 73% | 87% |
| Ageing: a word of the result is one of the pack's own names | 6% | 0% |
| Ageing: trail loops or moves back towards the source | 22% | 0% |
| Ageing: multi-word name with a word lost | 14% | 0% |
| Ageing: result holds a cluster the target never uses | 23% | 11% |
| Ageing: length against the source, lightly / well / deeply aged | 1.05 / 1.06 / 1.07 | 1.02 / 0.95 / 0.87 |
| Takeover: first letter kept | 70% | 88% |
| Takeover: result holds a cluster the target never uses | 18% | 7% |
| Takeover: name grew by four letters or more | 3% | 0% |
| Takeover: adoption failed (the batch redraws) | 14 of 400 | 16 of 400 |
| Small packs (30 to 51 names): ageing runs with no result | 5 of 360 | 0 of 360 |
| Small packs: adoption failed | 8 of 240 | 10 of 240 |

The first letters that still change are repairs: starts the target cannot say (J in a pack with no J, *Tl-*, *Kr-*).

One thing gets weaker on purpose: **lightly aged** is now a lighter touch. One era makes one or two natural changes and no longer grafts a whole ending on, so its results sit closer to the source and sound less like the target than before.

---

## 1. Supplied files

| File | Goes to | Contents |
|---|---|---|
| `engine.ts` | `src/ageing/engine.ts` (replaces it) | The refined engine. No Obsidian imports |
| `ageingRefinement.test.ts` | `tests/ageingRefinement.test.ts` (new) | 15 tests of this brief |
| `ageingRegression.test.ts` | `tests/ageingRegression.test.ts` (replaces it) | Comment and test name only |
| `ageing-regression.json` | `tests/fixtures/ageing-regression.json` (replaces it) | Re-recorded with the supplied engine |

They were tested against the repo at commit `0e28dd0`.

**Do not rewrite or restyle the engine.** If something in it must change, make the smallest change and list it in the summary. If a supplied test fails under `npm test`, or the fixture does not match, stop and tell me: don't edit the test, the fixture or the engine to make it pass.

`tests/ageing.test.ts`, `tests/takeover.test.ts` and `tests/recipeTakeover.test.ts` are unchanged and still pass.

In the engine's comments, "Refinement §n" points at the sections below.

---

## 2. Distance

Recognisability is still 1 − (weighted distance ÷ letters of the longer form). The distance changed.

### 2.1 Sound units

Distance is measured over sound units, not letters: single vowel letters and the consonant units the engine already had (*th*, *ch*, *sh*, *ph*, *qu* and the rest). *th* → *t* is one step between two sounds, not a letter lost.

### 2.2 Related consonants

The five broad consonant classes are gone. They let L pass into T, N, R, S or Z at 0.4, which is how Londinium became *Tauntenham*. In their place:

| Pairs | Cost |
|---|---|
| **Close:** voicing partners and spellings of one sound – p/b, t/d, k/g, c/k, c/g, f/v, s/z, th/t, th/d, sh/s, ch/sh, ch/j, j/g, ph/f, wh/w, x/s, c/s, c/z, gh/g, ng/n, y/j, w/v and the like | 0.3 |
| **Related:** the worn paths of sound change – b/v, p/f, t/s, t/ch, d/j, k/ch, g/y, g/w, l/r, m/n, s/r, j/h, f/h, b/w, th/s, th/f and the like | 0.6 |
| A letter and its alphabet-fit spelling (þ/th, ð/th) | 0.1 |
| Any other pair | 1.0 |

The full lists are `CLOSE_PAIRS` and `RELATED_PAIRS` in the engine.

### 2.3 Vowels and weak sounds

- Vowels: the same letter under another accent 0.1; neighbours on i–e–a–o–u 0.35; any other pair 0.7. (Was 0.5 for all.)
- A letter beside its own double, coming or going: 0.2.
- *h*, or a vowel letter beside another vowel letter, coming or going: 0.5.
- A semivowel against its vowel (y/i, w/u): 0.5.

### 2.4 First sounds and worn endings

- A change to a word's **first sound** costs double. Forms with the same number of words are compared word by word, so every word's first sound is protected.
- In ageing, letters **worn off the end** of a word cost 0.5 each. In takeover they cost the full 1.0: adoption is one event, not centuries of wear. `weightedDistance`, `normalisedDistance` and `recognisability` take an optional last argument `wear` (default true, the ageing measure); takeover passes false.

---

## 3. Moves

The eleven moves keep their numbers and meanings. What they may reach changed.

- **M6 consonant shift:** only to a close or related consonant (§2.2) in the target's inventory.
- **M4 vowel shift:** only to a target vowel run within 0.75 of the old one: a near or far single shift, or a letter gained or lost, not both. The word's **first vowel run** (taken as the stressed one) only shifts within 0.5.
- **First sound:** a word keeps its first sound (its first consonant unit, or its first vowel run) unless that start is a fault (§4): the target has no word that starts that way. Then, and only then:
  - M6 may take it to a **close** partner (Jorvik → *Garwith*, *Charwich*);
  - M4 may shift a first vowel run;
  - M7 may drop the first sound of a cluster (*Tl-* → *T-* or *L-*, *Kn-* → *N-*);
  - M11 may put a vowel before the cluster (takeover).

Once the start is one the target uses, it is locked again.

---

## 4. Faults

A **fault** is something in a word that the target never uses. `clusterFaults(word, inventory)` lists them:

| Fault | Written | Rule |
|---|---|---|
| Start cluster | `^tl` | Not a start of any target word. A single consonant passes if any start has it first |
| End cluster | `rs$` | Not an end of any target word. A single consonant passes if any end has it last |
| Inside cluster | `dnt` | Not found inside any target word, and does not split into an end plus a start |
| Vowel run | `~uu`, `^~ie` | A run the target never has; or has, but never at the start of a word |
| Letter pair | `…nr…`, `…ri$` | A pair the target never shows, **where it has letters enough that it would have** (below) |
| Letter | `!j` | A letter the target does not have at all |

**Unseen is not avoided.** A letter pair only counts once the target would have been expected to show it at least twice if its letters fell together by chance (`avoidedExpectation`). A pack of 40 names is too small to call most pairs avoided; a pack of 200 is not. This is what keeps small packs working.

Faults are used twice:

1. **No new faults.** A move's result may not hold a fault its word did not already have, unless it leaves the word with fewer faults than before. The source's own foreign clusters may stay for a while; nothing foreign is added.
2. **Fault penalty.** Plausibility is multiplied by 0.7 for each fault left in a form, so the search mends them where it can.

Also refused, whatever the target: a letter three times running, and a new stutter (a chunk of two or more letters said twice running: *Londonon*, *Londondon*). A stutter the word already had may stay (*Tototepec*).

---

## 5. Plausibility

Still the share of target names that score no higher than the form, with target names scored by models that did not see them.

- **The pack's own names get no pull.** Before, a form that was itself a pack name was scored by the full model, which had memorised it, so it scored near 1.0 and the search fell towards real names (Eboracum → *Evesham*, Ozumba → *Osuna*). Now a word found in the pack is scored by the model built without it, as a new name would be. A pack name can still be reached (Londinium → *London*); it just has to earn it.
- Folds are dealt over distinct names, so every copy of a name in a weighted mix is held out together.
- **Several words:** a form's plausibility is halfway between its weakest word and the average of its words. One poor word counts, but a short word that cannot change (*Old*, *Caer*) does not sink the name.
- **Plausible enough:** in the score, plausibility counts up to 0.9 and no further. Past that, how far the name has drifted (§8) decides.

---

## 6. Length

### 6.1 Ageing: wear

Each word wears down by 5% of its length per era: by a quarter when deeply aged. It is never asked to go below the length of the target's shorter words (the length a quarter of them are under), nor to grow. A word more than one letter over that length loses 0.12 of its score per letter; one more than a letter under it loses 0.2 per letter (floor 0.4). This is a pull, not a rule: a long name may stay long if nothing better is found.

### 6.2 Takeover: growth

Adoption does not wear names down (no M1–M3, as before), and may not bloat them:

- a word may gain two letters freely; each one more costs 0.15 of its score, and each letter past the pack's long words costs the same again;
- **no word gains more than three letters**: such a form is dropped;
- a word already as long as the pack's long words (nine in ten are shorter) takes no added ending (M10).

---

## 7. Word floors

Before, recognisability was taken over the whole name, so one word could be replaced outright while the other held the score (Aquae Sulis → *Ungay Luton*). Now:

- **Every word** must meet the floor by itself.
- **Short words are held closer.** A word under seven letters may change only in proportion: a four-letter word may change four-sevenths as much as the floor allows. `wordFloor(floor, letters)` gives the figure; `wordsRecognisable(a, b, floor)` applies it.
- **The search stays inside the floors.** Moves that would break the whole-form floor or a word floor are not explored, so the search does not wander off and come back empty.

Depth floors for the whole form, by depth 1 to 5: 0.7, 0.64, 0.57, 0.5, 0.45 (were 0.7, 0.55, 0.4, 0.3, 0.15). Real pairs measured with the new distance sit at 0.5 to 0.75 after one or two thousand years (Londinium/London 0.76, Mediolanum/Milan 0.67, Burdigala/Bordeaux 0.59).

Takeover applies the same word floors against its minimum recognisability of 0.6.

---

## 8. One-way trails and depth

- **One way.** At the end of each era a form must be no more recognisable than it was at the era's start, and must not be a form already in its trail. Trails no longer loop.
- **Depth means distance.** Before, well aged and deeply aged came out almost equally far from the source. Now each era aims for a recognisability of 0.91 − 0.0625 × era: about 0.85 lightly aged, 0.72 well aged, 0.60 deeply aged. Within 0.05 of the aim is on target; the score for drift falls to nothing 0.25 beyond that. The score is

  `w × min(1, P ÷ 0.9) × fault penalty × length fit + (1 − w) × drift fit`

  with `w` rising through the eras as before.

---

## 9. Endings

1. **Whole endings only.** An ending that is nearly always the tail of a longer one is left to the longer one: *-ord* when four in five of its names are *-ford*, *-am* for *-ham*, *-uth* for *-outh*. A name is not given half an ending.
2. **The stem stays.** An ending snap (M9) leaves at least two segments of the word, a vowel run among them. A short word is not replaced by an ending.
3. **Like for like.** A vowel ending takes the place of a vowel, a consonant ending of a consonant.
4. **Takeover: one change of ending per word.** M9 and M10 together, once per word in one adoption. Two snaps in a row were how Oamaru became *Eaford*.

---

## 10. Variety

When the final names are chosen, the first pass also wants a different last three letters from every name already chosen, so five results are not five *-hams*. That pass only takes names scoring within 0.12 of the best, so variety never brings in a poor name. The later passes are as before.

---

## 11. Nearest forms

If no form reaches the minimum plausibility (0.15), which happens with a light ageing into a very different pack, the engine now gives the forms that pass every other filter, ranked by how little they changed, with the notice:

> None of these sounds much like the target pack yet. Try a deeper age or a different target pack.

It is `NEAREST_NOTICE`, returned in `notice`, which the modal already puts on the status line. The "Only N candidates survived" notice is unchanged and still shows when fewer than three pass in the usual way.

Takeover is unchanged here: an adoption with no plausible form fails and the batch draws another native name.

---

## 12. Tests and the fixture

### 12.1 `tests/ageingRefinement.test.ts` (supplied)

| Tests | Cover |
|---|---|
| distance (3) | Related sounds nearer than unrelated; digraphs as one sound; first sound double; worn endings cheap in ageing only; þ and th one sound |
| first sound (2) | Kept in every variant and every trail form where the target starts words that way; free only to a close partner where it does not |
| moves (1) | No triple letters, no new stutter |
| endings (1) | Tails of longer endings dropped; *-on* kept beside *-ton* |
| clusters (2) | Faults named; unseen is not avoided; no move makes a new fault unless it mends more |
| plausibility (1) | The pack's own names average near 0.5, not near 1 |
| trails (1) | One way, no repeats |
| depth (1) | Deeper is further from the source, and shorter |
| word floors (1) | Every word meets its floor; short words held closer |
| nearest forms (1) | The notice, and only when nothing was plausible enough |
| takeover (1) | First sounds kept, growth capped, one change of ending, word floors |

Speed is covered by the existing test in `tests/ageing.test.ts`, which still passes; the refined engine runs at about the old engine's speed.

### 12.2 The regression fixture

`tests/fixtures/ageing-regression.json` is replaced by the supplied file, recorded from the supplied engine. `tests/ageingRegression.test.ts` changes only its comment and its test name. **Do not record the fixture again:** the supplied one is the check that the engine arrived intact. If it does not match, stop and tell me.

No other fixture changes. `recipe-regression.json` and the recipe takeover tests do not depend on the engine's output and pass as they are.

---

## 13. Work

| # | Milestone | Done when |
|---|---|---|
| M1 | **Files in.** The four supplied files at their paths; this brief in `docs/` | `npm test` passes: the 15 new tests, the re-recorded fixture, and every other test and fixture unchanged |
| M2 | **Build and README.** Rebuilt `main.js`; the README's name ageing and name takeover lines brought up to date in a sentence each (ageing: names wear down and move further from the original with each age; takeover: a name keeps its first sound and its length) | `npm run build` passes; the two modules run in the app |

There is no modal work. If `src/modal.ts`, `src/takeoverView.ts` or `src/takeover/recipe.ts` fail to compile against the supplied engine, stop and tell me.

---

## 14. Rules and parked

- Follow the existing conventions: Obsidian-free engine, one seeded `mulberry32` stream per run, British English with OUP punctuation in user-facing text.
- No other module's output, tables, sentences or fixtures change.

Parked:

- **Short words into a very different pack** are still the weakest results (Caer Luel into an English pack). The floors keep them recognisable; they do not make them good.
- A control for how much a name wears down (it is one constant, `erosionPerEra`).
- Letting a first sound move by choice, for the Eboracum → York kind of leap.
- Stress read from the target pack rather than taken as the first vowel run.
- Chaining takeover into ageing.

---

## 15. Amendment, 22 December 2026: names the engine refused or could not reach

Agreed with Kenny. An audit of §§1–14 against today's code found names both modules refused, and packs so different that nothing came back. Nothing above changes for a name the engine already handled: the ageing fixture of §12.2 still matches without being recorded again.

### 15.1 Punctuation and short words

- Apostrophes may be straight or curly (*King's Lynn*, *King’s Lynn*, *L’Aquila*), and full stops are allowed (*St. Ives*). The name keeps whichever it came with.
- A word under three letters (*Y*, *de*, the *s* of *King's*), or one shortened with a full stop (*St.*, *Ste.*), is **held**: it stays exactly as written, and the name is judged on its other words. Takeover already did this for short words; ageing refused the name.
- One word of three letters or more is enough. `tests/ageing.test.ts` changes one line for this: *Stoke on Trent* is now accepted.
- Accented letters typed as a letter and a separate mark are joined before anything else.

### 15.2 Letters the target lacks

Londinium into a Japanese pack gave nothing at any depth, because the pack has no L and a first sound may only pass to a close partner (§3). Where a search leaves fewer than three forms in ageing, or no plausible form in takeover, it now runs again from the name **respelt in the target's letters** (`soundFit`: L → R, V → B, X → KS and so on; the table is `SOUND_FIT`).

- Letters the target cannot write are not counted against the name's recognisability in that second search; everything else is, by the same floors.
- A name that already gave results is not respelt.

### 15.3 Notices

| When | Ageing's notice |
|---|---|
| Nothing found | This name doesn't fit the target pack. Try a deeper age or a different target pack. |
| Fewer than three found | Only 2 names found. Try a deeper age or a different target pack. |
| Only the nearest forms (§11) | As §11 |

At the deepest age each says only "Try a different target pack." The old notice said to try a lower depth, which allows less change and so finds fewer names.

### 15.4 Takeover batches

The batch still redraws when a native name has no plausible form. Only when its draws are spent and it is still short, it fills up from the names that failed, each as near to the takeover pack as it can be, and says so: "The last 3 names don't sound much like the takeover pack: the two packs are very different." Recipes are unchanged: a slot that fails five draws keeps its native name.

### 15.5 Still parked

Short words into a very different pack, and the clumsier takeovers (*Gavle* → *Gafiely*), stay as §14 leaves them.
