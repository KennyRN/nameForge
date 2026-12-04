---
title: Place-name tables and vocabulary – storage audit
date: 2026-12-03
commit: 1de9383
tags: [nameforge, audit, data]
---

# Place-name tables and vocabulary – storage audit

Audited at commit `1de9383` (Brief 7a-2, group 1 correction). Scope: the 14 focused place modules (mountains, forests, deserts, moors, wetlands, grasslands; seas and bays, coasts and islands, sea charts; lands and territories, rivers and inland waters, hills and valleys, farmland and countryside, stars and space) and the vocabulary they read. Urban modules are covered only where they share a store.

Every number below comes from scripts run on the repo, and the generated files were rebuilt to check them.

## 1. How it is stored now

| Layer | Where | Size | Written by |
|---|---|---|---|
| Module definitions, kinds, base shapes | `wilds.json` (6 modules), `waters.json` (3), `places.json` (5) | 1,266 + 414 + 569 shapes | hand |
| Culture shapes (base) | `cultureShapes` in the same three files | 60 + 24 + 9 | hand |
| Culture shapes (Northern Europe and second tier) | `north5a.json` → `wilds` and `waters` sections | 12,423 + 3,279 | `make-north5a.mjs` from `scripts/north5a/` |
| Region weights | `regionTags` in each file (72 / 46 / 2 tags × 12 British regions) plus `north5a.json` `regionColumns` (9 new regions) and `regionTags` (447 + 105 new tags × 21 regions) | – | hand + generated |
| Biome weights | `biomeTags` in each file (16 / 9 / 2) | – | hand |
| Borrowed names | `place-shapes.json` (British generics), `colonial-shapes.json`, settlement names (`world-place-names.json`, `north5b.json`, `tier6a–d.json`), river engine | – | mixed |
| Shared vocabulary | `settlement-vocab.json` pools | 333 pools, 4,697 words | hand |
| Module nouns (`{nMountainPeak}` etc.) | `north5a.json` → `vocab.pools` | 61 pools, 21,301 words | generated |
| Own fills for 19 cultures | `tier6b/c/d.json` → `fills` | – | generated |
| Biome word lists | `biomes.json` | – | hand |
| User additions | vocabulary packs (`type: vocabulary` notes) | – | user |

The layers are joined in TypeScript when the plugin loads: `settlement/vocab.ts` spreads the pools together, `wilds/engine.ts` concatenates the culture shapes, and `mergeRegionColumns` joins the region rows.

## 2. What works well

- **Generated layers are reproducible.** Re-running `make-north5a`, `make-north5b`, `make-tier6a` to `6d` and `make-lexicon` produced byte-identical JSON.
- **No broken slots.** All 158 slot names used by place shapes resolve: 143 are pools and 15 are engine sources (`town`, `beast`, `star` etc.). `wildLands.test.ts` already guards this.
- **One word schema in the main store.** `VocabEntry` is documented, and `entryAllowed` filters it the same way for every module.
- **Base and Northern Europe pool names don't clash.** The spread merge would silently replace a pool if two had the same name, but none do.
- **Speed is fine.** 50 batches of 20 farmland names took about 380 ms, so the linear scans over culture shapes cost nothing that matters.

## 3. Findings, most serious first

### 3.1 Bug: the German "crag" tag switches off three British mountain shapes

Batch 5a added a German region tag called `crag` (RHN 2, MIT 1, ALP 1). That name was already a British tag in `wilds.json`. `mergeRegionColumns` lets the new row replace the old one, which zeroes all 12 British regions. The new tag is also registered in `regionTagFor` as German-only. `regionMult` reads that global map by bare tag name, so the old tag now returns 0 for every culture except German.

**Effect:** three mountain ridge shapes (`{beast} Crag` w7, `{wildColour} Crag` w5, `{town} Crag` w3) are effectively dead for English, Scottish, Norse and every other culture. When the shape is forced:

- **norman-british and scottish:** the engine falls back to the source and gives "Crooked Fell", "Cave of the Bramble" and so on.
- **german:** it gives "Wolf Crag" and "Raven Crag".

`{town} Crag` still gets through now and then by another route. The other forced shapes (`{town} Fells`, `The {wildColour} Mountains`) work normally, which confirms the problem is this one tag.

**Fix:** rename the German tag in `scripts/north5a/` (for example `cragDe`), regenerate, and add a test that no `regionTagFor` key matches an existing base tag. The British crag shapes will come back, so the baseline diff should show exactly that and nothing else.

### 3.2 `north5a.json` is mostly copies

`north5a.json` is 3.4 MB. 86% of its wilds culture shapes and 93% of its waters culture shapes are identical except for the `culture` field. For example, `{town} {nLandD}` is stored 326 times.

| Section | Entries now | Entries with a `c: [...]` list | Bytes now → after |
|---|---|---|---|
| wilds culture shapes | 12,423 | 3,244 | 1.63 MB → 0.53 MB |
| waters culture shapes | 3,279 | 620 | 0.43 MB → 0.11 MB |
| vocab pools | 21,301 | 11,293 unique word + tags | – |

The shapes alone would save about 1.4 MB, roughly 40% of the file, and every byte ends up in the 10 MB `main.js`.

The readers almost support this already. `shapesOf` accepts `c`, but its Celtic-mix and mix-halves branches read only `s.culture`. Those two lines need changing, and `isOwnSig`'s single-culture `c` rule needs checking. The baseline diff should then come out empty.

### 3.3 Data is filed by batch, not by module

To find everything farmland reads, you have to open:

- `places.json`: the module, kinds, 6 shape lists and 9 culture shapes
- `north5a.json`, in the section called **wilds**: 1,720 farmland culture shapes. 6,379 of the "wilds" entries belong to `places.json` modules.
- `settlement-vocab.json`: the shared pools
- `north5a.json` `vocab`: the `nFarm*` nouns
- `tier6b/c/d.json`: the own fills
- `biomes.json`: livestock and crops
- settlement names, via `world-place-names.json`, `north5b.json` and `tier6a–d.json`

Each new batch (5a–5d, 6a–6d, and 7a next) adds another parallel file. No file gives one module's whole picture, and the section names (`wilds`) no longer match what they hold.

### 3.4 Generated files can't be reviewed, and the review docs are out of date

- All nine generated JSON files are a single line each, so every change shows up in git as one huge changed line.
- Running the generators rewrites four review docs: `northern-europe-5a.md`, `northern-europe-5b.md`, `second-tier-6a.md` and `second-tier-6b.md`. The committed copies don't match the regenerated ones. For example, the English section still says "Keys: anglo-saxon, norman-british", and the Irish and Cornish frames still show the layout from before the sibling-distinctness change. **The docs you reviewed no longer describe the data.**

### 3.5 One kind of word, many stores and formats

Take tree words. A place module can draw them from six stores in five formats:

| Store | Format |
|---|---|
| `settlement-vocab.json` `wildTree` | `{ "w": "Oak", "x": 2 }` |
| `biomes.json` `trees` | `["oak", 1]` (lower case) |
| `name-words.json` `tree` | `{ "modern": "oak", "plural": "oaks", "forms": [...] }` |
| `world-place-names.json` `lists.tree` | `"Oak"`, and `"Ox|Oxen"` for plurals |
| `tier6b–d.json` `fills.trees` | `"Oak@ft"` (biome letters) |
| `north5a.json` `nLandB` | `{ "w": "Oak", "c": [...] }` |

The same symbols mean different things in different places:

- **`|`** separates list items in the generator sources but means "plural follows" in `world-place-names.json`.
- **`t`** is the tone key in shapes and words, "town" in settlement sizes (`"hvtcg"`), and "mountain" in fill biome codes (`"Juniper@tm"`).
- **`h`** is the realistic-only flag, "hamlet" in sizes, and the "high" value tier.
- **Case differs inside `biomes.json`:** tree and animal lists are lower case, but `materials` is Title Case.

Plurals are kept in at least five ways: the `pl` field, `|Plural`, `plural`/`plurals` fields, `irregularPlurals`, and four different pluralising functions.

### 3.6 Place colours don't read the shared lexicon

Brief 4 decided that the shared core lexicon replaces module copies. In practice, `lexiconWiring.ts` connects only the group names, bynames, money, tribal and vehicle lists. The place modules still use their own `wildColour` (12 words), `seaColour` (9) and `hyperColour` (12), and none of these is wired to the shared list. The same goes for `directionAdj`, the number pools and the other lexicon kinds.

### 3.7 Region and biome tags: separate name spaces and dense tables

- **Each file has its own tag tables, so one tag name can carry different weights.** `scar` differs between `wilds.json` and `waters.json`, and so do the biome tags `dry` and `sand`. That may be deliberate, since a sea scar is not a fell scar, but nothing marks it.
- **`regionTagFor` is shared across those name spaces.** It is keyed by the bare tag name, which is the root cause of 3.1.
- **Every row stores a value for every region, and a zero means something different from a missing value.** 43 of the 72 wilds `regionColumns` rows are all zeros. A missing region reads as 1 (full weight), so if a region code is ever added without its columns, every dialect word gets full weight there.

### 3.8 The own-fill override drops word tags

For the 19 cultures in `OWN_FILL_CULTURES`, a shared pool such as `mtBeast` is replaced entirely by a bare string list (`"Wolf@t"`). Weights, tones, eras and styles can't be stored for these cultures. The biome letters (`d f g w m t c s a`) are a fourth code system, alongside biome ids, region codes and size letters.

### 3.9 The JSON is not checked against its types

There are about 100 `as unknown as` casts from JSON to interfaces. A mistyped key (for example `xr` instead of `rx`) would load without error and simply be ignored. One doc comment is also wrong: on `WildsShape`, the comment on `sty` describes `h`.

### 3.10 Small items

- Duplicates in the generator sources:
  - "Lea" twice in English `nGrassPlain`
  - "Great Range" twice for Italian and for Roman in `nMountainRange`
  - "Meadow" twice in Irish `nGrassDown`
- `GERMAN_GENERICS` in `places/sources.ts` is declared but no longer used. It and the "until batch 5b" comments are stale.
- `TIER6A_DATA.settlement.eraMap` merges 6a, 6b and 6d but not 6c. That is harmless today because 6c's map is empty, but the first entry added there will be dropped silently.

## 4. Recommendations

**A. Quick fixes (one Claude Code prompt, small baseline change)**

1. Rename the German `crag` tag, regenerate, and add the tag-collision test (3.1).
2. Remove the three noun-list duplicates (3.10).
3. Delete `GERMAN_GENERICS` and add 6c to the `eraMap` merge.
4. Regenerate and commit the four stale review docs, or stop committing them and generate them on demand.

**B. Storage tidy (one brief, no change to output, proven by an empty baseline diff)**

1. Have the generators write `c: [...]` lists instead of one copy per culture, and update the two mix branches of `shapesOf` (3.2).
2. Pretty-print generated JSON with one entry per line, so diffs become readable (3.4).
3. Give each file its own `regionTagFor`, or require tag names to be unique across files (3.7).
4. Add a test-time key check for each entry type: shape, word, kind and tag row (3.9).

**C. Structure (talk through first, ideally inside the table overhaul)**

1. **File by module, not by batch.** For example, `src/data/places/farmland.json` would hold the kinds, shapes, culture shapes for every culture, its noun pools and its tags. The batch folders in `scripts/` stay as sources, and each build writes into module files rather than into a new `north…` or `tier…` file.
2. **Use one word format.** `{ w, x?, pl?, t?, e?, c?, bt?, … }` everywhere, with biome tuples, `Ox|Oxen` and `Oak@ft` converted at build time. Own-fill cultures would then become ordinary `c`-tagged entries.
3. **Connect the place colour, direction and number pools to the shared lexicon** (3.6).

## 5. Decisions needed from Kenny

- **Section C.1:** whether to move from batch files to module files. It's a large move, but it only changes where things are stored, so output should not change.
- **Section C.3:** whether the place modules should read the shared lexicon. This would change output: the place colours would gain words such as the lexicon's richer colours.
- **Section 3.7:** whether the different `scar`, `dry` and `sand` weights between land and water are intentional, or should be one set of weights.
