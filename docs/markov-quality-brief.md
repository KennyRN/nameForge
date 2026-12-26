Six fixes to the Markov generator in nameForge (`src/markov.ts`), covering every Breakdown pack: people, place, compound and mix. This prompt is the whole spec: there is no separate brief. Save a copy as `docs/markov-quality-brief.md`.

**This job follows `docs/place-fixed-parts-brief.md`.** If that work is not in the repo (`PlaceNameModel` has no `openings` and no `generateWithParts`), stop and tell me.

The figures below were measured on commit `e9c2770` with plain `MarkovModel` at default settings, on the three lists in `tests/fixtures/packs/`, the Welsh, Gaelic and Japanese lists the earlier job added, and the Hawaiian list in §8.

## 1. Chopped names

**The fault.** `trySampleWord` has a "graceful stop": a name that reaches the maximum length without ending is accepted if the model gives the end marker any score at all. The single-letter table always gives it some, so the stop always succeeds. Between 12% and 42% of all output sits at the maximum length, chopped mid-pattern: *Loucesterboro*, *Oxforoughedfo*, *Carlisllinche*, *Kilmardrumball*. The header comment's "natural endings only" is not true.

**The fix.** Delete the graceful stop. A name counts only if the model itself drew the end marker. With this alone, no name reaches the maximum and the length spread comes back to roughly the source's.

## 2. Name-final check

**The fault.** `validPhonotactics` checks the first letter and the first two letters against the source, but nothing checks the end: *Virocomag*, *Whildfor*, *Salisburh*, *Cwmtwrchr*.

**The fix.** Record the last two letters of every source name at build. A generated name must end in a pair that ends some source name. Add it to `validPhonotactics`, and to the place model's decoded checks (a name that ends in a fixed ending passes by definition). After §1 it rejects 2–10% of samples.

In the same function, also reject any name with one letter three times in a row (*Llanellli*), as the place model already does.

## 3. Length cap

**The fault.** `maxLength` is `min(15, longest + 1)`. The 15 is arbitrary and cuts off long-name cultures, while a single outlier (*Rhosllanerchrugog*, 17 letters, in a list whose names are mostly 7–9) would otherwise stretch every name.

**The fix.** `maxLength = min(longest + 1, p90 + 3)`, where *p90* is the length that 90% of source names don't exceed. No fixed 15. Put it in one exported helper and use the same helper for the place model's limit on the decoded name, replacing "longest plus 2".

## 4. Repeats judged against the pack

**The fault.** `hasRepeat` rejects every name with a 2- or 3-letter block repeated back to back. That bans a normal feature of many languages: 15 of the 98 Hawaiian names contain one (*Honolulu*, *Waikiki*, *Kakaako*, *Laupahoehoe*), so the generator can never produce a name of that kind.

**The fix.** At build, record every doubled block (the 4 or 6 letters) found in a source name. A generated name is rejected for a repeat only when its doubled block is not in that set. A list with no repeats behaves exactly as now. `hasRepeat` gains the set as a parameter; every caller passes its own model's set.

## 5. Three-letter check at the fussier settings

**The fault.** The single-letter and letter-pair tables contribute at every step, so a name can be built from pairs that each occur in the source but never together: *Drummffrdrossa*, *Kanneeag*. Between 5% and 45% of output contains a three-letter run that no source name has. Many of those are good names (*Kyota*, *Norwidge*), so this must not be a blanket rule.

**The fix.** Record every three-letter run inside source names at build. At strictness 4 and 5 only, a generated name must be made entirely of recorded runs. Strictness 1–3 are unchanged. This is a check on the finished name: do not change `getDist`, the blend weights or `scoreWord`.

## 6. Accents

**The fault.** Names are split with `Array.from`, so a letter typed or pasted as a base letter plus a combining accent trains as two symbols, and the same name in two forms counts twice.

**The fix.** Apply `normalize("NFC")` to every name in `extractNamesFromMarkdown` (before de-duplication) and at the top of `MarkovModel.build` and `PlaceNameModel.build`.

## 7. Mix packs made of place packs

**The fault.** `generateMixNamesDetailed` always trains a plain `MarkovModel`, so a mix of place packs loses its openings and endings.

**The fix.**

- `resolveMixSources` reports whether every source it resolved, through any nested mix, is a place pack whose generator is breakdown. Compound and list place packs don't count.
- When it is, the mix is generated with `PlaceNameModel` on the weighted blend, in `generateMixNamesDetailed` and in the mix case of `nativeDrawer` in `src/takeoverView.ts`. Any other mix is unchanged.
- `PlaceNameModel.build` treats duplicates in its input as extra training weight for the chain. Finding the fixed parts, the counts in `openings` and `endings`, and the copy checks all use the distinct names. Ordinary packs have no duplicates, so they are unaffected.
- The four place keys for a mix: `placeOpenings`, `placeEndings` and `placeIgnore` are the union of the sources' lists; `placeFixedParts` is `off` if every source is `off`, `listed` if every source is `listed`, otherwise `auto`.

## 8. Tests

Add `tests/fixtures/packs/hawaiian-places.txt`, one name per line:

Honolulu Hilo Kailua Kaneohe Waipahu Kahului Kihei Lahaina Waimea Wailuku Makawao Haleiwa Kapaa Lihue Hanalei Kaunakakai Lanai Waikiki Kakaako Makakilo Waianae Nanakuli Laie Kahuku Wahiawa Mililani Kapolei Ewa Aiea Halawa Kalihi Manoa Palolo Kaimuki Waialae Kahala Hauula Punaluu Kaaawa Waikane Waiahole Kahaluu Heeia Maunawili Waimanalo Makapuu Hanauma Kuliouou Niu Wailupe Keaau Pahoa Kalapana Volcano Naalehu Pahala Honaunau Kealakekua Keauhou Holualoa Kawaihae Hawi Kapaau Honokaa Laupahoehoe Papaikou Hakalau Pepeekeo Honomu Paia Haiku Hana Kipahulu Kaupo Ulupalakua Kula Pukalani Olinda Napili Kapalua Kaanapali Olowalu Maalaea Koloa Poipu Hanapepe Kekaha Kalaheo Lawai Kilauea Anahola Kealia Wailua Hanamaulu Puhi Mokuleia Waialua Pupukea

New test file `tests/markovQuality.test.ts`. "The seven lists" are the six place lists already in `tests/fixtures/packs/` plus the Hawaiian one, each run through plain `MarkovModel` with single-word names only, seeds 1, 2 and 99, 200 names asked for.

1. **No chopped names.** For the seven lists: no name is as long as `maxLength`, and at least 170 of the 200 come back. (Prototype: 175–199.)
2. **Name-final check.** For the seven lists: the last two letters of every name end some source name, and no name has a letter three times in a row.
3. **Length cap.** The Welsh list has `maxLength` 14, not 15 or 18; a list whose longest name is 20 letters and whose other names are 16–19 has a cap above 15.
4. **Repeats.** The Hawaiian list, over seeds 1–10, produces at least one name containing a doubled block from its source set, and none containing a doubled block outside it. The English towns list produces no doubled block at all.
5. **Three-letter check.** For the seven lists at strictness 4: every three-letter run in every name occurs in some source name. At strictness 3, the English towns list still produces at least one name with a run that doesn't.
6. **Accents.** A list given once precomposed and once decomposed (use *Orléans*, *Besançon*, *Nîmes*, *Angoulême* and enough others to reach twenty) builds the same model: same seed, same names, and `extractNamesFromMarkdown` on both forms together returns each name once.
7. **Small lists still work.** The first 12 names of each of the seven lists, with `allowSourceCopies: true` and strictness 2 (the loosened settings), return at least 5 of 10.
8. **Mix of place packs.** A mix of the English towns and Welsh lists as place breakdown packs reports *llan* among its openings and *ford* among its endings, and its names pass the kept-letter-for-letter check from the earlier job. A 90:10 mix leans towards the heavier source: more of its names carry that source's fixed parts than the other's. A mix with one people pack in it gives the same names as before this job's §7 (that is, plain `MarkovModel` on the blend).
9. **Scores untouched.** `scoreWord` returns the same value as before for a handful of words against the English towns list (record the values before you start).

**Fixtures.** Every Breakdown pack will give different names for old seeds; that is intended. Re-record `place-regression.json`, `compound-regression.json` and any other fixture that fails only because Breakdown names feed it, and name each one in the summary. Tests that assert exact names from a seed may be updated to the new names. `ageing-regression.json` must not change: ageing and takeover use `scoreWord`, which this job doesn't touch. If it fails, stop and tell me.

## 9. Working rules

- Read all of `src/markov.ts` and `tests/packs.test.ts`, `tests/compoundGeneration.test.ts` and `tests/placeGenerators.test.ts` before changing anything.
- Two milestones, each ending with `npm test`, `npm run build` and a commit: (1) §1–§6 with tests 1–7 and 9 and the fixtures re-recorded; (2) §7 with test 8.
- Rewrite the header comment of `markov.ts` to describe what the file does now, not its history.
- Engine code stays Obsidian-free, with one seeded `mulberry32` stream per run. No modal, sentence or preset work.
- British English with OUP punctuation in all user-facing text and comments (spaced en dashes; colons rather than dashes in label–value text).
- Update the README where it describes Breakdown, strictness and mix packs.
- If the code contradicts this prompt, or a check in §8 can't be met, stop and tell me rather than guessing.

When both milestones are done, push to GitHub and give me a short summary covering:

- the `npm test` totals, and confirmation that the ageing fixture matched without being re-recorded;
- for each of the seven lists, plain `MarkovModel`, seed 1: `maxLength`, how many of 200 came back, and the first 24 names at strictness 3 and at strictness 4;
- for the Hawaiian list, the doubled blocks recorded;
- 24 names from a 50:50 mix of the English towns and Welsh place packs, with the openings and endings it reports;
- which fixtures and tests were re-recorded or updated, and why;
- the README lines as they now read;
- anywhere you had to make a judgement call this prompt didn't cover.

## 10. Amendment, 22 December 2026: the modules take the fixes too

§8 expected only Breakdown packs to change. The modules invent some of their people, settlement and river names through the same `MarkovModel`, so they change as well. Kenny decided on 22 December 2026 that the fixes apply to everything, packs and modules alike.

- **What moves.** Any module name built on an invented one: a founder's town (*Kala's Town* → *Dinga's Town*), a river (*Town on the Vya* → *Town on the Pakhrl*), an invented settlement (*Dykefarm* → *Apelbottom*), and whatever is then named after it (kits, events, titles, sacred places). A refused name also shifts the draws after it, so a neighbouring fixed name can differ.
- **Which cultures.** Those that invent names, plus any culture that borrows a general invented settlement: Arabic and Persian, Greek and steppe science-fiction names do.
- **What doesn't move.** The tables, the ageing and takeover modules, and `scoreWord`.
- **How the baselines were re-recorded.** Each was recorded on `main` and on this work side by side. Only entries where `main` reproduced the stored value and this work gave another were taken, so no older difference was swept in.

## 11. Amendment, 25 December 2026: Dutch surnames keep their capitals

The model works in lower case and gave a capital to the first letter only, so an invented Dutch surname came out as *Van de vries*. Kenny asked for it to be fixed on 25 December 2026.

- **Capitals.** The surname after the particles (*De*, *Van*, *Van de*, *Van den*, *Van der*) takes its own capital: *Van de Vries*, *De Haaf*.
- **Pieces.** A name that is only particles (*Van der*), one with fewer than three letters or no vowel after them (*De gr*, *De grs*), and two surnames joined (*Jan der*, *Mulde groot*) are refused, and the model draws again.
- **Where it applies.** Any list that holds a name such as *Van Dijk*: the Dutch people tables and Kenny's Dutch templates. In a mixed list, two-word names that open as a source name does are kept (*Mary Jane*).
- **What doesn't move.** Every other culture. The same loss of a capital is still there in Irish (*O'byrney*), Italian (*De luci*), and the two-word or hyphenated given names of the steppe, Mongol, Turkic, Arabic, Persian, Ethiopian and West African lists.

## 12. Amendment, 26 December 2026: every culture keeps its capitals

Kenny asked on 26 December 2026 for the fix in §11 to reach every culture that lost a capital, so its last bullet no longer holds.

- **Capitals.** The model learns from the source names where capitals fall inside a name, and writes its own the same way: after a space, a hyphen or an apostrophe (*O'Byrney*, *De Luci*, *Ariq Beg*, *Munkh-Amgalan*), and after an opening such as *Mac* or *Mc* (*MacCarty*, *McGratrick*). What the source names write small stays small: *al-Durr*, *Asma'u*, *K'uk'*, the second syllable of Korean names.
- **Pieces.** In such a list, a later word that is too short or has no vowel (*O'Sh*, *Osei Tu*), an apostrophe after the wrong opening (*No'Con*, *Co'Mahony*) and an opening after an opening (*O'MacBride*) are refused, and the model draws again.
- **Where it applies.** Any list with a capital inside one of its names, packs and a person's own lists included: Irish, Italian and American surnames; steppe, Turkic, Mongol, Arabic, Persian, Ethiopian, Bantu, West African, Indian, Aztec and Maya given names.
- **Whole names.** The Aztec and Maya check (and the people dial's) looked for a capital to tell a whole word from a fragment, so it refused every invented given name of two words. Now every word of such a name must be one of the list's own (*Nahui Ocelotl*, never *Ome Xoclara*). Surnames are checked as before.
- **What doesn't move.** Lists with no capital inside a name, the Dutch surnames of §11, `scoreWord`, ageing and takeover.
