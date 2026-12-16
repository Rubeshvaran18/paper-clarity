# Architecture

- Keep active paper selection in the authenticated workspace provider and reuse the existing papers query; every paper tool must operate on the same user-selected paper.
- Remount paper-specific page state when selection changes so drafts, figure explanations, and generation callbacks cannot leak between papers.
- Generate infographics only on explicit user action, reuse durable saved images, and coalesce concurrent requests per user and paper within a server instance; this prevents avoidable image calls without changing the model or output quality.
- Keep local launch/build helpers outside the app import graph and select the Node deployment preset only in the local build command; Lovable's default deployment stays unchanged, while Vercel uses explicit TanStack Start detection on Node 22, no output-directory override, and a Vercel-only MCP environment-binding shim.
- Share upload validation between browser and server, extract DOCX using JSZip and fast-xml-parser, and restrict arXiv downloads to canonical HTTPS paper URLs; use portable parsing without prototype-dependent Promise shims.
- Render thesis Markdown through ReactMarkdown rather than raw HTML; generated or edited documents are untrusted content.
- Refresh authenticated queries only on identity changes and clear the cache on sign-out; token refresh must not refetch every protected screen.
- Parent content routes must render Outlet for child paths; the papers library must not obscure individual paper pages.
- Keep figure-caption parsing in a browser-safe pure module and test both line-separated and space-merged PDF text; extraction must not assume PDF line breaks survive.