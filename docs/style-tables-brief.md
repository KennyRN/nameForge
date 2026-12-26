# Style tables: brief

**Status:** agreed, 28 November 2026 (choices of 27 November; my calls in §1, §2 and §3 stand unless changed). Brief 7 of the table overhaul (`shared-lens-and-coverage-brief.md` §10). Follows brief 6, the second-tier tables, and its clean-up. Delivered in batches by style (§4), each with its own prompt and each reviewed before the next.

## 1. What changes

| # | Change | Agreed |
|---|---|---|
| 1 | Each fantastic style gets **words of its own**; the shared "fantastic" pool stops serving three styles | Own words per style |
| 2 | A style is a **shared layer** over any culture, mixed with the culture's own names | Shared style layer |
| 3 | **River names** is retired into rivers and inland waters; its presets still run | Retire it |
| 4 | **High fantasy** first, then **space opera and science fiction**; steampunk and the rest after | High fantasy; space opera and sci-fi |
| 5 | **Historic or low fantasy** stays one entry with realistic, as agreed in brief 2, and leaves the coverage targets | My call: open to change |

### 1.1 Hard rules

Every rule in `CLAUDE.md`, and brief 6's rules (`second-tier-tables-brief.md` §1.1 with its amendments to §16), hold. In particular:

- **Output stays the same where it should.**
  - Realistic output (the default) stays byte-identical for every culture, except where §6 changes it on purpose.
  - Stored presets run as saved.
- **No real names.**
  - No famous real names from fiction or games: no Tolkien races by their invented names, no franchise ships, factions, planets or species.
  - The real-names list gains a fiction section (§5.4).
- **The sensitive gates stay closed in every style.**

## 2. How a style works

The ships module already works this way (`ships-and-spacecraft-brief.md` §10.2); every module now follows it.

- **Share.** With a style chosen, **60%** of names take the style route and **40%** the culture's own routes. With culture General, the style takes **85%**. *My call: open to change.*
- **The style route** draws the style's own shapes and words.
- **The culture route.** It draws the culture's own shapes, with the style's words added to the culture's matching word lists at ×3. So a high-fantasy Welsh mountain can be "Dragon's Crag" or "the Dragon Hill", while a realistic Welsh mountain stays as now.
- **One layer per style,** shared by every culture. A style never writes per-culture content (§1, decision 2).
- **Tones** combine with styles as now; a style's entries may carry tone tags.
- **Era limits** stay as in `lens.json` → `styles`: high fantasy on AN, MD and EM; space opera on NF and IS; and so on.

## 3. Targets

| Cell | Target |
|---|---|
| Module × style (every style except realistic and low fantasy) | **16 words and 4 shapes** of the style's own, per module kind where the module has kinds (at least 8 words for each of its three main kinds) |
| Module × style × tone | 4 entries for each of grand, grim, light and strange where the module offers tones |
| Culture × future module (stars and space, hyperspace charts, spacecraft) | **12 words and 4 shapes** of the culture's own; the style layers supply the rest. *My call: open to change.* |

- **Counting.** Entries count only where they are a style's own: a word tagged for several styles counts for each, but the old shared `h: true` pool stops counting for all three fantastic styles once each has its own.
- **Not offered.** A module a style can't sensibly reach (sky lore under cyberpunk, say) is marked "not offered" in `lens.json` with a reason, and shown as excluded.

## 4. Batches

| Batch | Styles | Also |
|---|---|---|
| **7a** (in two: 7a-1 layer and sorting, 7a-2 content) | High fantasy | Retire river names (§6.1); pattern variety (§6.4) |
| **7b** | Space opera; science fiction (realistic in NF and IS) | The future modules' culture cells (§3); shared vehicle names (§6.2) |
| **7c** | Steampunk | Realms' steam age (§6.3) |
| **7d** | Contemporary fantasy, dieselpunk, cyberpunk, post-apocalyptic | Newspaper names, including "Mercury" (§6.5); menus offer the three new styles |

Each batch:

- works through the module groups in brief 5's order;
- commits per group;
- runs the sweep and the fresh-seed pairs check before reporting;
- stops at the end with a review doc and samples.

## 5. Content

### 5.1 High fantasy (7a)

Epic and mythic, rendered in English:

- dragons, wyrms and griffins;
- the elder races described, never named from fiction (the Fair Folk, the Deep Delvers, the Old Ones);
- lost kingdoms, ruined towers and sunken cities;
- runes, oaths and prophecies;
- the hero's sword and the dark lord's fortress;
- the high, the fallen and the ancient;
- magic as a trade (the Mages' Quarter, the Wand-Wrights).

Tone tags carry the range:

- **grand:** the Throne of Stars;
- **grim:** the Barrow of the Hollow King;
- **light:** the Tipsy Griffin;
- **strange:** the Clock That Dreams.

### 5.2 Space opera (7b)

- star empires, houses and their worlds;
- fleets, admirals and dreadnoughts;
- jump gates, the Rim, the Core and the Drift;
- ancient alien ruins and translated alien names ("the Ninefold Song");
- psychic orders;
- grand titles and old feuds across the stars.

### 5.3 Science fiction (7b)

Realistic in NF and IS, nearer and harder:

- survey codes and catalogue numbers alongside names;
- colonies named for founders, home towns and ideals;
- corporate stations and their asset tags;
- habitats, rings and tethers;
- the plain words of crews (Kettle, Long Haul, Second Chance).

Real star catalogue names may appear (they are real objects, not fiction); real spacecraft and mission names may not.

### 5.4 Fiction as real names

Add a fiction section to `src/data/real-places.json`:

- famous invented races, places, ships, factions, planets and species from novels, films, television and games;
- at least 150 entries across fantasy and science fiction.

Check every new entry against it. Generic genre words (elf, dwarf, orc, starship, android) are allowed; franchise names are not.

## 6. Housekeeping in these batches

### 6.1 River names retired (7a)

Retire `riverNames` into rivers and inland waters, as brief 3 retired the old place modules:

- its tables move or merge where rivers lacks them;
- its stored presets run through the retired path;
- it leaves the menus;
- the deferred cells for river names close.

### 6.2 Shared vehicle and arms names (7b)

At seeds 1–3, about 7,600 fixed names in ships, spacecraft, aircraft, land vehicles and arms appear in more than two cultures at once. They are mostly legacy names every culture draws. Extend the 6d A2 rule (no fixed name in more than two cultures at the same seed) to these modules: culture routes draw the culture's own, and legacy names fall to the style layers or to General.

### 6.2a Peoples, tribes and supernatural courts by style (7b)

After 7a-1, these three modules still draw every fantastic word whatever the style, so space-opera tribes can get dragons. In 7b, sort their fantastic words by style as 7a-1 did for the rest, and check that supernatural courts are offered only where a style gives them content.

### 6.3 Realms' steam age (7c)

Realms has no steam age. Add ST forms (empires and their colonies, republics and federations, chartered companies, the Concert and the Convention as invented forms) with the steampunk layer.

### 6.4 Pattern variety (7a)

Some cultures lean on one pattern: four of ten Japanese deity names start "the Great Kami of the …", and Mongol repeats "Maker" and "Pasture". Over seeds 1–40, no single shape may produce more than a fifth of a culture's names in any module. Rebalance shape weights first; add shapes only where a culture has too few. Test it.

### 6.5 Newspapers and the press (7d)

The "Mercury" list in §15 of the second-tier brief: each culture's newspaper words are its own outside the English-language cultures; style layers add the rest.

### 6.6 Later: fantastic settlement names

Settlement names has no fantasy switch, so it is not offered for any fantastic style in brief 7 (owner, 3 December 2026). It fills `[place]` in every module, so adding a style to it would change fills everywhere. A later brief may add a small share of fantastic town names ("Wyrmhold", "Elfhame") under the fantastic styles.

## 7. Tests

Per batch:

- **Coverage.** Every style cell at target or marked not offered, as a test reading the coverage report.
- **Realistic unchanged.** Realistic output byte-identical outside the batch's intended changes, against an M0 baseline.
- **The styles differ.** Over seeds 1–10, a style and realistic share at most 30% of names in any module and culture. Two styles on the same era share at most 25%. Under one style, two cultures share at most 40% (`styleLimit`), looser than realistic's 30% because the style layer is shared by design.
- **Fiction.** The fiction section of the real-names list is checked against every new fixed name and fill.
- **Self-checks.** The sweep and the fresh-seed pairs check run clean, with patterns added for any new fault.

## 8. Out of scope

- Per-culture style content.
- The twelve new modules.
- The nameForge core (storyForge) brief.
- Regions for second-tier cultures.

## 9. Amendment, 23 December 2026: batch 7b as built

The record is `docs/style-7b.md`. What differs from the sections above:

- **§5.3.** Science fiction is a style layer, tagged `realistic`, which only the plain near future and interstellar eras draw. No other realistic world changes.
- **§6.2.** A craft or arms name made only of shared words is given by two cultures. A culture whose tradition leans on a family of arms names keeps that family whole.
- **§6.2a.** Peoples and tongues draw space opera's words alone in the future eras. Tribal names have no era or style to sort by, and are unchanged. Supernatural courts are not offered in space opera.
- **§7, "The styles differ".** The 25% between space opera and science fiction, and the 40% between cultures, are recorded module by module in `tests/fixtures/style7b-limits.json` and may not grow. They are not met everywhere, because four names in ten come from the culture's own route in both worlds.

## 10. Amendment, 24 December 2026: batch 7c as built

The record is `docs/style-7c.md`. What differs from the sections above:

- **§5.** Groups and bynames choose a genre and had no steam age, so steampunk is a genre of its own there. Three vessel styles were added: smog and iron, contraption, and galvanic.
- **§6.3.** Realms has a steam age in both worlds. The Concert and the Convention are drawn in steampunk only.
- **§3.** Stars and space, hyperspace charts and supernatural courts are not offered in steampunk.
- **§7, "The styles differ".** The 30% between steampunk and the realistic steam age, and the 40% between cultures, are recorded module by module in `tests/fixtures/style7c-limits.json` and may not grow. They are not met everywhere.

## 11. Amendment, 25 December 2026: batch 7d as built

The record is `docs/style-7d.md`. What differs from the sections above:

- **§3.** Dieselpunk, cyberpunk and post-apocalyptic are worlds of their own beside the fantastic one, and the menus list them. Cyberpunk is not offered in lands, sea charts, sky lore or stars and space; none of the three is offered in supernatural courts, hyperspace charts or stars and space.
- **§6.5.** Each culture outside the English-language ones has newspaper words of its own. "Mercury" stays with the British cultures, American and Roman.
- **§7, "The styles differ".** The 30%, 25% and 40% are recorded module by module in `tests/fixtures/style7d-limits.json` and may not grow. They are not met everywhere: two styles on one era both keep the culture's own route, which is four names in ten.
