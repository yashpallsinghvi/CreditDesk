import type { Metadata } from "next";
import { LegalPage } from "@/components/LegalPage";
import { site } from "@/config/site";

export const metadata: Metadata = { title: "Refund policy" };

export default function RefundsPage() {
  return (
    <LegalPage title="Refund policy">
      <h2>1. Before work starts</h2>
      <p>[e.g. Full refund if you cancel before the order is marked In progress.]</p>
      <h2>2. Late delivery</h2>
      <p>[What you offer if a report is not delivered within {site.turnaroundHours} hours.]</p>
      <h2>3. After delivery</h2>
      <p>[e.g. Reports are research opinions and are non-refundable once delivered.]</p>
      <h2>4. Packs of 5</h2>
      <p>[Validity period of credits and refund rules for unused credits.]</p>
      <h2>5. How refunds are paid</h2>
      <p>[Refunds go back to the original payment method via Razorpay within X working days.]</p>
    </LegalPage>
  );
}
