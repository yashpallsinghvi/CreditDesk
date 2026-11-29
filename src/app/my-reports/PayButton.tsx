"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { openCheckout } from "@/lib/openCheckout";

/** "Pay now" for an order that was saved but not paid. */
export function PayButton({ orderId }: { orderId: string }) {
  const router = useRouter();
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);

  async function pay() {
    setBusy(true);
    setError(null);
    try {
      const res = await fetch(`/api/orders/${orderId}/checkout`, { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error);
      await openCheckout(json.checkout, {
        onPaid: () => router.refresh(),
        onClosed: () => setBusy(false),
        onError: (msg) => {
          setBusy(false);
          setError(msg);
        },
      });
    } catch (err) {
      setBusy(false);
      setError(err instanceof Error ? err.message : "Could not start payment.");
    }
  }

  return (
    <div className="flex flex-col items-stretch gap-1 sm:items-end">
      <button onClick={pay} disabled={busy} className="btn-primary">
        {busy ? "Opening…" : "Pay now"}
      </button>
      {error && <span className="text-xs text-red-700">{error}</span>}
    </div>
  );
}
