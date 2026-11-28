// Second pass (brief §12): a culture's [place] fills come from its own settlement names (a mix's from its halves'), never from another culture's.
import "../src/lensRosterSources";
import { test } from "node:test";
import assert from "node:assert/strict";
import { fillSlots } from "../src/fill";
import "../src/fill/batch";
import { mulberry32 } from "../src/markov";
import { generateSettlementNames } from "../src/settlement/names";
import { WORLD_CULTURES } from "../src/world/engine";
import { placeCultures } from "../src/places/sources";
import { MIX_HALVES } from "../src/tier6a";

const CHECKED = ["roman", "slavic", "egyptian", "bantu", "ethiopian", "west-african", "turkic", "mongol", "arabic", "persian", "french", "dutch", "italian", "spanish", "portuguese", "greek", "byzantine", "indian", "chinese", "japanese", "korean", "aztec", "maya", "andean", "polynesian", "american"];
const textsOf = (r: { names: ({ text?: string; name?: string } | string)[] }): string[] => r.names.map((n) => (typeof n === "string" ? n : n.text ?? n.name ?? ""));

test("place fills: a culture reads its own settlement names only, and a mix its halves'", () => {
  for (const c of CHECKED) assert.deepEqual(placeCultures(c), [c], c);
  for (const [mix, halves] of Object.entries(MIX_HALVES)) assert.deepEqual(placeCultures(mix).filter((k) => k !== mix), [...halves], mix);
});

test("place fills: every [place] fill of a culture is the shape of one of its own settlement names", () => {
  // A settlement name holds a person's or a place's own name ("Jafar's Citadel", "Citadel of Zayd"), which the filler draws from the same people table as another culture's;
  // the shape around it ("Citadel of", "'s Citadel") is what tells the culture's names apart.
  const frame = (t: string): string => (/ of /.test(t) ? t.slice(0, t.indexOf(" of ") + 3) : /'s /.test(t) ? t.replace(/^.*?(?='s )/, "") : t);
  const sample = (culture: string): Set<string> => {
    const out = new Set<string>();
    const world = WORLD_CULTURES.find((w) => w.id === culture);
    if (!world) return out;
    // The fill asks the engine for one name with the module's own options (a size of any, no wilds), so the sample does too.
    for (const era of world.eras) for (let seed = 1; seed <= 600; seed++) for (const t of textsOf(generateSettlementNames({ setting: "native", culture, era: era.id, size: "any", count: 1, seed, wilds: false } as never) as never)) out.add(frame(t));
    return out;
  };
  const samples = new Map(CHECKED.map((c) => [c, sample(c)]));
  for (const c of CHECKED) {
    const rng = mulberry32(77);
    for (let i = 0; i < 300; i++) {
      const era = ["AN", "MD", "EM", "ST", "MO"][i % 5];
      const fill = fillSlots("[place]", { culture: c, era, mode: "real", rng, settlementPlaces: true } as never);
      if (!fill || fill.includes("[")) continue;
      // The generic ones ("New Water") are shared by every culture's templates and carry no frame of their own.
      if (/( of |'s )/.test(fill)) assert.ok(samples.get(c)!.has(frame(fill)), `${c}: ${fill} is not the shape of one of its own settlement names`);
    }
  }
});

/** Brief §16: a settlement name that is a phrase is mended inside another name: "Stone of Near the Woods" is "Stone of the Woods", and "Yaroslav's Beyond the Marsh Spring" is "Yaroslav's Spring Beyond the Marsh" (a head with an owner of its own keeps that one alone). */
function mendedForm(own: string, text: string): boolean {
  const m = /^(?:([\p{L}-]+['’]s) )?((?:near|under|below|above|behind|beyond|beside|within|among) (?:the|a) .+)$/u.exec(own);
  if (!m) return false;
  if (!m[1]) return text.endsWith(` of ${own.slice(own.indexOf(" ") + 1)}`);
  return text.endsWith(` ${m[2]}`) && (text.startsWith(`${m[1]} `) || /^[\p{L}-]+['’]s /u.test(text));
}
// Brief §16: every culture's sacred places draw their place fills from its own settlement names only.
test("place fills: every culture's sacred places read its own settlement names only, in every era", async () => {
  const { generateDeityNames, sacredPlaceSources } = await import("../src/deities/engine");
  const { generatePlaceNames } = await import("../src/names/engine");
  const { britishPlaceNamesRecipe } = await import("../src/names/recipe");
  const { generateWorldPlaceNames } = await import("../src/world/engine");
  const { probeOfferedCultures, probeSpecs } = await import("./fixtures/lensOffersProbe");
  const { DEFAULT_SACRED_PLACE_STATE, sacredPlaceAsDeityState } = await import("../src/deities/sentence");
  const pools = new Map<string, string[]>();
  const pool = (key: string): string[] => {
    let found = pools.get(key);
    if (!found) {
      const names = key === "britain" ? generatePlaceNames({ recipe: britishPlaceNamesRecipe(undefined), slots: {}, count: 300, seed: 1789 }).names : generateWorldPlaceNames({ culture: key, count: 300, seed: 1789 }).names;
      pools.set(key, (found = names.map((n) => n.text.replace(/^The /, "").toLowerCase())));
    }
    return found;
  };
  const spec = (probeSpecs() as { key: string }[]).find((s) => s.key === "sacredPlaces")!;
  const bad: string[] = [];
  let seen = 0;
  for (const culture of probeOfferedCultures(spec as never) as string[]) {
    const own = (sacredPlaceSources(culture) ?? ["britain"]).flatMap(pool);
    for (const era of ["AN", "MD", "EM", "ST", "MO"]) for (let seed = 1; seed <= 6; seed++) {
      for (const n of generateDeityNames({ ...(sacredPlaceAsDeityState({ ...DEFAULT_SACRED_PLACE_STATE, culture, era } as never) as never as object), kinds: ["place"], count: 12, seed, signature: false } as never).names) {
        if (!/\{place[}:]/.test(n.shape)) continue;
        // The grammar mend drops the owner where two possessives would stack ("Saint's Well"): no place is left to judge.
        // A name told apart from its like takes a word in front (§16: "Old Saint's Well").
        if (/^(?:(?:Old|Long|High|Far) )?[\p{L}-]+['’]s?( [\p{L}-]+){1,2}$/u.test(n.text)) continue;
        seen++;
        const text = n.text.toLowerCase();
        if (!own.some((t) => text.includes(t) || mendedForm(t, text))) bad.push(`${culture} ${era}: ${n.text} (${n.shape})`);
      }
    }
  }
  assert.ok(seen > 200, `${seen} names with a place`);
  assert.deepEqual([...new Set(bad)].slice(0, 25), [], `${bad.length} places that are not the culture's own`);
});
