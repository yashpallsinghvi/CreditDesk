import type { Metadata } from "next";
import Link from "next/link";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Sample report" };

const sections = [
  {
    title: "1. Company snapshot",
    lines: [
      "Incorporated 2012 as a private limited company, wholesale distribution of industrial fasteners.",
      "Registered office in Pune. Three directors, two of whom also hold directorships in group companies.",
      "Paid-up capital ₹1.2 crore. Latest filed financial year: FY 2025-26.",
    ],
  },
  {
    title: "2. Financial summary",
    lines: [
      "Revenue grew 14% to ₹38.6 crore; EBITDA margin steady at 7.9%.",
      "Debtor days rose from 62 to 78 while creditor days stretched to 91.",
      "Total debt to net worth 1.4x; interest cover 2.6x.",
    ],
  },
  {
    title: "3. Charges, litigation and public records",
    lines: [
      "Two open charges in favour of a scheduled bank (working capital and term loan).",
      "One commercial suit pending where the company is defendant (claim ~₹18 lakh).",
      "GST returns filed regularly over the last 12 months.",
    ],
  },
  {
    title: "4. Analyst opinion and suggested terms",
    lines: [
      "Overall view: moderate risk, adequate for trade credit with monitoring.",
      "Suggested exposure up to ₹25 lakh on 45-day terms, reviewed quarterly.",
      "Watch points: rising debtor days and pending suit outcome.",
    ],
  },
];

export default function SampleReportPage() {
  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-bold sm:text-4xl">Sample report</h1>
      <p className="mt-2 text-muted">
        This is what a buyer credit report looks like. The company below is fictional.
      </p>

      <article className="card relative mt-8 overflow-hidden">
        {/* Header – visible */}
        <header className="border-b border-line p-6 sm:p-8">
          <div className="flex flex-wrap items-start justify-between gap-4">
            <div>
              <p className="text-xs font-semibold tracking-wider text-teal uppercase">Buyer credit report</p>
              <h2 className="mt-1 text-2xl font-bold sm:text-3xl">Sample Traders Private Limited</h2>
              <p className="mt-1 text-sm text-muted">CIN U00000MH2012PTC000000 · Pune, Maharashtra</p>
            </div>
            <div className="rounded-xl bg-page px-4 py-3 text-sm">
              <p className="text-muted">Report date</p>
              <p className="font-semibold">Sample</p>
            </div>
          </div>
          <div className="mt-6 grid grid-cols-2 gap-3 sm:grid-cols-4">
            {[
              ["Credit opinion", "Moderate"],
              ["Suggested limit", "₹25 lakh"],
              ["Suggested terms", "45 days"],
              ["Review", "Quarterly"],
            ].map(([k, v]) => (
              <div key={k} className="rounded-xl bg-page p-3">
                <p className="text-xs text-muted">{k}</p>
                <p className="mt-1 font-semibold">{v}</p>
              </div>
            ))}
          </div>
        </header>

        {/* Body – blurred */}
        <div className="relative">
          <div className="pointer-events-none space-y-6 p-6 blur-[6px] select-none sm:p-8" aria-hidden>
            {sections.map((s) => (
              <section key={s.title}>
                <h3 className="text-lg font-semibold">{s.title}</h3>
                <ul className="mt-2 space-y-1.5 text-sm text-muted">
                  {s.lines.map((l) => <li key={l}>{l}</li>)}
                </ul>
              </section>
            ))}
          </div>

          <div className="absolute inset-0 flex items-center justify-center bg-gradient-to-b from-white/30 via-white/70 to-white p-4">
            <div className="card max-w-sm p-6 text-center shadow-xl">
              <h3 className="text-xl font-bold">Unlock the full report</h3>
              <p className="mt-2 text-sm text-muted">
                Get the complete research on any Indian company you plan to sell to on credit, delivered within{" "}
                {site.turnaroundHours} hours.
              </p>
              <Link href="/order?type=buyer" className="btn-primary mt-5 w-full">Order a buyer report</Link>
            </div>
          </div>
        </div>
      </article>
    </div>
  );
}
