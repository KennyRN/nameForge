// Which packs can be aged towards or taken over into, what names they give, and how a native pack draws one name at a time (ageing §1, takeover brief §2).

import { AGEING } from "../ageing/engine";
import { buildWeightedCorpus, extractNamesFromMarkdown, generateCompoundNamesDetailed, ListGenerator, MarkovModel, mulberry32, PlaceNameModel } from "../markov";
import { isCompoundPack, type MixPackIndexEntry, resolveMixSources } from "../nameParser";
import { compoundSettings } from "../packs/compound";
import { placePackDraw } from "../packs/placeDraw";
import { placeBuildOptions } from "../packs/placeParts";
import type { Settings } from "./folder";
import type { PackOption } from "./types";

type Index = MixPackIndexEntry[];
export interface TargetNames { names: string[]; corpus: string[]; endings: string[] }

const baseName = (path: string) => path.split("/").pop()!.replace(/\.md$/i, "");
const packLabel = (entry: MixPackIndexEntry) => entry.parsed.packName || baseName(entry.path) || entry.path;
const enough = (names: string[]) => new Set(names.map((n) => n.toLowerCase())).size >= AGEING.minTargetNames;

/** The names a pack contributes, built as its generator builds it, or why it has none. */
export function targetNames(entry: MixPackIndexEntry, index: Index): TargetNames | string {
  const { parsed } = entry;
  if (parsed.packType === "mixPack") {
    const resolved = resolveMixSources(entry.path, parsed, index);
    if (resolved.error) return resolved.error;
    return { names: [...new Set(resolved.sources.flatMap((s) => s.names))], corpus: buildWeightedCorpus(resolved.sources), endings: [] };
  }
  const names = extractNamesFromMarkdown(parsed.names.join("\n"));
  const breakdown = parsed.packType === "placePack" && (parsed.placeGenerator ?? "breakdown") === "breakdown";
  return { names, corpus: names, endings: breakdown ? PlaceNameModel.build(names, placeBuildOptions(parsed)).endings.map((e) => e.suffix).filter((x) => x) : [] };
}

/** Why a pack can't be aged towards or taken over into, or undefined if it can. */
export function targetReason(entry: MixPackIndexEntry, index: Index): string | undefined {
  if (entry.templateError) return entry.templateError.replace(/\.$/, "");
  if (isCompoundPack(entry.parsed)) return "compound packs hold name parts, not whole names";
  const found = targetNames(entry, index);
  if (typeof found === "string") return found;
  return enough(found.names) ? undefined : `fewer than ${AGEING.minTargetNames} names`;
}

const options = (index: Index, reason: (entry: MixPackIndexEntry) => string | undefined): PackOption[] =>
  index
    .filter((e) => !e.parsed.template)
    .map((e) => {
      const why = reason(e);
      return { path: e.path, label: packLabel(e), ...(why ? { reason: why } : {}) };
    })
    .sort((a, b) => a.label.localeCompare(b.label));

export const targetOptions = (index: Index): PackOption[] => options(index, (e) => targetReason(e, index));
export const nativeOptions = (index: Index): PackOption[] => options(index, (e) => e.templateError?.replace(/\.$/, ""));

const subSeed = (rng: () => number) => Math.floor(rng() * 0x100000000) >>> 0;

/** Draws one name at a time from a pack, by the generator and settings its own pack type uses; or why it can't. */
export function nativeDrawer(entry: MixPackIndexEntry, index: Index, settings: Settings): ((rng: () => number) => string | null) | string {
  const { parsed } = entry;
  const { faithfulness, strictness } = settings;
  const one = (model: MarkovModel | PlaceNameModel) => (rng: () => number) => model.generateDetailed({ count: 1, faithfulness, strictness, seed: subSeed(rng) }).names[0] ?? null;
  const names = extractNamesFromMarkdown((parsed.names ?? []).join("\n"));
  switch (parsed.packType) {
    case "listPack": {
      const generator = new ListGenerator();
      generator.train(names);
      return (rng) => generator.generateMultiple(1, mulberry32(subSeed(rng)))[0] ?? null;
    }
    case "placePack": {
      if (parsed.placeGenerator === "list" || parsed.placeGenerator === "compound") {
        const draw = placePackDraw(parsed, settings);
        return (rng) => draw({}, "whole", rng);
      }
      return one(PlaceNameModel.build(names, placeBuildOptions(parsed)));
    }
    case "compoundPack":
      return (rng) => generateCompoundNamesDetailed(parsed.parts ?? [], { count: 1, ...compoundSettings(parsed), faithfulness, strictness, seed: subSeed(rng) }).names[0] ?? null;
    case "mixPack": {
      const resolved = resolveMixSources(entry.path, parsed, index);
      if (resolved.error) return resolved.error;
      const corpus = buildWeightedCorpus(resolved.sources.filter((s) => s.names.length > 0 && s.weight > 0));
      if (corpus.length === 0) return "the mix pack has no names";
      return one(resolved.placeParts ? PlaceNameModel.build(corpus, placeBuildOptions(resolved.placeParts)) : MarkovModel.build(corpus));
    }
    default:
      return names.length === 0 ? "the pack has no names" : one(MarkovModel.build(names));
  }
}
