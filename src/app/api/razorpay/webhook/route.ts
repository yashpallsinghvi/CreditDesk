import { NextResponse } from "next/server";
import { verifyWebhookSignature } from "@/lib/razorpay";
import { markOrderPaid } from "@/lib/orders";

/**
 * Razorpay's servers call this when a payment succeeds. It is a back-up in
 * case the customer closes the browser before the website hears back.
 * Set up in Razorpay Dashboard → Settings (or Developers) → Webhooks.
 */
export async function POST(request: Request) {
  const raw = await request.text();
  const signature = request.headers.get("x-razorpay-signature") ?? "";

  if (!process.env.RAZORPAY_WEBHOOK_SECRET?.trim()) {
    console.error("RAZORPAY_WEBHOOK_SECRET is not set on this server.");
    return NextResponse.json(
      { error: "Webhook not configured: RAZORPAY_WEBHOOK_SECRET is missing on the server." },
      { status: 500 },
    );
  }

  if (!signature || !verifyWebhookSignature(raw, signature)) {
    return NextResponse.json({ error: "Invalid signature" }, { status: 400 });
  }

  const event = JSON.parse(raw) as {
    event: string;
    payload?: {
      payment?: { entity?: { id?: string; order_id?: string; status?: string } };
      order?: { entity?: { id?: string } };
    };
  };

  if (event.event === "payment.captured" || event.event === "order.paid") {
    const payment = event.payload?.payment?.entity;
    const razorpayOrderId = payment?.order_id || event.payload?.order?.entity?.id;
    if (razorpayOrderId && payment?.id) {
      await markOrderPaid(razorpayOrderId, payment.id);
    }
  }

  return NextResponse.json({ received: true });
}
