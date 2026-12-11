# Architecture

- Keep active paper selection in the authenticated workspace provider and reuse the existing papers query; every paper tool must operate on the same user-selected paper.
- Remount paper-specific page state when selection changes so drafts, figure explanations, and generation callbacks cannot leak between papers.
- Generate infographics only on explicit user action, reuse durable saved images, and coalesce concurrent requests per user and paper within a server instance; this prevents avoidable image calls without changing the model or output quality.