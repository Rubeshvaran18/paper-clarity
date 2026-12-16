# Local deployment audit

- [x] Check project diagnostics, tests, dependencies, and all public/workspace pages.
- [x] Fix confirmed local sign-in and error-handling problems without changing the theme.
- [x] Document local setup, required secrets, and a local production server command.
- [x] Verify PDF/DOCX upload, Gemini chat, captions, saved presentations/thesis, document downloads, mobile navigation, and sign-out with a test account.

Audit limitations: inherited explicit-any/formatting lint failures remain; some dependency advisories are pinned by parent packages and need compatible upstream releases or a separate upgrade. Local Google OAuth needs the user's provider configuration, and the standalone Node production output must be tested on the target computer.

# Paper selection

- [x] Add a shared paper dropdown to every workspace page.
- [x] Connect chat, images, figures, presentations, and thesis to the selected paper.
- [x] Verify switching papers and mobile layouts.

# Minimal visual image usage

- [x] Measure automatic image requests and inspect Gemini call paths.
- [x] Make generation explicit, confirm regeneration, and reuse saved images safely.
- [x] Verify cached visits and duplicate request protection.

# Vercel deployment

- [x] Configure an explicit Vercel production build without changing Lovable or local deployment.
- [x] Validate the Vercel configuration, run regression tests, and document the required project settings.
- [x] Sync the deployment configuration through commit `c47df11`.
- [x] Add a Vercel-only MCP environment shim; verify Vite resolution, manifest generation, 17 regression tests, and preview builds.
- [ ] Sync this fix and redeploy Vercel without the build cache to confirm the hosted result.
