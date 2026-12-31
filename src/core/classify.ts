// What a note of the names folder is (brief §8.1), by its text alone.

import { isBiomePackContent } from "../biomePacks";
import { isBynameSafeguardPackContent } from "../bynames/safeguardPacks";
import { isGroupSafeguardPackContent } from "../groups/safeguardPacks";
import { isValidNamePackContent, isWordListContent, parseNamesFileContent } from "../nameParser";
import type { CompoundGenerator } from "../packs/compound";
import { isModulePresetContent, parseModulePreset } from "../presets";
import { isRealmSafeguardPackContent } from "../realms/safeguardPacks";
import { isSettlementSafeguardPackContent } from "../settlement/safeguardPacks";
import { isVocabularyPackContent } from "../settlement/vocab";
import { isSafeguardPackContent } from "../tribes/safeguardPacks";
import { isVesselSafeguardPackContent } from "../vessels/safeguardPacks";
import { type PickerType, presetKind } from "./picker";
import { isRecipeContent, parseRecipeContent } from "./recipeRunner";
import type { CoreEnv, ModuleId } from "./types";

export interface NoteKind {
  kind: PickerType | "wordList" | "biomePack" | "vocabularyPack" | "safeguardPack" | "unknownPreset";
  /** A compound pack's way of making names. */
  generator?: CompoundGenerator;
  /** A template, which the pack picker leaves out. */
  template?: true;
  /** The module a preset opens in; a settlement names recipe's too. */
  module?: ModuleId;
}

const SAFEGUARDS = [isSafeguardPackContent, isGroupSafeguardPackContent, isBynameSafeguardPackContent, isRealmSafeguardPackContent, isVesselSafeguardPackContent, isSettlementSafeguardPackContent];

export function classifyNote(text: string, basename: string, env: CoreEnv): NoteKind | undefined {
  if (isRecipeContent(text)) {
    const { recipe } = parseRecipeContent(text, undefined, env.yaml);
    return { kind: "recipePack", ...(recipe.template ? { template: true as const } : {}), ...(recipe.shape?.settlement ? { module: "settlementNames" as const } : {}) };
  }
  if (isModulePresetContent(text)) {
    const found = presetKind(parseModulePreset(text, basename));
    return found ? { kind: found.type, ...(found.module ? { module: found.module } : {}) } : { kind: "unknownPreset" };
  }
  if (isBiomePackContent(text)) return { kind: "biomePack" };
  if (isWordListContent(text)) return { kind: "wordList" };
  if (isVocabularyPackContent(text)) return { kind: "vocabularyPack" };
  if (SAFEGUARDS.some((is) => is(text))) return { kind: "safeguardPack" };
  if (!isValidNamePackContent(text)) return undefined;
  const parsed = parseNamesFileContent(text);
  return { kind: parsed.packType, ...(parsed.packType === "compoundPack" && parsed.compoundGenerator ? { generator: parsed.compoundGenerator } : {}), ...(parsed.template ? { template: true as const } : {}) };
}
