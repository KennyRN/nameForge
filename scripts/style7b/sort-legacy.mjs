// Batch 7b: the older shapes of the future eras (Deck 17, the Airlock, Gate Chain Omega) were drawn in both future worlds. Each is sorted into the world it belongs to, science fiction
// or space opera, and takes the weight of the styles' own patterns at most. Kinds the styles do not write for keep theirs unsorted. Run before the content scripts. Idempotent.
import { edit } from "../style7a/insert.mjs";

const SO = ["space-opera"];
const SF = ["realistic"];
const BOTH = ["realistic", "space-opera"];
const MOST = 5;
/** A whole name (Hydroponics Row) reads the same in every culture, so it takes less. */
const MOST_WHOLE = 2;

/** The space opera shapes and those both worlds keep, by list; every other future-only shape of the list is science fiction's. */
const LISTS = [
  { file: "street-names.json", path: "scifiStreets/shapes", so: ["{directionAdj} Promenade", "{star} Promenade"], both: ["{stationDirection} Concourse"] },
  { file: "street-names.json", path: "scifiDistricts/shapes", so: ["Upper Spire", "Undercity"], both: ["{stationDirection} Sector"] },
  { file: "street-names.json", path: "squares", so: ["{star} Plaza"], both: [] },
  { file: "inn-names.json", path: "eraShapes", so: ["the Last {drink} Before {star}", "{star} Lounge", "{star} Transit Hostel", "the {spaceLand} Rest"], both: [] },
  { file: "building-names.json", path: "scifi/shapes", all: true, so: ["{star} {sciFiLandmark}"], both: [] },
  { file: "monument-names.json", path: "scifi/shapes", all: true, so: ["{star} Monolith", "the Eternal Beacon"], both: ["the Wall of Names"] },
  { file: "event-names.json", path: "shapes", kinds: ["war", "battle"], so: ["{star} War", "Battle of {star}"], both: [] },
  { file: "money-names.json", path: "shapes", kinds: ["coin", "paper", "currency"], so: ["{star} {sfMoney}", "{star} Bond", "the {star} Credit", "the {spaceLand} {sfMoney}"], both: [] },
  { file: "deity-names.json", path: "shapes", kinds: ["deity", "pantheon"], so: ["{pronoun} Who {divineVerb} in the Void", "the {ordinal} Maker", "the Silent Fleet"], both: [] },
  { file: "time-sky.json", path: "shapes", kinds: ["day", "festival", "constellation", "light"], so: ["{star} Night"], both: [] },
  { file: "named-things.json", path: "shapes", kinds: ["sword", "jewel", "crown"], so: ["{star} Lance", "the {star} Stone"], both: [] },
  {
    file: "route-names.json", path: "shapes/space",
    so: ["{spaceHazard} Crossing", "{spaceHazard} Passage", "{star} Road", "{star} Run", "{spaceLand} Road", "{spaceLand} Passage", "Great {spaceDirection} Road", "{spaceDirection} Trunk"],
    // Named by how a ship travels faster than light: the traveller's own choice in either world.
    both: ["{ordinal} Jump Route", "Gate Chain {greek}", "{spaceLand} Hyperlane", "{spaceDirection} Jump Line"],
  },
  ...["mountainNames", "forestNames", "desertNames", "moorNames", "wetlandNames", "grasslandNames"].map((m) => ({ file: "wilds.json", path: `shapes/${m}`, nested: true, alien: true, so: [], both: [] })),
];

const future = (e) => (Array.isArray(e) ? e : String(e ?? "").split("-")).every((x) => x === "NF" || x === "IS");
const first = (p) => (Array.isArray(p) ? first(typeof p[0] === "object" && !Array.isArray(p[0]) ? p[0].p : p[0]) : p);

for (const { file, path, all, nested, alien, kinds, so, both } of LISTS) {
  edit(file, (j) => {
    const paths = nested ? Object.keys(j.read(path)).map((k) => `${path}/${k}`) : [path];
    for (const at of paths) {
      j.read(at).forEach((s, i) => {
        if (s.sty || !(all || (s.e && future(s.e))) || (alien && s.f !== "alien")) return;
        const kind = s.kind ?? s.k;
        if (kinds && ![kind].flat().some((k) => kinds.includes(k))) return;
        const p = first(s.p);
        j.set(`${at}/${i}`, { w: Math.min(s.w, /\{/.test(JSON.stringify(s.p)) ? MOST : MOST_WHOLE), sty: both.includes(p) ? BOTH : so.includes(p) ? SO : SF });
      });
    }
  });
}

// Style tables brief §5.4: a word that two well-known science fiction games use as a people's name.
edit("bynames.json", (j) => {
  const at = j.read("lists/clanStyleSF").findIndex((e) => e.w === "Voidborn");
  if (at >= 0) j.set(`lists/clanStyleSF/${at}`, { w: "Hullborn" });
});
