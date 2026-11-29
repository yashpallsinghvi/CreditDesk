import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { verifyPaymentSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";

/**
 * Called by the browser right after Razorpay's checkout succeeds.
 * The order is marked Paid ONLY if Razorpay's signature checks out with our
 * secret key, so a customer cannot fake a payment.
 */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  const body = (await request.json().catch(() => ({}))) as Record<string, unknown>;
  const orderId = String(body.razorpay_order_id ?? "");
  const paymentId = String(body.razorpay_payment_id ?? "");
  const signature = String(body.razorpay_signature ?? "");

  if (!orderId || !paymentId || !signature || !verifyPaymentSignature(orderId, paymentId, signature)) {
    return NextResponse.json({ error: "Payment could not be verified." }, { status: 400 });
  }

  await markOrderPaid(orderId, paymentId);
  return NextResponse.json({ ok: true });
}
