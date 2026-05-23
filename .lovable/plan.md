## Goal
Turn Papertwin from a mock UI into a working multi-user SaaS where each user uploads research papers, gets AI-generated summaries / visuals / flashcards / mind maps / citation graphs, and chats with their papers.

## 1. Backend (Lovable Cloud)
Enable Lovable Cloud and provision:

**Tables** (all RLS, scoped to `auth.uid()`):
- `profiles` — id, display_name, avatar_url
- `papers` — id, user_id, title, authors, year, journal, abstract, summary, key_takeaways, methodology, results, conclusion, keywords, tags, pages, status (queued/processing/processed/failed), progress, file_path, source_url, created_at
- `paper_chats` — id, paper_id, user_id, role, content, created_at
- `visuals` — id, paper_id, user_id, type (flowchart/mindmap/timeline/architecture/comparison/infographic), title, content (jsonb — mermaid/markdown/structured), created_at
- `flashcards` — id, paper_id, user_id, question, answer, difficulty, created_at
- `citations` — id, paper_id, user_id, cited_title, cited_authors, year, relation, created_at
- `presentations` — id, paper_id, user_id, slides (jsonb), created_at

**Storage bucket**: `papers` (private) for PDF/DOCX uploads with per-user folder RLS.

## 2. Auth
- Email/password + Google sign-in (via Lovable broker)
- Routes: `/login`, `/signup`
- `_authenticated` layout protects all `/app/*` routes
- Auto-create `profiles` row on signup (DB trigger)
- Topbar shows real user + sign-out

## 3. AI Pipeline (Lovable AI Gateway, no mock data)
Server functions in `src/lib/*.functions.ts`:
- `uploadPaper` — accepts file path or arXiv URL → creates `papers` row (status=queued)
- `processPaper` — extracts text (PDF parse), calls Gemini to produce structured summary/methodology/results/conclusion/keywords/takeaways → updates row → auto-generates initial visuals + flashcards + citations
- `chatWithPaper` — streaming SSE endpoint at `/api/chat`, system-prompted with paper context, persists messages
- `generateVisual(paperId, type)` — produces mermaid/structured JSON for flowchart/mindmap/timeline/architecture
- `generateFlashcards(paperId)` — structured tool-call output
- `generatePresentation(paperId)` — slide deck JSON
- `extractCitations(paperId)` — structured citations list

## 4. Frontend rewrite (remove ALL mock data)
- Delete `src/lib/mock-data.ts` usage; replace with TanStack Query hooks hitting server fns
- `/app` dashboard: real counts from user's papers, empty-state when none
- `/app/papers` + detail: real list/detail, real upload flow with progress tied to processing status (poll)
- `/app/chat`: real streaming chat per paper, history persisted
- `/app/visuals`: render mermaid diagrams, generate-on-demand button
- `/app/mindmaps`, `/app/flashcards`, `/app/citations`, `/app/presentations`: full implementations (no more ComingSoon)
- `/app/settings`: profile + sign-out

## 5. Tech notes
- Use `createServerFn` + `requireSupabaseAuth` for all data ops
- Use Gemini 2.5 Flash for processing, streaming for chat
- Mermaid for diagrams (`mermaid` npm)
- PDF text extraction via `pdf-parse` or `unpdf` (Worker-compatible) — will use `unpdf`
- Polling for processing status (simple, no realtime needed initially)

## Scope check
This is large — roughly 25–35 new files and a full schema. I'll do it in one pass: Cloud enable + schema + auth → server fns + AI → frontend rewrite. No mock data will remain.

Confirm and I'll start.