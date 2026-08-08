# Master rebuild prompt for Papertwin

Copy everything inside the block below into a brand-new Lovable project to rebuild this app end to end.

```text
Build a production-ready AI SaaS web app called "Papertwin" that turns research papers into visual and written intelligence. Use React + TanStack Start (TanStack Router, file-based routes in src/routes), Tailwind, shadcn/ui, TanStack Query, and Lovable Cloud for the backend. Use Google Gemini for all AI (text + image) through server-side code only; never expose the API key to the browser.

DESIGN
- Clean, futuristic, professional: Notion + Perplexity feel.
- Blue primary (#2563EB) with gradient accents, glassmorphism panels, soft shadows, rounded-2xl cards, subtle fade/slide animations.
- All colors, gradients and shadows as semantic tokens in src/styles.css (oklch); light + dark mode. No hardcoded color utilities in components.
- Fully responsive: sidebar fixed on desktop, slide-in drawer (Sheet) with a topbar menu button on mobile/tablet; drawer closes on navigation.

LANDING PAGE (/)
Navbar, hero with gradient headline and primary CTA, feature grid, product showcase (2-column), FAQ, CTA footer. No pricing, no testimonials, no logo/"trusted by" strip, no architecture section, no live-demo section. Unique SEO title/description/OG tags.

AUTH
- Email + password sign-up/sign-in, password reset, and Google sign-in (configure the Google provider so it works immediately).
- /login and /signup pages matching the landing design; preserve a post-login redirect target.
- Protected /app layout: client-only, waits for the restored session before child queries fire, redirects unauthenticated users to /login.
- Every user gets their own private dashboard. No demo or seeded data anywhere: every screen starts empty with a helpful empty state.

BACKEND (Lovable Cloud)
Tables with RLS + grants, all rows scoped to auth.uid(): profiles; papers (title, authors[], year, journal, abstract, summary, methodology, results, conclusion, key_takeaways[], keywords[], tags[], pages, raw_text, file_path, source_url, status, progress, error); paper_chats (messages); visuals (type, title, content jsonb); presentations (title, slides jsonb); theses (doc_type, label, markdown, length, style, citation, language).
Private storage bucket for uploaded files with per-user path policies.

CORE PIPELINE
Upload PDF/DOCX by drag-and-drop or file picker (with progress) -> store in the private bucket -> server function extracts text -> Gemini produces the structured analysis (title, authors, year, abstract, summary, methodology, results, conclusion, key takeaways, keywords, tags) -> status/progress surfaced live in the UI. The paper is analyzed once and every feature reuses that cached analysis with no extra user input.

FEATURES (sidebar order)
1. Dashboard - upload zone, real stats from the user's own data, recent papers.
2. My Papers - searchable library of paper cards; detail page with tabs for summary/analysis and per-paper features; delete/rename.
3. AI Chat - streaming chat grounded in the selected paper's full text, with citations back to the paper, per-paper persisted history, paper switcher.
4. Visual Image Generator - one click, zero prompts: automatically generates a publication-quality visual summary of the uploaded paper with Gemini image generation; zoom/lightbox and PNG/SVG export; inline error message with a Retry button instead of a blank screen.
5. Smart Figure Interpreter - detects and extracts figures/tables from the paper, then explains each one in plain language: what it shows, the trend, and why it matters.
6. Presentations - auto-generates a complete professional slide deck from the paper (title, agenda, background, methods, results, discussion, conclusion, references); slide viewer with keyboard navigation, several premium themes, and export to PPTX and Markdown.
7. Auto Thesis - "Auto Thesis Generator": pick from ~11 academic document types (literature review, thesis chapter, methodology, discussion, abstract, research proposal, etc.), choose length/style/citation format/language, then generate academically formatted Markdown. Split-view editor with per-section regeneration, debounced auto-save so the document persists across sessions and reloads, and export to DOCX, PDF and Markdown.
8. Settings - profile, display name/avatar, theme toggle, sign out, delete account.
Do NOT include flashcards, quizzes, mind maps, a citation graph, or a generic visual library.

AI RELIABILITY
Central server-side Gemini helper with exponential-backoff retries on 429/5xx and automatic fallback down a model chain for both text and image models, so a single quota error never surfaces as a hard failure. User-facing errors are short and actionable with a retry affordance.

AGENT INTEGRATIONS (MCP)
Expose the app as an MCP server secured with OAuth so assistants like Claude or ChatGPT can connect as the signed-in user: tools to list/search papers, fetch a paper's full analysis, list/fetch generated documents, and fetch a paper's presentation. All tool queries run under the user's own row-level permissions.

QUALITY BAR
No broken links, no placeholder text, no dead nav items, no unused routes. Loading skeletons and empty states everywhere, toast feedback on every action, keyboard accessible, unique head metadata per route, and a favicon that matches the branding.
```