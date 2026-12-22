// Brief 8 §37.3 (milestone 5C, group 2): the river words of the urban modules (streets, inns, buildings, monuments). A square or an inn can stand beside a ford, a bridge or a weir, not beside a ripple or a
// spate, so the urban shapes by river draw from standing features only. The motion words (Ripple, Spate, Eddy, Wash, Race, Runnel, Rill, Torrent) stay in the wilds and waters pools. Plain English; Beck, Burn
// and Bourne are dialect words, kept to the cultures that use them (§30.2, §33.5); Bourne is southern, so only Norman & British, British and Anglo-Saxon draw it. Each culture is given eight of the thirteen plain words (§41: Bank left, as it reads as a bank in a town) by a fixed hash (no random draw, §29.2), so lists differ and no
// culture has fewer than six.
import { dialectCultures, allCultures } from "./evokers.mjs";

export const URBAN_RIVER_POOL = "evRiverTown";
export const URBAN_RIVER_COMPOUNDS = "evRiverTownCompound";
/** §38.3: the words "above" and "below" take (a height: a weir, a bridge, a mill), and Steps, which only ever follows "the" there; every other word takes "beside", "over", "beyond" or "by". */
export const URBAN_RIVER_HEIGHT_POOL = "evRiverTownHeight";
export const HEIGHT_WORDS = ["Weir", "Bridge", "Mill", "Ford", "Ferry", "Quay", "Wharf", "Steps"];
export const PLAIN_WORDS = ["Ford", "Bridge", "Weir", "Mill", "Quay", "Wharf", "Ferry", "Brook", "Stream", "Water", "Pool", "Steps", "Strand"];
export const DIALECT_WORDS = ["Beck", "Burn", "Bourne"];
/** The pool of the bare and "of the" slots: every word but Steps, which is never a bare modifier ("Steps Green"). */
export const URBAN_RIVER_WORDS = [...PLAIN_WORDS, ...DIALECT_WORDS].filter((w) => w !== "Steps");
/** Stems that join "side" (and, for the first seven, head, foot and end): Fordside, Brookhead, Weirfoot. */
const JOIN_ALL = ["Water", "Brook", "Stream", "Ford", "Weir", "Burn", "Beck"];
const JOIN_SIDE = ["Mill", "Quay", "Wharf", "Pool", "Ferry"];
export const URBAN_RIVER_COMPOUND_WORDS = [...JOIN_ALL.flatMap((s) => ["side", "head", "foot", "end"].map((x) => s + x)), ...JOIN_SIDE.map((s) => `${s}side`)];
const PER_CULTURE = 8;
const hash = (t) => { let h = 2166136261; for (const ch of t) h = Math.imul(h ^ ch.charCodeAt(0), 16777619); return (h >>> 0) / 4294967296; };

/** The words of one culture: eight of the plain ones (the lowest hashes), and the dialect words it may use. */
export function urbanRiverOf(culture) {
  const plain = [...PLAIN_WORDS].sort((a, b) => hash(`${culture}|${a}`) - hash(`${culture}|${b}`)).slice(0, PER_CULTURE);
  const dialect = DIALECT_WORDS.filter((w) => { const ok = w === "Bourne" ? ["norman-british", "british", "anglo-saxon"] : dialectCultures(w); return ok && ok.includes(culture) && hash(`${culture}|${w}`) < 0.7; });
  return [...plain, ...dialect];
}
const stemOf = (w) => w.replace(/(side|head|foot|end)$/, "");
/** The `c` of a word row: the cultures that do not have it, as exclusions (read as open by the coverage count). */
export function urbanRiverCultures(word, cultures) {
  return cultures.filter((k) => !urbanRiverOf(k).includes(stemOf(word))).map((k) => `!${k}`);
}

/** §41: the hill words of the urban shapes. A town has its own sense for some of the wild lands' hill words: "Chapel Beyond the Bank" reads as a bank, "Sanctuary of the Law" as the law, "Shoulder Fortress" and
 *  "the Round Inn" as a body and a drink. The urban shapes by hill draw the hill pool without them; the wild lands and places keep them. The compounds (Bankside, Lawhead) keep their place sense and stay. */
export const URBAN_HILL_POOL = "evHillTown";
export const URBAN_HILL_AWAY = ["Bank", "Law", "Shoulder", "Swell", "Round", "Terrace", "Hump"];
/** §42: after a preposition, an urban shape names a place it stands by: "Cairn by the Eagle" and "Market Beyond the Scythe" do not read. For the mountain, the coast and the farmland, that slot
 *  draws the pool's features only; the other forms keep the whole pool ("Eagle Cairn", "Stone of the Gannet"), which also keeps the cultures apart (with the features in "of the" too, mountain pairs rose past 30%). The forest's trees, the hill's town words and the river's
 *  standing features are places already. */
export const URBAN_NEAR = {
  mountain: { pool: "evMountainNear", words: ["Crag", "Cliff", "Scree", "Summit", "Spur", "Peak", "Pinnacle", "Tor", "Fell", "Boulder", "Ledge", "Gully", "Chasm", "Rock", "Glacier", "Pike", "Scar", "Buttress"] },
  coast: { pool: "evCoastNear", words: ["Sea", "Shore", "Strand", "Bay", "Cove", "Harbour", "Reef", "Beach", "Shingle", "Wreck"] },
  farmland: { pool: "evFarmlandNear", words: ["Field", "Barn", "Farm", "Orchard", "Mill", "Furrow", "Hedge", "Granary", "Dairy", "Haystack", "Byre", "Dovecote"] },
};
