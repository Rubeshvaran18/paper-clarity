import { auth, defineMcp } from "@lovable.dev/mcp-js";
import listPapers from "./tools/list-papers";
import searchPapers from "./tools/search-papers";
import getPaper from "./tools/get-paper";
import listDocuments from "./tools/list-documents";
import getDocument from "./tools/get-document";
import getPresentation from "./tools/get-presentation";

// The OAuth issuer must be the direct Supabase host; the project ref is the only
// value that survives publish unchanged, and Vite inlines it as a literal.
const projectRef = import.meta.env['VITE_SUPABASE_PROJECT_ID'] ?? "project-ref-unset";

export default defineMcp({
  name: "paper-twin",
  title: "Paper twin",
  version: "0.1.0",
  instructions:
    "Tools for Papertwin, a research-paper intelligence workspace. Use `list_papers` or `search_papers` to find the signed-in user's uploaded papers, `get_paper` for a paper's full AI analysis, `list_documents`/`get_document` for generated academic documents, and `get_presentation` for a paper's slide deck.",
  auth: auth.oauth.issuer({
    issuer: `https://${projectRef}.supabase.co/auth/v1`,
    acceptedAudiences: "authenticated",
  }),
  tools: [listPapers, searchPapers, getPaper, listDocuments, getDocument, getPresentation],
});
