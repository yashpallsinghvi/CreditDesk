import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";

export const metadata: Metadata = { title: "Privacy policy" };

export default function PrivacyPage() {
  return (
    <LegalPage title="Privacy policy">
      <h2>1. What we collect</h2>
      <p>[Name, email, mobile, GSTIN, company details you enter, documents you upload, payment reference from Razorpay. We do not store card or bank details.]</p>
      <h2>2. Why we collect it</h2>
      <p>[To prepare and deliver your report, send invoices and service emails.]</p>
      <h2>3. Where it is stored</h2>
      <p>[Supabase (database and private file storage), Vercel (website hosting), Razorpay (payments), Resend (email).]</p>
      <h2>4. How long we keep it</h2>
      <p>[Retention period for orders, uploaded accounts and reports.]</p>
      <h2>5. Your rights</h2>
      <p>[How to request access, correction or deletion under the Digital Personal Data Protection Act, 2023; grievance officer contact.]</p>
    </LegalPage>
  );
}
