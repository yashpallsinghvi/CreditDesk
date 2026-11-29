import "server-only";
import { createClient } from "@supabase/supabase-js";
import { requireEnv, supabaseUrl } from "@/lib/env";

/**
 * Supabase client with the SECRET key. It bypasses Row Level Security, so it
 * is only ever used on the server, and only after we have checked who the
 * visitor is (customer owns the order, or visitor is the admin).
 */
export function createAdminClient() {
  return createClient(supabaseUrl, requireEnv("SUPABASE_SECRET_KEY"), {
    auth: { persistSession: false, autoRefreshToken: false },
  });
}

export const ACCOUNTS_BUCKET = "accounts";
export const REPORTS_BUCKET = "reports";
