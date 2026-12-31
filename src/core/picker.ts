// The pack picker (the markov generator): the notes of the names folder it can run, what each is, and the lists a pack lets the user choose between.

import { findFamily } from "../groups/engine";
import { deityPresetModule } from "../deities/sentence";
import { joinCompoundParts } from "../markov";
import { type CompoundGenerator, compoundPartData, compoundPartsFor, compoundTitles } from "../packs/compound";
import { headingOptions, labelledLists, type SectionOption, sectionOptions, wholePackOption } from "../packs/sections";
import { findPackInIndex, isCompoundPack, isValidNamePackContent, type MixPackIndexEntry, type NamesFileData, parseNamesFileContent } from "../nameParser";
import { examplePacks } from "../templates";
import { THINGS_DATA } from "../things/engine";
import type { ParsedNote } from "./define";
import type { NoteFolder } from "./folder";
import { isRecipeContent, parseRecipeContent } from "./recipeRunner";
import type { CoreEnv, ModuleId } from "./types";
import { isModulePresetContent, parseModulePreset } from "../presets";

/** What a note is, which its icon shows. */
export type PickerType = "breakdownPack" | "listPack" | "compoundPack" | "placePack" | "mixPack" | "recipePack" | "tribalPreset" | "groupPreset" | "bynamePreset" | "vesselPreset" | "watersPreset" | "wildsPreset" | "realmPreset" | "routePreset" | "streetPreset" | "innPreset" | "buildingPreset" | "monumentPreset" | "kitPreset" | "contentsPreset" | "eventPreset" | "moneyPreset" | "calendarPreset" | "skyPreset" | "thingPreset" | "peoplePreset" | "deityPreset" | "nativePlacePreset" | "explorationPreset" | "expansionPreset";

/** One entry of the pack picker. */
export interface PickerEntry {
  path: string;
  label: string;
  /** The name a pack gives itself, which its history lines use; the label where it gives none. */
  name: string;
  type: PickerType;
  /** How a compound pack makes its names, which its icon shows. */
  generator?: CompoundGenerator;
  /** A built-in pack, offered while the user has none of their own. */
  example?: true;
  /** The lists the pack's names can come from, with the whole pack last; empty where there is no choice. */
  sections: SectionOption[];
  /** Whether whole-pack names can show the list each came from, and one that does. */
  tags: boolean;
  sample: { name: string; tag: string };
  /** What to tell the user when the pack is chosen. */
  notice: string;
  /** The module a preset opens in. */
  opensIn?: ModuleId;
  /** A preset of a module that is no longer offered: its sentence, as saved. */
  retired?: string;
}

const TAGGED: PickerType[] = ["listPack", "breakdownPack", "compoundPack", "placePack"];
const NO_SAMPLE = { name: "Alfred", tag: "male" };

/** A module preset's kind in the picker, its module and its saved sentence; undefined for a module this version doesn't know. */
export function presetKind(p: ParsedNote): { type: PickerType; module?: ModuleId; retired?: string } | undefined {
  // The order the plugin tests them in.
  if (p.preset) return { type: "tribalPreset", module: "tribalNames" };
  if (p.group) return { type: "groupPreset", module: findFamily(p.group.family)?.section as ModuleId | undefined };
  if (p.byname) return { type: "bynamePreset", module: p.byname.bynameModule };
  if (p.vessel) return { type: "vesselPreset", module: p.vessel.vesselModule };
  if (p.waters) return { type: "watersPreset", module: p.waters.watersModule };
  if (p.wilds) return { type: "wildsPreset", module: p.wilds.wildsModule };
  if (p.realm) return { type: "realmPreset", module: "realms" };
  if (p.route) return { type: "routePreset", module: "routeNames" };
  if (p.street) return { type: "streetPreset", module: "streetNames" };
  if (p.inn) return { type: "innPreset", module: "innNames" };
  if (p.building) return { type: "buildingPreset", module: "buildingNames" };
  if (p.monument) return { type: "monumentPreset", module: "monumentNames" };
  if (p.kit) return { type: "kitPreset", module: "settlementKit" };
  if (p.placeContents) return { type: "contentsPreset", module: "placeContents" };
  if (p.event) return { type: "eventPreset", module: "eventNames" };
  if (p.money) return { type: "moneyPreset", module: "moneyNames" };
  if (p.thing) return { type: "thingPreset", module: thingSection(p.thing.thingModule) };
  if (p.peoples) return { type: "peoplePreset", module: "peoplesTongues" };
  if (p.time) return p.time.timeModule === "sky" ? { type: "skyPreset", module: "skyNames" } : { type: "calendarPreset", module: "calendarNames" };
  if (p.deity) return { type: "deityPreset", module: deityPresetModule(p.deity.deityKind) };
  // Place modules split brief §9.3: a retired module's preset runs as saved, and opens nowhere.
  if (p.nativePlace) return { type: "nativePlacePreset", retired: p.nativePlace.description };
  if (p.exploration) return { type: "explorationPreset", retired: p.exploration.description };
  if (p.expansion) return { type: "expansionPreset", retired: p.expansion.description };
  return undefined;
}

const thingSection = (key: string) => THINGS_DATA.modules.find((m) => m.key === key)?.section as ModuleId | undefined;

/** The lists a pack lets the user choose between. A mix offers its sources' headings. */
function sectionsOf(parsed: NamesFileData, index: MixPackIndexEntry[]): SectionOption[] {
  if (parsed.sectioned && parsed.sectioned.sections.length > 0) return sectionOptions(parsed.sectioned);
  if (isCompoundPack(parsed)) {
    const titles = compoundTitles(compoundPartData(parsed));
    return titles.length > 0 ? [...titles.map((t) => ({ label: t, request: { section: t } })), wholePackOption()] : [];
  }
  if (parsed.packType !== "mixPack") return [];
  const out = new Map<string, SectionOption>();
  for (const ref of parsed.mixSources ?? []) {
    const source = findPackInIndex(index, ref.packName)?.parsed.sectioned;
    for (const option of source ? headingOptions(source) : []) if (!out.has(option.label.toLowerCase())) out.set(option.label.toLowerCase(), option);
  }
  return out.size > 0 ? [...out.values(), wholePackOption()] : [];
}

/** The pack's first heading and one of its names. */
function sampleOf(parsed: NamesFileData): { name: string; tag: string } {
  if (isCompoundPack(parsed)) {
    const data = compoundPartData(parsed);
    const title = compoundTitles(data)[0];
    const fragments = compoundPartsFor(data, title).map((names) => names[0]).filter((n) => n !== undefined);
    if (title && fragments.length > 0) return { name: joinCompoundParts(fragments, parsed.compoundJoining ?? "joined"), tag: title };
  }
  const first = parsed.sectioned && labelledLists(parsed.sectioned).find((l) => l.tag);
  return first ? { name: first.names[0], tag: first.tag! } : NO_SAMPLE;
}

const packEntry = (path: string, label: string, parsed: NamesFileData, index: MixPackIndexEntry[], error?: string): PickerEntry => ({
  path,
  label,
  name: parsed.packName || label,
  type: parsed.packType,
  ...(parsed.packType === "compoundPack" && parsed.compoundGenerator ? { generator: parsed.compoundGenerator } : {}),
  sections: sectionsOf(parsed, index),
  tags: TAGGED.includes(parsed.packType),
  sample: sampleOf(parsed),
  notice: error ?? "",
});

const plain = { sections: [], tags: false, sample: NO_SAMPLE };

/** What the picker offers: the folder's packs, recipes and presets by path, or the built-in examples where it has none. */
export async function pickerEntries(folder: NoteFolder, env: CoreEnv): Promise<PickerEntry[]> {
  const index = await folder.packIndex();
  const catalogue = await folder.catalogue();
  const out: PickerEntry[] = [];
  for (const { note, content } of await folder.contents()) {
    const at = { path: note.path, label: note.basename, name: note.basename };
    try {
      if (isRecipeContent(content)) {
        const { recipe, problems } = parseRecipeContent(content, catalogue, env.yaml);
        if (!recipe.template) out.push({ ...at, ...plain, type: "recipePack", notice: problems.join(" "), ...(recipe.shape?.settlement ? { opensIn: "settlementNames" as const } : {}) });
      } else if (isModulePresetContent(content)) {
        const parsed = parseModulePreset(content, note.basename);
        const kind = presetKind(parsed);
        if (kind) out.push({ ...at, ...plain, type: kind.type, notice: parsed.problems.join(" "), ...(kind.module ? { opensIn: kind.module } : {}), ...(kind.retired !== undefined ? { retired: kind.retired } : {}) });
      } else if (isValidNamePackContent(content)) {
        const parsed = parseNamesFileContent(content);
        // Templates are never offered.
        if (parsed.template) continue;
        const applied = await folder.withTemplate(note.path, parsed);
        out.push(packEntry(at.path, at.label, applied.parsed, index, applied.error));
      }
    } catch {
      continue;
    }
  }
  if (out.length > 0) return out.sort((a, b) => a.path.localeCompare(b.path));
  return examplePacks().map((e) => {
    const parsed = parseNamesFileContent(e.content);
    return { ...packEntry(e.path, parsed.packName || e.path, parsed, []), example: true as const };
  });
}
