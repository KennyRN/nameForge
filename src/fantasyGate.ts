// Brief 7a-1, the owner's decision of 29 November 2026: fantasy is switched off for Polynesian, Andean and every key that maps to either, in every module, shared fantasy entries
// included. Every engine's entry passes its options through here, so a stored state or preset with fantasy on runs as the realistic one. No Obsidian imports.
import { sensitiveParent } from "./saints";

/** Whether a culture (or stored tradition) takes no fantasy at all. */
export const fantasyClosed = (culture: string | undefined): boolean => !!culture && sensitiveParent(culture) !== undefined;

/** The options with fantasy off where the culture, or failing one the stored tradition, is closed to it. */
export function withoutFantasy<T>(options: T): T {
  const o = options as { culture?: unknown; tradition?: unknown; fantastic?: unknown; genre?: unknown };
  const named = [o.culture, o.tradition].filter((k): k is string => typeof k === "string");
  // Batch 7c: the steampunk genre has no realistic side of its own, so it reads as the real modern world, which holds the steam age.
  const steam = o.genre === "steam";
  return (o.fantastic || steam) && named.some(fantasyClosed) ? ({ ...(options as object), fantastic: false, ...(steam ? { genre: "modern" } : {}) } as T) : options;
}
