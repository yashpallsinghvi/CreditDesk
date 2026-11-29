import { NextResponse } from "next/server";
import { createClient } from "@/lib/supabase/server";

/**
 * Where links in Supabase emails land (confirm email, reset password).
 * Swaps the one-time code for a login session, then sends the visitor on.
 */
export async function GET(request: Request) {
  const url = new URL(request.url);
  const code = url.searchParams.get("code");
  const nextParam = url.searchParams.get("next") ?? "/my-reports";
  const next = nextParam.startsWith("/") && !nextParam.startsWith("//") ? nextParam : "/my-reports";

  if (code) {
    const supabase = await createClient();
    const { error } = await supabase.auth.exchangeCodeForSession(code);
    if (!error) return NextResponse.redirect(new URL(next, url.origin));
  }

  // The link was already used or expired (email apps sometimes open links to
  // scan them), or it was opened in a different browser. The email is usually
  // confirmed anyway, so ask them to sign in.
  const expired = url.searchParams.has("error");
  return NextResponse.redirect(new URL(expired ? "/sign-in?link=expired" : "/sign-in?confirmed=1", url.origin));
}
