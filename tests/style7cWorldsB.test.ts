// Batch 7c (style tables brief §7): how far steampunk repeats the realistic steam age, and two cultures within it repeat each other. Half B of the modules: see helpers/steamWorlds.ts.
import { test } from "node:test";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { checkSteam } from "./helpers/steamWorlds";

test("steampunk (half B): neither the names it shares with the realistic steam age nor the pairs over the style limits grew past the record", () => checkSteam(1));
