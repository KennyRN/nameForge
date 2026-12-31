// What a place with its contents needs around the engine: which safeguard lists to load, and what a press of Generate does with the items that are kept.

import { BUILDING_DATA } from "../buildings/engine";
import { DEITY_DATA } from "../deities/engine";
import { INN_DATA } from "../inns/engine";
import { ROUTE_DATA } from "../routes/engine";
import { findFeature } from "../tableData";
import { WATERS_DATA } from "../waters/engine";
import { wildsDataOf } from "../wilds/engine";
import { anchorModule, type Contents, type ContentsModule, type ContentsOptions, type ContentsSafeguards, generateContents, isWatersModule, rerollAll, sourceOf } from "./engine";

export interface GuardLists { block: string[]; flag: string[]; flagListBlocks: boolean }

/** The built-in safeguard lists the place and its contents are checked against, by module, for the modal to join the user's packs to. Monuments have a loader of their own. */
export function contentsGuardLists(o: ContentsOptions): [Exclude<keyof ContentsSafeguards, "monuments">, GuardLists][] {
  const module = anchorModule(o.anchor, o.setting);
  const modules = new Set<ContentsModule>([module]);
  for (const c of findFeature(o.anchor)?.contains ?? []) {
    const s = sourceOf(c.feature, module);
    if (s && (s.engine === "wilds" || s.engine === "waters")) modules.add(s.module);
  }
  const plain = (block: string[]): GuardLists => ({ block, flag: [], flagListBlocks: false });
  return [
    ...[...modules].map((m): [ContentsModule, GuardLists] => [m, plain(isWatersModule(m) ? WATERS_DATA.safeguards.earthly : wildsDataOf(m).safeguards[m])]),
    ["routes", ROUTE_DATA.safeguards],
    ["inns", INN_DATA.safeguards],
    ["buildings", BUILDING_DATA.safeguards],
    ["sacred", DEITY_DATA.safeguards],
  ];
}

/** Generate: a new place, unless items of this kind of place are kept, which stay while everything else is redone. A locked seed always draws afresh. */
export function pressGenerate(current: Contents | null, options: ContentsOptions): Contents {
  const same = current && current.options.anchor === options.anchor && current.options.setting === options.setting;
  if (!same || options.seed !== undefined || !current.items.some((i) => i.pinned)) return generateContents(options);
  return rerollAll({ ...current, options: { ...options, count: options.count ?? current.options.count, seed: current.options.seed } });
}
