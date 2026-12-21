import { defineMiddleware } from "astro:middleware";
import { createSupabaseServerClient } from "./lib/supabase";

const PROTECTED_ROUTES = ["/profile"];

export const onRequest = defineMiddleware(async (context, next) => {
  // Static (prerendered) pages have no request cookies at build time.
  if (context.isPrerendered) return next();

  const supabase = createSupabaseServerClient(context);
  const {
    data: { user },
  } = await supabase.auth.getUser();

  context.locals.supabase = supabase;
  context.locals.user = user;

  const { pathname } = context.url;
  if (!user && PROTECTED_ROUTES.some((route) => pathname.startsWith(route))) {
    return context.redirect(`/login?next=${encodeURIComponent(pathname)}`);
  }

  return next();
});
