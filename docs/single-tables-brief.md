# Single tables – brief

**Status:** agreed with Kenny, 3 December 2026. Brief 8. Follows the storage audit (`docs/place-tables-storage-audit.md`, Project copy `claude/place-tables-storage-audit.md`). Starts once 7a-2 Part A is finished (§12). Implement in the milestones of §11, one prompt per milestone.

## 1. What changes

The place and urban modules stop reading per-module and per-batch JSON files. They read three tables instead, tagged so that any mix of culture, land, era and style can be asked for.

| # | Change | Agreed |
|---|---|---|
| 1 | **One shapes table:** every place and urban shape, tagged (§3) | Kenny's plan, point 1 |
| 2 | **One words table:** every word except names, held as a concept with its forms (§4) | Point 2 |
| 3 | **Names as roles:** every person, holy, group and place reference is a placeholder role, filled from a **name sources** registry (§5) | Points 2b and 3 |
| 4 | **Feature and setting:** *what* is named and *where*, as two tags; one main setting, up to two extras (§6) | Option D |
| 5 | **Separate dials** for naming style, people, holy and land, each defaulting to the culture (§7) | Agreed |
| 6 | **A place and its contents:** name a place, then the things inside it, grouped by kind, each one regenerable on its own (§8) | Agreed |
| 7 | **Holy names across cultures**, with Polynesian and Andean described rather than named (§7.3) | Option c |

### 1.1 Scope

- **In:** the 14 focused place modules (the six wild lands; seas and bays, coasts and islands, sea charts; lands and territories, rivers and inland waters, hills and valleys, farmland and countryside, stars and space); route names; sacred places; the urban group (settlement names, streets and districts, inns and taverns, buildings and landmarks, monuments and statues, the settlement kit); hyperspace charts.
- **Borrowed engines:** the British shapes (`src/names/`, `place-shapes.json`), the colonial patterns (`colonial-shapes.json`) and the world settlement names (`world-place-names.json`, `north5b.json`, `tier6a–d.json`). They are converted too, as rows tagged with their source, so that §4.1 of the place modules split brief keeps its meaning.
- **Out:** every other module (groups, bynames, realms, vehicles, money, time and sky, named things, events, deities, peoples and tongues, tribes). They keep their own tables until a later brief. People tables (`people.json`) and Markov packs are read, not moved.

### 1.2 Hard rules

1. **Convert before changing anything.** Milestones 1 to 3 change storage only. The full baseline must stay byte-identical, proven by `baseline-diff.mjs` showing nothing.
2. **Every output change is deliberate and listed.** Only milestones 0, 4, 5 and 6 may change output. Each lists its changes by culture and module in the commit, as `CLAUDE.md` requires.
3. **Defaults don't move.** With every dial on the culture and no extra settings, a state draws what it drew before the milestone (§7.5).
4. **Stored state keeps working.** Presets, history rows, sentence states and recipe packs keep today's keys. A module becomes an entry point into the new sentence (§9). Nothing in the vault is rewritten.
5. **Generated, not hand-edited.** Tables are built from sources under `scripts/tables/` by `npm run tables`. The built files are pretty-printed, one row per line.
6. **Closed tag lists.** Every tag value comes from `src/data/tables/tags.json`, and a test fails on any other value (§10).
7. Conventions as before: Obsidian-free engines, one seeded `mulberry32` stream per batch, British English with OUP punctuation in anything user-facing, and English output with loanwords checked as `CLAUDE.md` says.

## 2. Files

| File | Holds | Built from |
|---|---|---|
| `src/data/tables/tags.json` | every tag and its allowed values: features, settings, biomes, region tags, eras, styles, tones, roles, naming styles, sources | hand, `scripts/tables/tags.mjs` |
| `src/data/tables/shapes.json` | the shapes table (§3) | `scripts/tables/shapes/` |
| `src/data/tables/words.json` | the words table (§4) | `scripts/tables/words/` |
| `src/data/tables/names.json` | the roles and the name sources registry (§5) | `scripts/tables/names/` |
| `src/data/tables/regions.json` | region and biome weight rows, keyed by unique tag (§3.3) | `scripts/tables/regions/` |

Sources are split by feature and by culture so that each file stays readable. The batch folders (`scripts/north5a/`, `scripts/tier6*/`, `scripts/style7a/`) become inputs that the table build reads. From milestone 2 they no longer write runtime files of their own.

## 3. Shapes

### 3.1 A row

```json
{ "id": "mtn-ridge-beast-crag", "p": "{beast} Crag", "feature": ["ridge"], "setting": { "mountain": 1 }, "w": 7, "f": "crt", "src": "own" }
{ "id": "n5a-land-town-D", "p": "{town} {nLandD}", "feature": ["*"], "setting": { "mountain": 1, "forest": 1 }, "c": ["norman-british", "welsh"], "w": 4, "f": "twn", "grp": true, "sig": true }
```

| Key | Meaning | From today's data |
|---|---|---|
| `id` | stable id, unique | new; built from origin |
| `p` | pattern | `p` |
| `feature` | features it names (`*` is any) | `kind` |
| `setting` | settings it fits, with weights | the module it came from, at 1 |
| `c` | cultures (absent is any); `!key` excludes | `culture` (one copy per culture becomes one row with a list) |
| `style` | naming style (`first`, `last`, `firstB`, `lastB`) where a row is a style frame and not a culture's own | the north5a frame sets |
| `w`, `f`, `e`, `t`, `sty`, `of`, `nx`, `sz`, `st`, `cx`, `nb`, `sig`, `grp`, `h` | as today | unchanged |
| `rt`, `bt` | a region tag and a biome tag, by their unique keys in `regions.json` | `rt`, `bt`, renamed where they clash (§3.3) |
| `src` | origin: `own`, `british`, `colonial2`, `colonial2a`, `world`, `river`, `settlement` | the engine the row came from |
| `in` | anchor shapes for contents only (§8.4) | new |

Weights stay as stored. Multipliers (era, region, tone, setting, share) apply at draw time and are never baked in.

### 3.2 Features and settings

- **Features** are the union of today's kinds (range, peak, ridge, pass, gorge, … settlement, street, inn, monument), with a parent where one is a narrower form of another (combe → valley; tarn → lake). Each feature has a **default main setting** (falls → river; pass → mountain) and a **contains** list (§8.2).
- **Settings** are the land types: mountain, forest, desert, moor, wetland, grassland, sea, coast, chart, lands, river, hill, farmland, space, hyperspace, urban.
- **Milestone 1 tags each row with its origin module's setting alone**, so the drawn set is unchanged. Rows gain extra settings in milestone 5's tagging pass, which is listed (§6.3).

### 3.3 Region and biome tags

- **Keys are unique across the tables.** The German `crag` tag is renamed in milestone 0. Today's land and sea tags that share a name but not their weights (`scar`, `dry`, `sand`) become separate keys (`scar` and `seaScar`, and so on). The difference is deliberate and is kept (Kenny, 3 December).
- **`regionTagFor` becomes a field on the tag** (`only: ["german"]`), not a separate map.
- **A row may leave regions out, and a missing region reads as 1, as today.** The built file writes only non-default values. The test checks that every region code in `lens.json` is known to every tag that limits by region.

## 4. Words

### 4.1 A row

```json
{ "id": "oak", "cat": "tree", "forms": { "sg": "Oak", "pl": "Oaks", "adj": "Oaken" }, "biome": ["temperate", "boreal"], "setting": { "forest": 2 }, "x": 2 }
{ "id": "tor", "cat": "generic", "feature": ["peak", "hill"], "forms": { "sg": "Tor", "pl": "Tors" }, "setting": { "moor": 2, "mountain": 1 }, "rx": { "WCY": 3, "COR": 2 } }
```

- **`cat`** is a category from a hierarchy in `tags.json` (animal → wild → bird; generic → water generic). A slot names a category: `{beast}`, `{tree}`, `{generic}`.
- **`forms`** holds every form: singular, plural, adjective, possessive where irregular, prefix form, and traditional or dialect forms (`brock`, `aller`). This replaces the `pl` field, `Ox|Oxen`, `irregularPlurals`, `name-words.json` forms and `place-shape-words.json` plurals.
- **The other keys** keep the meanings of today's `VocabEntry` (`x`, `t`, `e`, `c`, `sty`, `h`, `r`, `rx`, `rt`, `bt`, `th`, `sc`, `g`, `loan`) and add `feature`, `setting` and `biome`.

### 4.2 Pools become queries

A pool name in a shape (`{mtBeast}`, `{wildColour}`, `{nMountainPeak}`) becomes a **query**: a category plus filters. Milestone 1 keeps every old pool name working through an alias table in `tags.json` (`mtBeast` → `{ cat: "beast", pool: "mtBeast" }`). Each word keeps a `pool` list, so the draw is unchanged. The aliases retire as shapes are rewritten in milestone 5.

### 4.3 What moves in

These all become rows:

- `settlement-vocab.json` pools;
- `north5a` and `north5b` noun pools;
- the `tier6b–d` own fills (`Oak@ft` becomes a row with `c` and `biome`, marked `own: true` until milestone 4);
- `biomes.json` word lists (lower-case words become Title Case forms);
- `name-words.json` categories;
- `place-shape-words.json`;
- the world settlement lists.

A user's biome packs and vocabulary packs add rows at load with the same tags. Their note format doesn't change.

### 4.4 The shared lexicon

The place colour and direction pools (`wildColour`, `seaColour`, `hyperColour`, `directionAdj`, `direction`) move into the same `cat` as the shared lexicon kinds in milestone 1, unchanged. Place numbers already read the shared list, through group names.

They join the shared lexicon's words in milestone 4 (Kenny, 3 December), with a **register** tag on every colour:

- **`plain`:** the colours real place names use: Black, White, Red, Green, Grey, Blue, Yellow, Brown, Dun, Pale, Golden and Silver. Place and urban modules draw them at their present weights.
- **`rich`:** the lexicon's heraldic and jewel colours: Scarlet, Crimson, Azure, Jade, Emerald, Violet, Purple, Ivory, Sable, Amber, Copper, Bronze, Russet, Ashen and Iron. Place and urban modules draw them only:
  - in high fantasy;
  - under the grand or strange tone;
  - otherwise at a fifth of their weight (`lens.json` → `lexicon.richPlaceShare`, 0.2).
- **Directions become one concept with forms.** "North" has the adjective form "Northern", which replaces `directionAdj`.
- **Sea and hyperspace keep their own colours.** `seaColour` and `hyperColour` become setting-tagged selections of the shared colours. Brass and the space colours stay tagged for hyperspace.

The output change is listed by module in milestone 4's commit.

## 5. Names

### 5.1 Roles

Every person, holy, group and place reference in a shape or word is a **role** placeholder. The roles come from `fill.json`'s 59 labels, grouped:

| Group | Roles |
|---|---|
| people | person, founder, owner, lord, ruler, monarch, explorer, official, patron, commander, hero, historical figure, family, old personal name |
| holy | holy person, saint, deity, local deity |
| groups | folk, people, tribe, kingdom, realm, company |
| places | town, place, older place, earlier or district name, homeland place, native place, river |

A role carries context: gender, era, the culture asked for, and the grammatical form wanted (plain, possessive, `of`).

### 5.2 The filler returns the whole phrase

**The filler returns the whole phrase, including its title.** A shape writes `{holy}`, not `Saint {saint}`, and the filler returns "Saint Francis", "the Rain Spirit", "Liberty" or "[holy person]". Shapes that carry a title today ("Saint {saint}", "Mount Saint {saint}") are rewritten to role form in milestone 4.

### 5.3 Name sources

`names.json` lists, for each role group, the sources that can fill it:

- built-in lists;
- people tables (real or generated);
- Markov packs;
- another module (tribes, realms, settlement names);
- user packs;
- placeholders.

The people, real/generated/placeholders and invented modes of today keep their meaning.

## 6. Feature and setting

### 6.1 Mode 1: name a feature

> a **pass** in **mountain** country, by **forest** and **river**

- **The main setting is a hard filter.** Only rows that fit it, or are tagged for any setting, are drawn.
- **Each extra setting** a row also fits multiplies its weight by `lens.json` → `settings.extraBoost`, which starts at **3**. There are up to two extras, and a row fitting both takes both boosts (×9). Where a quarter of a feature's weight fits an extra, ×3 makes about half the names show one extra, and about three-quarters show at least one when two are chosen (§15).
- **Slot words get the same boost**, so `{tree}` leans to woodland trees when forest is an extra.
- **Picking a feature selects its default main setting**, which the user can change.

### 6.2 In the sentence

The "by …" part is optional and offers only settings with rows for the chosen feature. The existing culture, era, world, where, class and region links stay as they are.

### 6.3 The tagging pass

Milestone 5 gives rows the extra settings they truly fit: `{tree} Gap` gains forest, and falls shapes gain mountain. Each added setting is listed in `docs/single-tables-tagging.md` for review. A state with no extras draws exactly as before, because the main filter already admitted those rows.

**Target.** For each feature and each setting offered as its extra, rows fitting that extra hold **at least a quarter of the feature's weight**. Where the existing rows fall short, new shapes are written, such as "{tree} Gap", "{water} Head Pass" and "Ford Pass". Today the share is close to nothing (§15). The tagging doc reports the share for every feature and extra, before and after.

## 7. Dials

### 7.1 The four dials

| Dial | Decides | Default |
|---|---|---|
| **Naming style** | whose shapes, generic words, word order and fault rules (`hasEnglishRank`, the sixD town forms) | the culture |
| **People** | which culture fills the people roles | the culture |
| **Holy** | who fills the holy roles: a culture's saints or gods, spirits, non-religious names, or placeholders | the culture |
| **Land** | setting and biome: animals, trees, crops, terrain words, region | the culture's homeland, as `wilds.json` → `homeland` gives today |

### 7.2 What changes when the dials are split

- **Land words follow the land dial.** A culture's own fills (`own: true`) are drawn only while the land dial follows the culture. Once a land is chosen, the land's words are drawn instead. This undoes the 6b override for mixed states only.
- **Culture-keyed rules move to the dial they concern.** Grammar and form faults follow naming style. Person forms follow people.
- **Distinctness and coverage measure default states only.** A mixed state is allowed to resemble another culture.

### 7.3 Holy names across cultures (option c)

- **By default the holy dial follows the culture.** It never crosses to another culture at random.
- **The user may point it at another culture's saints or gods.** It may also point at **spirits** (descriptive and culture-neutral, such as "the Green Spirit"), **non-religious** names ("Liberty", "Concord") or **placeholders**.
- **Polynesian and Andean give descriptions, never names.** Holy set to either reads a table of English descriptions built from a role and a domain ("the Sea Ancestor", "the Mountain Mother"). No real deity, sacred place or holy person is named, and no entry translates a particular real sacred name. The table is checked against `real-places.json` and listed for Kenny's review.
- **Every other sensitive gate stays closed.** That covers deities, sacred places, pilgrim roads, faith kinds, calendars and sky lore, and the vehicles' sensitive roles.

### 7.4 `CLAUDE.md` wording (milestone 4 replaces the two rules)

> **Real gods.** Deity names in the deities module stay invented. In place and urban names, the holy dial decides whose holy names appear: by default the culture's own, never another culture's at random. The user may point the dial at any culture, at spirits, at non-religious names or at placeholders. Polynesian and Andean, set on the holy dial, give English descriptions only (role and domain), never a real or translated sacred name. Their other sensitive gates stay closed.
>
> **Saints.** A culture draws saints from its own list in its Christian eras by default. The holy dial may point at another culture's list.

### 7.5 Defaults

With every dial on the culture, no extras and no contents, every state draws exactly as before milestone 4, apart from the colour change of §4.4. That change goes in its own commit, so the dials can be checked against an unchanged baseline. The test is the full baseline at the default state.

## 8. A place and its contents (mode 2)

### 8.1 The sentence

> **everything in** a **pass** in **mountain** country, by **forest** and **river**

The result is the anchor's name, then its contents, grouped by kind. One level only: a pass and what is in it. Deeper chains come later.

> **Alder Gap** (pass)
> - Falls: Gapwater Force, the White Spout
> - Tracks: the Drovers' Ride, Alder Gap Road
> - Crossings: Beck Bridge
> - Built: the Gap Inn, the Watch Tower above Alder Gap
> - Settlement: Gapfoot

### 8.2 What can be inside

- **Each feature has a `contains` list of child features with weights** (pass: track, falls, crossing, fort, inn, hamlet, shrine, crag, …). Children may come from any setting, not only the main one.
- **A child feature is drawn by its contains weight times its fit to any chosen setting** (option C). Then its name is drawn as in mode 1, with the child's own default setting as main.
- **Default count:** 10 contents, between 8 and 12 by the quantity pill. Contents spread across kinds before any kind repeats. With 10 contents they cover **at least four kinds**, so the list reads as four or five short groups rather than one long list (§15).

### 8.3 Grouping

Contents are grouped by kind under the kind's plural heading (`plural` in today's kinds). Groups follow the `contains` order.

### 8.4 Referring to the anchor

- **Some shapes refer to the anchor** through `{anchor}`: "{anchor} Inn", "the Watch Tower above {anchor}". They are tagged `in: [features]`.
- **At most a third of a batch's contents mention the anchor** (`lens.json` → `contents.anchorShare`).
- **Contents are stored as patterns with `{anchor}` unfilled**, so a new anchor name re-renders them.

### 8.5 Regenerating

| Action | Effect |
|---|---|
| **Choose the anchor** | shows 5 candidates (`contents.candidates`); picking one re-renders the contents that mention it |
| **Regenerate the anchor** | new candidates; contents kept |
| **Regenerate one item** | that item only, same kind |
| **Keep** (pin) an item | it survives "regenerate the rest" and "regenerate all" |
| **Regenerate the rest** | every unpinned item |
| **Regenerate all** | anchor and every unpinned item |

- **Each item has its own seed**, derived from the batch seed, its index and its reroll count. Rerolling one item never changes another.
- **Insert into a note** writes the grouped list as markdown: the anchor as a bold line, and each kind as a list item with its names.
- **Saved as a preset**, the state keeps the anchor, the pins and the seeds.
- **The settlement kit already works this way for towns,** and its UI patterns are reused where they fit.

## 9. Modules and menus

- **The module menu keeps its entries.** Each place and urban module opens the new sentence with its setting as the main one and its kinds as the features offered.
- **Old presets, history rows and sentence states** map to feature, main setting and no extras, and draw as before.
- **Class** (natural, managed, constructed) becomes a tag on features and keeps its link.
- **Where** (home, new, settled) keeps choosing between sources.

## 10. Tests

1. **Schema:** every row of every table has only keys its type allows, and every tag value is in `tags.json`.
2. **Unique keys:** ids, region tags, biome tags and pool aliases are unique, and no batch tag shares a name with a base tag. This catches the `crag` fault.
3. **Parity:** milestone 1 adds a test that rebuilds each old table from the new ones and compares them row for row. It is retired with the old files in milestone 7.
4. **Baselines:** byte-identical after milestones 1 to 3, and at default states after 4 and 5.
5. **Dials:** a mixed state draws land words from the land, holy names from the holy dial, and nothing named for Polynesian or Andean.
6. **Contents:** rerolling one item changes only that item; pins survive "regenerate the rest"; a new anchor re-renders every mention of it; the anchor share holds over seeds 1–40.
7. **The existing suite** stays green, along with the sweep and the pairs check on fresh seeds.

## 11. Milestones

| M | Work | Output |
|---|---|---|
| **0** | Audit quick fixes: rename the German `crag` tag; remove the noun-list duplicates (English "Lea", Italian and Roman "Great Range", Irish "Meadow"); delete `GERMAN_GENERICS`; add 6c to the `eraMap` merge; regenerate and commit the four stale review docs | British mountain ridge shapes with "Crag" return, listed; nothing else |
| **1** | `tags.json`, the build (`npm run tables`), the three tables and `regions.json` from today's data; schema, unique-key and parity tests. Engines untouched | none |
| **2** | The 14 place modules, route names, sacred places and hyperspace charts read the new tables. Their old JSON stops being imported | none |
| **3** | The urban modules and the borrowed engines read the new tables | none |
| **4** | Roles and name sources; the four dials; holy option c; `CLAUDE.md` rules rewritten; place colours and directions join the shared lexicon (§4.4) | mixed states; colour draws, listed |
| **5** | Mode 1 sentence with main and extra settings; the tagging pass; pool aliases retire as shapes are rewritten to categories | states with extras; tagging listed |
| **6** | Mode 2: contents, grouping, anchor, regeneration, insert, presets | new mode only |
| **7** | Retire the old data files and the parity test; update `docs/vocabulary-pools.md`, the coverage readers and the review docs; summary for Kenny | none |

Each milestone ends with the full suite, the build, the sweep and the pairs check, and is committed and synced as `CLAUDE.md` says.

## 12. Handover from 7a-2

7a-2 finishes Part A (group 3 session 2, then group 4). Parts B and C then run **only for modules outside §1.1**. For the place and urban modules they are held and done on the new tables after milestone 5, where they measure default states. Batches 7b to 7d wait until milestone 5. Their content then goes straight in as tagged rows.

**Held from 7a-2** (finished at `99387d7`, 4 December). These are done after milestone 5, on the new tables:

- **Part B** (the 40% and 60% high-fantasy limits) and **Part C** (one shape at most a fifth of a culture's names), for every §1.1 module.
- **The realistic faults Part C found in §1.1 modules:** Chinese sacred places, and British grasslands.
- **The 15 realistic sweep lines** in §1.1 modules where a phrase follows a preposition (the "of the Black" fills). The tagging pass's rewrite of shapes to categories is the natural place to fix them.

## 13. Left for Kenny

1. **The icons:** none are needed for milestones 0 to 5. Mode 2 may need one for "everything in", and the agent lists it in milestone 6.
2. **The starting values** (§15) are tuned from samples after milestones 5 and 6.

## 14. Out of scope

- Nesting deeper than one level.
- Modules outside §1.1.
- New culture content beyond what the tagging pass and the holy descriptions need.
- storyForge screens, though the tables are written so that the headless core can read them unchanged.

## 15. Amendment, 3 December 2026: decisions and starting values

**Decided.**

- **Place colours and directions join the shared lexicon,** with the plain and rich register of §4.4.
- **`scar`, `dry` and `sand` keep separate land and sea weights** (§3.3).

**Starting values,** all set in `lens.json` and tuned after samples:

| Setting | Value | Grounds |
|---|---|---|
| `settings.extraBoost` | 3 | Today almost none of a feature's weight fits an extra. In mountain passes no shape names forest or water, and about a fifth of the weight has a creature or tree slot that words can lean. So the boost works only with the §6.3 tagging target of a quarter. At that share, ×2 gives about 40% of names showing one extra, ×3 about 50% and ×4 about 57%. With two extras the figures are about 64%, 75% and 82%. ×3 is "most names lean, none forced". |
| `contents.count` | 10 (8–12) | Name generators conventionally show ten per click. Ten is easy to scan when it is grouped into four or five kinds of about two each, since working memory holds three to five chunks. Studies of choice overload average out at no effect, so ten is not too many to pick from. |
| `contents.candidates` | 5 | One name is being chosen, so the candidates should fit in a single glance: three to five chunks. Rerolling costs nothing. |
| `contents.anchorShare` | a third | Unchanged. |
| `lexicon.richPlaceShare` | 0.2 | Joining the rich colours at full weight would give them 39% of land colour draws, against today's basic palette. A fifth keeps them occasional outside high fantasy and the grand and strange tones. |

## 16. Amendment, 4 December 2026: decisions after milestone 1

1. **Missing region values.** Milestones 2 and 3 keep today's two readings: a code in a row's `unset` list reads 1 in `regionMult` and 0 in `regionWeighted`. Milestone 4 replaces `unset` with explicit values. The 13 rows are British dialect rows, and the nine newer codes are Scandinavian and German regions, so they get **0** there: British dialect forms don't belong in those regions. The output change is listed.
2. **Words read by land and sea.** A word's `bt` may be a list. Each engine applies the first tag in the list that belongs to its own tag set: land tags for the land and place engines, sea tags (`sea…`) for the waters engine. Flamingo, Bitter and Salt carry `["dry", "seaDry"]`.
3. **Accepted from milestone 1:**
   - tier 6b–6d fills use `setting`, with `s` mapped to `sea`;
   - the `route` setting;
   - the role group `other` (battle, event, ship);
   - the four main-setting overrides (hill, ridge, pool, deep), reviewed in milestone 5.
4. **Milestone 5 also:**
   - puts the 32 pools in the fallback `word` category into real categories before any pool alias retires;
   - collapses culture-shape rows that differ only in `c`. Milestone 1 left 3,860 such rows in 1,244 groups, presumably to keep each culture's draw order. Collapsing them may reorder draws, so it waits until output may change.
5. **Scope moves.** Sacred places (`deity-names.json`), the borrowed British and colonial definitions (`place-shapes.json`, `colonial-shapes.json`) and the urban modules are converted **and** switched in milestone 3. Milestone 2 covers only what milestone 1 converted.
6. **Runtime size.** The runtime tables don't carry build-only fields. `from` moves to a provenance file under `scripts/tables/`, which nothing in `src/` imports. Every milestone reports the size of `main.js` before and after. `minify` stays off, as in Obsidian's sample plugin.

## 17. Amendment, 4 December 2026: decisions after milestone 2

1. **The loader stands in for now.** `src/tableData.ts` rebuilds the old-format data from the tables, so the engines are unchanged. That is right for milestones 2 and 3. Milestone 5 replaces it: engines query the tables directly by feature, setting, culture and category, and the loader retires with the old formats in milestone 7.
2. **`config.json` is temporary.** Milestone 7 moves what it holds into the tables: modules and kinds into `tags.json` as entry points and features, `where`, multipliers and `homeland` into `lens.json`, and route and hyperspace kinds into features. Nothing new goes into `config.json` without a line in the milestone's report.
3. **The place-word set in `fill/people.ts`.** It reads the north pools and batch region-tag keys directly. In milestone 4 it becomes a query on the words table (place categories), and `NORTH` stops carrying those lists.
4. **Load budget.** Milestone 2 raised cold load (requiring `main.js` with an Obsidian stub) from about 470 ms to about 690 ms, and the heap from 61 MB to 99 MB. From milestone 3, no milestone may leave load time or heap above the figures at `f2e0015`, as measured by `scripts/load-time.mjs`.
5. **Accepted from milestone 2:**
   - two commits instead of four;
   - the mix-order fix to the milestone 1 collapse (11,577 shape rows);
   - the `base` marker;
   - `NORTH` keeping the batch tags until milestone 4.

## 18. Amendment, 4 December 2026: milestone 3 Part B in three steps

1. **Load budget.** The budget is the agent's own measure at `f2e0015`, about 170 ms and 54 MB by `scripts/load-time.mjs`, not the figures in §17.4. Every step stays within it, and any engine that reads data at import becomes lazy, as Part A did.
2. **What the tables hold, and what they don't.** The tables hold shapes, words, names, regions and tags. **Module configuration stays as configuration.** That covers `settlement-kit.json` (section sizes, group line-up, positions, vessels), `lens.json`, and the settlement `fallbackOrder`. They don't convert.
3. **Biome definitions** (ids, labels, marks, what each biome offers) go into `tags.json`, as the definition of each biome tag. They don't go into `config.json`. Their word lists are already rows. User biome packs work exactly as today.
4. **Settlement sizes become a tag.**
   - A settlement template such as `"Saint {saint}": "hvtcg"` becomes a shape row with:
     - `feature: ["settlement"]`;
     - `sz: ["hamlet", "village", "town", "city", "great"]`;
     - `c` for its culture, and `e` from the era map;
     - `src: "settlement"`, or `"world"` for `world-place-names.json`.
   - Order follows today's key order, and the weight is 1 unless today's engine weights it.
   - Size maps on generics and affixes (`"Great": "vt"`) become `sz` on those word rows.
   - Choosing a size filters by `sz`, and "settlement" (any) draws all, as today.
5. **The borrowed grammars stay grammars.**
   - The British shapes (`place-shapes.json`) and the colonial patterns (`colonial-shapes.json`) build names from categories, tiers, structures and contexts. They are not lists of patterns, so they don't become shape rows.
   - **Their words become rows:** generics, affix forms and category fillers, tagged `src: "british"` or `"colonial2"`/`"colonial2a"`, with their tiers as weights and regions.
   - **Their grammar moves to `src/data/tables/grammars.json`:** categories (which also go into `tags.json`'s category hierarchy), structures and word orders (listed in `tags.json` as naming styles), group tier sets, prefix orders, contexts, and the traditions with their guides.
   - **Reference-only text** (examples, senses, source elements) moves out of runtime, to `scripts/tables/reference/`.
6. **The three steps.**
   - **3B:** the urban shape lists (streets, inns, buildings, monuments); `north5b.json`'s 1,641 shapes; sacred places (the place part of `deity-names.json`); biome definitions.
   - **3C:** the settlement templates and size maps: `tier6a–d.json`, `settlement-names.json`, `world-place-names.json`, and `north5b.json`'s settlement data.
   - **3D:** the borrowed grammars, as in point 5.
7. **Process.** Run the full suite before every push. Make the `ageing` timing test ("under a second") robust to a loaded machine: time it after one warm-up run, with a 3-second ceiling.

## 19. Amendment, 4 December 2026: after step 3B

1. **Urban kinds become features in milestone 5.** The features street, inn, building, monument and sacred are placeholders. Milestone 5 promotes each row's kind or kinds (tavern, chapel, mill, fort and so on) to real features. Mode 2's contains lists need them: a pass contains an inn, a shrine or a fort, not a "building".
2. **`inn-signs.json` converts in 3C, as word rows.** Sign words are vocabulary, and the words table holds every word except names.
3. **`config-urban.json` follows §17.2's rule:** it is temporary, it retires in milestone 7, and anything added to it is listed in the milestone's report.
4. **Every row key is described.** `tags.json` gains a `keys` section with a one-line meaning for every key that a shape, word, region or name row may carry. That includes the urban keys `list`, `kind`, `kinds` and `fn`. The schema test fails on any key without a description, so the key set can't grow unnoticed.

## 20. Amendment, 4 December 2026: after step 3C

1. **Compact the runtime tables first, in their own commit, before converting anything for 3D.** The heap is at its 54 MB limit, and `main.js` has grown from 10.3 MB to 14.4 MB. At `e92bf4d`, ids take 19% of the words table and 25% of the shapes table, and 44,258 of 45,006 word rows hold only a singular form.
   - The source tables don't change. They stay pretty-printed, with ids, for review and tests.
   - The build writes a compact runtime copy, and that copy is what `src/` imports. It drops ids, writes a singular-only form as a plain string, leaves out default values, and may store repeated values such as `cat`, `pool`, `src`, `setting` and `feature` as indexes into `tags.json`.
   - The loader expands rows as before, so output is unchanged.
   - Target after 3D: `main.js` under 11.5 MB and the heap at or under 50 MB, with load time still within budget.
2. **Key descriptions corrected** (checked against the engines):
   - `m`: the hyperspace medium a shape belongs to, sea or wind. It is drawn only when that medium, or both, is chosen.
   - `house`: on inn shapes, false means the shape already holds its house word (such as "Arms"), so no house word is added.
   - `bw`, `mw`: these limit the building or monument words to the ones listed. Absent means the whole shared list.
   - `rg` and `sx`: the existing descriptions are correct.
3. **`sz` in two forms** (size names on settlement rows, code strings on the older place-shape rows) is accepted until milestone 5, which unifies them on size names.
4. **Accepted from 3C:** `list` as an index; per-list word rows; the lazy reads; adding urban to the settlement feature; `config-urban.json`'s additions.

## 21. Amendment, 5 December 2026: milestone 4

1. **Accepted from milestone 3:**
   - the runtime compaction;
   - grammar categories kept in `grammars.json`;
   - prefix words kept in `prefixOrders`;
   - `colonial2` used for both parts in the `affixForm/colonial` pools. Milestone 5 tags part 2 and part 2a apart wherever the grammar knows which part a row belongs to.
2. **Grammar categories link to roles and word categories.** `grammars.json` gives each category a `fills` field naming the role (`monarch-ruler-or-dynasty` fills `monarch`) or the word category (`wild-animal` fills `beast`) it is filled from. A test checks every category is linked.
3. **The dials sit behind a mix switch** (Kenny, 5 December). The lens clause gains one link, ‹as one culture›. Set to ‹mixed›, it opens a clause after the lens links:

   > named in the ‹Roman› style, for ‹Aztec› people, with ‹spirits› for holy names, in ‹tropical island› land

   - **Each link defaults to the culture,** and shows the culture's name in muted text while it does.
   - **Only the §1.1 modules** offer the switch.
   - **Stored states without the switch** load as ‹as one culture›.
   - **The switch is saved** with presets and history.
4. **Milestone 4 runs in two prompts.** 4A and 4B do the engine work, then a report with samples for Kenny. 4C (the mix switch in the UI) and 4D (place colours joining the shared lexicon) come after.

## 22. Amendment, 5 December 2026: after steps 4A and 4B

1. **Accepted from 4A and 4B:**
   - the `{holyperson}` token;
   - `placeWordSet()`;
   - the region staying on the lens link rather than the land dial;
   - the `fills` links in `grammars.json`;
   - the test edits;
   - the three shapes left unrewritten.
2. **The people dial covers every person name.** In 4B it reaches only the filler path. Names the engines draw from their own person lists (Roman "Aelius" and "Tiberius" in a Roman-style, Aztec-people state) also follow the people dial. A list's own culture applies only while the people dial is unset.
3. **The land dial covers every land word.** In 4B it drops the own fills but leaves culture-tagged pool words, so Japanese cedar, bamboo, tea and monkeys still appear on tropical islands.
   - **Land categories:** with the land dial set, words in the land categories (beast, bird, creature, fish, tree, flora, crop, livestock) are drawn from the land's biome lists, not by culture tag. A culture-tagged land word is drawn only if it is also tagged for that biome.
   - **The rest follow naming style:** generics (cove, headland, lagoon), monsters, qualities and figures.
4. **Streets.** The holy dial gates the streets engine's saint shapes like every other engine.
5. **"the Mountain Mother" leaves the description table.** Female mountain beings in both traditions make it too close to a named sacred being. It goes in the "left out" list. The other ten exclusions stand, as the agent gave them.
6. **`CLAUDE.md` is edited by Kenny, not the agent.** Agents can't change their own standing rules.

## 23. Amendment, 5 December 2026: finishing milestone 4

1. **4D is accepted.** Kenny's side checked the re-recorded `lens-baseline`: of the 2,331 changed names, 2,141 differ only by a colour or direction word. The other 190 are later draws in the same batch, moved along by one place. They are all in the colour-reading modules.
2. **Why "Aelius" and "Tiberius" survived.** Milestone 1 gave the world settlement lists of people the category `word`. The people dial looks for person categories, so it never saw them:
   - `person` (109 rows), `emperor` (22), `founder` (34), `king` (40), `lord` (8), `monarch` (22), `pharaoh` (30) and `surname` (27) become person categories;
   - `holyname` (12) becomes holy.

   Check every other world, tier and settlement list for people under a non-person category the same way, and list what you recategorised. The people test then checks every person-category word, not a small set of Roman names.
3. **The land dial covers the waters engine:** its shape words, generics and land-category words, as §22.3 sets out.
4. **The Mountain domain leaves the description table.** The Andean Apus are mountain lords, guardians and ancestors, and both traditions have mountain deities. So every Mountain pairing goes:
   - Ancestor;
   - Father;
   - Guardian;
   - Elder;
   - Keeper of the Mountain.

   The left-out list gives the reason once.
5. **The mix switch reaches every §1.1 module:**
   - seas and bays, coasts and islands, sea charts;
   - routes, sacred places;
   - streets, inns, buildings, monuments;
   - settlement names and the settlement kit.

   Each is wired as `src/wilds/sentence.ts` is: state, sentence and presets.
6. **Kenny checks the switch in Obsidian.** Agents can't open the app. He reports anything that looks wrong.

## 24. Amendment, 10 December 2026: milestone 5 plan

1. **Milestone 4 is closed** (`a7d3930`–`3ec3d63`), including follow-ups 1–4:
   - whole Aztec names;
   - the refused "The";
   - substitution under the people and holy dials;
   - the dials in group names and the kit's groups.
2. **The loader stays as the engines' data layer.** §17.1's plan for every engine to query the tables directly is dropped. It would mean rewriting about twenty engines for no gain in output. The loader becomes the permanent **selection layer**: it serves each engine its rows in the shape that engine expects, and applies a state's extra settings and dials there. Milestone 7 still retires the old JSON files, `config.json` and `config-urban.json`.
3. **Mode 1 is the module sentence with extras.** A module stays the entry point, its setting is the main one, and its kinds are the features. The sentence gains the optional "by ‹…› and ‹…›" link (§6.2). Drawing features from other settings is mode 2's job (milestone 6).
4. **Milestone 5 runs in four steps:**
   - **5A, preparation:**
     - the extras in the selection layer;
     - urban kinds become features;
     - `sz` is unified;
     - the fallback `word` category is sorted;
     - colonial parts 2 and 2a are tagged apart;
     - Maya names are whole;
     - the pairs check is steadier;
     - rows that differ only in `c` are collapsed.
   - **5B, the sentence:** the "by" link, presets, and the review of the four main-setting overrides.
   - **5C, the tagging pass:** §6.3's target of a quarter, reviewed in `docs/single-tables-tagging.md`.
   - **5D, the held work:**
     - Parts B and C for the §1.1 modules;
     - the Chinese sacred places and British grasslands faults;
     - the 15 "phrase after a preposition" lines;
     - French and Italian street words for the streets pair.
5. **Maya generated names are whole,** as Aztec's are now. Fragments such as "Ek b" and "Jun umajun k" are faults.
6. **The pairs check runs on 30 fresh seeds, not 5.** On five seeds, three of the five cells over their limit were noise. Report the mean over seeds 21–50. A cell only counts as over its limit if it's over on that mean.
7. **Held outside brief 8:**
   - the epithets cell (Anglo-Saxon and Indian share one English epithet vocabulary), which needs Indian epithet content in a later bynames prompt;
   - a mix switch for the group names modal.

## 25. Amendment, 10 December 2026: the collapse is dropped

Item 8 of 5A is dropped. Merging rows that differ only in `c` reorders eight culture lists. That moves nearly every baseline and fails 21 tests, five of them statistical, and the gain is small. Load (96 ms) and size (9.33 MB) are already well within budget, and byte-identical baselines are the main safety net for the rest of brief 8. §16.4's collapse is withdrawn. Milestone 1's order-preserving collapse stays as it is.

5A closes at `9b8b8fa` (items 1–7), after a full suite and a push.

The tagging pass (5C) tags groups, not single rows. A tag applied to a shape goes to every row that shares its pattern, feature and setting, whatever its `c`. One decision then covers every culture's copy, which is what the collapse was meant to make easier.

Streets in 5D: the pairs check on seeds 21–50 adds Dutch and Slavic to French and Italian. Each of those four cultures gets street words of its own.

## 26. Amendment, 10 December 2026: step 5B

1. **5A is closed** at `12f8d28`: 1,795 tests pass, with the two known todos.
2. **The extras link.**
   - **Where it sits:** straight after the module's feature words.
   - **Default:** it reads ‹by nothing else›, in muted text.
   - **Choosing a setting** gives "by ‹forest›", and a second link appears: "and ‹nothing else›", muted.
   - **Choosing a second** gives "by ‹forest› and ‹river›".
   - **Clearing:** setting either link back to ‹nothing else› clears that extra.
   - **Example:**

     > Norman & British all mountain features of any kind, by ‹forest› and ‹river›, of the medieval era, …
3. **What it offers.** Only settings other than the main one that the module's own rows can tell apart: settings carried by at least one shape row the module admits, or by a word row its slots read. A module with nothing to offer shows no link. The menu grows as 5C tags rows.
4. **Which modules:** every §1.1 module, as with the mix switch.
5. **Saving.** Presets and history store the extras. Older states load with none.
6. **The four main-setting overrides** (hill, ridge, pool, deep) are reviewed in milestone 6, because a feature's default main setting matters only to mode 2's contents. 5B lists them for Kenny with the agent's reasons.

## 27. Amendment, 10 December 2026: the tagging pass

1. **Accepted from 5B:**
   - the `extra1`/`extra2` fields;
   - own fills not counted as offers;
   - the link's place in the settlement names and sacred places sentences;
   - hyperspace charts with no extras.

   The ridge feature's main setting becomes **mountain**, settled now. Hill, pool and deep stay as they are.
2. **Neighbours.** A setting offers as extras only its neighbours, listed in `tags.json` → `neighbours`:

   | Setting | Neighbours |
   |---|---|
   | mountain | forest, river, hill, moor, grassland, desert, coast |
   | forest | river, hill, mountain, wetland, farmland, grassland, coast |
   | desert | mountain, river, coast, grassland |
   | moor | hill, river, wetland, mountain, forest, coast |
   | wetland | river, coast, forest, farmland, moor, grassland |
   | grassland | river, hill, forest, farmland, desert, wetland |
   | hill | forest, river, farmland, moor, grassland, mountain |
   | farmland | river, hill, forest, grassland, wetland, moor |
   | river | mountain, forest, hill, moor, wetland, grassland, farmland, desert, urban, coast |
   | lands | mountain, forest, desert, moor, wetland, grassland, river, coast, hill, farmland |
   | sea | coast, river, mountain, forest |
   | coast | sea, river, wetland, mountain, forest, grassland, moor, urban |
   | chart | sea, coast |
   | urban | river, coast, hill, forest, farmland, mountain |
   | route | mountain, forest, moor, river, hill, coast, desert, wetland, grassland, farmland |
   | sacred | mountain, forest, river, hill, coast, moor, wetland, desert |
   | space, hyperspace | none |

   The link offers a neighbour only once the module has rows tagged with it (§26.3).
3. **Target.** For each module's **three main kinds**, and each neighbour of its setting, shape rows fitting that neighbour hold **at least a quarter** of the kind's weight while that extra is chosen. That share is counted before the ×3 boost. Other kinds are tagged where a shape truly fits, with no target. This narrows §6.3's "each feature".
4. **Two ways to meet it:**
   - **Tag existing shapes** that truly fit a neighbour. Tags go by group, as §25.3 sets out. Tagging an existing row changes nothing at defaults.
   - **Write new shapes** where too few fit. A new shape carries `onlyWith: [settings]` and is drawn only while one of those extras is chosen, so **defaults never change**. Describe `onlyWith` in `tags.json` → `keys`.
5. **Words.** Tag word rows with the settings they evoke, by category first: trees and woodland plants with forest; water generics, river fish and waterbirds with river and wetland; seabirds and shore words with coast; and so on. Then review the edges by hand. Word tags only change states with extras. They count towards the lean in the samples, not towards the target.
6. **New shapes follow every content rule in `CLAUDE.md`:**
   - English output;
   - no real or fiction names (check `real-places.json`);
   - loanwords checked;
   - tones and eras tagged;
   - shared (no `c`) unless a shape is truly a single culture's.
7. **Batches, each reviewed before the next:**
   1. the six wild lands;
   2. lands, rivers, hills and farmland;
   3. seas, coasts and charts;
   4. routes, sacred places, the urban modules and settlement names.
8. **Review.** `docs/single-tables-tagging.md` gives, per module, main kind and neighbour:
   - the share before and after;
   - the shapes tagged, by group;
   - the new shapes;
   - the word categories tagged.

## 28. Amendment, 10 December 2026: a lean you can see

1. **Batch 1 is accepted as built.**
   - That covers the admission fix, offers counting shapes only, the `ext` family and the `ev…` pools.
   - The lean is too weak, though. Kenny's side measured it on 2,000 names per state (Norman & British, medieval, seeds 1–200). This is the share of names drawn from a shape that fits a chosen extra:

   | State | Names from a fitting shape |
   |---|---|
   | mountains, by forest and river | 22% |
   | mountains, by forest | 10% |
   | mountains, by river | 20% |
   | mountains, pass, by forest | 0% |
   | forests, by river | 21% |
   | deserts, by mountain | 21% |
   | moors, by wetland | 20% |

   - **Why it's weak:**
     - The borrowed source route (the British grammar and settlement names) gives 25–40% of names and can't lean.
     - A weight share of a quarter, boosted ×3, reaches only about a third of the shape route.
     - Kinds outside the three main ones, such as pass, get nothing.
2. **The target becomes the lean itself, measured, not a weight share.** It replaces §27.3.
   - **How it's measured:** at kind Any, and at each target kind (point 3), over seeds 1–200, for Norman & British and for one second-tier culture of the module's choosing.
   - **What it must reach:**
     - **one extra:** at least **45%** of names come from a shape that fits it;
     - **two extras:** at least **60%** fit one or the other.
   - **No default may move.**
3. **Target kinds:** the module's three main kinds, **plus every kind with at least 20 shapes** in the module. Mountain pass is one of them.
4. **The source route steps back.** While any extra is chosen, the share of names a module draws from its borrowed source route is multiplied by `lens.json` → `settings.sourceShareWithExtras`, starting at **0.5**. With no extras, nothing changes.
5. **New shapes take varied forms.** Not only "‹word› ‹noun›" ("Water Peak", "Falls Pike") but also:
   - the "of the" order Kenny likes ("Pike of the Falls", "Glade of the Otters");
   - place prepositions ("Gap above the Beck", "Crag over the Woods");
   - compounds where English makes them ("Beckhead Pike", "Woodend Gap").

   No one form may hold more than half of a cell's new shapes.
6. **The boost stays ×3.** Tune with tags, shapes and the source share, not the boost.
7. **The measure is a test.** Add a test of §28.2 for every module tagged so far. It runs on fewer seeds if it must, but no fewer than 100.

## 29. Amendment, 20 December 2026: a lean that keeps the culture

1. **Accepted from the batch 1 top-up and batch 2:**
   - the lean targets met (58–92%);
   - the four forms;
   - the era fix for Walk;
   - Celtic as the second culture;
   - settlement and delegated kinds left out of the measure;
   - the test restructure.
2. **The fault: the extras wash the culture out.** Kenny's side measured mountain names, 1,000 per culture (seeds 1–100, medieval, home), overlap between cultures:

   | Extras | Range across pairs | Highest pair |
   |---|---|---|
   | none | 3–20% | Norse/German 20% |
   | by forest | 37–51% | Scottish/Japanese 51% |
   | by forest and river | 28–42% | Scottish/Japanese 42% |

   **There are three causes:**
   - The 5,408 new shapes are shared, with fixed English generics ("Gap Over the Hollies", "Col Beside the Ashes"), so every culture draws the same ones.
   - `signatureShareWithExtras` (0.3) cuts the culture's own shapes.
   - `sourceShareWithExtras` (0.25) cuts the culture's borrowed grammar.
3. **New shapes take the culture's generic.** Where a module has per-culture generic pools (the `n…` noun pools, such as `nMountainPeak`), a new shape uses the pool's slot in place of a fixed generic: "{nMountainPass} Over the {tree:pl}", not "Gap Over the Hollies". A culture then gets its own Hause, Bealach or Skarth. Fixed generics stay only where no pool exists.
4. **Tag the culture's own shapes too.** Culture shapes that truly fit a neighbour are tagged by group (§25.3), so the culture route leans as well.
5. **The levers are the minimum needed.** Raise `signatureShareWithExtras` and `sourceShareWithExtras` back towards 1 as far as the lean targets (§28.2) still hold. Report the values you end on. Start from **0.7** and **0.5**.
6. **The distinctness limit holds under extras.** With one extra and with two, no non-sibling pair of cultures may share more than **30%** of its names in any tagged module. Sibling pairs are allowed 60%, as before. This is measured on seeds 1–100 and tested beside the lean test.
7. **Political kinds in lands** (realm, shire, march and the like) are not terrain. List ten of the odd names, then take the new shapes out of those kinds unless a shape reads well. Political kinds leave the lean target.
8. **Pairs check.** Use the standard check on seeds 21–50 (§24.6), not seeds 11–15.

## 30. Amendment, 20 December 2026: after the culture fix

1. **The culture fix is accepted.** That covers:
   - the shares (source 0.4, signature 0.25);
   - the larger evoking pools, split between cultures by hash;
   - the political kinds of lands;
   - the deserts exclusion;
   - the dropped real-place words.

   Kenny's side read mountain names at seed 7. At kind Any the cultures keep their character under extras: Japanese "Crane Range Above the Fount" and "Samurai Range of the Lonely Zelkova", Norse "Juniper Troll Hills" and "Springfoot Fell", Scottish "Birchside Highlands".
2. **British dialect words have leaked to every culture.** The evoking pools give every culture beck, bourne, burn, rill, leat, weir and force. So Japanese and Norse get "Beck Gap", "Bourne Gap" and "Burnside Corrie".
   - Dialect words are limited to the cultures that use them: the British group, plus Norse and Scandinavian for beck, force and their kin.
   - Every other culture draws the plain words (stream, brook, spring, falls, pool).
   - The sweep's "English land word" check runs on states with extras, and passes.
3. **Mountain pass gets per-culture words.** Pass names are alike across cultures even with no extras ("Bear Gap", "Grey Gap", "Crow Gap"), because no culture has pass words of its own.
   - Add a per-culture pass pool of plain English words, four to six each. Examples: Hause, Nick, Gap and Pass for the English; Saddle, Gate and Notch where they suit.
   - No loanwords.
   - Give the pool slot to the pass shapes, both the existing ones and the new ones from 5C, as §29.3 does for other kinds.
   - **This changes default pass names.** Commit it on its own, and list the change by culture.
   - List the words in `docs/single-tables-tagging.md` for Kenny to review.
4. **Batch 3 follows §28 and §29 from the start:**
   - the measured lean (45% with one extra, 60% with two);
   - target kinds;
   - culture generic slots;
   - the four forms;
   - the distinctness limit under extras;
   - dialect words only where they belong.

   Kinds that aren't geography, like lands' political kinds, leave the target.

## 31. Amendment, 20 December 2026: after batch 3

1. **Batch 3 is accepted.** That covers:
   - the waters shares (source 0.4, signature 0.3);
   - the waters dialect list;
   - fixed names left out of the lean measure;
   - German "Dale" (a plain English rendering of *Tal*), which is not a fault.
2. **The 5d `bookNames` wobble is checked before anything else.** A first recapture changed `bookNames` entries that nothing in the batch touched, and a second didn't. With tables built lazily on first use, output may depend on which module ran first in a process. That would be a real fault.
   - Add a test that draws the recorded fixture states in a fresh process, then again after drawing every other module first. The two must match byte for byte.
   - Find the cause of any difference and fix it.
3. **Pass words, per culture.** Only Norman & British and British have pass words of their own, and every other culture shares one fallback list. So Scottish and Japanese passes still read alike ("Eagle Neck", "Wind Neck").
   - Give each core culture (§1 of the Northern Europe brief) and each second-tier culture a subset of plain English pass words that suits it, with at least two not in the fallback. Candidates include Gap, Pass, Nick, Notch, Saddle, Neck, Gate, Cleft, Slack, Step, Col, Defile, and Skarth, an English dialect word in Lake District names.
   - No loanwords outside `docs/loanwords.md`'s rules. Polynesian and Andean keep the fallback.
   - List them in the tagging doc for Kenny. This changes default pass names: commit it on its own.
4. **Batch 4 follows §28–§30:** routes, sacred places, streets, inns, buildings, monuments, settlement names and the settlement kit.
   - **Urban kinds that aren't tied to place leave the target, with a listed reason.** These include civic, learning, confinement, club and bar, in the same way as lands' political kinds.
   - **Settlement names are in scope.** "By river" should lean to fords, bridges and mouths, "by coast" to havens and sea-towns, "by hill" to heads and tops.
   - **The settlement kit** passes its extras through to each section's module.
5. **After batch 4, 5C is complete,** and 5D (the held work) follows.

## 32. Amendment, 21 December 2026: batch 4 in groups

1. **Accepted:**
   - the determinism test (no order dependence was found);
   - the pass words;
   - the Anglo-Saxon `bookNames` explanation (a core culture the 5d test allows to change).
2. **The four pass words that couldn't be looked up:**
   - **Col** and **Defile** are standard English words, found in every general dictionary, so they need no lookup. Add Col to the Alpine-leaning cultures (French, Italian, German, General) and Defile to the desert and steppe cultures. Each replaces a word in its list, so lists stay at five.
   - **Slack** is northern English and Scots for a hollow or pass. Add it for Scottish and Norman & British only.
   - **Skarth** is too obscure, and reads as invented. Leave it out.
   - Record these in `docs/loanwords.md` as plain English, needing no lookup. **This changes default pass names:** commit it on its own and list the change.
3. **Batch 4 runs in three groups, with a commit and a short report after each:**
   1. **Routes and sacred places.** The shape generator and the lean helper gain a route case (route kinds live in `config.routes.kinds`), and both engines gain the plan hook.
      - Sacred places has only 33 shape rows, so it needs new shapes to meet §28.2.
      - New sacred-place shapes name no real sacred site, and the sensitive gates stay closed.
   2. **Streets, inns, buildings and monuments.** The lean helper learns to measure rows tied to source lists (`list`), and each engine gains the plan hook. Urban kinds not tied to place leave the target (§31.4).
   3. **Settlement names and the settlement kit.**
      - Settlement names lean as §31.4 sets out.
      - The kit passes its extras to each section's module and adds no lean of its own. Its test checks that a kit by river gives river-leaning sections.
4. **Standards as before:**
   - the measured lean (45% with one extra, 60% with two);
   - culture generic slots;
   - four forms;
   - the distinctness limit under extras;
   - dialect words only where they belong;
   - shares tuned to the minimum needed, on seeds 301–400.

## 33. Amendment, 21 December 2026: after group 1

1. **Accepted:**
   - the §32.2 pass words;
   - group 1's tooling, including the source-list case, the plan hooks and the lean helper aliases;
   - the `!polynesian`/`!andean` exclusions;
   - rail, motor and space routes left out of the target.
2. **New sacred places must read as sacred.** Group 1's samples ("Mountain Beside the Sycamores", "Woodside Cliff", "Birchfoot Tree") read as plain landscape. At least half of each culture's new sacred-place shapes carry either a sacred word (Holy, Hallowed, Blessed, Shrine, Chapel, Sanctuary, Sacred) or a holy role slot (`{holyperson}`, `{god}`), for example "Holy Well Beside the Aspens" or "Shrine of the Rowans". Rewrite group 1's 40 accordingly. This changes only states with extras.
3. **A ceiling on the lean.** Extras should lean most names, not all. No cell may pass **85%**, with one or two extras. Retune the cells above it (deserts, sea charts, the Celtic route and sacred-place cells) by weight. The lean test checks the ceiling as well as the floors (45% and 60%).
4. **Group 2 needs a kind mapping per module.** Streets, inns, buildings and monuments keep their kinds in list names, `kind` or `feature`. Map each module's kinds to the features of §24.4 before tagging.
5. **Dialect words.** "Torfoot" for Scottish routes shows that Tor, a south-western English word, reaches Scotland. Apply §30.2's dialect limits to route and sacred-place words too.

## 34. Amendment, 21 December 2026: after the group 1 fixes

1. **Accepted:**
   - §33.2's sacred-place shapes, with literal sacred words rather than `{holyperson}` or `{god}` slots, so the sensitive gates stay closed;
   - Chapel left out, since it is a Christian word every culture would receive (§33.2 listed it in error);
   - §33.3's per-cell goals, the 0.6 lower bound on goals, and the retune tools (`retune-ceiling.mjs`, `retune-floor.mjs`, `lean-max.ts`);
   - two kinds exempt from the ceiling as inherent: a water kind with the river as an extra, and sea-chart roads;
   - §33.5's dialect limits, held in the shared dialect table for every module;
   - §33.2, §33.3 and §33.5 in one commit, and `scripts/checks/sample.ts`.
2. **Spread the sacred words.** All 40 new shapes now carry one, which is fine, but Celtic at seed 3 gives Sanctuary in four of ten names, three of them as "X-end/X-head Sanctuary". Across the 40 new shapes, and in the shapes each culture can reach:
   - no single sacred word appears in more than a quarter of them (a third for a culture that reaches fewer than eight);
   - all six words (Holy, Hallowed, Blessed, Sacred, Shrine, Sanctuary) are used across the 40, and every culture reaches at least three;
   - Shrine leans to the East Asian cultures, and Hallowed and Blessed to the British and Celtic ones, by weight, not exclusively.
   This changes only states with extras. Commit it on its own, before group 2, and keep §33.3's ceiling and floors.
3. **Pairs over the limit stay held.** streetNames French/Italian (36%) and Dutch/Slavic (36%) belong to 5D's street words for those cultures. Group 2 does not tune for them, but reports them again. epithets Anglo-Saxon/Indian (34%) is added to 5D's held list.
4. **Groups 2 and 3 go ahead as §32.3 and §33.4 set out.** Group 2 is a session of its own: stopping after it is expected.

## 35. Amendment, 21 December 2026: group 2 by module

1. **Accepted:**
   - §34.2 as built: three culture groups (East Asian, British, the others), 120 rows, and doubled weights normalised to each cell's total;
   - the kind mapping so far, with club, bar, civic, learning and confinement leaving the target.
2. **Held for 5D:** "Spring of Morwenna's Holy Well" puts a name that already ends in a water word into a water shape. A water-kind shape must not take a name whose last word is itself a water feature (Well, Spring, Pool, Burn and the like).
3. **Group 2 runs module by module, with a commit and a short report after each:** streets, then inns, then buildings, then monuments. Stopping after any module is expected. For each:
   - write its `MODULES` entry, with a list regex and a kind function;
   - add the plan hook at the engine's draw point (streets: `routePlans` in `src/streets/engine.ts`);
   - generate shapes as in group 1, within §33.3's ceiling and floors and §30.2's dialect limits;
   - the lean helper measures rows tied to source lists.
4. **Which kinds stay in the target.** A kind stays when the place plausibly shapes its name: a street by the river (Bridge Street, Quay Lane), an inn by the coast, a mill by water, a cairn on a hill. It leaves with a listed reason, as in §31.4, when the name comes from its function or its owner rather than its setting. Apply this to street district functions and monument kinds too. Statues, memorials and tombs probably leave, and crosses, stones, follies and figures probably stay, but judge from the lists.
5. **Monuments** are scanned at the start of their own step, not ahead of it.
6. **Group 3** (settlement names and the kit) follows group 2 unchanged, in its own session.

## 36. Amendment, 22 December 2026: after streets

1. **Accepted:**
   - the streets kind mapping (streets, squares, districts) and the word slots `{sw}`, `{jw}`, `{dw}`;
   - religious, rule, learning and military districts leaving the target;
   - the lens lever `urbanSignatureShareWithExtras` at 0.5 for the four urban modules, rechecked for each;
   - the ", by nothing else," default sentence, as in group 1;
   - the test changes, and `pairov.ts` and `pairnames.ts`.
2. **A larger square-word pool, per culture.** Cross takes three of ten names in both samples, because `{jw}` holds little more than Cross and Green. Give each culture five or six plain English square words from Square, Market, Green, Cross, Yard, Court, Close, Circus, Place, Parade and Plain, with at least two beyond Cross and Green, as for the pass words (§31.3). No loanwords outside `docs/loanwords.md`'s rules. List them in the tagging doc. If this changes default names, commit it on its own and list the change.
3. **Held for 5D:**
   - a compound join that doubles a vowel letter ("Coveend") needs a better join or no compound;
   - the river words in street shapes: "Runnel" came twice in ten French names, so check that street shapes draw from each culture's waters words (§29), not one shared pool.
4. **Group 2 carries on:** inns, then buildings, then monuments, one commit each, with stopping allowed after any of them. Inns need a kind function that keeps inn, tavern, eating, wayhouse and rest, and drops club and bar (§35.1).

## 37. Amendment, 22 December 2026: after the square words

1. **Accepted:**
   - the square words per culture, and the fallback for cultures not named;
   - the 371 default changes, all in streets, squares and settlement sections;
   - the kind argument for `scripts/checks/sample.ts`.
2. **Close is out for now.** It suits British and Scottish squares (a cathedral close), but the monument test reads any name ending in a junction word as a junction. Held for 5D: make that test era-aware, then offer Close to Norman & British, British and Scottish.
3. **Urban river words are fixed now, not in 5D.** §36.3's second item moves forward, so that inns and buildings don't inherit it. The square samples by river give "Court Beside the Ripple", "Market Below the Spate", "Yard Beside the Eddy", "Race Green", "Wash Green" and "Runnel Market". Ripple, Spate, Eddy and Wash describe how water moves, not a place a square or an inn can stand beside. Race and Runnel are real but obscure, and Runnel keeps repeating.
   - Urban shapes by river draw from **standing features**: Ford, Bridge, Weir, Mill, Quay, Wharf, Ferry, Bank, Brook, Stream, Water, Pool, Steps, Strand, and the culture's own dialect words where §30.2 allows (Beck, Burn, Bourne).
   - Each culture reaches at least six of them, from its waters words (§29) where they fit.
   - Motion words (Ripple, Spate, Eddy, Wash, Race, Runnel, Rill, Torrent) stay out of urban shapes. Wilds and waters keep them.
   - This changes only states with extras. Commit it on its own.
4. **Inns:** the plan hook gives each plan its overall chance across all four draw steps (culture, era, English signs, culture shapes), not only its weight within one step. The kind comes from the name's kind wherever a shape has no `kinds` field.

## 38. Amendment, 22 December 2026: after the urban river words

1. **Accepted:**
   - the pools `evRiverTown` and `evRiverTownCompound`, with eight standing features per culture by fixed hash;
   - Bourne limited to Norman & British, British and Anglo-Saxon;
   - the two test changes and the coverage reader text.
2. **Hand edits to generated files.** `src/coverageReaders.ts` and `docs/vocabulary-pools.md` were edited by hand. Teach the generator to write the same text, so the next regeneration doesn't undo it, and confirm that a regeneration leaves both files unchanged.
3. **Two small fixes to the river words, before inns.** They change only states with extras. Make them one commit, in `newShapes.mjs`, so all four urban modules get them.
   - **Steps is never a bare modifier.** "Steps Green" reads oddly. Steps may come before a street word ("Steps Lane") or after "the" ("Below the Steps"), but never before Green, Market, Cross, Yard, Court or another square word.
   - **Above and Below need a height.** "Market Below the Burn" reads oddly, because a stream has no up or down from a market. Above and Below take only Weir, Bridge, Mill, Ford, Ferry, Quay, Wharf and Steps. Brook, Stream, Water, Strand, Pool, Bank, Beck, Burn and Bourne take Beside or By.
4. **"Court Beside the Strand" stands.** Strand is an English street and shore word, as in the Strand.

## 39. Amendment, 22 December 2026: after the river-word fixes

1. **Accepted:**
   - the generator now writes the `nMountainPass` row and the 5b signature-word block, which regeneration had been deleting;
   - the height pool `evRiverTownHeight` for Above and Below, with Over, Beyond, Beside and By taking the whole pool ("over the burn" is good usage);
   - the two registry-only test changes.
2. **Group 2 carries on unchanged:** inns, buildings, then monuments, as §35.3 to §37.4 set out.

## 40. Amendment, 22 December 2026: after inns

1. **Accepted:**
   - the inns kind mapping (inn, tavern, eating, wayhouse, rest), club and bar leaving the target, and the new row key `xk`;
   - the new shapes in `inns:fantastic`, and the plan hook that gives each plan its overall chance across the four steps;
   - era shapes without new shapes: from the steampunk era on they hold 40% of draws, so extras lean at most about 60% there, which is not tuned for;
   - the five test changes and the ", by nothing else," default sentence.
2. **From here the planning session does the work in the repository itself**, with the same rules (`CLAUDE.md`), one commit per module and a short report after each.
3. **Buildings** read their kinds from the list (`rowKinds`): `kindShapes.‹kind›` is that kind's, a culture row names its `kind`, an era row its `kinds`, and a shared row serves every kind. New shapes go into `kindShapes.‹kind›` with the kind's own building word (`{bw}`). Civic, learning and confinement leave the target (§35.1).

## 41. Amendment, 22 December 2026: town senses and faith words

1. **Some hill and river words read otherwise in a town.** The building samples by hill gave "Sanctuary of the Law", "Shoulder Fortress" and "Chapel Beyond the Bank": a law, a body and a bank. The urban shapes by hill draw `evHillTown`, the hill pool without Bank, Law, Shoulder, Swell, Round, Terrace and Hump; the wild lands and places keep them. Bank leaves the urban river words too (and Bankside their compounds). This changes only states with extras, in streets, inns and buildings.
2. **A faith building's word follows the faith.** The new faith shapes draw the whole faith pool, so medieval Scotland got "Temple by the Strand" and "Shrine Beyond the Ferry", where its defaults say Kirk, Church and Chapel. Each faith cell now has two rows: Christian states draw only the church words (Church, Chapel, Minster, Abbey, Priory, Friary, Monastery, Hermitage, Cathedral), the others the rest of the pool. A culture draws one of the two, so the cell's weight is unchanged.
3. **Cells that land at the ceiling** on seeds 301–400 (84–85%) are lowered by §33.3's rule, as §33.3's two cells at exactly 85% were, so the test seeds do not tip them over. `retune-ceiling.mjs` takes the threshold as an argument.
4. **Commits run ahead of pushes.** The full suite takes over an hour here, so it runs once on the tree to be pushed, after a module and its record, and the report gives its result on that hash.

## 42. Amendment, 22 December 2026: monuments, and a place after a preposition

1. **Monuments** read their kinds as the buildings do (§40.3). **Cross**, **stone**, **tomb** and **folly** stay: a market cross by the bridge, a standing stone on the moor, a barrow or a cairn on the hill, a folly on the ridge. Tomb stays because its medieval words are barrows, cairns, mounds and howes, which take their names from where they lie. **Column**, **obelisk**, **arch**, **statue** and **memorial** leave the target: their names come from what they honour. **Figure** (the white horses and giants) has no monument word to take a new shape and is named from its place already, so it gets none.
2. **After a preposition, an urban shape names a place to stand by.** "Cairn by the Eagle" and "Cairn Beyond the Snow" do not read. For the mountain, the coast and the farmland, the preposition slot of all four urban modules draws the pool's features only (`evMountainNear`, `evCoastNear`, `evFarmlandNear`). The "of the" form keeps the whole pool ("Stone of the Gannet"): with the features there too, mountain pairs rose past the 30% limit.
3. The two tomb cells by coast and by river, which reached 88–93%, were lowered by §33.3's rule.

## 43. Amendment, 22 December 2026: settlement names and the kit (group 3)

1. **Settlement names lean to their neighbour,** as §31.4 sets out, and offer the river, the coast and the hill. The three engines lean in their own way:
   - **The world cultures** (Celtic and the other 35): their templates that already name the neighbour ("Mouth of the {#river}", "{adj} Headland", "{animal} Hill") are tagged with its setting, and each culture gains templates written for the three extras, in its own list `settlement-extras:‹culture›` (`scripts/tables/tagging/settlementLean.mjs`). By a river they are fords, bridges, mouths, ferries, weirs and mills; by the coast havens, ports, harbours, coves, bays, strands and quays; by a hill heads, tops, hills, brows, heights, crests and edges. Each culture takes five of each setting's seven words by a fixed hash, over its own adjectives, animals, trees, beasts, directions, colours and people ("Duncan's Ford", "Port of the Ravens", "Otter Brow"). Plain English throughout.
   - **The British and colonial grammars** draw the generics that fit (river crossings, bridges, ferries, mouths and confluences; havens, harbours, landing places, bays, coves and estuaries; hills, tops, heads, ridges and knolls), listed in `lens.json` → `settings.settlementLean`.
   - **One rule for the share:** for k extras the fitting shapes hold `k / (1 + k)` of the weight (the lens weight is 1), so one extra leans about half the names and two about two in three, in every culture alike. A culture whose own fitting templates already hold more keeps its stored weights. This is a rule, not a calibration, so there is no per-cell goal.
2. **The settlement lean is the settlement names module's own.** A place module's delegated settlement, the wild lands' native branch and the kit's neighbouring towns draw as before (`extras: []`), so the modules calibrated in groups 1 and 2 are unchanged.
3. **The kit** passes its extras to each section's module (it always did; the kit now offers them, because settlement names do). A kit by a river leans its streets, squares, inns, buildings and monuments to the river.
4. **Gaps:** the Interstellar era gets no new templates (its slots are space words), and Egyptian graeco-roman has none of the lists the new templates use, so it leans only by the coast, through its own harbour templates.

## 44. Amendment, 22 December 2026: 5D, the held work

1. **Done:**
   - **One water per sacred place.** "Spring of Morwenna's Holy Well", "Holy Lake by the Spring" and "Pool of Seeing of the Lake" name two waters; a sacred place whose name holds two water words is drawn again (§34.2).
   - **Compound joins.** A compound whose join doubles a letter or runs two vowels together ("Coveend", "Seaend", "Clifffoot", "Ashhead", "Bridgeend") is gone from the evoking pools, 32 in all, and `taggingShapes` checks the rule (§36.3).
   - **Each culture's river words in streets** was done by §37.3's town river words.
   - **Close** joins Norman & British, British and Scottish squares in place of Yard. The monument test reads a name's kind by era, and a word that is both a square and a street word as either (§38.2).
   - **Street words of their own** for French, Italian, Dutch and Slavic: each had Street, Alley, Lane and Way in the medieval era and so drew "Old Way" alike. French now has Rampart Walk, Quay, Passage, Gallery and Court; Italian Alley, Steps, Via, Arcade, Stair and Course; Dutch Dike Road, Canal Way, Wharf, Towpath and Dike; Slavic Wooden Road, Hill Road, Embankment and Road. Plain English. French/Italian falls from 36% to 10% and Dutch/Slavic from 36% to 17% (seeds 21–50).
   - **The 15 "phrase after a preposition" lines** were all Chinese river-side towns ("South of the Yuan", "Sunny Bank of the Yi") used inside another name. They now count as phrase towns, which a fill replaces.
   - **Part C** (one shape at most a fifth) on the place and urban modules: only inns are over, General 21% and Celtic 23%, both "the ‹adjective› ‹noun›", the English inn sign's own form; recorded in the ratchet. The Chinese sacred places and British grasslands faults no longer appear.
   - **Part B** (40%, siblings 60%, under high fantasy) on the same modules: the counts over are recorded in `styleOverLimit` so they cannot grow. `styleHeld` is empty.
2. **For Kenny: the town modules under high fantasy.** The place modules have 1 to 13 pairs over 40%, like the modules already ratcheted. The town modules have many: streets 476, monuments 89, inns 51, buildings 20. Under high fantasy 60% of names take the shared style route, and these modules' style shapes are few and plain, so most cultures' high-fantasy streets read alike. A lower style share for the four town modules (as §35 lowered their signature share) would part them; that changes a style-layer rule, so it waits for a decision.
3. **Still held outside brief 8:** the epithets cell (Anglo-Saxon and Indian share one English epithet vocabulary), which needs Indian epithet content.
4. **The town modules' high-fantasy share** (Kenny, 22 December: "reduce the share of high fantasy"): streets, inns, buildings and monuments take the style route 30% of the time instead of 60% (`styleLayer.share.modules`). Pairs over 40% fall from 476, 51, 20 and 89 to 1 (streets, Portuguese/Byzantine 42%), 0, 0 and 0. The style still shows: "Oath Market", "the Doomrune Lantern", "Wyvern Milestone".
5. **A folklore word leads its town name** (§44.6): a word of a culture's own folklore in streets, inns, buildings or monuments no longer follows a person, a trade, a place or an adjective ("Meier Mountain Spirit Green" is "Mountain Spirit Green"; "the Old Marsh Dragon Inn" is "the Marsh Dragon Inn"). "The" and anything after the word stay ("Gargoyle Tavern of Gautier"). Where the batch already has the name, a plain word tells it apart ("Old Firebird Pillar"). `src/townFolklore.ts`, run before the batch mending.
6. **A plural owner after "the" or a number** takes an apostrophe alone ("River of the Lions' Holy Rock", "Three Herons' Spring"), found in the baseline diff. Singulars stand ("the Ibis's", "the Negus's"), and so does a name that opens with "The" ("The Ras's Troops", "The Diodoros's Port Gun"). `src/grammarFix.ts`.

## 45. Amendment, 23 December 2026: tidy-ups after 5D

Kenny, 23 December: "Do 1 & 3", the culture pairs still over their limit and the sweep's "check by eye" samples.

1. **Epithets of the batch 6b, 6c and 6d cultures** (Indian, Aztec, Chinese, Arabic and the rest) no longer draw the Old English heroic words of the shared pool (Giver of Rings, Hall-Builder, Peace-Weaver, Spear-Breaker, Oath-Keeper, Winter-Born, Hawk-Master, Long-Shanks). Each takes a plain deed or look in its place (Wall-Builder, Road-Maker, Well-Digger, Far-Travelled, Bridge-Builder, Grey-Bearded, Sharp-Eyed, Swift-Footed, Even-Handed, Iron-Willed: `POOLS.epithets.preWorld`). No culture draws a beast its land never had: no horse for Aztec, Maya, Andean or Polynesian, no bear for Egypt, Ethiopia, the Bantu, West Africa or Polynesia. As with "Stone Circle" (6d fixes §2), the swapped word keeps its slot, so no other culture's list moves. On seeds 21–50, Anglo-Saxon/Indian falls from 34% to 14%, Italian/Aztec to 12%, Korean/Andean is 14%.
2. **Pairs on seeds 11–15:** two cells over, untuned: sky names French/Spanish 33% (limit 30%) and rivers Welsh/Cornish 30% (limit 25%). On seeds 21–50 they are 26% and 14%, so both are seed noise in shared European constellations and one-off river matches.
3. **Missing article after "of":** all 54 samples are right as they stand (Year of Frost, Crown of Frost, Hymns of Frost, First Month of Flood).
4. **English land words abroad:** 21 high-fantasy folklore landmarks of cultures outside Britain and the Norse lands used English dialect words. They now take plain ones: Tor to Crag, Tarn to Pool, Fen to Marsh, Mere to Lake, Down to Hill ("Sphinx Pool", "Jade Rabbit Crag", "Phoenix Marsh"). Left as they are, with reasons:
   - German and Dutch Fen, Dale, Beck, Mere and Tarn: plain renderings of Fenn, Tal, Bach, See (accepted in §31.1 and the 5a dialect table).
   - Parish in Christian European lands; Chinese "Fen", which is the Fen river; General, which draws British places by design.
   - **Found, for a later job:** the settlement kit's realm and the realms module draw British places for every culture whose realm forms are the shared ones (German, French, Dutch, Italian, Spanish, Portuguese), so a German town can sit in the "Duchy of Nun Calf Tor". Drawing the culture's own places instead reads badly, since those are phrases ("Lordship of Market Town of Hans"). It needs compound-style town names for those cultures. Lands' "{kingdom} Shire" also reaches every culture.

## 46. Amendment, 23 December 2026: realms named for a place

Kenny, 23 December: "Do the realm names" (the job found in §45.4).

1. **The fault had two forms.** With invented people (the settlement kit, and the `{realm}` other modules draw) a German, French, Dutch, Italian, Spanish or Portuguese realm read General's places, which are British ("March of Monk Small Mound"). With real or generated people it read the culture's own settlement names, which are mostly phrases ("Bastide of Jean Duchy", "Albrecht's Village Free City").
2. **One-word towns** for the six cultures, and for Iberian from its two halves: `realms.json` → `towns`, about 200 a culture, each a first and a last part in plain English after the parts that culture's towns are made of:
   - German: a tree, beast or mineral and a rock, castle, brook or forest (Lindenrock, Falconforest).
   - French: a quality and a mount, vale, keep or fountain (Highmount, Clearvale).
   - Dutch: a water bird or marsh plant and a dam, dike, sluice or polder (Herondike, Willowdam).
   - Italian: a noble beast, flower or stone and a tower, gate, rampart or terrace (Marblebridge, Laurelgate).
   - Spanish: a dry-land plant or beast and a spring, tower, pass or crag (Almondspring, Junipercrag).
   - Portuguese: a shore plant or sea bird and a cove, quay, cape or bay (Pinecove, Gullquay).

   No two cultures share a town. A join follows §36.3 (no doubled letter, no two vowels together), and `towns.not` lists the joins that are a real place, a company or a name from fiction.
3. **A settlement name that stands well inside another is kept** ("Saint Martin", "Fair Height", "Cork Oak Wood"). One with an owner or an "of", or that only says what kind of place it is ("Market Town", "New Hamlet"), gives way to a one-word town, chosen by the settlement name and the rest of the realm's name, so no draw of the batch's stream moves (`src/realms/towns.ts`).
4. **Only realms change, and the names other modules make from a realm.** A marsh, coast or event of the six cultures that is named for a realm now holds one of their towns ("Ottershingle Marshes End" is "Clearwood Marshes End"). Settlement names, the kit's own towns, bynames, groups and craft draw as before.
5. **Left as they are:**
   - General, which draws British places by design, and the Celtic nations, which are in Britain and Ireland.
   - Greek, Byzantine and the steppe cultures, whose invented realms take the plain land compounds ("Exarchate of Oakwick").
   - The kit's dynasty realms for the six cultures, which can take an English house name ("Darrow Lordship").
   - Lands' Shire: `{town}shire`, `{kingdom} Shire` and `{folkUncanny} Shire` reach French, Dutch, Italian, Spanish, Portuguese, Greek, Byzantine, Roman and Slavic lands. It is a lands shape, not a realm's name.

## 47. Amendment, 24 December 2026: Shire lands and ruling families

Kenny, 24 December: "Do the 3 items in the order you gave them" (the first two are here, both found in §46.5; the third is style batch 7c).

1. **Lands: no Shire in eleven European cultures** (Roman, Slavic, French, Dutch, Italian, Spanish, Portuguese, Iberian, Greek, Byzantine, and Greek & Byzantine). Three shared shapes reached them. Each now excludes them, and a shape of the same weight stands beside it for them alone:
   - `{town}shire` ("Olga's Townshire") gives way to `{nLandsShire} of {town}`: the culture's own word for a district, from its batch's list, by era ("Viscounty of Guy's Vineyard", "Territory of Long Ridge").
   - `{kingdom} Shire` ("The Golden Principality Shire") gives way to `{town} {nLandsShire}` ("New Town Starosty").
   - `{folkUncanny} Shire` ("Devil's Shire") gives way to `{folkUncanny} County`. It takes no word from the list, which holds peoples' and faiths' words ("Moorish Emirate", "Papal Domain") that must not follow "Devil's".
2. **Shire stays** in General and the British and Irish cultures, and in the German, Norse and Scandinavian lands, whose lists give Shire as the plain rendering of their own word (batch 5a).
3. **A ruling family of the six cultures of §46** (and Iberian) is one of the culture's own families where the realm's people are invented, as it already was with real people: "Kingdom of House Moreau", "Realm of the Hofmanns", in place of the English houses ("Darrow Lordship"). One draw of the stream is taken, as before.
4. **Left as it is:** Hundred, an English and Nordic word, still reaches every culture that draws the shared county shapes.

## 48. Amendment, 25 December 2026: no Hundred in continental Europe

Kenny, 25 December: "Fix the hundred issue too" (§47.4). The eleven cultures of §47.1 no longer draw Hundred, from any of its three sources:

1. **`{town} Hundred`** ("Citadel of Nicephorus Hundred") is drawn again in their lands, as an English rank already is in the cultures of briefs 6b to 6d (`hasForeignHundred`, src/tier6a.ts). The shape itself stays open, since each kind keeps six shapes open to General, so the other cultures' names do not change.
2. **The parish list** (`nLandsParish`, batch 5a) gave eight of them Hundred for the ancient and medieval eras ("Hundred of the Boar"). It is now Village Lands, already the word of other cultures' lists, in the same place in the list.
3. **The realm types** (batch 5c) filled each culture's list with Hundred Moot, an English court, and a land can be named after a realm ("The Hundred Moot of the Hill Folk Lands"). It is now Assembly, in the same place in the list, so only names that held it change. This reaches the realms module and every module that names a realm.

**Hundred stays** in General, the British and Irish cultures, and the German, Norse and Scandinavian lands, as Shire does (§47.2). A plain number ("Land of the Hundred-Headed Lord") is not touched.

## 49. Amendment, 25 December 2026: present-day words out of the steam age

Kenny, 25 December: "Please do fix" (the fault found in style batch 7c: "Solar Plain" and "Container Terminal" in steam-age names, realistic ones too).

1. **The cause.** The ten-word lists of batches 5a to 6d give their seventh and eighth words one tag for the steam age and the modern era together (`ST-MO`), so a word of the motor car, the wireless or the package holiday was read in the steam age as well. A few stood in the lists for the early modern era and the steam age (`EM-ST`: Collective Farm, Pipeline Dune, Pylon Ridge, Hangar Hill).
2. **The rule** is in one place, `scripts/tables/presentDay.mjs`: the line is about 1914. The generators (`make-north5a.mjs`, `north5b/modules.mjs`) take every era before the modern one off a present-day word. About 520 words are named by it, in every culture of the batches. Every list keeps at least three words for the steam age, so nothing was written to fill a gap.
3. **What stays,** because the steam age had it: railways, telegraphs, oilfields, factories, dams, reservoirs, hill stations, tourists, viewpoints, yachts, trawlers, state forest reserves, "Highway" by itself, "Resort Hotel", and "National Park" in America alone (1872).
4. **By culture:** "Commune" before a landscape word is of today in Chinese only (France and Italy had communes). "Council Area" goes in Scottish only, "Ring Road" stays in German, and the Norse keep their old "Ski Glade".
5. **Town names** have no era for each word, only for a list, so the present-day words in lists that also serve earlier eras gave way to older ones: Mongol Collective Farm, Airfield and People's Square (now Brickworks, Sawmill and Station Square), Arabic Airport and Pipeline (Shipyard and Lighthouse), Persian Pipeline (Brickworks), Ethiopian Wetland (Marsh). The same for the American inn sign "Interstate Exit" (Covered Bridge), which has no era.
6. **Money slang** of the 1920s and after (Smackers, Readies, Moolah, Lolly, Dosh, Wonga) starts in the modern era.
7. `tests/presentDay.test.ts` holds the tables, the batch lists, the settlement pools and the settlement eras to the rule.

## 50. Amendment, 31 December 2026: a place with its contents (milestone 6)

Kenny, 31 December: "Do 1, 2, & 3" (this is the first). §8 is built as written, with these choices where it left one open:

1. **Where it lives.** One new entry, "places and their contents", last in place names, in place of a second mode inside every module: the settlement kit is the same kind of page, and stays the way in for towns, which are not offered here. The modules' own menus, presets, history and names are untouched.
2. **The sentence** is written by the place's own module (its culture, era, world, region, land, mix, tone and people links, with their resets), with the place put in it: "Everything in a Norman & British pass, by forest and river, of the medieval era, …, 10 names in all." The count link offers 8 to 12. A place that two modules draw shows its country ("a hill in moor country"). A place is offered where its module draws it in the era and it can hold at least four kinds there.
3. **What a place holds** is `contains` in `tags.json`, written in `scripts/tables/contents/contains.mjs`: 43 places. `one` is the word after "in a". A chosen extra setting multiplies a kind that also belongs to it by `extraBoost`, and leans the names as it does in their module.
4. **Each name is drawn by its kind's own module** with the state's lens, so its safeguards, faults and gates apply. For Polynesian and Andean, as culture or as naming style, sacred places, houses of faith and pilgrim roads are never drawn. A settlement takes the place's own country where that has settlements, and farmland's otherwise. A kind with no new name to give (a short list) passes its place to another kind.
5. **Names after the place** are shape rows with `in` (92, in `scripts/tables/contents/anchorShapes.mjs`): `p`, and `alt` for a name that can't stand in front of a word ("Alder Gap Inn", "the Inn at the Door of the Winds"). No other module reads them (`shapeRows` leaves them out). The third is a ceiling; the usual share is about a fifth.
6. **On the page:** the place's other four names are links; a lock keeps an item, and dice redo one item, the place's name, the rest or everything. Generate counts as "redo all" while anything is kept and the kind of place is the same; a locked seed always draws afresh. No new icon was needed: the entry wears the list-tree icon.
7. **A preset holds what was drawn**, not only seeds: a table that changes later can't change a saved place. Redoing from it gives what redoing the original would have.
8. **Main settings (§26.6, §27.1) reviewed.** Hill, pool, deep and ridge stay as they are. River moves from mountain to river, and settlement from mountain to farmland; `station` and `maritime` become features of their own. Nothing but the contents reads a feature's main setting, so no module's names move.
9. **Tests:** `tests/contents.test.ts`. The line-up tests gained the new entry; no baseline changed.

## 51. Amendment, 31 December 2026: the old files are retired (milestone 7)

1. **The 24 files the tables replaced are out of the plugin's data.** They are now in `scripts/tables/source/`, as what `npm run tables` builds from: every shape, word and region row is still edited there and the tables are generated, as before (hard rule 5). Nothing in `src/` reads them. `scripts/tables/source/index.mjs` (`dataPath`, `dataFiles`) says where a data file is; the scripts and tests that read or walk the data use it, so every check still covers both places.
2. **`config.json` and `config-urban.json` are gone (§17.2, §19.3).** Their parts went to three places:
   - **`tags.json` → `modules`:** the entry of each of the 21 modules (any, eras, kinds and labels), hyperspace and routes included.
   - **`lens.json` → `placeWeights`:** `where`, the culture, era and kind multipliers, and the homelands. They are hand-written there, except the `north5a` line, which `scripts/make-north5a.mjs` writes.
   - **`tables/module-config.json`:** what is left, which is module configuration in §18.2's sense: safeguards, caps, series, sizes, labels, the deities' own data and the settlement files' settings.
3. **What §17.2 asked that isn't done:** route and hyperspace kinds are listed as kinds of their modules in `tags.json`, and are already features there; the kind lists were not merged into the feature rows, because a kind carries its module's own menu text, weight and class, and one feature can be a kind of several modules.
4. **The row-for-row comparison tests are retired:** eight in `tests/tables.test.ts` and the eleven of `tests/tableData.test.ts`. All of them passed on the final milestone 6 data, and everything the loader gives was compared once more, before and after this step: it is the same. In their place are tests that the tables are what the build writes, that no list is left empty, that a module's settings come together from the three files, and that no source file is back in `src/data/`.
5. **Kept:** `list` on a row (the loader puts each list back in its order with it) and `scripts/tables/provenance.json` (it says which source file a row came from, so which file to edit).
6. **No output changed:** no baseline was re-recorded.
