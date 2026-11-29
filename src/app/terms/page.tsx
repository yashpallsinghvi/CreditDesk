import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Terms of service" };

export default function TermsPage() {
  return (
    <LegalPage title="Terms of service">
      <h2>1. Who we are</h2>
      <p>[Your legal business name, address, GSTIN and contact details.]</p>
      <h2>2. What we provide</h2>
      <p>{site.disclaimer}</p>
      <p>[Describe the buyer credit report and surety-readiness diagnostic, and what they do and do not cover.]</p>
      <h2>3. Your responsibilities</h2>
      <p>[Accuracy of information you give us, lawful use of reports, no resale or redistribution.]</p>
      <h2>4. Delivery</h2>
      <p>[Target delivery within {site.turnaroundHours} hours of payment, and what happens if more time is needed.]</p>
      <h2>5. Fees and payment</h2>
      <p>[Prices plus GST, payment via Razorpay, invoices.]</p>
      <h2>6. Limitation of liability</h2>
      <p>[To be drafted by your lawyer.]</p>
      <h2>7. Governing law</h2>
      <p>[Jurisdiction, e.g. courts of your city, India.]</p>
    </LegalPage>
  );
}
