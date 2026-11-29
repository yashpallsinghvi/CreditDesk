import Link from "next/link";
import { getUser, isAdmin } from "@/lib/auth";
import { Logo } from "./Logo";
import { MobileMenu } from "./MobileMenu";

const navLinks = [
  { href: "/#buyer", label: "Buyer reports" },
  { href: "/#surety", label: "Surety readiness" },
  { href: "/#pricing", label: "Pricing" },
  { href: "/sample-report", label: "Sample report" },
];

export async function SiteHeader() {
  const user = await getUser();
  const admin = isAdmin(user);

  const accountLinks = user ? (
    <>
      {admin && (
        <Link href="/admin" className="btn-ghost">
          Admin
        </Link>
      )}
      <Link href="/my-reports" className="btn-ghost">
        My reports
      </Link>
      <form action="/auth/sign-out" method="post">
        <button className="btn-ghost w-full justify-start lg:w-auto">Sign out</button>
      </form>
    </>
  ) : (
    <Link href="/sign-in" className="btn-ghost">
      Sign in
    </Link>
  );

  return (
    <header className="sticky top-0 z-30 border-b border-line bg-white/95 backdrop-blur">
      <div className="container-page flex h-16 items-center justify-between gap-4">
        <Link href="/" aria-label="CreditDesk home">
          <Logo />
        </Link>

        {/* Desktop */}
        <nav className="hidden items-center gap-0 xl:flex [&_a]:px-3" aria-label="Main">
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="btn-ghost">
              {l.label}
            </Link>
          ))}
        </nav>
        <div className="hidden items-center gap-0 xl:flex [&_a]:px-3 [&_button]:px-3">
          {accountLinks}
          <Link href="/order" className="btn-primary ml-2">
            Order a report
          </Link>
        </div>

        {/* Phone / tablet: simple tap-to-open menu */}
        <MobileMenu>
          {navLinks.map((l) => (
            <Link key={l.href} href={l.href} className="btn-ghost">
              {l.label}
            </Link>
          ))}
          <hr className="my-2 border-line" />
          {accountLinks}
          <Link href="/order" className="btn-primary mt-2 !justify-center">
            Order a report
          </Link>
        </MobileMenu>
      </div>
    </header>
  );
}
