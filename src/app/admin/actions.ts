"use server";
import { revalidatePath } from "next/cache";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient, REPORTS_BUCKET } from "@/lib/supabase/admin";
import { sendReportReadyEmail } from "@/lib/email";
import type { Order } from "@/lib/orders";

const MANUAL_STATUSES = ["pending_payment", "paid", "in_progress", "cancelled"] as const;

/** Change an order's status (Delivered is set by uploading the report instead). */
export async function setOrderStatus(orderId: string, status: string) {
  await requireAdmin();
  if (!MANUAL_STATUSES.includes(status as (typeof MANUAL_STATUSES)[number])) {
    return { error: "Invalid status" };
  }
  const { error } = await createAdminClient().from("orders").update({ status }).eq("id", orderId);
  if (error) return { error: error.message };
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true };
}

/** Step 1 of delivering: get a one-time link to upload the finished PDF. */
export async function createReportUpload(orderId: string) {
  await requireAdmin();
  const path = `${orderId}/${crypto.randomUUID()}.pdf`;
  const { data, error } = await createAdminClient()
    .storage.from(REPORTS_BUCKET)
    .createSignedUploadUrl(path);
  if (error || !data) return { error: error?.message ?? "Could not prepare upload" };
  return { path: data.path, token: data.token };
}

/** Step 2 of delivering: attach the uploaded PDF, mark Delivered, email the customer. */
export async function markDelivered(orderId: string, reportPath: string) {
  await requireAdmin();
  if (!reportPath.startsWith(`${orderId}/`)) return { error: "Invalid file" };

  const { data: order, error } = await createAdminClient()
    .from("orders")
    .update({ status: "delivered", report_path: reportPath, delivered_at: new Date().toISOString() })
    .eq("id", orderId)
    .neq("status", "pending_payment")
    .select()
    .maybeSingle<Order>();

  if (error) return { error: error.message };
  if (!order) return { error: "Order not found or not paid yet." };

  const emailed = await sendReportReadyEmail(order);
  revalidatePath("/admin");
  revalidatePath(`/admin/orders/${orderId}`);
  return { ok: true, emailed };
}
