import Link from "next/link";
import { site } from "@/config/site";
import { Logo } from "./Logo";

export function SiteFooter() {
  return (
    <footer className="mt-20 border-t border-line bg-white">
      <div className="container-page grid gap-8 py-10 md:grid-cols-[1.4fr_1fr_1fr]">
        <div>
          <Logo />
          <p className="mt-3 max-w-sm text-sm text-muted">
            Independent credit research on Indian companies, written and checked by an analyst.
          </p>
        </div>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Products">
          <span className="font-semibold">Products</span>
          <Link href="/#buyer" className="text-muted hover:text-teal">Buyer credit report</Link>
          <Link href="/#surety" className="text-muted hover:text-teal">Surety-readiness diagnostic</Link>
          <Link href="/#pricing" className="text-muted hover:text-teal">Pricing</Link>
          <Link href="/sample-report" className="text-muted hover:text-teal">Sample report</Link>
        </nav>
        <nav className="flex flex-col gap-2 text-sm" aria-label="Legal">
          <span className="font-semibold">Legal</span>
          <Link href="/terms" className="text-muted hover:text-teal">Terms of service</Link>
          <Link href="/privacy" className="text-muted hover:text-teal">Privacy policy</Link>
          <Link href="/refunds" className="text-muted hover:text-teal">Refund policy</Link>
          <a href={`mailto:${site.supportEmail}`} className="text-muted hover:text-teal">{site.supportEmail}</a>
        </nav>
      </div>
      <div className="border-t border-line">
        <div className="container-page py-6 text-xs leading-5 text-muted">
          <p>
            <strong className="text-navy">Disclaimer:</strong> {site.disclaimer}
          </p>
          <p className="mt-2">© {new Date().getFullYear()} {site.name}. All rights reserved.</p>
        </div>
      </div>
    </footer>
  );
}
