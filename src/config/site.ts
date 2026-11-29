/**
 * ============================================================
 *  CREDITDESK SETTINGS  –  edit this file to change prices,
 *  the business name, turnaround time and the disclaimer.
 *  Prices are in rupees, BEFORE GST.
 * ============================================================
 */

export const site = {
  name: "CreditDesk",
  tagline: "Know who you are dealing with before you extend credit.",
  supportEmail: "support@example.com", // TODO: change to your real support email
  turnaroundHours: 48,

  /** GST rate in percent. */
  gstPercent: 18,

  /**
   * FULL DISCLAIMER – shown in the footer and on the order page.
   * TODO: confirm this wording before going live (the ending after
   * "not insurance" was suggested and still needs your approval).
   */
  disclaimer:
    "Reports are independent credit research opinions based on publicly available information. They are not credit ratings, not credit bureau information, and not insurance or a guarantee of payment. They should be used as one input in your own credit decision.",
};

export type ProductId = "buyer" | "surety" | "pack5";

export type Product = {
  id: ProductId;
  name: string;
  shortName: string;
  /** Price in rupees, before GST. */
  price: number;
  description: string;
  includes: string[];
};

export const products: Record<ProductId, Product> = {
  buyer: {
    id: "buyer",
    name: "Buyer credit report",
    shortName: "Buyer report",
    price: 4999, // TODO: set your price (₹, before GST)
    description:
      "A credit research opinion on a company you are about to sell to on credit.",
    includes: [
      "Company profile, directors and group links",
      "Filed financials and key ratios",
      "Charges, legal cases and public red flags",
      "GST filing behaviour",
      "Suggested credit limit and terms",
      "Analyst's written opinion",
    ],
  },
  surety: {
    id: "surety",
    name: "Surety-readiness diagnostic",
    shortName: "Surety diagnostic",
    price: 9999, // TODO: set your price (₹, before GST)
    description:
      "Scores a contractor's finances out of 100 before they apply for surety bonds.",
    includes: [
      "Readiness score out of 100",
      "Review of 3 years' audited accounts",
      "Net worth, liquidity and leverage check",
      "Order book and working-capital view",
      "Gaps an underwriter is likely to flag",
      "Action list to improve your score",
    ],
  },
  pack5: {
    id: "pack5",
    name: "Pack of 5 buyer reports",
    shortName: "Pack of 5",
    price: 19999, // TODO: set your price (₹, before GST)
    description:
      "Five buyer credit reports, paid once. Use them whenever you need them.",
    includes: [
      "5 buyer credit reports",
      "Use one credit per company, any time",
      "Same 48-hour turnaround on each",
    ],
  },
};

/** Number of buyer reports included in a pack. */
export const PACK_SIZE = 5;

/** All money maths is done in paise (1 rupee = 100 paise) to avoid rounding errors. */
export function priceBreakdown(productId: ProductId) {
  const basePaise = products[productId].price * 100;
  const gstPaise = Math.round((basePaise * site.gstPercent) / 100);
  return { basePaise, gstPaise, totalPaise: basePaise + gstPaise };
}

export function formatRupees(paise: number) {
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: paise % 100 === 0 ? 0 : 2,
  }).format(paise / 100);
}

export const statusLabels: Record<string, string> = {
  pending_payment: "Awaiting payment",
  paid: "Paid",
  in_progress: "In progress",
  delivered: "Delivered",
  cancelled: "Cancelled",
};

export function orderRef(id: string) {
  return "CD-" + id.slice(0, 8).toUpperCase();
}
