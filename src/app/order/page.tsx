import type { Metadata } from "next";
import { requireUser } from "@/lib/auth";
import { packCreditsAvailable } from "@/lib/orders";
import { OrderForm } from "./OrderForm";
import type { ProductId } from "@/config/site";

export const metadata: Metadata = { title: "Order a report" };

export default async function OrderPage(props: PageProps<"/order">) {
  const { type } = await props.searchParams;
  const user = await requireUser(`/order${typeof type === "string" ? `?type=${type}` : ""}`);
  const initialType: ProductId =
    type === "surety" || type === "pack5" || type === "buyer" ? type : "buyer";
  const credits = await packCreditsAvailable(user.id);

  return (
    <div className="container-page py-10 sm:py-14">
      <h1 className="text-3xl font-bold sm:text-4xl">Order a report</h1>
      <p className="mt-2 text-muted">Takes about two minutes. You&apos;ll see the full price with GST before you pay.</p>
      <OrderForm
        initialType={initialType}
        credits={Math.max(0, credits)}
        defaultEmail={user.email ?? ""}
      />
    </div>
  );
}
