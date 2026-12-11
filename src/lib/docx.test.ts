import { test } from "node:test";
import { strict as assert } from "node:assert";
import JSZip from "jszip";
import { extractDocxText } from "./docx.server";

test("DOCX extraction preserves paragraph boundaries and decoded text", async () => {
  const zip = new JSZip();
  zip.file("word/document.xml", '<w:document xmlns:w="http://schemas.openxmlformats.org/wordprocessingml/2006/main"><w:body><w:p><w:r><w:t>Research &amp; sensors</w:t></w:r></w:p><w:p><w:r><w:t>Figure 1: Soil moisture readings.</w:t></w:r></w:p></w:body></w:document>');
  assert.equal(await extractDocxText(await zip.generateAsync({ type: "arraybuffer" })), "Research & sensors\nFigure 1: Soil moisture readings.");
});

test("DOCX extraction rejects archives without the Word document", async () => {
  const buffer = await new JSZip().generateAsync({ type: "arraybuffer" });
  await assert.rejects(extractDocxText(buffer), /valid DOCX/);
});