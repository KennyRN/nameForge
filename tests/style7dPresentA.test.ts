// Batch 7d (style tables brief §7): how far the modern era's three styles repeat their era's realistic names, each other and themselves. Half A of the modules: see helpers/modernWorlds.ts.
import { test } from "node:test";
import "../src/lensRosterSources";
import "../src/fill/batch";
import "../src/places/sources";
import { checkModern } from "./helpers/modernWorlds";

test("the modern era's three styles (half A): no share of names in common, and no count of cultures over the style limits, grew past the record", () => checkModern("modern", 0));
