// Prints names of one or more worlds, by module and culture, to read by eye or to paste into a report.
//   npm run -s check worlds-sample -- --worlds dieselpunk,cyberpunk [--modules inns] [--cultures german,chinese] [--count 6] [--seed 1]
import "../../packages/core/src/lensRosterSources";
import "../../packages/core/src/fill/batch";
import "../../packages/core/src/places/sources";
import { probeOfferedCultures, probeSpecs } from "../../packages/core/tests/fixtures/lensOffersProbe";
import { STYLE_WORLDS, worldState } from "../../packages/core/tests/helpers/probeStates";
import lens from "../../packages/core/src/data/lens.json";

const args = process.argv.slice(2);
const arg = (name: string, fallback: string) => { const i = args.indexOf(`--${name}`); return i >= 0 ? args[i + 1] : fallback; };
const only = arg("modules", "").split(",").filter(Boolean);
const count = Number(arg("count", "6"));
for (const world of arg("worlds", "contemporary-fantasy,dieselpunk,cyberpunk,post-apocalyptic").split(",") as (keyof typeof STYLE_WORLDS)[]) {
  console.log(`\n## ${world}`);
  for (const spec of probeSpecs()) {
    if ((only.length && !only.includes(spec.key)) || spec.key === "settlementKit") continue;
    const no = lens.styleNotOffered as Record<string, Record<string, string>>;
    if (spec.key in no["*"] || spec.key in (no[world] ?? {}) || ["ships", "aircraft", "landVehicles", "spacecraft"].includes(spec.key)) continue;
    console.log(`\n### ${spec.key}`);
    for (const culture of arg("cultures", "general,german,chinese").split(",").filter((c) => probeOfferedCultures(spec).includes(c))) {
      const state = { ...spec.state(), [spec.culture]: culture, ...worldState(spec.key, spec.state(), STYLE_WORLDS[world]), ...("people" in spec.state() ? { people: "real" } : {}) };
      console.log(`- ${culture}: ${spec.run(state, Number(arg("seed", "1"))).slice(0, count).join(" | ")}`);
    }
  }
}
