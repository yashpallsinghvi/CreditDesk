"use client";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";
import { createReportUpload, markDelivered } from "../../actions";

export function ReportUploader({ orderId, replacing }: { orderId: string; replacing: boolean }) {
  const router = useRouter();
  const [file, setFile] = useState<File | null>(null);
  const [busy, setBusy] = useState(false);
  const [message, setMessage] = useState<string | null>(null);

  async function upload() {
    if (!file) return;
    if (file.type !== "application/pdf") {
      setMessage("Please choose a PDF file.");
      return;
    }
    setBusy(true);
    setMessage("Uploading…");
    try {
      const slot = await createReportUpload(orderId);
      if ("error" in slot) throw new Error(slot.error);
      const { error } = await createClient()
        .storage.from("reports")
        .uploadToSignedUrl(slot.path, slot.token, file, { contentType: "application/pdf" });
      if (error) throw new Error(error.message);

      setMessage("Marking delivered and emailing the customer…");
      const res = await markDelivered(orderId, slot.path);
      if ("error" in res && res.error) throw new Error(res.error);
      setMessage(
        "emailed" in res && res.emailed
          ? "Delivered ✓ The customer has been emailed."
          : "Delivered ✓ but the email could not be sent (check the Resend settings). The customer can still download it from My reports.",
      );
      setFile(null);
      router.refresh();
    } catch (err) {
      setMessage(err instanceof Error ? err.message : "Upload failed.");
    }
    setBusy(false);
  }

  return (
    <div className="mt-3 space-y-3">
      <input
        type="file"
        accept="application/pdf"
        onChange={(e) => setFile(e.target.files?.[0] ?? null)}
        className="field text-sm file:mr-3 file:rounded-lg file:border-0 file:bg-teal-light file:px-3 file:py-1.5 file:font-semibold file:text-teal"
      />
      <button onClick={upload} disabled={!file || busy} className="btn-primary w-full">
        {busy ? "Working…" : replacing ? "Replace report & re-send email" : "Upload & mark Delivered"}
      </button>
      {message && <p className="text-sm text-muted">{message}</p>}
    </div>
  );
}
