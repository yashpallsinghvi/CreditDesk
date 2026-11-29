"use client";
import type { CheckoutData } from "@/lib/checkout";

type RazorpayResponse = {
  razorpay_order_id: string;
  razorpay_payment_id: string;
  razorpay_signature: string;
};

declare global {
  interface Window {
    Razorpay?: new (options: Record<string, unknown>) => {
      open: () => void;
      on: (event: string, cb: (resp: { error?: { description?: string } }) => void) => void;
    };
  }
}

function loadScript(): Promise<void> {
  if (window.Razorpay) return Promise.resolve();
  return new Promise((resolve, reject) => {
    const s = document.createElement("script");
    s.src = "https://checkout.razorpay.com/v1/checkout.js";
    s.onload = () => resolve();
    s.onerror = () => reject(new Error("Could not load Razorpay. Check your internet connection."));
    document.body.appendChild(s);
  });
}

/**
 * Opens Razorpay's payment window. When payment succeeds, sends Razorpay's
 * signed reply to OUR server, which checks the signature before marking Paid.
 */
export async function openCheckout(
  data: CheckoutData,
  handlers: { onPaid: () => void; onClosed: () => void; onError: (msg: string) => void },
) {
  await loadScript();
  const rzp = new window.Razorpay!({
    key: data.keyId,
    amount: data.amount,
    currency: data.currency,
    name: data.name,
    description: data.description,
    order_id: data.razorpayOrderId,
    prefill: data.prefill,
    notes: { order_id: data.orderId },
    theme: { color: "#0E5C73" },
    modal: { ondismiss: handlers.onClosed },
    handler: async (resp: RazorpayResponse) => {
      const res = await fetch("/api/payments/verify", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify(resp),
      });
      if (res.ok) handlers.onPaid();
      else handlers.onError("We received your payment but could not verify it yet. It will update shortly – please check My reports.");
    },
  });
  rzp.on("payment.failed", (resp) =>
    handlers.onError(resp.error?.description || "Payment failed. Please try again."),
  );
  rzp.open();
}
