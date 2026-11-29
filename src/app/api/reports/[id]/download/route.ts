import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { createAdminClient, REPORTS_BUCKET } from "@/lib/supabase/admin";
import { orderRef } from "@/config/site";
import type { Order } from "@/lib/orders";

/**
 * Download a finished report. Works only if:
 *  - the visitor is signed in,
 *  - the order is theirs (checked by Row Level Security), and
 *  - the order is Delivered.
 * Then it hands out a link that expires after 60 seconds.
 */
export async function GET(request: Request, ctx: RouteContext<"/api/reports/[id]/download">) {
  const { id } = await ctx.params;
  const user = await getUser();
  if (!user) return NextResponse.redirect(new URL("/sign-in?next=/my-reports", request.url));

  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("id, user_id, status, report_path")
    .eq("id", id)
    .maybeSingle<Pick<Order, "id" | "user_id" | "status" | "report_path">>();

  if (!order || order.user_id !== user.id || order.status !== "delivered" || !order.report_path) {
    return NextResponse.json({ error: "Report not available." }, { status: 404 });
  }

  const { data, error } = await createAdminClient()
    .storage.from(REPORTS_BUCKET)
    .createSignedUrl(order.report_path, 60, { download: `${orderRef(order.id)}.pdf` });

  if (error || !data) return NextResponse.json({ error: "Report not available." }, { status: 404 });
  return NextResponse.redirect(data.signedUrl);
}
