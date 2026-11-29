import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { ACCOUNTS_BUCKET, createAdminClient } from "@/lib/supabase/admin";

/**
 * Gives a signed-in customer a one-time link to upload ONE PDF straight to
 * private storage, inside a folder named after their user id.
 * (Uploading directly avoids Vercel's 4.5 MB request size limit.)
 */
export async function POST() {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const path = `${user.id}/${crypto.randomUUID()}.pdf`;
  const { data, error } = await createAdminClient()
    .storage.from(ACCOUNTS_BUCKET)
    .createSignedUploadUrl(path);

  if (error || !data) {
    console.error(error);
    return NextResponse.json({ error: "Could not prepare the upload." }, { status: 500 });
  }
  return NextResponse.json({ path: data.path, token: data.token });
}
