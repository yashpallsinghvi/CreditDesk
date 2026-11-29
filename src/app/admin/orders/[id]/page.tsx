import type { Metadata } from "next";
import Link from "next/link";
import { notFound } from "next/navigation";
import { requireAdmin } from "@/lib/auth";
import { ACCOUNTS_BUCKET, createAdminClient, REPORTS_BUCKET } from "@/lib/supabase/admin";
import type { Order } from "@/lib/orders";
import { formatRupees, orderRef, products } from "@/config/site";
import { StatusBadge } from "@/components/StatusBadge";
import { StatusControl } from "./StatusControl";
import { ReportUploader } from "./ReportUploader";

export const metadata: Metadata = { title: "Order", robots: { index: false } };

const dateFmt = new Intl.DateTimeFormat("en-IN", {
  dateStyle: "medium",
  timeStyle: "short",
  timeZone: "Asia/Kolkata",
});

function fileLink(bucket: string, path: string) {
  return `/api/admin/file?bucket=${bucket}&path=${encodeURIComponent(path)}`;
}

export default async function AdminOrderPage(props: PageProps<"/admin/orders/[id]">) {
  await requireAdmin();
  const { id } = await props.params;
  const { data: order } = await createAdminClient()
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle<Order>();
  if (!order) notFound();

  const rows: [string, React.ReactNode][] = [
    ["Report", products[order.report_type].name],
    ["Company", order.company_name ?? "–"],
    ["CIN / LLPIN", order.cin ?? "–"],
    ...(order.report_type === "buyer"
      ? ([
          ["Credit amount", order.credit_amount ? `₹${Number(order.credit_amount).toLocaleString("en-IN")}` : "–"],
          ["Credit terms", order.credit_terms ?? "–"],
        ] as [string, React.ReactNode][])
      : []),
    ["Notes", <span key="n" className="whitespace-pre-wrap">{order.notes ?? "–"}</span>],
    ["Customer", order.contact_name],
    ["Email", <a key="e" className="text-teal" href={`mailto:${order.contact_email}`}>{order.contact_email}</a>],
    ["Mobile", <a key="m" className="text-teal" href={`tel:${order.mobile}`}>{order.mobile}</a>],
    ["GSTIN", order.gstin ?? "–"],
    [
      "Payment",
      order.paid_with_credit
        ? "Pack credit"
        : `${formatRupees(order.total_paise)} (${formatRupees(order.base_paise)} + GST ${formatRupees(order.gst_paise)})`,
    ],
    ["Razorpay payment", order.razorpay_payment_id ?? "–"],
    ["Ordered", dateFmt.format(new Date(order.created_at))],
    ["Paid", order.paid_at ? dateFmt.format(new Date(order.paid_at)) : "–"],
    ["Delivered", order.delivered_at ? dateFmt.format(new Date(order.delivered_at)) : "–"],
  ];

  return (
    <div className="container-page py-10">
      <Link href="/admin" className="text-sm text-teal hover:underline">← All orders</Link>
      <div className="mt-3 flex flex-wrap items-center gap-3">
        <h1 className="text-3xl font-bold">{orderRef(order.id)}</h1>
        <StatusBadge status={order.status} />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-[1fr_360px] lg:items-start">
        <div className="card p-5 sm:p-6">
          <dl className="divide-y divide-line text-sm">
            {rows.map(([k, v]) => (
              <div key={k} className="grid gap-1 py-2.5 sm:grid-cols-[160px_1fr]">
                <dt className="text-muted">{k}</dt>
                <dd>{v}</dd>
              </div>
            ))}
          </dl>

          {order.accounts_paths.length > 0 && (
            <div className="mt-6 border-t border-line pt-4">
              <h2 className="font-semibold">Uploaded accounts</h2>
              <ul className="mt-2 space-y-1 text-sm">
                {order.accounts_paths.map((p, i) => (
                  <li key={p}>
                    <a href={fileLink(ACCOUNTS_BUCKET, p)} target="_blank" className="text-teal hover:underline">
                      📄 Accounts file {i + 1}
                    </a>
                  </li>
                ))}
              </ul>
            </div>
          )}
        </div>

        <div className="space-y-6">
          <div className="card p-5">
            <h2 className="font-semibold">Status</h2>
            <StatusControl orderId={order.id} status={order.status} />
          </div>

          {order.report_type !== "pack5" && (
            <div className="card p-5">
              <h2 className="font-semibold">Finished report</h2>
              {order.report_path && (
                <p className="mt-2 text-sm">
                  <a href={fileLink(REPORTS_BUCKET, order.report_path)} target="_blank" className="text-teal hover:underline">
                    📄 View delivered report
                  </a>
                </p>
              )}
              {order.status === "pending_payment" ? (
                <p className="mt-2 text-sm text-muted">This order has not been paid yet.</p>
              ) : (
                <ReportUploader orderId={order.id} replacing={Boolean(order.report_path)} />
              )}
            </div>
          )}
        </div>
      </div>
    </div>
  );
}
