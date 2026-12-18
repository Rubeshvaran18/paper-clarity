// @lovable.dev/vite-tanstack-config already includes the following — do NOT add them manually
// or the app will break with duplicate plugins:
//   - tanstackStart, viteReact, tailwindcss, tsConfigPaths, cloudflare (build-only),
//     componentTagger (dev-only), VITE_* env injection, @ path alias, React/TanStack dedupe,
//     error logger plugins, and sandbox detection (port/host/strictPort).
// You can pass additional config via defineConfig({ vite: { ... } }) if needed.
import { fileURLToPath, URL } from "node:url";

import { defineConfig } from "@lovable.dev/vite-tanstack-config";
import { mcpPlugin } from "@lovable.dev/mcp-js/stacks/tanstack/vite";

const projectRoot = fileURLToPath(new URL(".", import.meta.url)).replace(/[\\/]+$/, "");

// Redirect TanStack Start's bundled server entry to src/server.ts (our SSR error wrapper).
// @cloudflare/vite-plugin builds from this — wrangler.jsonc main alone is insufficient.
export default defineConfig({
  tanstackStart: {
    server: { entry: "server" },
  },
  vite: {
    root: projectRoot,
    plugins: [
      {
        name: "normalize-windows-project-root",
        configResolved(config) {
          config.root = projectRoot;
        },
      },
      mcpPlugin(),
    ],
    ...(process.env.VERCEL === "1"
      ? {
          resolve: {
            alias: {
              "cloudflare:workers": fileURLToPath(
                new URL("./src/lib/mcp/cloudflare-workers.vercel.ts", import.meta.url),
              ),
            },
          },
        }
      : {}),
  },
});
