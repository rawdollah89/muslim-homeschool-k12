import type { APIRoute } from "astro";
import type { EmailOtpType } from "@supabase/supabase-js";

export const prerender = false;

/** Handles the link in the Supabase confirmation email. */
export const GET: APIRoute = async ({ url, locals, redirect }) => {
  const rawNext = url.searchParams.get("next") ?? "/profile";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/profile";

  const code = url.searchParams.get("code");
  const tokenHash = url.searchParams.get("token_hash");
  const type = url.searchParams.get("type") as EmailOtpType | null;

  let error: string | undefined;
  if (code) {
    const result = await locals.supabase.auth.exchangeCodeForSession(code);
    error = result.error?.message;
  } else if (tokenHash && type) {
    const result = await locals.supabase.auth.verifyOtp({ token_hash: tokenHash, type });
    error = result.error?.message;
  } else {
    error = "Invalid or expired confirmation link.";
  }

  if (error) return redirect(`/login?error=${encodeURIComponent(error)}`);
  return redirect(next);
};
