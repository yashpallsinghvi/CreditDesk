import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { createClient } from "@/lib/supabase/server";
import { checkoutData } from "@/lib/checkout";
import type { Order } from "@/lib/orders";

/** Re-opens payment for one of the customer's own unpaid orders. */
export async function POST(_request: Request, ctx: RouteContext<"/api/orders/[id]/checkout">) {
  const { id } = await ctx.params;
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please sign in." }, { status: 401 });

  // Row Level Security means this only finds the order if it belongs to this user.
  const supabase = await createClient();
  const { data: order } = await supabase
    .from("orders")
    .select("*")
    .eq("id", id)
    .maybeSingle<Order>();

  if (!order || order.status !== "pending_payment" || !order.razorpay_order_id)
    return NextResponse.json({ error: "This order cannot be paid." }, { status: 400 });

  return NextResponse.json({ checkout: checkoutData(order) });
}
