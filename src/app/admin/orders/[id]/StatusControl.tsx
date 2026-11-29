"use client";
import { useState, useTransition } from "react";
import { statusLabels } from "@/config/site";
import { setOrderStatus } from "../../actions";

const options = ["pending_payment", "paid", "in_progress", "cancelled"];

export function StatusControl({ orderId, status }: { orderId: string; status: string }) {
  const [value, setValue] = useState(status);
  const [pending, start] = useTransition();
  const [message, setMessage] = useState<string | null>(null);

  return (
    <div className="mt-3 space-y-3">
      <select value={value} onChange={(e) => setValue(e.target.value)} className="field">
        {options.map((s) => (
          <option key={s} value={s}>{statusLabels[s]}</option>
        ))}
        {status === "delivered" && <option value="delivered" disabled>{statusLabels.delivered}</option>}
      </select>
      <button
        className="btn-secondary w-full"
        disabled={pending || value === status}
        onClick={() =>
          start(async () => {
            const res = await setOrderStatus(orderId, value);
            setMessage(res.error ? res.error : "Saved");
          })
        }
      >
        {pending ? "Saving…" : "Save status"}
      </button>
      {message && <p className="text-sm text-muted">{message}</p>}
      <p className="text-xs text-muted">To mark Delivered, upload the finished report below.</p>
    </div>
  );
}
