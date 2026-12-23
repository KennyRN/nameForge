// Brief 8 §46: a realm named for a place, in the cultures whose settlement names are mostly phrases: no British place, no phrase.
import "../src/lensRosterSources";
import "../src/places/sources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { generateRealmNames, REALM_ERAS } from "../src/realms/engine";
import { hasRealmTowns, realmTown, realmTowns } from "../src/realms/towns";
import { settlementTownPool } from "../src/settlement/context";
import { generatePlaceNames } from "../src/names/engine";
import { britishPlaceNamesRecipe } from "../src/names/recipe";
import { FICTION_NAMES, isRealGroup, isRealPlace } from "../src/realPlaces";

const CULTURES = ["german", "french", "dutch", "italian", "spanish", "portuguese", "iberian"];
const BRITISH = new Set(generatePlaceNames({ recipe: britishPlaceNamesRecipe(undefined), slots: {}, count: 300, seed: 1789 }).names.map((n) => n.text));

test("the one-word towns: enough of them, none real or from fiction, no doubled letter or vowel at the join, none shared between two cultures", () => {
  const fiction = new Set(FICTION_NAMES.map((n) => n.toLowerCase()));
  const owner = new Map<string, string>();
  for (const culture of CULTURES) {
    const pool = realmTowns(culture);
    assert.ok(pool.length >= 150, `${culture} ${pool.length}`);
    for (const n of pool) {
      assert.match(n, /^[A-Z][a-z]+$/);
      assert.ok(!isRealPlace(n) && !isRealGroup(n) && !fiction.has(n.toLowerCase()), n);
      if (culture === "iberian") continue;
      assert.equal(owner.get(n), undefined, `${n}: ${culture} and ${owner.get(n)}`);
      owner.set(n, culture);
    }
  }
});

test("a settlement name that stands well inside another is kept; a phrase is not", () => {
  for (const n of ["Saint Martin", "Fair Height", "Cork Oak Wood"]) assert.equal(realmTown(n, "french", "Duchy of"), n);
  for (const n of ["Market Town of Hans", "Hans's Home", "Foulques' Steading", "New Town", "Royal Borough"]) assert.ok(realmTowns("german").includes(realmTown(n, "german", "Duchy of")), n);
  assert.ok(!hasRealmTowns("general") && !hasRealmTowns("norman-british"));
});

test("realms named for a place: no phrase town in any mode, and no British one", () => {
  for (const culture of CULTURES) for (const era of REALM_ERAS) for (const people of ["real", "generated", "invented"]) for (let seed = 1; seed <= 6; seed++) {
    const fantastic = seed % 2 === 0;
    for (const n of generateRealmNames({ culture, era: era.key, namedFor: "place", character: "territorial", people, fantastic, signature: false, count: 12, seed } as never).names) {
      const place = / of (?!the )(.+)$/.exec(n.text)?.[1];
      assert.doesNotMatch(n.text, /\[/, `${culture} ${era.code} ${people}: ${n.text}`);
      if (!place || n.kind !== "place") continue;
      assert.doesNotMatch(place, / of |['’]s? |\b(?:Town|Village|Hamlet)$/, `${culture} ${era.code} ${people}: ${n.text}`);
      assert.ok(!BRITISH.has(place) || settlementTownPool(culture, "town").includes(place), `${culture} ${era.code} ${people}: ${n.text}`);
    }
  }
});
