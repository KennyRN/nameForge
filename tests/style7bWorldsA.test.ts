// Batch 7b (style tables brief §7): how far space opera and science fiction, and two cultures within one of them, repeat each other. Half A of the modules: see helpers/futureWorlds.ts.
import { test } from "node:test";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { checkFuture } from "./helpers/futureWorlds";

test("future worlds (half A): neither the worlds' shared names nor the pairs over the style limits grew past the record", () => checkFuture(0));
