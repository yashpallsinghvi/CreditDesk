import type { Metadata } from "next";
import Link from "next/link";
import { requireUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { packCreditsAvailable, type Order } from "@/lib/orders";
import { formatRupees, orderRef, products, site } from "@/config/site";
import { StatusBadge } from "@/components/StatusBadge";
import { PayButton } from "./PayButton";

export const metadata: Metadata = { title: "My reports" };

const dateFmt = new Intl.DateTimeFormat("en-IN", { dateStyle: "medium", timeZone: "Asia/Kolkata" });

export default async function MyReportsPage(props: PageProps<"/my-reports">) {
  const user = await requireUser("/my-reports");
  const { paid, ordered } = await props.searchParams;

  // Row Level Security: this only ever returns the signed-in customer's orders.
  const supabase = await createClient();
  const { data, error } = await supabase
    .from("orders")
    .select("*")
    .order("created_at", { ascending: false });
  const orders = (data ?? []) as Order[];
  const credits = await packCreditsAvailable(user.id);

  return (
    <div className="container-page py-10 sm:py-14">
      <div className="flex flex-wrap items-end justify-between gap-4">
        <div>
          <h1 className="text-3xl font-bold sm:text-4xl">My reports</h1>
          <p className="mt-1 text-muted">Signed in as {user.email}</p>
        </div>
        <Link href="/order" className="btn-primary">Order a report</Link>
      </div>

      {(paid || ordered) && (
        <p className="mt-6 rounded-xl bg-teal-light p-4 text-sm text-teal-dark" role="status">
          Thank you – your order is confirmed. Your report will be ready within {site.turnaroundHours} hours and
          we&apos;ll email you when it is.
        </p>
      )}
      {credits > 0 && (
        <p className="mt-6 rounded-xl border border-teal/30 bg-white p-4 text-sm">
          You have <strong>{credits}</strong> buyer report credit{credits === 1 ? "" : "s"} left from your pack.
        </p>
      )}
      {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">Could not load your orders.</p>}

      {orders.length === 0 ? (
        <div className="card mt-8 p-10 text-center">
          <p className="font-semibold">No orders yet</p>
          <p className="mt-1 text-sm text-muted">When you order a report it will appear here.</p>
        </div>
      ) : (
        <ul className="mt-8 space-y-4">
          {orders.map((o) => (
            <li key={o.id} className="card flex flex-col gap-4 p-5 sm:flex-row sm:items-center sm:justify-between">
              <div className="min-w-0">
                <div className="flex flex-wrap items-center gap-2">
                  <StatusBadge status={o.status} />
                  <span className="text-xs text-muted">{orderRef(o.id)} · {dateFmt.format(new Date(o.created_at))}</span>
                </div>
                <p className="mt-2 truncate font-semibold">
                  {o.report_type === "pack5" ? products.pack5.name : o.company_name}
                </p>
                <p className="text-sm text-muted">
                  {products[o.report_type].name} ·{" "}
                  {o.paid_with_credit ? "Pack credit" : formatRupees(o.total_paise)}
                </p>
              </div>

              <div className="flex-none">
                {o.status === "delivered" && o.report_path ? (
                  <a href={`/api/reports/${o.id}/download`} className="btn-primary w-full sm:w-auto">
                    Download report
                  </a>
                ) : o.status === "pending_payment" ? (
                  <PayButton orderId={o.id} />
                ) : o.report_type === "pack5" ? (
                  <span className="text-sm text-muted">Credits added to your account</span>
                ) : (
                  <button disabled className="btn-secondary w-full sm:w-auto" title="Available once delivered">
                    Download report
                  </button>
                )}
              </div>
            </li>
          ))}
        </ul>
      )}
    </div>
  );
}
