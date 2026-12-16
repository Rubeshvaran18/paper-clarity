# Papertwin

Papertwin is a TanStack Start / React research workspace with authenticated paper uploads, Gemini analysis and chat, scientific visuals, figure interpretation, presentations, academic documents, and read-only MCP tools.

## Run on your computer

Requires **Node.js 22.16 or newer in the Node 22 series** and **Bun** (recommended package manager; also used by the regression tests).

1. Clone or download this repository, then open its folder in a terminal.
2. Install the locked dependencies:

   ```sh
   bun install --frozen-lockfile
   ```

3. Copy `.env.local.example` to `.env.local`. Enter your Gemini key in that local file, never in source code or chat. Keep the existing `.env` for this project's public backend connection values; `.env.local` overrides them when needed.
4. Start the full application:

   ```sh
   bun run dev:local
   ```

5. Open **http://localhost:8080**.

The `dev:local` command loads both `.env` and `.env.local` for server functions as well as the browser. `bun run dev` remains available for the Lovable preview.

### Required configuration

| Variable | Purpose |
| --- | --- |
| `VITE_SUPABASE_URL` | Public backend address used by the browser |
| `VITE_SUPABASE_PUBLISHABLE_KEY` | Public browser connection key |
| `SUPABASE_URL` | Backend address used by authenticated server functions |
| `SUPABASE_PUBLISHABLE_KEY` | Public connection key used on the server |
| `GEMINI_API_KEY` | Private Google AI key, server only |

The supplied `.env` already contains this project's public connection settings. The private Gemini key stored in Lovable **does not download with the code**; add your own value to `.env.local`. Never use `VITE_GEMINI_API_KEY`. The current app does not use a service-role key for its paper tools, so it is not required.

Running locally does **not** mean offline: accounts, files, and saved outputs still use the existing Lovable Cloud backend, and AI calls need internet access and available Gemini quota. Do not copy real user data into a different backend without a migration.

### Local sign-in

Email/password uses the same accounts as the configured backend. Email confirmation and password reset require `http://localhost:8080/login` and `http://localhost:8080/reset-password` in the backend's allowed redirect addresses.

Google sign-in on localhost uses the backend's Google OAuth provider, not Lovable's hosted sign-in broker. Configure that provider with your own Google OAuth web-client credentials and allow the local return address `http://localhost:8080/login`. This setup is separate from the Gemini API key. Google OAuth completion on your own computer must be tested after these settings are configured.

## Local production server

```sh
bun run build:local
bun run start:local
```

The local build explicitly selects Nitro's Node server output. The start command loads the environment files and runs `.output/server/index.mjs`; open the address printed by the server (normally `http://localhost:3000`). Allow that origin's login/reset addresses too, or set `PORT=8080` in `.env.local` and stop the development server first. `bun run build` remains the default hosting build and is not a static-only site build.

## Vercel deployment

The included `vercel.json` explicitly selects TanStack Start and runs `npm run build`. The `package.json` runtime requirement pins Vercel to Node.js 22. In Vercel's project settings, leave **Output Directory** empty; do not configure this as a static Vite site. A Vercel-only shim supplies the MCP SDK's optional Cloudflare environment binding while preserving the normal Lovable runtime; no Cloudflare account is required.

Add `VITE_SUPABASE_URL`, `VITE_SUPABASE_PUBLISHABLE_KEY`, `SUPABASE_URL`, `SUPABASE_PUBLISHABLE_KEY`, and `GEMINI_API_KEY` for Production and Preview, then redeploy without a build cache after changing the runtime or build settings. Keep `GEMINI_API_KEY` private and never rename it with a `VITE_` prefix.

Vercel cannot use Lovable's hosted Google sign-in broker. In the backend's Google sign-in settings, add your own Google OAuth web-client ID and secret, then add the backend's Google callback address to that client in Google Cloud Console. Add `https://your-deployment.vercel.app/login` to the backend's allowed redirect addresses. Without those Google credentials, the backend rejects Vercel sign-in with `missing OAuth secret`; this is separate from the Gemini API key.

The `module.register()` deprecation message and bundle chunk-size message are warnings, not the cause of a failed build. If deployment still fails, copy the first error and stack trace above Vercel's final `Command "..." exited with 1` line.

## Verification

```sh
bun run test
bun run lint
```

Regression tests cover paper selection, duplicate image-request protection, upload formats and the 50MB limit, arXiv URL validation, and local Google sign-in host selection. The inherited lint configuration also treats legacy explicit `any` types and formatting differences as errors; these are separate from page/runtime failures and remain cleanup work where not changed by this audit.

## Upload and AI troubleshooting

- PDF and DOCX files must be nonempty and no larger than 50MB. Scanned PDFs without selectable text require OCR first.
- Upload requires a signed-in account and the existing private `papers` storage bucket and application tables.
- Failed downloads or analysis now mark the paper as failed instead of leaving it permanently processing.
- AI quota/billing errors come from Google; replacing the API key does not automatically add quota.
- Scientific images are generated only when requested; saved images are reused. Do not trigger image generation to test an empty screen.
- Generated thesis content renders as Markdown, not executable HTML.

## Deployment status

This repository supports local development and a local Node production command. The audit checks the running Lovable preview and regression tests; it does not certify your computer, an external Google OAuth configuration, or every production-hosting environment. Dependency advisories that cannot be patched within existing package ranges must be reviewed before public deployment.
