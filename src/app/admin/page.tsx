import type { Metadata } from "next";
import Link from "next/link";
import { requireAdmin } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import type { Order } from "@/lib/orders";
import { formatRupees, orderRef, products, statusLabels } from "@/config/site";
import { StatusBadge } from "@/components/StatusBadge";

export const metadata: Metadata = { title: "Admin", robots: { index: false } };

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

const filters = ["open", "pending_payment", "paid", "in_progress", "delivered", "cancelled", "all"];

export default async function AdminPage(props: PageProps<"/admin">) {
  await requireAdmin();
  const { status: rawStatus } = await props.searchParams;
  const status = typeof rawStatus === "string" && filters.includes(rawStatus) ? rawStatus : "open";

  let query = createAdminClient().from("orders").select("*").order("created_at", { ascending: false }).limit(200);
  if (status === "open") query = query.in("status", ["paid", "in_progress"]).neq("report_type", "pack5");
  else if (status !== "all") query = query.eq("status", status);
  const { data, error } = await query;
  const orders = (data ?? []) as Order[];

  return (
    <div className="container-page py-10">
      <h1 className="text-3xl font-bold">Admin – orders</h1>
      <p className="mt-1 text-sm text-muted">&ldquo;To do&rdquo; shows paid reports that still need delivering.</p>

      <nav className="mt-6 flex flex-wrap gap-2" aria-label="Filter orders">
        {filters.map((f) => (
          <Link
            key={f}
            href={`/admin?status=${f}`}
            className={`rounded-full border px-3 py-1.5 text-sm ${
              f === status ? "border-teal bg-teal text-white" : "border-line bg-white hover:border-teal"
            }`}
          >
            {f === "open" ? "To do" : f === "all" ? "All" : statusLabels[f]}
          </Link>
        ))}
      </nav>

      {error && <p className="mt-6 rounded-xl bg-red-50 p-4 text-sm text-red-700">{error.message}</p>}

      <div className="card mt-6 overflow-x-auto">
        <table className="w-full min-w-[720px] text-left text-sm">
          <thead className="border-b border-line bg-page text-xs text-muted uppercase">
            <tr>
              <th className="px-4 py-3">Order</th>
              <th className="px-4 py-3">Report</th>
              <th className="px-4 py-3">Company</th>
              <th className="px-4 py-3">Customer</th>
              <th className="px-4 py-3">Amount</th>
              <th className="px-4 py-3">Status</th>
            </tr>
          </thead>
          <tbody>
            {orders.map((o) => (
              <tr key={o.id} className="border-b border-line last:border-0 hover:bg-page/60">
                <td className="px-4 py-3">
                  <Link href={`/admin/orders/${o.id}`} className="font-semibold text-teal hover:underline">
                    {orderRef(o.id)}
                  </Link>
                  <div className="text-xs text-muted">{dateFmt.format(new Date(o.created_at))}</div>
                </td>
                <td className="px-4 py-3">{products[o.report_type].shortName}</td>
                <td className="px-4 py-3">{o.company_name ?? "–"}</td>
                <td className="px-4 py-3">
                  {o.contact_name}
                  <div className="text-xs text-muted">{o.contact_email}</div>
                </td>
                <td className="px-4 py-3">{o.paid_with_credit ? "Pack credit" : formatRupees(o.total_paise)}</td>
                <td className="px-4 py-3"><StatusBadge status={o.status} /></td>
              </tr>
            ))}
            {orders.length === 0 && (
              <tr>
                <td colSpan={6} className="px-4 py-10 text-center text-muted">No orders here.</td>
              </tr>
            )}
          </tbody>
        </table>
      </div>
    </div>
  );
}
