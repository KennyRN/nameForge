// nameforge-core: nameForge's generators without a screen, for the Obsidian plugin and storyForge alike.
// Importing this loads no engine and no name data; `loadGenerators` does. Anything not exported here is internal.

import type { Generators } from "./registry/generators";
import type { CoreEnv, ExtraData } from "./registry/types";

// The line-up, its icons and its history labels.
export * from "./registry/registry";
export { GENERATOR_ICONS, type GeneratorIcon, ICON_DICE } from "./generatorIcons";
export { packTypeIconId } from "./registry/packIcons";

// The modules' shapes.
export type * from "./registry/types";
export type { PickerEntry, PickerType } from "./registry/picker";
export type { Generators, NoteKind } from "./registry/generators";

// Notes: the configuration note, packs and word lists, and the ways an aged or adopted name is inserted.
export * from "./registry/config";
export {
  applyTemplate, createCompoundNamesFileContent, createMixNamesFileContent, createNamesFileContent, createWordListFileContent, isCompoundPack, isValidNamePackContent, isWordListContent, type MixSourceRef,
  type NamesFileData, packNameFromBody, parseNamesFileContent, parseTemplateFields, parseWordListFileContent, type PlaceGenerator, sanitizePackNameForFilename,
} from "./nameParser";
export { AGEING_INSERT_FORMATS, type AgeingInsertFormat, DEFAULT_AGEING_INSERT_FORMAT, formatAgedName } from "./ageing/format";
export { DEFAULT_TAKEOVER_INSERT_FORMAT, formatAdoptedName, TAKEOVER_INSERT_FORMATS, type TakeoverInsertFormat } from "./takeover/format";
export { HYPERSPACE_GUIDE } from "./waters/guideText";

// Seeds.
export { mulberry32 } from "./markov";

export interface LoadOptions {
  yaml: CoreEnv["yaml"];
  /** Name data the host carries that the package doesn't. */
  extraData?: readonly ExtraData[];
}

let loaded: { options: LoadOptions; generators: Promise<Generators> } | undefined;

/** Loads every engine and all the name data, once; later calls give the same generators. What is loaded with stays fixed, so that a seed keeps its names. */
export function loadGenerators(options: LoadOptions): Promise<Generators> {
  if (loaded) {
    const same = JSON.stringify(ids(loaded.options)) === JSON.stringify(ids(options));
    if (!same) throw new Error("nameforge-core: the generators are already loaded with other extra data.");
    return loaded.generators;
  }
  const generators = import("./registry/generators").then((m) => m.createGenerators({ yaml: options.yaml, extraData: options.extraData ?? [] }));
  loaded = { options, generators };
  // A failed load can be tried again.
  generators.catch(() => (loaded = undefined));
  return generators;
}
const ids = (o: LoadOptions) => (o.extraData ?? []).map((d) => `${d.id}@${d.version}`);
