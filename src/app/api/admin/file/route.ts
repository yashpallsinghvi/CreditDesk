import { NextResponse } from "next/server";
import { getUser, isAdmin } from "@/lib/auth";
import { ACCOUNTS_BUCKET, createAdminClient, REPORTS_BUCKET } from "@/lib/supabase/admin";

/** Admin only: open an uploaded accounts PDF or a delivered report (link valid 5 minutes). */
export async function GET(request: Request) {
  const user = await getUser();
  if (!isAdmin(user)) return NextResponse.json({ error: "Not found" }, { status: 404 });

  const url = new URL(request.url);
  const bucket = url.searchParams.get("bucket");
  const path = url.searchParams.get("path");
  if (!path || (bucket !== ACCOUNTS_BUCKET && bucket !== REPORTS_BUCKET)) {
    return NextResponse.json({ error: "Bad request" }, { status: 400 });
  }

  const { data, error } = await createAdminClient().storage.from(bucket).createSignedUrl(path, 300);
  if (error || !data) return NextResponse.json({ error: "File not found" }, { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
