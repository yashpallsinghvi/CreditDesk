"use client";
import { createBrowserClient } from "@supabase/ssr";

/** Supabase client for the browser (sign in / sign up / direct file uploads). */
export function createClient() {
  return createBrowserClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY!,
  );
}
