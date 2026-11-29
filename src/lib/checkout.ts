import "server-only";
import { products, site } from "@/config/site";
import { requireEnv } from "@/lib/env";
import type { Order } from "@/lib/orders";

/** What the browser needs to open Razorpay's payment window. No secrets here. */
export function checkoutData(order: Order) {
  return {
    orderId: order.id,
    keyId: requireEnv("RAZORPAY_KEY_ID"),
    razorpayOrderId: order.razorpay_order_id!,
    amount: order.total_paise,
    currency: "INR",
    name: site.name,
    description: products[order.report_type].name,
    prefill: { name: order.contact_name, email: order.contact_email, contact: order.mobile },
  };
}

export type CheckoutData = ReturnType<typeof checkoutData>;
