"use client";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import { formatRupees, PACK_SIZE, priceBreakdown, products, site, type ProductId } from "@/config/site";
import { createClient } from "@/lib/supabase/client";
import { openCheckout } from "@/lib/openCheckout";

const MAX_FILE_MB = 25;

export function OrderForm({
  initialType,
  credits,
  defaultEmail,
}: {
  initialType: ProductId;
  credits: number;
  defaultEmail: string;
}) {
  const router = useRouter();
  const [type, setType] = useState<ProductId>(initialType);
  const [files, setFiles] = useState<File[]>([]);
  const [useCredit, setUseCredit] = useState(credits > 0);
  const [busy, setBusy] = useState<string | null>(null);
  const [error, setError] = useState<string | null>(null);

  const payingWithCredit = type === "buyer" && useCredit && credits > 0;
  const price = priceBreakdown(type);

  function pickFiles(list: FileList | null) {
    setError(null);
    const chosen = Array.from(list ?? []);
    const bad = chosen.find((f) => f.type !== "application/pdf" || f.size > MAX_FILE_MB * 1024 * 1024);
    if (bad) {
      setError(`"${bad.name}" must be a PDF under ${MAX_FILE_MB} MB.`);
      return;
    }
    setFiles(chosen.slice(0, 5));
  }

  async function uploadAccounts(): Promise<string[]> {
    const supabase = createClient();
    const paths: string[] = [];
    for (const [i, file] of files.entries()) {
      setBusy(`Uploading file ${i + 1} of ${files.length}…`);
      const res = await fetch("/api/uploads/accounts", { method: "POST" });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Upload failed.");
      const { error } = await supabase.storage
        .from("accounts")
        .uploadToSignedUrl(json.path, json.token, file, { contentType: "application/pdf" });
      if (error) throw new Error(`Upload of "${file.name}" failed: ${error.message}`);
      paths.push(json.path);
    }
    return paths;
  }

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    setError(null);
    const form = new FormData(e.currentTarget);
    if (type === "surety" && files.length === 0) {
      setError("Please upload the last 3 years' audited accounts (PDF).");
      return;
    }

    try {
      const accountsPaths = type === "surety" ? await uploadAccounts() : [];
      setBusy("Creating your order…");
      const res = await fetch("/api/orders", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          reportType: type,
          companyName: form.get("companyName"),
          cin: form.get("cin"),
          creditAmount: form.get("creditAmount"),
          creditTerms: form.get("creditTerms"),
          notes: form.get("notes"),
          contactName: form.get("contactName"),
          contactEmail: form.get("contactEmail"),
          mobile: form.get("mobile"),
          gstin: form.get("gstin"),
          acceptTerms: form.get("acceptTerms") === "on",
          useCredit: payingWithCredit,
          accountsPaths,
        }),
      });
      const json = await res.json();
      if (!res.ok) throw new Error(json.error || "Could not create the order.");

      if (json.paidWithCredit) {
        router.push("/my-reports?ordered=1");
        router.refresh();
        return;
      }

      setBusy("Opening secure payment…");
      await openCheckout(json.checkout, {
        onPaid: () => {
          router.push("/my-reports?paid=1");
          router.refresh();
        },
        onClosed: () => {
          setBusy(null);
          setError("Payment was not completed. Your order is saved – you can pay any time from My reports.");
        },
        onError: (msg) => {
          setBusy(null);
          setError(msg);
        },
      });
    } catch (err) {
      setBusy(null);
      setError(err instanceof Error ? err.message : "Something went wrong.");
    }
  }

  return (
    <form onSubmit={onSubmit} className="mt-8 grid gap-6 lg:grid-cols-[1fr_380px] lg:items-start">
      <div className="space-y-6">
        {/* Report type */}
        <fieldset className="card p-5 sm:p-6">
          <legend className="sr-only">Report type</legend>
          <h2 className="text-lg font-semibold">1. Which report?</h2>
          <div className="mt-4 grid gap-3 sm:grid-cols-3">
            {(Object.keys(products) as ProductId[]).map((id) => (
              <label
                key={id}
                className={`cursor-pointer rounded-xl border p-4 transition-colors ${
                  type === id ? "border-teal bg-teal-light" : "border-line hover:border-teal/50"
                }`}
              >
                <input type="radio" name="reportType" value={id} checked={type === id}
                  onChange={() => setType(id)} className="sr-only" />
                <span className="block font-semibold">{products[id].shortName}</span>
                <span className="mt-1 block text-sm text-muted">
                  {formatRupees(products[id].price * 100)} + GST
                </span>
              </label>
            ))}
          </div>
        </fieldset>

        {/* Company */}
        {type !== "pack5" ? (
          <fieldset className="card space-y-4 p-5 sm:p-6">
            <h2 className="text-lg font-semibold">
              2. {type === "buyer" ? "Company you want to sell to" : "Your company"}
            </h2>
            <div>
              <label htmlFor="companyName" className="field-label">Company name *</label>
              <input id="companyName" name="companyName" required className="field" maxLength={200} />
            </div>
            <div>
              <label htmlFor="cin" className="field-label">CIN or LLPIN (optional)</label>
              <input id="cin" name="cin" className="field uppercase" maxLength={25}
                placeholder="e.g. U12345MH2015PTC123456" />
            </div>

            {type === "buyer" && (
              <div className="grid gap-4 sm:grid-cols-2">
                <div>
                  <label htmlFor="creditAmount" className="field-label">Credit amount (₹) *</label>
                  <input id="creditAmount" name="creditAmount" required inputMode="numeric"
                    className="field" placeholder="e.g. 25,00,000" />
                </div>
                <div>
                  <label htmlFor="creditTerms" className="field-label">Credit terms *</label>
                  <input id="creditTerms" name="creditTerms" required className="field"
                    placeholder="e.g. 60 days from invoice" maxLength={100} />
                </div>
              </div>
            )}

            {type === "surety" && (
              <div>
                <label htmlFor="accounts" className="field-label">
                  Audited accounts – last 3 years (PDF) *
                </label>
                <input id="accounts" type="file" accept="application/pdf" multiple
                  onChange={(e) => pickFiles(e.target.files)}
                  className="field file:mr-3 file:rounded-lg file:border-0 file:bg-teal-light file:px-3 file:py-1.5 file:font-semibold file:text-teal" />
                <p className="mt-1 text-xs text-muted">
                  One combined PDF or up to 5 files, {MAX_FILE_MB} MB each. Stored privately.
                </p>
                {files.length > 0 && (
                  <ul className="mt-2 text-sm text-muted">
                    {files.map((f) => <li key={f.name}>📄 {f.name}</li>)}
                  </ul>
                )}
              </div>
            )}

            <div>
              <label htmlFor="notes" className="field-label">Notes for the analyst (optional)</label>
              <textarea id="notes" name="notes" rows={3} className="field" maxLength={2000}
                placeholder="Anything we should know – group companies, concerns, deadlines" />
            </div>
          </fieldset>
        ) : (
          <div className="card p-5 text-sm text-muted sm:p-6">
            <h2 className="text-lg font-semibold text-navy">2. How the pack works</h2>
            <p className="mt-2">
              You pay once and get {PACK_SIZE} buyer report credits. Each time you order a buyer report, tick
              &ldquo;Use a pack credit&rdquo; and no payment is needed.
            </p>
          </div>
        )}

        {/* Contact */}
        <fieldset className="card space-y-4 p-5 sm:p-6">
          <h2 className="text-lg font-semibold">3. Your details</h2>
          <div className="grid gap-4 sm:grid-cols-2">
            <div>
              <label htmlFor="contactName" className="field-label">Your name *</label>
              <input id="contactName" name="contactName" required autoComplete="name" className="field" />
            </div>
            <div>
              <label htmlFor="contactEmail" className="field-label">Email *</label>
              <input id="contactEmail" name="contactEmail" type="email" required autoComplete="email"
                defaultValue={defaultEmail} className="field" />
            </div>
            <div>
              <label htmlFor="mobile" className="field-label">Mobile *</label>
              <input id="mobile" name="mobile" type="tel" required autoComplete="tel" inputMode="tel"
                className="field" placeholder="98765 43210" />
            </div>
            <div>
              <label htmlFor="gstin" className="field-label">GSTIN (optional, for your invoice)</label>
              <input id="gstin" name="gstin" className="field uppercase" maxLength={15} />
            </div>
          </div>
        </fieldset>
      </div>

      {/* Summary */}
      <aside className="card space-y-4 p-5 sm:p-6 lg:sticky lg:top-24">
        <h2 className="text-lg font-semibold">Order summary</h2>
        <p className="font-medium">{products[type].name}</p>

        {type === "buyer" && credits > 0 && (
          <label className="flex items-start gap-3 rounded-xl bg-teal-light p-3 text-sm">
            <input type="checkbox" checked={useCredit} onChange={(e) => setUseCredit(e.target.checked)}
              className="mt-0.5 h-4 w-4 accent-teal" />
            <span>Use a pack credit ({credits} left) – no payment needed</span>
          </label>
        )}

        <dl className="space-y-2 border-t border-line pt-4 text-sm">
          <div className="flex justify-between">
            <dt className="text-muted">Price</dt>
            <dd>{payingWithCredit ? "Pack credit" : formatRupees(price.basePaise)}</dd>
          </div>
          <div className="flex justify-between">
            <dt className="text-muted">GST ({site.gstPercent}%)</dt>
            <dd>{payingWithCredit ? "–" : formatRupees(price.gstPaise)}</dd>
          </div>
          <div className="flex justify-between border-t border-line pt-2 text-base font-semibold">
            <dt>Total</dt>
            <dd>{payingWithCredit ? formatRupees(0) : formatRupees(price.totalPaise)}</dd>
          </div>
        </dl>

        <label className="flex items-start gap-3 text-sm">
          <input type="checkbox" name="acceptTerms" required className="mt-0.5 h-4 w-4 accent-teal" />
          <span>
            I agree to the <Link href="/terms" target="_blank" className="text-teal underline">Terms</Link>,{" "}
            <Link href="/refunds" target="_blank" className="text-teal underline">Refund policy</Link> and{" "}
            <Link href="/privacy" target="_blank" className="text-teal underline">Privacy policy</Link>.
          </span>
        </label>

        {error && <p className="rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}

        <button type="submit" disabled={Boolean(busy)} className="btn-primary w-full py-3.5 text-base">
          {busy ?? (payingWithCredit ? "Place order" : `Pay ${formatRupees(price.totalPaise)}`)}
        </button>
        <p className="text-center text-xs text-muted">
          Secure payment by Razorpay · UPI, cards, net banking
        </p>

        <p className="border-t border-line pt-4 text-xs leading-5 text-muted">{site.disclaimer}</p>
      </aside>
    </form>
  );
}
