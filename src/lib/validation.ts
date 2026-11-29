import type { ProductId } from "@/config/site";

export type OrderInput = {
  reportType: ProductId;
  companyName: string;
  cin: string;
  creditAmount: string;
  creditTerms: string;
  accountsPaths: string[];
  notes: string;
  contactName: string;
  contactEmail: string;
  mobile: string;
  gstin: string;
  acceptTerms: boolean;
  useCredit: boolean;
};

const GSTIN_RE = /^\d{2}[A-Z]{5}\d{4}[A-Z][1-9A-Z]Z[0-9A-Z]$/;
const EMAIL_RE = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;

export function normaliseMobile(raw: string) {
  const digits = raw.replace(/\D/g, "");
  const local = digits.length === 12 && digits.startsWith("91") ? digits.slice(2) : digits;
  return /^[6-9]\d{9}$/.test(local) ? `+91${local}` : null;
}

const str = (v: unknown, max = 500) => (typeof v === "string" ? v.trim().slice(0, max) : "");

/** Validates an order on the server. Returns cleaned values or a list of errors. */
export function parseOrderInput(body: Record<string, unknown>, userId: string) {
  const errors: string[] = [];
  const reportType = str(body.reportType) as ProductId;
  if (!["buyer", "surety", "pack5"].includes(reportType)) errors.push("Choose a report type.");

  const companyName = str(body.companyName, 200);
  const cin = str(body.cin, 30).toUpperCase();
  const creditAmountRaw = str(body.creditAmount, 20).replace(/[,\s₹]/g, "");
  const creditTerms = str(body.creditTerms, 100);
  const notes = str(body.notes, 2000);
  const contactName = str(body.contactName, 120);
  const contactEmail = str(body.contactEmail, 200).toLowerCase();
  const mobile = normaliseMobile(str(body.mobile, 20));
  const gstin = str(body.gstin, 20).toUpperCase();
  const accountsPaths = Array.isArray(body.accountsPaths)
    ? body.accountsPaths.filter((p): p is string => typeof p === "string").slice(0, 5)
    : [];

  if (reportType !== "pack5" && !companyName) errors.push("Enter the company name.");
  if (cin && !/^[A-Z0-9-]{6,25}$/.test(cin)) errors.push("CIN / LLPIN looks incorrect.");

  let creditAmount: number | null = null;
  if (reportType === "buyer") {
    creditAmount = Number(creditAmountRaw);
    if (!creditAmountRaw || !Number.isFinite(creditAmount) || creditAmount <= 0)
      errors.push("Enter the credit amount you plan to extend.");
    if (!creditTerms) errors.push("Enter the credit terms (for example 60 days).");
  }

  if (reportType === "surety") {
    if (accountsPaths.length === 0) errors.push("Upload the last 3 years' audited accounts (PDF).");
    if (accountsPaths.some((p) => !p.startsWith(`${userId}/`) || !p.endsWith(".pdf")))
      errors.push("Uploaded file not recognised. Please upload again.");
  }

  if (!contactName) errors.push("Enter your name.");
  if (!EMAIL_RE.test(contactEmail)) errors.push("Enter a valid email address.");
  if (!mobile) errors.push("Enter a valid 10-digit Indian mobile number.");
  if (gstin && !GSTIN_RE.test(gstin)) errors.push("GSTIN looks incorrect (15 characters).");
  if (body.acceptTerms !== true) errors.push("Please accept the Terms and Refund policy.");

  return {
    errors,
    value: {
      reportType,
      companyName: companyName || null,
      cin: cin || null,
      creditAmount: reportType === "buyer" ? creditAmount : null,
      creditTerms: reportType === "buyer" ? creditTerms : null,
      accountsPaths: reportType === "surety" ? accountsPaths : [],
      notes: notes || null,
      contactName,
      contactEmail,
      mobile: mobile ?? "",
      gstin: gstin || null,
      useCredit: reportType === "buyer" && body.useCredit === true,
    },
  };
}
