import { supabase } from "@/integrations/supabase/client";
import { lovable } from "@/integrations/lovable";

/**
 * Google sign-in that works on Lovable previews/published sites AND on
 * self-hosted deploys (Vercel etc.).
 *
 * The Lovable OAuth broker (`lovable.auth.signInWithOAuth`) only works on
 * *.lovable.app / *.lovable.dev hosts and Lovable-managed custom domains,
 * because the `/~oauth/*` paths are intercepted by Lovable's proxy. On any
 * other host (e.g. Vercel) we fall back to Supabase's own OAuth flow.
 */
export async function signInWithGoogle(): Promise<{ error?: string }> {
  const host = typeof window !== "undefined" ? window.location.hostname : "";
  const isLovableHost = /(^|\.)lovable\.(app|dev)$/.test(host) || host === "localhost";

  if (isLovableHost) {
    const result = await lovable.auth.signInWithOAuth("google", {
      redirect_uri: window.location.origin,
    });
    if (result.error) return { error: result.error.message };
    return {};
  }

  const { error } = await supabase.auth.signInWithOAuth({
    provider: "google",
    options: { redirectTo: `${window.location.origin}/app` },
  });
  if (error) return { error: error.message };
  return {};
}
