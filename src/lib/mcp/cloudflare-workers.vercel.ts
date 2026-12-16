/**
 * Vercel's Node runtime exposes environment variables through process.env.
 * The MCP SDK checks process.env first, then falls back to this empty binding
 * instead of importing Cloudflare's runtime-only `cloudflare:workers` module.
 */
export const env: Record<string, string | undefined> = {};
