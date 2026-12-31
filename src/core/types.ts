// The shapes a host works with (nameforge-core brief §4, §5): the notes it supplies, the sentence it draws, and what a run asks for and gives back. No Obsidian imports.

import type { GeneratedName } from "../names/engine";
import type { NameForgeSection, SectionGroup } from "../sections";
import type { Contents } from "../contents/engine";
import type { Kit } from "../settlement/kit";
import type { NoteFolder } from "./folder";
import type { Biome, BiomeCatalogue } from "../biomes";
import type { BynamePackInfo } from "../bynames/sentence";
import type { PickerEntry } from "./picker";

/** One note of the names folder. */
export interface NoteRef {
  /** A stable id the host understands: the vault path in Obsidian, the file path elsewhere. */
  path: string;
  /** The file's name without its extension. */
  basename: string;
  read(): Promise<string>;
}

/** The names folder, as the host supplies it. The core never lists or reads files itself. */
export interface NotesSource {
  /** The folder's markdown notes, top level only. */
  list(): Promise<NoteRef[]> | NoteRef[];
  /** The note a link names, as the host resolves links from `fromPath`. Without it the folder's notes are matched by path, then by file name. */
  resolve?(link: string, fromPath: string): Promise<NoteRef | undefined> | NoteRef | undefined;
}

/** The host's YAML, so that notes stay exactly as it writes them. */
export interface Yaml {
  parse(text: string): unknown;
  stringify(value: unknown): string;
}

/** Name data a host carries that the package doesn't (brief §16.5). The lists' shape is settled when the first such data arrives. */
export interface ExtraData {
  id: string;
  version: string;
  lists?: Record<string, readonly unknown[]>;
}

/** What is fixed when the generators load. */
export interface CoreEnv {
  yaml: Yaml;
  extraData: readonly ExtraData[];
}

export type ModuleId = NameForgeSection;
export type GroupId = SectionGroup;

/** How a host draws a module: a sentence, the pack picker, one document, or a tool with controls of its own. */
export type ModuleKind = "sentence" | "packs" | "document" | "tool";

export interface SentenceChoice {
  id: string | undefined;
  label: string;
  title?: string;
  /** The entry's tooltip ("Your version: …"). */
  tip?: string;
  group?: string;
  /** A disabled heading shown before this choice, and its tooltip. */
  heading?: string;
  headingTip?: string;
}

/** A linked part of a sentence. */
export interface SentenceLink {
  field: string;
  text: string;
  title: string;
  choices: SentenceChoice[];
  current: string | undefined;
  /** Drawn as plain text: there is nothing to choose. */
  fixed?: boolean;
  /** Drawn quietly: the link still follows the culture. */
  muted?: boolean;
  /** The biome a sentence means where none is chosen, for the biome editor. */
  biome?: string;
}
export type SentenceSegment = string | SentenceLink;

/** What a module's sentence reads from the names folder. A host passes it back and doesn't look inside. */
export interface ModuleContext {
  readonly folder: NoteFolder;
  readonly catalogue: BiomeCatalogue;
  /** The packs a name can be drawn from, with their headings. */
  readonly packs: BynamePackInfo[];
  /** The user's own biomes, as their notes give them. */
  readonly biomes: Biome[];
  /** The word lists in the folder, by file name. */
  readonly wordLists: string[];
  /** The pack picker's entries (the markov generator only). */
  readonly picker?: PickerEntry[];
  /** The packs a tool offers, with why one can't be used (name ageing and name takeover only). */
  readonly targets?: PackOption[];
  readonly natives?: PackOption[];
  /** Problems found while reading the notes. */
  readonly notices: string[];
}

/** A pack a tool offers. */
export interface PackOption {
  path: string;
  label: string;
  /** Why the pack can't be used; absent when it can. */
  reason?: string;
}

export interface GenerateRequest {
  count: number;
  /** A locked seed; absent, a fresh one is made. */
  seed?: number;
  notes: NotesSource;
  faithfulness: number;
  strictness: number;
  /** Called when a slow run starts (`done` is 0) and between its names, so that a host can show progress and stay responsive. A run that is refused never calls it. */
  pause?: (done: number, of: number) => Promise<void>;
  /** The kit's note: whether a path is taken. */
  pathExists?: (path: string) => boolean;
}

export interface GeneratedItem extends Pick<GeneratedName, "text" | "hasPlaceholder" | "etymology"> {
  /** A short label shown after the name and never inserted with it. */
  tag?: string;
  /** The native name an adopted name was made from (name takeover). */
  from?: string;
  /** Each form an aged name went through, for the ways it can be inserted (`formatAgedName`). */
  trail?: string[];
}

export interface GenerateResult {
  seed: number;
  items: GeneratedItem[];
  /** Everything for the status line, in order. */
  notices: string[];
  /** The line for the history, and the number of names it counts. Empty when nothing was made. */
  history: string;
  count: number;
  /** The history is name ageing's own, not the names'. */
  ageing?: true;
  /** Whether the second lines start on show, where a recipe says. */
  etymology?: boolean;
  /** What to show in place of names where there are none. */
  message?: string;
  /** Things to tell the user at once, besides the status line. */
  alerts?: string[];
  /** Nothing was made, for the reason in `notices`: a host leaves the last results on show. */
  stopped?: true;
  /** The module's choices with what was just made, for a module that builds on it (places and their contents, whose kept items stay): a host keeps this in place of the state it passed. */
  state?: unknown;
  /** A place with its contents, drawn in `Generators.contents`' terms. */
  contents?: Contents;
  /** The settlement kit itself, its text, and the note it would write. */
  kit?: Kit;
  document?: { title: string; suggestedPath: string; markdown: string; block: string };
  /** The extra data in force, as `id@version`; absent when there is none. */
  dataIds?: string[];
}

export interface PresetControl<S> {
  /** Whether this state can be saved; it can where this is absent. */
  available?(state: S): boolean;
  /** The name the save box suggests. */
  suggestedName(state: S, ctx: ModuleContext): string;
  /** The note a preset is saved as. */
  write(state: S, name: string, description: string, ctx: ModuleContext): string;
  /** Whether a note is a preset of this module, so that saving may replace it. */
  owns(text: string, basename: string): boolean;
}

export interface InputControl<S> {
  label: string;
  placeholder?: string;
  multiline: boolean;
  /** Whether the box shows for this state. */
  shown(state: S): boolean;
  get(state: S): string;
  set(state: S, text: string): S;
}

export interface ModuleDefinition<S = unknown> {
  id: ModuleId;
  kind: ModuleKind;
  defaultState(): S;
  prepare(notes: NotesSource): Promise<ModuleContext>;
  /** The sentence, one list of segments to a line. */
  sentence(state: S, ctx: ModuleContext): SentenceSegment[][];
  choose(state: S, field: string, id: string | undefined, ctx: ModuleContext): S;
  /** Something to tell the user about the choice just made. */
  choiceNotice?(before: S, after: S): string | undefined;
  /** The sentence in plain words, as a preset describes itself. */
  sentenceText(state: S, ctx: ModuleContext): string;
  input?: InputControl<S>;
  /** Choices a host draws outside the sentence, as buttons or menus; `choose` takes them like any other. */
  controls?(state: S): SentenceLink[];
  generate(state: S, request: GenerateRequest): Promise<GenerateResult>;
  preset?: PresetControl<S>;
}

/** A module preset note, read: its module, name and state, or only the problems. */
export interface ParsedPreset {
  module?: ModuleId;
  name?: string;
  state?: unknown;
  problems: string[];
  /** The place the preset holds, for a host to show with `Generators.contents.show` once it has opened the module. */
  contents?: Contents;
  /** What couldn't be shown in the module's sentence, for a host that opens it there. */
  openNotice?: string;
}
