Rework the place breakdown model in nameForge (`PlaceNameModel` in `src/markov.ts`) so that the fixed parts of place names – openings such as *Llan-*, *Aber-*, *Kil-*, *Inver-* and endings such as *-by*, *-ham*, *-ingham*, *-borough* – are found in any culture's name list, kept letter for letter in the output, and joined to a Markov-built remainder. This prompt is the whole spec: there is no separate brief. Save a copy as `docs/place-fixed-parts-brief.md`.

Written against commit `e9c2770`. A prototype of this design was run against that commit, and the results quoted below come from it.

## 1. What is wrong now

Read `PlaceNameModel` and its helpers first. Its faults, all seen in real output:

1. **Endings only.** Nothing at the start of a name is kept. Welsh and Gaelic lists give *Mtwlanfair*, *Bantyprisau*, *Dunblachinveru*: the openings are broken up and turn up mid-name.
2. **An English list applied to every culture.** `PLACE_SUFFIX_GAZETTEER` qualifies on one occurrence in any pack, so a Gaelic list splits *Portree* as *por* + *tree*.
3. **Chance endings.** Any 2–7 letter tail seen twice qualifies and the longest wins, so the 40 English towns in `tests/fixtures/packs/english-towns.txt` give *dford*, *ester*, *ter*, *er* and *on* as endings, and a Japanese list gives *ahama*, *uoka*, *hikawa*, *gasaki* rather than *hama*, *oka*, *kawa*, *saki*.
4. **Stem and ending drawn separately.** The stem model is trained on stems and on whole unsplit names alike, then an ending is drawn by frequency alone. Whole names get endings (*Wellsby*, *Bristoldon*, *Lincolndford*) and bare stems come out as names (*Glou*, *Guil*, *Her*).
5. **Seam smoothing eats real letters.** *Sutton* trains as *sut* + *ton*, and `joinStemSuffix` then collapses the doubled *t*: *Suton*. Its vowel rule uses a fixed English vowel list.
6. **No start check.** `validBigrams` doesn't test the first two letters, unlike `MarkovModel.validPhonotactics`: *Lgovicamulia*, *Nnamoketan*, *Tgarawe*.

## 2. The design in one paragraph

Each core name is split into an optional **opening**, a **core** and an optional **ending**. The opening and ending are each turned into a single symbol, and one `MarkovModel` is trained on the result: for *Grimsby*, `g r i m s ⟨by⟩`; for *Llandudno*, `⟨llan⟩ d u d n o`; for *York*, `y o r k`. The chain then learns which letters lead into which ending, which openings start a name, and how often a name has no fixed part at all. Generation samples the chain and writes each symbol back out as its letters, untouched. There is no separate ending draw and no seam smoothing.

Terms used below and in all user-facing text: **opening**, **ending**, and **fixed parts** for both.

## 3. Finding the fixed parts

Work on the distinct lowercase core names (after `normalisePlaceName`, as now). Let *N* be how many there are. Do the following once for endings and once, mirrored, for openings.

**3.1 Candidates.** Every run of letters at that edge that leaves at least 2 letters of the name. Lengths: endings 2–7, openings 3–6. For each candidate record *n*, the number of names carrying it, and its **neighbours**: the letter next to it on the inner side in each name (the letter before an ending, the letter after an opening).

**3.2 A discovered candidate qualifies when all of these hold:**

- *n* is at least: `max(4, ceil(N / 40))` for 2 letters; `max(3, ceil(N / 75))` for 3 letters; `max(2, ceil(N / 150))` for 4 or more.
- It has at least 3 different neighbours if it is 2 or 3 letters long, at least 2 if longer.
- No single neighbour accounts for 85% or more of its occurrences. (If *-saki* is always preceded by *a*, the real unit is longer.)

**3.3 Nesting.** Listed and built-in parts (§4, §5) are accepted first. Then take the qualifying discovered candidates from shortest to longest (ties alphabetical). Let *B* be the longest already-accepted candidate that sits inside candidate *A* at the same edge. Accept *A* if there is no such *B*, or if `n(A) × (length(A) − length(B)) >= length(A)`. This keeps *-ingham* beside *-ham* in a list with several of each, and drops *-dford* beside *-ford* and *Pontyp-* beside *Pont-*.

**3.4 Assigning.** Each name takes the longest listed or built-in part that fits; failing that, the longest accepted discovered part; failing that, none.

**3.5 Pruning.** Any discovered part now assigned to fewer names than its threshold in §3.2 is dropped, and the names are assigned again. Repeat until nothing changes.

**3.6 Both edges.** If a name has an opening and an ending that together leave fewer than 2 letters of core, it keeps the ending and loses the opening.

Keep every constant in §3 in one named block at the top of the section. Change them only if the checks in §8 fail, and tell me what you changed.

## 4. The built-in English list

`PLACE_SUFFIX_GAZETTEER` stays, but it is no longer applied to every pack. It is switched on only when at least 25% of a pack's core names end in one of its entries (leaving 2 letters or more). When on, its entries qualify on a single occurrence and beat discovered parts, as now. On the test lists the share is 0.68 for the English towns, 0.11 for the Gaelic list, 0.05 for the Welsh and 0 for the rest.

It is still used by `normalisePlaceName` to choose the core word of a multi-word name, together with any listed endings. Multi-word handling, templates (`Great {}`, `{}-on-Trent`) and `renderPlaceName` are unchanged.

## 5. Control from the pack note

Four optional frontmatter keys on place packs. All are read wherever a place pack is read, and a pack with none of them behaves as `auto`.

| Key | Value | Meaning |
| --- | --- | --- |
| `placeFixedParts` | `auto`, `listed` or `off` | `auto`: discovered parts plus listed ones. `listed`: only the parts listed in the note. `off`: no fixed parts; the whole name is Markov-built |
| `placeOpenings` | list | Openings that always qualify, on a single occurrence |
| `placeEndings` | list | Endings that always qualify, on a single occurrence |
| `placeIgnore` | list | Parts never to treat as fixed, discovered or built-in |

Rules:

- A list may be written on one line, comma-separated (`placeEndings: by, ham, ingham`), with or without square brackets and quotes, or as a YAML list over several lines (which is what Obsidian's Properties editor writes). Accept both.
- Entries are lowercased and trimmed, and leading or trailing hyphens are dropped, so `-by` and `Llan-` are fine. Listed parts may be 1–12 letters long.
- A listed part still has to leave 2 letters of the name. A listed part that no name carries is ignored without an error.
- The keys apply to every `##` list in the pack and to the breakdown parts of a compound place pack.
- A pack made from a template uses its own keys, and falls back to the template's for any key it doesn't set.
- Add the fields to `NamesFileData` and write them back in `createNamesFileContent` and `createCompoundNamesFileContent`, so that any pack the plugin rewrites keeps them. The plugin never adds these keys itself and never writes discovered parts into a note.

There is no modal, sentence or Create Pack work in this job.

## 6. Building and generating

**6.1 Build.** Replace the stem model and the ending table with one `MarkovModel` trained on the encoded names of §2. The simplest route is to give each fixed part its own private-use code point (U+E000 upward; one range for openings, one for endings) so `MarkovModel` trains on ordinary strings and needs no change. A token-array route is also fine. `MarkovModel`'s behaviour for people packs must not change in any way: same seed, same names.

**6.2 Structure.** An opening symbol may only be the first symbol of a sampled name and an ending symbol only the last. Enforce it either inside the sampler or by rejecting the sample. (In the prototype, rejection lost 1–4% of samples.)

**6.3 Decode and check.** Write the symbols back as letters, then apply every check to the decoded name:

- length from the shortest source core name to the longest plus 2;
- the first letter starts some source name, and the first two letters start some source name;
- every adjacent pair of letters occurs in some source name;
- no letter three times in a row (reject; do not collapse);
- `hasRepeat`, source copies, batch duplicates and `novelty`, as now.

Remove `joinStemSuffix` and `VOWELS`. Templates are applied afterwards, as now.

**6.4 Parts in the result.** Add `generateWithParts(options)` returning, beside `names` and `seed`, one `{ opening, core, ending }` per name (lowercase; empty string for none). `generateDetailed` wraps it and returns what it does today.

**6.5 What the model reports.** `endings` keeps its shape (`{ suffix, count }`, the empty suffix for names with no ending, most frequent first, ties alphabetical). Add `openings` in the same shape with `prefix`. Counts are the names assigned in §3.4. Ageing and takeover read `endings` and need no change.

**6.6 `sampleStem`.** Sample a name from the chain and return it without its ending, capitalised. An opening, if drawn, stays on the stem.

**6.7 Options.** `PlaceBuildOptions` becomes `{ fixedParts?, openings?, endings?, ignore? }`. `knownSuffixes`, `minSuffixCount` and `minStemLength` go: nothing outside `markov.ts` uses them.

## 7. Where the options have to reach

Every place that builds a `PlaceNameModel` for a pack passes the pack's four keys: `generateNamesFromSource` and `ageingTargetNames` in `src/modal.ts`, `src/packs/placeDraw.ts`, `src/packs/labelled.ts`, `src/takeoverView.ts`, and `generateCompoundNamesDetailed` when `breakdownModel` is `"place"`. Write one helper that turns a parsed pack into `PlaceBuildOptions` and use it at each. Mix packs are unchanged.

## 8. Tests

Add three fixture lists to `tests/fixtures/packs/`, one name per line.

`welsh-places.txt`:

Llandudno Llanelli Llangollen Llanberis Llandeilo Llanidloes Llanrwst Llantrisant Llanfair Llandrindod Aberystwyth Abergavenny Aberdare Abertawe Aberaeron Abersoch Aberdovey Abergele Aberporth Penarth Penrhyn Pencoed Penmaenmawr Pentraeth Penybont Pontypridd Pontypool Pontardawe Pontarddulais Tredegar Treorchy Trefriw Tregaron Treharris Caernarfon Caerphilly Caerleon Caersws Caerwent Betws Bala Brecon Cardigan Conwy Denbigh Dolgellau Harlech Machynlleth Merthyr Mold Neath Rhyl Ruthin Tenby Tywyn Wrexham Bangor Bethesda Blaenavon Blaenau Cwmbran Cwmafan Cwmtwrch Rhosneigr Rhosllanerchrugog Rhosybol Nantgaredig Nantyglo Nantymoel Glynneath Glyncorrwg Maesteg Maesycwmmer Bryncoch Brynmawr Brynamman Dinbych Dinas Morfa Porthcawl Porthmadog Porthaethwy Ystrad Ystalyfera Ystradgynlais

`gaelic-places.txt`:

Kilmarnock Kilbride Kilmacolm Kilwinning Kilsyth Kildonan Kilchoan Kilmartin Inverness Inveraray Invergordon Inverurie Inverkeithing Inverbervie Invergarry Dunbar Dundee Dunfermline Dunblane Dunkeld Dunoon Dumbarton Dumfries Ballachulish Ballater Ballantrae Balmoral Balloch Balquhidder Achnasheen Achiltibuie Acharacle Auchterarder Auchtermuchty Auchinleck Strathpeffer Strathaven Strathdon Strathyre Glencoe Glenfinnan Glenrothes Glenelg Glenluce Aberdeen Aberfeldy Aberfoyle Aberlour Abernethy Ardrossan Ardnamurchan Ardgay Ardrishaig Tobermory Tomintoul Tarbert Oban Perth Crieff Callander Killin Kingussie Kirriemuir Lochinver Lochgilphead Lochcarron Lochearnhead Portree Portpatrick Portsoy Drumnadrochit Drumbeg Drummore Craigellachie Craignure Knockando Kinlochleven Kinross Kintore Kincardine

`japanese-places.txt`:

Yokohama Nagahama Obama Takahama Kitahama Nagasaki Kawasaki Okazaki Takasaki Miyazaki Amagasaki Fukuyama Okayama Toyama Wakayama Matsuyama Koriyama Hiroshima Kagoshima Fukushima Tokushima Matsushima Kashima Mishima Osaka Fukuoka Shizuoka Morioka Tsuruoka Nagaoka Takaoka Hirakawa Asahikawa Ichikawa Kakogawa Tachikawa Neyagawa Yanagawa Matsumoto Kumamoto Hashimoto Yamamoto Nagano Ueno Hino Sano Ono Chino Kyoto Nara Kobe Sendai Sapporo Niigata Yamagata Kanazawa Yonezawa Karuizawa Fujisawa Matsue Tottori Akita Aomori Ibaraki Chiba Gifu Kofu Otsu Tsu Kochi Naha Kure Hagi Uji Nikko Hakone Kamakura Sakura Ogaki Takamatsu Hamamatsu Komatsu Uematsu Utsunomiya Nishinomiya Omiya Ichinomiya Kumagaya Koshigaya Setagaya Shibuya Nagoya

New test file `tests/placeFixedParts.test.ts`, covering at least:

1. **Discovery, no keys set.** The prototype found:

   | List | Must be found | Must not be found |
   | --- | --- | --- |
   | `english-towns` | endings *ford* (5 names), *by* (4), *cester*, *bury*, *borough*, *ton*, *wich*, *ham*, *bridge*, *field*; no openings | *dford*, *ester*, *ter*, *er*, *on* |
   | `latin-towns` | endings *ium*, *nium*, *dunum*, *aria*, *acum* | any built-in English ending |
   | `native-places` | endings *anee*, *naki*, *eta*, *paug*; no openings | |
   | `welsh-places` | openings *llan* (10), *aber* (9), *pen*, *tre*, *caer*, *pont* (4), *cwm*, *rhos*, *nant*, *porth* | opening *pontyp*; endings *pool*, *by*, *ham* |
   | `gaelic-places` | openings *inver*, *kil*, *dun*, *glen*, *aber*, *strath*, *loch*, *ard* | opening *ki*; ending *tree* |
   | `japanese-places` | endings *shima*, *yama*, *oka*, *moto*, *matsu*, *hama*; no openings | endings *ahama*, *uoka*, *gasaki* |

2. **Kept letter for letter.** For all six lists and seeds 1, 2 and 99, 25 names each from `generateWithParts` with `affixes: false`: every name equals `opening + core + ending`, every non-empty opening and ending is one the model reports, and all 25 names are returned.
3. **Checks of §6.3.** For the same batches: the first two letters of every name start some source name; no source copies; no letter three times in a row.
4. **Doubled letters survive.** A list of names in *-tton*, *-lton* and *-pton* (write a dozen) produces at least one name containing *tton* across seeds 1–5.
5. **The keys.** Parsing of all four, in the one-line and the YAML-list forms, with hyphens and capitals; round trip through `createNamesFileContent` and `createCompoundNamesFileContent`; a pack with none of the keys is written without them.
6. **`listed`.** The Japanese list with `placeFixedParts: listed` and `placeEndings: saki, zaki, kawa, gawa` reports exactly those four endings and no openings.
7. **`placeIgnore`.** The Welsh list with `placeIgnore: llan` reports no *llan* opening.
8. **`off`.** Reports no fixed parts, and still returns 25 names.
9. **Same seed, same pack, same keys: same names.**
10. **`sampleStem`** never ends in an ending the model reports for that draw, and is at least 2 letters long.

Re-record `tests/fixtures/place-regression.json` with `tests/fixtures/makePlaceSnapshots.ts`: place breakdown output is meant to change. If another fixture fails only because a place breakdown pack feeds it, re-record that one too and name it in the summary. No other fixture may change, and no test may be edited to pass apart from the ones that assert the old endings.

## 9. Working rules

- Read `src/markov.ts` from `PlaceNameModel` down, `tests/placeGenerators.test.ts` and the call sites in §7 before changing anything.
- Two milestones, each ending with `npm test`, `npm run build` and a commit: (1) the model, discovery and tests 1–4 and 8–10, with the fixture re-recorded; (2) the frontmatter keys, the call sites and tests 5–7.
- Engine code stays Obsidian-free, with one seeded `mulberry32` stream per run.
- British English with OUP punctuation in all user-facing text and comments (spaced en dashes; colons rather than dashes in label–value text).
- Update the README: one line on what a place breakdown pack now does, and a short table of the four keys.
- If the code contradicts this prompt, or a check in §8 can't be met without changing the design, stop and tell me rather than guessing.

When both milestones are done, push to GitHub and give me a short summary covering:

- the `npm test` totals;
- for each of the six lists with no keys set: the openings and endings found with their counts, and 24 names for seed 1;
- which fixtures were re-recorded and why;
- any constant in §3 you changed, and what it fixed;
- the README lines as they now read;
- anywhere you had to make a judgement call this prompt didn't cover.
