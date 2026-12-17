import { describe, test } from "node:test";
import { strict as assert } from "node:assert";
import { buildFlowchartMermaid, cleanStepLabel, cleanSteps } from "./flowchart";

describe("paper flowcharts", () => {
  test("turns steps into one top-to-bottom chain of boxes", () => {
    assert.equal(
      buildFlowchartMermaid(["Collect data", "Train model", "Report results"]),
      ['flowchart TD', '  s0(["Collect data"])', '  s1["Train model"]', '  s2(["Report results"])', "  s0 --> s1", "  s1 --> s2"].join("\n"),
    );
  });

  test("strips characters that could break or inject diagram syntax", () => {
    const label = cleanStepLabel('Run "A/B" test]; click s0 href <script>alert(1)</script> #35; {x} | y');
    assert.doesNotMatch(label, /["\[\]{}<>|#;`\\]/);
    assert.match(label, /^Run A\/B test/);
  });

  test("keeps flowcharts simple: short labels and at most eight steps", () => {
    assert.ok(cleanStepLabel("word ".repeat(60)).length <= 70);
    assert.equal(cleanSteps(Array.from({ length: 20 }, (_, i) => `Step ${i}`)).length, 8);
  });

  test("ignores empty or non-text steps and rejects charts with fewer than two steps", () => {
    assert.deepEqual(cleanSteps(["First", "", 4, null, "  ", "Second"]), ["First", "Second"]);
    assert.throws(() => buildFlowchartMermaid(["Only one", "###"]));
    assert.throws(() => buildFlowchartMermaid("not a list"));
  });
});
