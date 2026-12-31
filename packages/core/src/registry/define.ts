// Builds a module's definition from its parts: what differs between modules is given, and the reading of notes, seeds and results is here once.

import { type BiomeCatalogue, BUILT_IN_BIOMES } from "../biomes";
import type { MixState } from "../mixSentence";
import { modulePresetContent, parseModulePreset } from "../presets";
import { NoteFolder } from "./folder";
import type { CoreEnv, GeneratedItem, GenerateRequest, GenerateResult, InputControl, ModuleContext, ModuleDefinition, ModuleId, ModuleKind, PresetControl, SentenceLink, SentenceSegment } from "./types";

export type PresetFields = Parameters<typeof modulePresetContent>[0];
export type ParsedNote = ReturnType<typeof parseModulePreset>;

/** A run as a module gives it, before the shared parts are added. */
export type Outcome = Pick<GenerateResult, "seed" | "items" | "notices" | "history"> & Partial<Pick<GenerateResult, "count" | "state" | "contents" | "kit" | "document" | "stopped" | "message" | "alerts" | "ageing" | "etymology">> & {
  /** What follows a preset's name in its history line. */
  after?: string;
  /** Shown as it was saved: nothing new was made, so the history has no line for it. */
  saved?: true;
};

/** What a preset run adds: its history label and the problems found in its note. */
export interface PresetRun { label: string; problems: string[] }

export interface ModuleParts<S> {
  id: ModuleId;
  kind?: ModuleKind;
  defaultState(): S;
  sentence(state: S, ctx: ModuleContext): readonly unknown[];
  choose(state: S, field: string, id: string | undefined, ctx: ModuleContext): S;
  choiceNotice?(before: S, after: S): string | undefined;
  sentenceText(state: S, ctx: ModuleContext): string;
  input?: InputControl<S>;
  controls?(state: S): SentenceLink[];
  /** Anything more the module's sentence reads. */
  prepare?(ctx: ModuleContext): Promise<ModuleContext>;
  /** `count` and `seed` are the request's; a missing seed is made by the engine. */
  run(state: S, request: GenerateRequest, folder: NoteFolder): Promise<Outcome>;
  /** What running a preset does, where it isn't what the module does with the preset's choices. */
  runPreset?(state: S, request: GenerateRequest, folder: NoteFolder): Promise<Outcome>;
  preset?: {
    available?(state: S): boolean;
    suggestedName(state: S, ctx: ModuleContext): string;
    fields?(state: S, ctx: ModuleContext): Record<string, unknown>;
    /** The whole note, where it isn't a module preset. */
    write?: PresetControl<S>["write"];
    /** The state of a parsed preset, or undefined where it belongs to another module. */
    read(parsed: ParsedNote, ctx: ModuleContext, path: string, current: S): S | undefined | Promise<S | undefined>;
    /** Whether a parsed preset may be replaced by this module's; `read`'s module by default. */
    owns(parsed: ParsedNote, text: string): boolean;
    packName(parsed: ParsedNote): string | undefined;
  };
}

/** A definition, with the parts only the core itself uses. */
export interface CoreModule<S = unknown> extends ModuleDefinition<S> {
  runWith(state: S, request: GenerateRequest, preset?: PresetRun): Promise<GenerateResult>;
  readPreset?(parsed: ParsedNote, ctx: ModuleContext, path: string, current?: S): Promise<{ state: S; name: string } | undefined>;
}

export async function prepareContext(notes: GenerateRequest["notes"], env: CoreEnv): Promise<ModuleContext> {
  const folder = new NoteFolder(notes, env, { faithfulness: 2, strictness: 3 });
  const { biomes, problems } = await folder.biomes();
  return { folder, catalogue: await folder.catalogue(), biomes, packs: await folder.namePacks(), wordLists: await folder.wordLists(), notices: problems };
}

/** What a sentence is drawn from before the notes have been read: no notes at all. */
export const blankContext = (env: CoreEnv): ModuleContext => ({
  folder: new NoteFolder({ list: () => [] }, env, { faithfulness: 2, strictness: 3 }),
  catalogue: BUILT_IN_BIOMES,
  biomes: [],
  packs: [],
  wordLists: [],
  notices: [],
});

export function defineModule<S>(env: CoreEnv, parts: ModuleParts<S>): CoreModule<S> {
  const { preset } = parts;
  const dataIds = env.extraData.map((d) => `${d.id}@${d.version}`);
  const runWith = async (state: S, request: GenerateRequest, from?: PresetRun): Promise<GenerateResult> => {
    const folder = new NoteFolder(request.notes, env, { faithfulness: request.faithfulness, strictness: request.strictness });
    const { after = "", saved, ...out } = await (from && parts.runPreset ? parts.runPreset : parts.run)(state, request, folder);
    const history = saved || out.stopped || (out.items.length === 0 && !out.history) ? "" : from ? `${from.label}${after}` : out.history;
    return { ...out, history, count: out.count ?? out.items.length, notices: [...(from?.problems ?? []), ...out.notices].filter((n) => n), ...(dataIds.length > 0 ? { dataIds } : {}) };
  };
  return {
    id: parts.id,
    kind: parts.kind ?? "sentence",
    defaultState: parts.defaultState,
    prepare: async (notes) => {
      const ctx = await prepareContext(notes, env);
      return parts.prepare ? parts.prepare(ctx) : ctx;
    },
    sentence: (state, ctx) => {
      const segments = parts.sentence(state, ctx);
      return (Array.isArray(segments[0]) ? segments : [segments]) as SentenceSegment[][];
    },
    choose: parts.choose,
    ...(parts.choiceNotice ? { choiceNotice: parts.choiceNotice } : {}),
    sentenceText: parts.sentenceText,
    ...(parts.input ? { input: parts.input } : {}),
    ...(parts.controls ? { controls: parts.controls } : {}),
    generate: (state, request) => runWith(state, request),
    runWith,
    ...(preset
      ? {
          preset: {
            ...(preset.available ? { available: preset.available } : {}),
            suggestedName: preset.suggestedName,
            write: preset.write ?? ((state, name, description, ctx) => modulePresetContent({ packName: name, setting: "", description, ...preset.fields?.(state, ctx) } as PresetFields)),
            owns: (text, basename) => preset.owns(parseModulePreset(text, basename), text),
          },
          readPreset: async (parsed, ctx, path, current) => {
            const state = await preset.read(parsed, ctx, path, current ?? parts.defaultState());
            return state === undefined ? undefined : { state, name: preset.packName(parsed) ?? "" };
          },
        }
      : {}),
  };
}

/** Finished names with no second line. */
export const plainItems = (names: readonly { text: string }[]): GeneratedItem[] => names.map((n) => ({ text: n.text, hasPlaceholder: n.text.includes("["), etymology: "" }));

/** A fresh seed, for the runs that need one before their engine makes it. */
export const freshSeed = (): number => (Math.random() * 0xffffffff) >>> 0;

/** The mix sentence's part of a preset. */
export const mixFields = (state: MixState): Record<string, unknown> => ({
  ...(state.mixed ? { mixed: true } : {}),
  ...(state.mixed && state.dials ? { dials: state.dials } : {}),
  ...(state.extras?.length ? { extras: state.extras } : {}),
});

/** The mix sentence's part of a state, read from a preset. */
export const mixFromFields = (p: { mixed?: boolean; dials?: MixState["dials"]; extras?: string[] }): MixState => ({
  ...(p.mixed ? { mixed: true } : {}),
  ...(p.mixed && p.dials ? { dials: p.dials } : {}),
  ...(p.extras?.length ? { extras: p.extras } : {}),
});

/** "any" and "all" in a preset are an unset choice. */
export const unless = <T extends string>(none: string, value: T | string | undefined): string | undefined => (value === none ? undefined : value);

/** A run whose land has no names to give, as the plugin words it. */
export function tryLand<T>(run: () => T): { value: T } | { stopped: string } {
  try {
    return { value: run() };
  } catch (error) {
    if (error instanceof Error && /^No eligible/.test(error.message)) return { stopped: "No place names fit this biome and terrain." };
    throw error;
  }
}
export const stopped = (...notices: string[]): Outcome => ({ seed: 0, items: [], notices, history: "", count: 0, stopped: true });

/** The biomes a sentence may name, and how to look one up. */
export const landLimits = (catalogue: BiomeCatalogue) => ({ biomes: catalogue.all, findBiome: (id: string | undefined) => catalogue.find(id), spaceBiomes: catalogue.space });
