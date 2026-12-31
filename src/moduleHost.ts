// The plugin's side of the generators' definitions (docs/nameforge-core-brief.md §4, §5): the names folder as notes, each module's choices for the session, and what its sentence reads.

import { type App, normalizePath, parseYaml, stringifyYaml, TFile } from "obsidian";
import { NoteFolder } from "nameforge-core/internal/registry/folder";
import { createGenerators, type Generators } from "nameforge-core/internal/registry/generators";
import type { CoreEnv, ModuleContext, ModuleDefinition, NoteRef, NotesSource } from "nameforge-core/internal/registry/types";
import { folderNotes } from "./folderNames";
import type { NameForgeSection } from "nameforge-core/internal/sections";

const env: CoreEnv = { yaml: { parse: (text) => parseYaml(text) as unknown, stringify: (value) => stringifyYaml(value) }, extraData: [] };
let made: Generators | undefined;
/** Made once: every window shares them. */
const generators = (): Generators => (made ??= createGenerators(env));

export class ModuleHost {
  /** Each module's choices, for the session. */
  private readonly states = new Map<NameForgeSection, unknown>();
  private readonly contexts = new Map<NameForgeSection, { stamp: string; context: ModuleContext }>();

  constructor(
    private readonly app: App,
    private readonly folder: () => string,
  ) {}

  get generators(): Generators {
    return generators();
  }

  note(file: TFile): NoteRef {
    return { path: file.path, basename: file.basename, read: () => this.app.vault.cachedRead(file) };
  }

  /** The names folder's notes, with links found as Obsidian finds them. */
  readonly notes: NotesSource = {
    list: () => folderNotes(this.app, this.folder()).map((f) => this.note(f)),
    resolve: (link, from) => {
      const file = this.app.metadataCache.getFirstLinkpathDest(link, from);
      return file instanceof TFile ? this.note(file) : undefined;
    },
  };

  /** A note by its path. */
  noteAt(path: string): NoteRef | undefined {
    const file = this.app.vault.getFileByPath(normalizePath(path));
    return file instanceof TFile ? this.note(file) : undefined;
  }

  /** The folder's packs as they are now, for the pack editor. */
  packIndex(settings: { faithfulness?: number; strictness?: number }) {
    return new NoteFolder(this.notes, env, { faithfulness: settings.faithfulness ?? 2, strictness: settings.strictness ?? 3 }).packIndex();
  }

  module(section: NameForgeSection): ModuleDefinition {
    return this.generators.module(section);
  }

  state(section: NameForgeSection): unknown {
    if (!this.states.has(section)) this.states.set(section, this.module(section).defaultState());
    return this.states.get(section);
  }

  setState(section: NameForgeSection, state: unknown): void {
    this.states.set(section, state);
  }

  /** What a sentence can be drawn from at once: the notes as last read, whichever module read them. */
  known(section: NameForgeSection): ModuleContext {
    return (this.contexts.get(section) ?? [...this.contexts.values()].pop())?.context ?? this.generators.blankContext();
  }

  /** What the module's sentence reads, from the notes as they are now; read again only when a note has changed. */
  async context(section: NameForgeSection): Promise<ModuleContext> {
    const stamp = folderNotes(this.app, this.folder()).map((f) => `${f.path}:${f.stat.mtime}`).join("|");
    const last = this.contexts.get(section);
    if (last?.stamp === stamp) return last.context;
    const context = await this.module(section).prepare(this.notes);
    this.contexts.set(section, { stamp, context });
    return context;
  }
}
