// The line-up: every module and group with its label and icon, in the order the switcher shows them (brief §5.1). Loads no engine and no name data.

import { GROUP_ICONS, SECTION_ICONS } from "../sectionIcons";
import { GROUP_LABELS, RETIRED_SECTIONS, SECTION_GROUPS, SECTION_LABELS, SECTION_ORDER, sectionGroup, SWITCHER_ORDER } from "../sections";
import type { GroupId, ModuleId, ModuleKind } from "./types";

export { historySection, SWITCHER_ORDER } from "../sections";

export interface ModuleInfo {
  id: ModuleId;
  label: string;
  group?: GroupId;
  /** An id in `GENERATOR_ICONS`. */
  icon: string;
  kind: ModuleKind;
  /** No longer offered. Its presets still run and its history lines still name it. */
  retired?: true;
}
export interface GroupInfo { id: GroupId; label: string; icon: string; modules: ModuleId[] }

/** The modules that aren't a sentence. */
const KINDS: Partial<Record<ModuleId, ModuleKind>> = { markov: "packs", settlementKit: "document", placeContents: "document", nameAgeing: "tool", nameTakeover: "tool" };

const info = (id: ModuleId): ModuleInfo => {
  const group = sectionGroup(id);
  return { id, label: SECTION_LABELS[id], ...(group ? { group } : {}), icon: SECTION_ICONS[id], kind: KINDS[id] ?? "sentence" };
};

export const MODULES: ModuleInfo[] = SECTION_ORDER.map(info);
export const RETIRED_MODULES: ModuleInfo[] = RETIRED_SECTIONS.map((id) => ({ ...info(id), retired: true }));

const isGroup = (id: ModuleId | GroupId): id is GroupId => id in SECTION_GROUPS;
export const GROUPS: GroupInfo[] = SWITCHER_ORDER.filter(isGroup).map((id) => ({ id, label: GROUP_LABELS[id], icon: GROUP_ICONS[id], modules: SECTION_GROUPS[id] }));
