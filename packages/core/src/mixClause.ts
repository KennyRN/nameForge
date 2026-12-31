// Brief 8 §21.3 (milestone 4C) and §23.5: the mix clause for the modules whose sentence reads a culture menu. It builds the switch and the dials' clause from the lens culture link and the biome
// catalogue, as the wild lands sentence does. No Obsidian imports.

import { type BiomeCatalogue, BUILT_IN_BIOMES } from "./biomes";
import { biomeClashes, biomeMenuItems } from "./biomeMenus";
import { mixSegments, type MixSegment, type MixState } from "./mixSentence";
import { WILDS_DATA } from "./wilds/engine";

/** The switch and, when mixed, the dials' clause. `cultureSeg` is the lens culture link of the sentence; the land menu is every biome the catalogue offers. */
export function mixClauseFor(
  state: MixState & { culture: string },
  cultureSeg: { choices: { id: string | undefined; label: string; group?: string }[]; text: string },
  catalogue: BiomeCatalogue = BUILT_IN_BIOMES,
): (string | MixSegment)[] {
  const biomes = [...catalogue.all, ...catalogue.space];
  const homeland = biomes.find((b) => b.id === WILDS_DATA.homeland[state.culture]) ?? biomes.find((b) => b.id === "temperate");
  return mixSegments({
    state,
    cultureKey: state.culture,
    cultureLabel: cultureSeg.text,
    cultures: cultureSeg.choices.map((c) => ({ id: c.id, label: c.label, ...(c.group ? { group: c.group, heading: c.group } : {}) })),
    lands: biomeMenuItems(biomes, (b) => b.label, biomeClashes(biomes)).map((b) => ({ id: b.id, label: b.label, ...(b.tip ? { tip: b.tip } : {}), ...(b.heading ? { heading: b.heading } : {}) })),
    homelandLabel: homeland?.label ?? "temperate",
    landLabel: (id) => biomes.find((b) => b.id === id)?.label,
  });
}
