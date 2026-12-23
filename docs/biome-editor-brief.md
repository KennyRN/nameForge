# Biome editor

One window for every biome, in place of the Biome tab in Create Pack (`docs/land-brief.md` §9.4, `docs/wizard-retirement-brief.md` §5.3). The biome notes themselves are as they were: same folder, same format, only the lists that differ from the base.

Code: `src/biomeEditing.ts` (the rules, no Obsidian imports), `src/biomeEditor.ts` (the window). Tests: `tests/biomeEditor.test.ts`.

## 1. Where it opens

- **“Edit biomes…”**, the last item of every biome menu: the sentences' biome links, the “Land” link of a mix, and the Land button. It opens on the biome in use, or Temperate (Britain, where that is the default).
- **Create Pack's Biome button.**
- **The command** “nameForge: Edit biomes”.

## 2. Behaviour

- **The menu** lists the built-ins (“(your version)” where there is one), the user's own, then space. Choosing a biome writes nothing.
- **The name is fixed.** A built-in's first change makes a note named after it, which replaces it everywhere. The phrase is fixed too, except on the user's own biomes.
- **Duplicate** asks for a name and a phrase and makes a **linked** note: `based-on: "[[Temperate]]"`. A list that hasn't been changed follows the source: the user's version of Temperate if there is one, else the built-in. A name can't be a built-in's.
- **Reset** shows on the user's version of a built-in. After asking, it moves the note to the trash.
- **Save** is a button, lit once something has changed. Changing biome, duplicating or closing with unsaved changes asks first: Save, Discard or Cancel.

## 3. The boxes

| Tab | Boxes |
|---|---|
| Wildlife | Wild animals, Birds, Creatures |
| Plants | Trees, Plants |
| Farming | Crops, Livestock |
| Peoples | Lifeways, Sacred, Materials |
| Land and seasons | Ground, Resources, Seasons |
| Terrains | A row of terrains with their weights; the one picked shows its land and water phrases and words, and a terrain of the user's own also its shapes |
| Shapes | Shape groups, Shape generics |
| About | Phrase, description, what it's based on, shared words |

- One entry per line, its weight after it: `boar (2)`. Commas also separate entries, and pasted bullets are dropped. `// Pack name` lines work as in the note.
- Each box shows its number of entries, a mark (filled: not saved yet; a ring: the user's own list) and an icon that reverts it to its base.
- **Lists with older forms** (Britain's, and any written as a table) save as tables: a word that was there keeps its forms, a new one is a plain word. They take no weights.
- **What stops a save:** a word list emptied where its base has entries (exploration and expansion names can't draw from an empty list), brackets that aren't a weight, an unknown shape, and no terrain with a weight.

## 4. Saving

- A note is edited section by section. A changed list replaces its section, found under any of its accepted headings; a list equal to its base's is taken out; everything else stays word for word, unknown headings included.
- New sections go in the order of `docs/land-brief.md` §9.3.

## 5. Changes to how notes are read

- `[[Desert]]` means the user's version of Desert, else the built-in. Before, a link to a biome with no note fell back to temperate, and could match any note whose name ended the same way (“Cold Desert”).
- A listed section replaces its base's `//` lines too, as §9.3 says.
- A pack that lists terrain weights keeps the phrase and shapes of its base's own terrains.
- `universal-words: true` turns the shared words back on over a base without them.
- In a Britain-based note, a terrain's short words may be `-` lines, or empty.
