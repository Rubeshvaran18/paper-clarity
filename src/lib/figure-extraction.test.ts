import { test } from "node:test";
import { strict as assert } from "node:assert";
import { extractFiguresFromText } from "./figure-extraction";

test("detects figure and table captions in space-merged PDF text", () => {
  const text = "Results were compared. Figure 1: Soil moisture readings over seven days. Table 1: Water consumption by method.";
  const figures = extractFiguresFromText(text);
  assert.equal(figures.length, 2);
  assert.equal(figures.find((item) => item.kind === "figure")?.number, "1");
  assert.equal(figures.find((item) => item.kind === "table")?.number, "1");
});

test("detects newline captions without duplicating figure numbers", () => {
  const text = "Figure 2: Greenhouse experiment setup.\nFigure 2: Greenhouse experiment setup.\nTable 3: Experiment data.";
  const figures = extractFiguresFromText(text);
  assert.equal(figures.length, 2);
  assert.equal(figures.find((item) => item.kind === "table")?.number, "3");
});