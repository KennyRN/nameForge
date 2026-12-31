// Name ageing and name takeover: a name, or a pack's names, worn or adopted towards another pack.

import { adoptName, AGEING, ageName, prepareTakeoverTarget, validateSource } from "../../ageing/engine";
import { TRAIL_SEPARATOR } from "../../ageing/format";
import { MarkovModel, mulberry32 } from "../../markov";
import { samePackNotice, takeOverSteps } from "../../takeover/batch";
import { takeoverScorer } from "../../takeover/recipe";
import { defineModule, freshSeed, type Outcome, stopped } from "../define";
import { nativeDrawer, nativeOptions, targetNames, targetOptions, targetReason } from "../packTargets";
import type { CoreEnv, PackOption, SentenceLink } from "../types";

export interface AgeingState { source: string; target: string | undefined; depth: number; quantity: number }
export interface TakeoverState { native: string | undefined; takeover: string | undefined }

const refused = (alert: string, ...notices: string[]): Outcome => ({ ...stopped(...notices), alerts: [alert] });
const usable = (packs: readonly PackOption[] = []) => packs.filter((p) => !p.reason).map((p) => ({ id: p.path, label: p.label }));
/** The pack chosen, where it can still be used. */
const chosen = (packs: readonly PackOption[] = [], path: string | undefined) => packs.find((p) => p.path === path && !p.reason);

const DEPTHS: [number, string][] = [[1, "lightly aged"], [3, "well aged"], [5, "deeply aged"]];

export const nameAgeing = (env: CoreEnv) => defineModule<AgeingState>(env, {
  id: "nameAgeing",
  kind: "tool",
  defaultState: () => ({ source: "", target: undefined, depth: AGEING.depth.default, quantity: AGEING.count.default }),
  prepare: async (ctx) => ({ ...ctx, targets: targetOptions(await ctx.folder.packIndex()) }),
  sentence: (state, ctx) => [
    "Age the name towards ",
    { field: "target", text: chosen(ctx.targets, state.target)?.label ?? "a target pack", title: "Target pack: the language the name ages towards", choices: usable(ctx.targets), current: state.target },
  ],
  sentenceText: (state, ctx) => `Age the name towards ${chosen(ctx.targets, state.target)?.label ?? "a target pack"}`,
  choose: (state, field, id) => (field === "target" ? { ...state, target: id } : field === "depth" ? { ...state, depth: Number(id) } : field === "quantity" ? { ...state, quantity: Number(id) } : state),
  input: { label: "Original name", placeholder: "Original name", multiline: false, shown: () => true, get: (state) => state.source, set: (state, source) => ({ ...state, source }) },
  controls: (state): SentenceLink[] => [
    {
      field: "depth",
      text: DEPTHS.find(([d]) => d === state.depth)?.[1] ?? "",
      title: "How far the name ages",
      choices: DEPTHS.map(([d, label]) => ({ id: String(d), label, title: `${d} era${d === 1 ? "" : "s"}` })),
      current: String(state.depth),
    },
    {
      field: "quantity",
      text: String(state.quantity),
      title: "How many candidates to show",
      choices: AGEING.count.options.map((c) => ({ id: String(c), label: String(c), title: `${c} candidate${c === 1 ? "" : "s"}` })),
      current: String(state.quantity),
    },
  ],
  async run(state, request, folder) {
    const source = state.source.trim();
    const problem = validateSource(source);
    if (problem) return refused(problem);
    if (!state.target) return refused("choose a target pack to age the name towards.");
    const index = await folder.packIndex();
    const entry = index.find((e) => e.path === state.target);
    const target = entry ? targetNames(entry, index) : "the target pack was not found";
    if (typeof target === "string") return refused(`${target}.`);
    if (new Set(target.names.map((n) => n.toLowerCase())).size < AGEING.minTargetNames) return refused(`the target pack needs at least ${AGEING.minTargetNames} names.`);
    await request.pause?.(0, state.quantity);
    const seed = request.seed ?? freshSeed();
    const { candidates, notice } = ageName({
      source,
      targetNames: target.corpus,
      extraEndings: target.endings,
      buildScorer: (names) => {
        const model = MarkovModel.build(names);
        return (word) => model.scoreWord(word, request.faithfulness);
      },
      depth: state.depth,
      count: state.quantity,
      rng: mulberry32(seed),
    });
    const label = targetOptions(index).find((p) => p.path === state.target)?.label ?? "target pack";
    return {
      seed,
      items: candidates.map((c) => ({ text: c.name, hasPlaceholder: false, etymology: c.trail.join(TRAIL_SEPARATOR), trail: c.trail })),
      history: `${source} → ${label} (depth ${state.depth}, count ${state.quantity})`,
      ageing: true,
      notices: [notice ?? ""],
      ...(candidates.length === 0 ? { message: "No candidates survived." } : {}),
    };
  },
});

export const nameTakeover = (env: CoreEnv) => defineModule<TakeoverState>(env, {
  id: "nameTakeover",
  kind: "tool",
  defaultState: () => ({ native: undefined, takeover: undefined }),
  prepare: async (ctx) => {
    const index = await ctx.folder.packIndex();
    return { ...ctx, targets: targetOptions(index), natives: nativeOptions(index) };
  },
  sentence: (state, ctx) => [
    "Take over names from ",
    { field: "native", text: chosen(ctx.natives, state.native)?.label ?? "choose a native pack", title: "Native pack: the names to be taken over", choices: usable(ctx.natives), current: state.native },
    " into ",
    { field: "takeover", text: chosen(ctx.targets, state.takeover)?.label ?? "choose a takeover pack", title: "Takeover pack: the language that adopts the names", choices: usable(ctx.targets), current: state.takeover },
  ],
  sentenceText: (state, ctx) => `Take over names from ${chosen(ctx.natives, state.native)?.label ?? "a native pack"} into ${chosen(ctx.targets, state.takeover)?.label ?? "a takeover pack"}`,
  choose: (state, field, id) => (id && (field === "native" || field === "takeover") ? { ...state, [field]: id } : state),
  choiceNotice: (_before, after) => samePackNotice(after.native, after.takeover) ?? undefined,
  async run(state, request, folder) {
    if (!state.native) return refused("choose a native pack to generate names from.");
    if (!state.takeover) return refused("choose a takeover pack.");
    const same = samePackNotice(state.native, state.takeover);
    if (same) return refused(same, same);
    const index = await folder.packIndex();
    const native = index.find((e) => e.path === state.native);
    const entry = index.find((e) => e.path === state.takeover);
    const draw = native ? nativeDrawer(native, index, folder.settings) : "the native pack was not found";
    if (typeof draw === "string") return refused(`${draw}.`);
    const target = entry ? (targetReason(entry, index) ?? targetNames(entry, index)) : "the takeover pack was not found";
    if (typeof target === "string") return refused(`${target}.`);
    await request.pause?.(0, request.count);
    const prepared = prepareTakeoverTarget(target.corpus, takeoverScorer(request.faithfulness), target.endings);
    const steps = takeOverSteps({
      drawNative: draw,
      adopt: (name, rng) => adoptName({ native: name, target: prepared, rng }),
      adoptNearest: (name, rng) => adoptName({ native: name, target: prepared, rng, nearest: true }),
      batchSize: request.count,
      seed: request.seed,
    });
    for (;;) {
      const next = steps.next();
      if (!next.done) {
        await request.pause?.(next.value, request.count);
        continue;
      }
      const { seed, rows, notice } = next.value;
      return {
        seed,
        items: rows.map((r) => ({ text: r.adopted, hasPlaceholder: false, etymology: "", from: r.native })),
        // Takeovers are kept in no history.
        history: "",
        notices: [notice ?? ""],
        ...(rows.length === 0 ? { message: "No names were adopted." } : {}),
      };
    }
  },
});
