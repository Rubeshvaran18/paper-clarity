import { test } from "node:test";
import { strict as assert } from "node:assert";
import { MAX_PAPER_BYTES, validatePaperFile, arxivPdfUrl } from "./upload-validation";
import { isIdentityChange, usesLovableGoogleBroker } from "./auth-events";

test("paper uploads accept PDF and DOCX, not other formats", () => {
  assert.doesNotThrow(() => validatePaperFile({ name: "paper.PDF", size: 100 }));
  assert.doesNotThrow(() => validatePaperFile({ name: "paper.docx", size: 100 }));
  assert.throws(() => validatePaperFile({ name: "paper.txt", size: 100 }));
});
test("paper upload limit is exactly 50MB", () => {
  assert.equal(MAX_PAPER_BYTES, 50 * 1024 * 1024);
  assert.doesNotThrow(() => validatePaperFile({ name: "paper.pdf", size: 50 * 1024 * 1024 }));
  assert.throws(() => validatePaperFile({ name: "paper.pdf", size: 50 * 1024 * 1024 + 1 }));
});
test("empty uploads are rejected", () => {
  assert.throws(() => validatePaperFile({ name: "paper.pdf", size: 0 }));
});
test("arXiv imports normalize real paper links and reject arbitrary hosts", () => {
  assert.equal(arxivPdfUrl("https://arxiv.org/abs/1706.03762"), "https://arxiv.org/pdf/1706.03762");
  assert.equal(arxivPdfUrl("https://arxiv.org/pdf/1706.03762v2.pdf"), "https://arxiv.org/pdf/1706.03762v2");
  assert.throws(() => arxivPdfUrl("https://arxiv.org.evil.example/abs/1706.03762"));
  assert.throws(() => arxivPdfUrl("http://127.0.0.1/secret"));
  assert.throws(() => arxivPdfUrl("https://arxiv.org/help"));
});
test("token refresh and initial session do not refetch all protected pages", () => {
  assert.equal(isIdentityChange("TOKEN_REFRESHED"), false);
  assert.equal(isIdentityChange("INITIAL_SESSION"), false);
  assert.equal(isIdentityChange("SIGNED_IN"), true);
  assert.equal(isIdentityChange("SIGNED_OUT"), true);
  assert.equal(isIdentityChange("USER_UPDATED"), true);
});
test("only Lovable-hosted previews and sites use the managed Google broker", () => {
  assert.equal(usesLovableGoogleBroker("localhost"), false);
  assert.equal(usesLovableGoogleBroker("127.0.0.1"), false);
  assert.equal(usesLovableGoogleBroker("papertwin.vercel.app"), false);
  assert.equal(usesLovableGoogleBroker("papertwin.lovable.app"), true);
  assert.equal(usesLovableGoogleBroker("id-preview--project.lovable.app"), true);
  assert.equal(usesLovableGoogleBroker("project.lovableproject.com"), true);
  assert.equal(usesLovableGoogleBroker("project.lovableproject-dev.com"), true);
  assert.equal(usesLovableGoogleBroker("project.gpt-eng.com"), true);
  assert.equal(usesLovableGoogleBroker("project.gptengineer.run"), true);
  assert.equal(usesLovableGoogleBroker("lovableproject.com.example.org"), false);
});
