/**
 * Reads settings from environment variables (.env.local on your computer,
 * "Environment Variables" on Vercel). Nothing secret is written in the code.
 */

export const supabaseUrl = process.env.NEXT_PUBLIC_SUPABASE_URL ?? "";
export const supabasePublishableKey =
  process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY ?? "";

export function isSupabaseConfigured() {
  return Boolean(supabaseUrl && supabasePublishableKey);
}

export function siteUrl() {
  const url =
    process.env.NEXT_PUBLIC_SITE_URL ||
    (process.env.VERCEL_URL ? `https://${process.env.VERCEL_URL}` : "") ||
    "http://localhost:3000";
  return url.replace(/\/$/, "");
}

/** Throws a clear message if a server-only setting is missing. */
export function requireEnv(name: string): string {
  const value = process.env[name];
  if (!value) {
    throw new Error(
      `Missing setting ${name}. Add it to .env.local (or to Vercel's Environment Variables) and restart.`,
    );
  }
  return value;
}

export function adminEmail() {
  return (process.env.ADMIN_EMAIL ?? "").trim().toLowerCase();
}
