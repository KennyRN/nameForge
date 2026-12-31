// Brief 7a-1, the owner's decision of 29 November 2026: Polynesian, Andean and the keys that map to either hold no fantastic entry. The generators drop theirs from what they build;
// an entry other cultures share keeps them and loses the sensitive keys. (The engines also switch fantasy off for these keys, so no shared fantastic entry reaches them: packages/core/src/fantasyGate.ts.)
const CLOSED = new Set(["polynesian", "andean", "hawaiian", "maori", "w-polynesian"]);

export function closeSensitive(value, keyed = false) {
  if (Array.isArray(value)) {
    return value.flatMap((entry) => {
      if (!entry || typeof entry !== "object" || Array.isArray(entry) || entry.h !== true) return [closeSensitive(entry, keyed)];
      // Anything under a sensitive culture's own key, however deep, goes.
      if (keyed) return [];
      if (typeof entry.culture === "string") return CLOSED.has(entry.culture) ? [] : [entry];
      if (!Array.isArray(entry.c) || !entry.c.some((c) => CLOSED.has(c))) return [entry];
      const others = entry.c.filter((c) => !CLOSED.has(c));
      return others.length > 0 ? [{ ...entry, c: others }] : [];
    });
  }
  if (!value || typeof value !== "object") return value;
  return Object.fromEntries(Object.entries(value).map(([key, inner]) => [key, closeSensitive(inner, keyed || CLOSED.has(key))]));
}
