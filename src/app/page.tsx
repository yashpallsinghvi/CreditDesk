import Link from "next/link";
import { formatRupees, priceBreakdown, products, site, type ProductId } from "@/config/site";

const trust = [
  "Public sources only",
  "Every report checked by an analyst",
  `Delivered within ${site.turnaroundHours} hours`,
  "Secure payment",
];

const steps = [
  {
    title: "Tell us who to check",
    text: "Enter the company name (and CIN if you have it), the credit you plan to give, or upload your audited accounts.",
  },
  {
    title: "Pay securely",
    text: "Pay by UPI, card or net banking through Razorpay. You get a GST-inclusive summary before you pay.",
  },
  {
    title: "Download your report",
    text: `An analyst researches and writes your report. Download it from My reports within ${site.turnaroundHours} hours.`,
  },
];

function Check() {
  return (
    <svg className="mt-0.5 h-5 w-5 flex-none text-teal" viewBox="0 0 20 20" fill="none" aria-hidden>
      <circle cx="10" cy="10" r="9" fill="currentColor" opacity="0.12" />
      <path d="M6 10.5l2.5 2.5L14 7.5" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round" />
    </svg>
  );
}

function ProductCard({ id, cta }: { id: ProductId; cta: string }) {
  const p = products[id];
  return (
    <article id={id} className="card flex scroll-mt-24 flex-col p-6 sm:p-8">
      <span className="text-xs font-semibold tracking-wider text-teal uppercase">
        {id === "buyer" ? "For suppliers & lenders" : "For contractors"}
      </span>
      <h3 className="mt-2 text-2xl font-semibold">{p.name}</h3>
      <p className="mt-2 text-muted">{p.description}</p>
      <ul className="mt-6 space-y-3">
        {p.includes.map((item) => (
          <li key={item} className="flex gap-3 text-sm">
            <Check />
            {item}
          </li>
        ))}
      </ul>
      <div className="mt-8 flex flex-wrap items-center justify-between gap-4 border-t border-line pt-6">
        <p>
          <span className="font-heading text-2xl font-bold">{formatRupees(p.price * 100)}</span>
          <span className="text-sm text-muted"> + {site.gstPercent}% GST</span>
        </p>
        <Link href={`/order?type=${id}`} className="btn-primary">
          {cta}
        </Link>
      </div>
    </article>
  );
}

export default function Home() {
  const priceIds: ProductId[] = ["buyer", "surety", "pack5"];
  return (
    <>
      {/* Hero */}
      <section className="bg-white">
        <div className="container-page grid items-center gap-10 py-14 sm:py-20 lg:grid-cols-[1.2fr_1fr]">
          <div>
            <p className="mb-4 inline-flex rounded-full bg-teal-light px-3 py-1 text-xs font-semibold text-teal">
              Credit research for Indian businesses
            </p>
            <h1 className="text-4xl leading-tight font-bold sm:text-5xl lg:text-6xl">{site.tagline}</h1>
            <p className="mt-5 max-w-xl text-lg text-muted">
              Independent research on your buyers and your own surety readiness, written by an analyst and delivered
              within {site.turnaroundHours} hours.
            </p>
            <div className="mt-8 flex flex-col gap-3 sm:flex-row">
              <Link href="/order?type=buyer" className="btn-primary px-6 py-3.5 text-base">
                Order a buyer report
              </Link>
              <Link href="/order?type=surety" className="btn-secondary px-6 py-3.5 text-base">
                Check surety readiness
              </Link>
            </div>
          </div>

          {/* Mini report preview */}
          <div className="card hidden p-6 shadow-[0_20px_60px_-30px_rgba(15,27,45,0.35)] sm:block">
            <div className="flex items-center justify-between">
              <span className="text-sm font-semibold">Buyer credit report</span>
              <span className="rounded-full bg-teal-light px-2.5 py-1 text-xs font-semibold text-teal">Sample</span>
            </div>
            <p className="mt-4 font-heading text-xl font-semibold">Sample Traders Pvt Ltd</p>
            <div className="mt-5 grid grid-cols-3 gap-3 text-center">
              {[
                ["Opinion", "Moderate"],
                ["Suggested limit", "₹25 L"],
                ["Terms", "45 days"],
              ].map(([k, v]) => (
                <div key={k} className="rounded-xl bg-page p-3">
                  <p className="text-[11px] text-muted">{k}</p>
                  <p className="mt-1 text-sm font-semibold">{v}</p>
                </div>
              ))}
            </div>
            <div className="mt-5 space-y-2" aria-hidden>
              {[90, 75, 82, 60].map((w) => (
                <div key={w} className="h-2.5 rounded-full bg-page" style={{ width: `${w}%` }} />
              ))}
            </div>
            <Link href="/sample-report" className="mt-5 inline-block text-sm font-semibold text-teal hover:underline">
              See a sample report →
            </Link>
          </div>
        </div>

        {/* Trust strip */}
        <div className="border-y border-line bg-page">
          <ul className="container-page grid grid-cols-2 gap-x-4 gap-y-3 py-5 text-sm font-medium md:grid-cols-4">
            {trust.map((t) => (
              <li key={t} className="flex items-center gap-2">
                <Check />
                {t}
              </li>
            ))}
          </ul>
        </div>
      </section>

      {/* Products */}
      <section className="container-page py-16 sm:py-20">
        <h2 className="text-3xl font-bold sm:text-4xl">Two reports. One clear answer.</h2>
        <p className="mt-3 max-w-2xl text-muted">
          Pick the report that matches your decision. Each one is researched from public sources and checked by an
          analyst before it reaches you.
        </p>
        <div className="mt-10 grid gap-6 lg:grid-cols-2">
          <ProductCard id="buyer" cta="Order a buyer report" />
          <ProductCard id="surety" cta="Check surety readiness" />
        </div>
      </section>

      {/* How it works */}
      <section className="bg-white py-16 sm:py-20">
        <div className="container-page">
          <h2 className="text-3xl font-bold sm:text-4xl">How it works</h2>
          <ol className="mt-10 grid gap-6 md:grid-cols-3">
            {steps.map((s, i) => (
              <li key={s.title} className="card bg-page p-6">
                <span className="flex h-10 w-10 items-center justify-center rounded-full bg-teal font-heading font-bold text-white">
                  {i + 1}
                </span>
                <h3 className="mt-4 text-lg font-semibold">{s.title}</h3>
                <p className="mt-2 text-sm leading-6 text-muted">{s.text}</p>
              </li>
            ))}
          </ol>
        </div>
      </section>

      {/* Pricing */}
      <section id="pricing" className="container-page scroll-mt-24 py-16 sm:py-20">
        <h2 className="text-3xl font-bold sm:text-4xl">Pricing</h2>
        <p className="mt-3 text-muted">Prices exclude {site.gstPercent}% GST. GST is shown before you pay.</p>
        <div className="mt-10 grid gap-6 md:grid-cols-3">
          {priceIds.map((id) => {
            const p = products[id];
            const { totalPaise } = priceBreakdown(id);
            const featured = id === "pack5";
            return (
              <div
                key={id}
                className={`card flex flex-col p-6 ${featured ? "border-2 border-teal" : ""}`}
              >
                {featured && (
                  <span className="mb-3 self-start rounded-full bg-teal px-2.5 py-1 text-xs font-semibold text-white">
                    Best value
                  </span>
                )}
                <h3 className="text-lg font-semibold">{p.shortName}</h3>
                <p className="mt-1 text-sm text-muted">{p.description}</p>
                <p className="mt-5">
                  <span className="font-heading text-3xl font-bold">{formatRupees(p.price * 100)}</span>
                  <span className="text-sm text-muted"> + GST</span>
                </p>
                <p className="mt-1 text-xs text-muted">{formatRupees(totalPaise)} including GST</p>
                <Link
                  href={`/order?type=${id}`}
                  className={`${featured ? "btn-primary" : "btn-secondary"} mt-6`}
                >
                  {id === "pack5" ? "Buy the pack" : "Order now"}
                </Link>
              </div>
            );
          })}
        </div>
      </section>
    </>
  );
}
