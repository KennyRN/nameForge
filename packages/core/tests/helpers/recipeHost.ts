// The recipe runner over a stand-in for Obsidian's vault and link resolver, for the tests that resolve a sentence's own names.
import type { App, TFile } from "obsidian";
import * as yaml from "../../../../node_modules/yaml/browser/index.js";
import { NoteFolder } from "../../src/registry/folder";
import { RecipeRunner } from "../../src/registry/recipeRunner";
import type { CoreEnv } from "../../src/registry/types";
import type { MixPackIndexEntry } from "../../src/nameParser";

const env: CoreEnv = { yaml: { parse: (text) => yaml.parse(text) as unknown, stringify: (value) => yaml.stringify(value) as string }, extraData: [] };

export class RecipeHost extends RecipeRunner {
  constructor(app: App, settings: { faithfulness?: number; strictness?: number }, index: MixPackIndexEntry[]) {
    const resolve = (link: string, from: string) => {
      const file = app.metadataCache.getFirstLinkpathDest(link, from) as TFile | null;
      return file ? { path: file.path, basename: file.basename, read: () => app.vault.cachedRead(file) } : undefined;
    };
    super(new NoteFolder({ list: () => [], resolve }, env, { faithfulness: 2, strictness: 3 }), env.yaml, settings, index);
  }
}
