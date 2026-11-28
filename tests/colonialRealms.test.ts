// Brief §16: "{compassAdj} Colonial Authority" is offered from the early modern era on, and only to the cultures marked colonised or colonising (6c Part A §6, listed in docs/second-tier-6b.md).
import "../src/lensRosterSources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateRealmNames, REALM_CULTURES, REALM_ERAS } from "../src/realms/engine";

const MARKED = new Set(["norman-british", "french", "dutch", "spanish", "portuguese", "italian", "german", "scandinavian", "indian", "chinese", "japanese", "korean", "aztec", "maya", "andean", "polynesian", "american", "west-african", "general", "iberian"]);

test("the colonial shape: never ancient or medieval, never an unmarked culture, and offered to every marked one from the early modern era", () => {
  for (const { key: culture } of REALM_CULTURES) for (const era of REALM_ERAS) {
    let found = 0;
    for (let seed = 1; seed <= 60; seed++)
      found += generateRealmNames({ culture, era: era.key, character: "colonial", count: 12, seed } as never).names.filter((n) => /^(?:The )?\S+ Colonial Authority$/i.test(String((n as { official?: string }).official ?? n.text))).length;
    // The Colonial Authority form of government is gated separately, so the shape is read by its compass word.
    if (era.code === "AN" || era.code === "MD" || !MARKED.has(culture)) assert.equal(found, 0, `${culture} ${era.code}`);
    else assert.ok(found > 0, `${culture} ${era.code}`);
  }
});
