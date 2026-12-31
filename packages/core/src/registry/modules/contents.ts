// A place with its contents: one document, whose parts can be kept, redone or renamed (docs/single-tables-brief.md §8).

import { type Contents, contentsGroups, type ContentsOptions, rerollAll, rerollAnchor, rerollItem, rerollRest, setAnchor, togglePin } from "../../contents/engine";
import { contentsMarkdown } from "../../contents/format";
import { contentsGuardLists, pressGenerate } from "../../contents/inputs";
import { chooseContents, type ContentsField, contentsHistoryLabel, contentsOptions, contentsSentence, contentsSentenceText, type ContentsState, defaultContentsState } from "../../contents/sentence";
import type { GroupSafeguards } from "../../groups/engine";
import { findRouteCulture, routeWordBlocked } from "../../routes/engine";
import { SECTION_LABELS } from "../../sections";
import { freeNotePath } from "../../settlement/kitFormat";
import { defineModule, type Outcome, plainItems, type PresetFields } from "../define";
import { modulePresetContent } from "../../presets";
import { NoteFolder } from "../folder";
import type { CoreEnv, GenerateRequest, GenerateResult } from "../types";

/** The sentence's choices, and the place on show, whose kept items the next run keeps and which a preset saves. */
export interface PlaceState extends ContentsState { current?: Contents }

const choices = ({ current: _current, ...state }: PlaceState): ContentsState => state;

/** The user's notes for a place and everything in it: safeguards by module, vocabulary and biomes. */
async function contentsInputs(folder: NoteFolder, options: ContentsOptions) {
  const monuments = await folder.monumentGuards();
  const safeguards: Record<string, GroupSafeguards | undefined> = { monuments: monuments.safeguards };
  const notices = [...monuments.notices];
  for (const [key, lists] of contentsGuardLists(options)) {
    const guards = await folder.settlementGuards(lists);
    safeguards[key] = guards.safeguards;
    notices.push(...guards.notices);
  }
  const vocab = await folder.vocabulary(safeguards.routes, routeWordBlocked);
  return { inputs: { safeguards, honourees: monuments.honourees, vocab: vocab.vocab, catalogue: await folder.readyCatalogue() }, notices: [...notices, ...vocab.notices] };
}

const parts = (contents: Contents, pathExists: (path: string) => boolean = () => false) => {
  const markdown = contentsMarkdown(contents);
  return {
    seed: contents.options.seed ?? 0,
    contents,
    items: plainItems(contents.items),
    count: contents.items.length,
    document: { title: contents.anchor.text, suggestedPath: freeNotePath("", contents.anchor.text, pathExists), markdown, block: markdown },
  };
};

async function draw(state: PlaceState, request: GenerateRequest, folder: NoteFolder): Promise<Outcome> {
  const chosen = choices(state);
  const options = contentsOptions(chosen);
  const { inputs, notices } = await contentsInputs(folder, options);
  const contents = pressGenerate(state.current ?? null, { ...options, seed: request.seed, ...inputs });
  return { ...parts(contents, request.pathExists), state: { ...chosen, current: contents }, history: contentsHistoryLabel(chosen, contents.anchor.text, SECTION_LABELS.placeContents), notices: [...new Set([...contents.notices, ...notices])] };
}

/** A saved place as it was, ready to be redone with the user's notes. */
async function showSaved(saved: Contents, request: GenerateRequest, folder: NoteFolder): Promise<Outcome> {
  const { inputs, notices } = await contentsInputs(folder, saved.options);
  return { ...parts({ ...saved, options: { ...saved.options, ...inputs } }, request.pathExists), history: "", notices, saved: true };
}

export const placeContents = (env: CoreEnv) => defineModule<PlaceState>(env, {
  id: "placeContents",
  kind: "document",
  defaultState: defaultContentsState,
  sentence: (state, ctx) => contentsSentence(choices(state), ctx.catalogue),
  choose: (state, field, id) => ({ ...chooseContents(choices(state), field as ContentsField, id), ...(state.current ? { current: state.current } : {}) }),
  sentenceText: (state, ctx) => contentsSentenceText(contentsSentence(choices(state), ctx.catalogue)),
  run: draw,
  // A preset that holds a place shows it as it was saved; one without draws afresh.
  runPreset: (state, request, folder) => (state.current ? showSaved(state.current, request, folder) : draw(state, request, folder)),
  preset: {
    suggestedName: (state) => [findRouteCulture(state.culture)?.label ?? "General", drawnFor(state)?.anchor.text ?? SECTION_LABELS.placeContents].join(" · "),
    write: (state, name, description) => {
      const drawn = drawnFor(state);
      return modulePresetContent({ packName: name, description, contentsState: choices(state), ...(drawn ? { drawn } : {}) } as PresetFields);
    },
    read: (parsed) => parsed.placeContents && { ...parsed.placeContents.contentsState, ...(parsed.placeContents.drawn ? { current: parsed.placeContents.drawn } : {}) },
    owns: (parsed) => !!parsed.placeContents,
    packName: (parsed) => parsed.placeContents?.packName,
  },
});

/** The place on show, where it was drawn from these choices. */
const drawnFor = ({ current, kind, culture, era }: PlaceState): Contents | undefined => (current && current.options.anchor === kind && current.options.culture === culture && current.options.era === era ? current : undefined);

/** Each gives the place anew, for the host to show and to keep in the module's state as `current`. */
export interface ContentsTools {
  groups: typeof contentsGroups;
  markdown: typeof contentsMarkdown;
  /** Uses another of the names offered; anything named after the place follows. */
  setAnchor: typeof setAnchor;
  rerollAnchor: typeof rerollAnchor;
  rerollItem: typeof rerollItem;
  /** Keeps an item when the rest are redone, or lets it go. */
  togglePin: typeof togglePin;
  rerollRest: typeof rerollRest;
  rerollAll: typeof rerollAll;
  /** The module's choices with this place on show, or with none. */
  keep(state: unknown, contents: Contents | undefined): unknown;
  /** A preset's place as it was saved, ready to be redone with the user's notes. */
  show(contents: Contents, request: GenerateRequest): Promise<GenerateResult>;
}

export const contentsTools = (env: CoreEnv): ContentsTools => ({
  groups: contentsGroups,
  markdown: contentsMarkdown,
  setAnchor,
  rerollAnchor,
  rerollItem,
  togglePin,
  rerollRest,
  rerollAll,
  keep: (state, contents) => ({ ...(state as PlaceState), current: contents }),
  async show(contents, request) {
    const { saved: _saved, after: _after, ...out } = await showSaved(contents, request, new NoteFolder(request.notes, env, request));
    return { ...out, count: out.count ?? out.items.length, state: undefined };
  },
});
