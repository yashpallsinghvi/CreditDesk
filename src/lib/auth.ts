import "server-only";
import { notFound, redirect } from "next/navigation";
import { connection } from "next/server";
import type { User } from "@supabase/supabase-js";
import { createClient } from "@/lib/supabase/server";
import { adminEmail, isSupabaseConfigured } from "@/lib/env";

/** The signed-in user, checked with Supabase's servers (not just the cookie). */
export async function getUser(): Promise<User | null> {
  // Always render per visitor – never serve a cached copy of a logged-in page.
  await connection();
  if (!isSupabaseConfigured()) return null;
  const supabase = await createClient();
  const { data } = await supabase.auth.getUser();
  return data.user ?? null;
}

export function isAdmin(user: User | null) {
  const admin = adminEmail();
  return Boolean(
    admin && user?.email && user.email_confirmed_at && user.email.toLowerCase() === admin,
  );
}

/** Use at the top of a page that needs a signed-in customer. */
export async function requireUser(nextPath: string) {
  const user = await getUser();
  if (!user) redirect(`/sign-in?next=${encodeURIComponent(nextPath)}`);
  return user;
}

/** Use at the top of every admin page and admin action. Non-admins get a 404. */
export async function requireAdmin() {
  const user = await getUser();
  if (!isAdmin(user)) notFound();
  return user!;
}
