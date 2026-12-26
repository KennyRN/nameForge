// Batch 7d (style tables brief §7): how far cyberpunk repeats its era's realistic names, and two cultures within it repeat each other. Half B of the modules: see helpers/modernWorlds.ts.
import { test } from "node:test";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { checkModern } from "./helpers/modernWorlds";

test("cyberpunk (half B): no share of names in common, and no count of cultures over the style limits, grew past the record", () => checkModern("nearFuture", 1));
