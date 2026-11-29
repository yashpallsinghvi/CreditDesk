import "server-only";
import { createAdminClient } from "@/lib/supabase/admin";
import { sendNewOrderEmailToOwner } from "@/lib/email";
import { PACK_SIZE, type ProductId } from "@/config/site";

export type Order = {
  id: string;
  user_id: string;
  report_type: ProductId;
  status: "pending_payment" | "paid" | "in_progress" | "delivered" | "cancelled";
  company_name: string | null;
  cin: string | null;
  credit_amount: number | null;
  credit_terms: string | null;
  accounts_paths: string[];
  notes: string | null;
  contact_name: string;
  contact_email: string;
  mobile: string;
  gstin: string | null;
  base_paise: number;
  gst_paise: number;
  total_paise: number;
  paid_with_credit: boolean;
  razorpay_order_id: string | null;
  razorpay_payment_id: string | null;
  report_path: string | null;
  created_at: string;
  paid_at: string | null;
  delivered_at: string | null;
};

/**
 * Marks an order Paid. Only called AFTER a Razorpay signature has been
 * verified on the server. Safe to call twice (checkout + webhook): only the
 * first call changes anything.
 */
export async function markOrderPaid(razorpayOrderId: string, razorpayPaymentId: string) {
  const db = createAdminClient();
  const { data, error } = await db
    .from("orders")
    .update({
      status: "paid",
      razorpay_payment_id: razorpayPaymentId,
      paid_at: new Date().toISOString(),
    })
    .eq("razorpay_order_id", razorpayOrderId)
    .eq("status", "pending_payment")
    .select()
    .maybeSingle<Order>();

  if (error) throw error;
  if (data) await sendNewOrderEmailToOwner(data);
  return data;
}

/** How many unused buyer-report credits from Packs of 5 this customer has. */
export async function packCreditsAvailable(userId: string) {
  const db = createAdminClient();
  const [packs, used] = await Promise.all([
    db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("report_type", "pack5")
      .in("status", ["paid", "in_progress", "delivered"]),
    db
      .from("orders")
      .select("id", { count: "exact", head: true })
      .eq("user_id", userId)
      .eq("paid_with_credit", true)
      .neq("status", "cancelled"),
  ]);
  if (packs.error) throw packs.error;
  if (used.error) throw used.error;
  return (packs.count ?? 0) * PACK_SIZE - (used.count ?? 0);
}
