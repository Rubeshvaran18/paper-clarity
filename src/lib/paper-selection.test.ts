import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { resolveSelectedPaper } from "./paper-selection";

const papers = [{ id: "first", status: "processed" }, { id: "second", status: "processed" }, { id: "pending", status: "processing" }];
describe("workspace paper selection", () => {
  test("uses whichever processed paper the user selects", () => {
    assert.equal(resolveSelectedPaper(papers, undefined, "second")?.id, "second");
  });
  test("honors a paper opened directly from a link", () => {
    assert.equal(resolveSelectedPaper(papers, "first", "second")?.id, "first");
  });
  test("falls back when the selected paper is deleted", () => {
    assert.equal(resolveSelectedPaper(papers.slice(1), undefined, "first")?.id, "second");
  });
  test("never chooses a paper that is still processing", () => {
    assert.equal(resolveSelectedPaper(papers, "pending")?.id, "first");
    assert.equal(resolveSelectedPaper([{ id: "pending", status: "processing" }]), undefined);
  });
});