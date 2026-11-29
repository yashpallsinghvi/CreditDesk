import { NextResponse } from "next/server";
import { getUser } from "@/lib/auth";
import { createAdminClient } from "@/lib/supabase/admin";
import { razorpay } from "@/lib/razorpay";
import { parseOrderInput } from "@/lib/validation";
import { packCreditsAvailable, type Order } from "@/lib/orders";
import { sendNewOrderEmailToOwner } from "@/lib/email";
import { checkoutData } from "@/lib/checkout";
import { priceBreakdown } from "@/config/site";

/**
 * Creates an order. The PRICE IS ALWAYS WORKED OUT HERE ON THE SERVER from
 * src/config/site.ts – whatever the browser sends about price is ignored.
 */
export async function POST(request: Request) {
  const user = await getUser();
  if (!user) return NextResponse.json({ error: "Please sign in first." }, { status: 401 });

  let body: Record<string, unknown>;
  try {
    body = await request.json();
  } catch {
    return NextResponse.json({ error: "Invalid request." }, { status: 400 });
  }

  const { errors, value } = parseOrderInput(body, user.id);
  if (errors.length) return NextResponse.json({ error: errors.join(" ") }, { status: 400 });

  const db = createAdminClient();
  const common = {
    user_id: user.id,
    report_type: value.reportType,
    company_name: value.companyName,
    cin: value.cin,
    credit_amount: value.creditAmount,
    credit_terms: value.creditTerms,
    accounts_paths: value.accountsPaths,
    notes: value.notes,
    contact_name: value.contactName,
    contact_email: value.contactEmail,
    mobile: value.mobile,
    gstin: value.gstin,
    accepted_terms_at: new Date().toISOString(),
  };

  // ---- Paying with a credit from a Pack of 5 (no payment needed) ----
  if (value.useCredit) {
    if ((await packCreditsAvailable(user.id)) < 1)
      return NextResponse.json({ error: "You have no pack credits left." }, { status: 400 });

    const { data: order, error } = await db
      .from("orders")
      .insert({
        ...common,
        status: "paid",
        paid_with_credit: true,
        base_paise: 0,
        gst_paise: 0,
        total_paise: 0,
        paid_at: new Date().toISOString(),
      })
      .select()
      .single<Order>();
    if (error) return serverError(error);

    // Two orders placed at the same moment could both pass the first check.
    // Re-check now and undo this one if the pack was over-used.
    if ((await packCreditsAvailable(user.id)) < 0) {
      await db.from("orders").delete().eq("id", order.id);
      return NextResponse.json({ error: "You have no pack credits left." }, { status: 400 });
    }
    await sendNewOrderEmailToOwner(order);
    return NextResponse.json({ orderId: order.id, paidWithCredit: true });
  }

  // ---- Normal paid order ----
  const price = priceBreakdown(value.reportType);
  const { data: order, error } = await db
    .from("orders")
    .insert({
      ...common,
      base_paise: price.basePaise,
      gst_paise: price.gstPaise,
      total_paise: price.totalPaise,
    })
    .select()
    .single<Order>();
  if (error) return serverError(error);

  try {
    const rzpOrder = await razorpay().orders.create({
      amount: price.totalPaise,
      currency: "INR",
      receipt: order.id,
      notes: { order_id: order.id, report_type: value.reportType },
    });
    const { data: updated, error: updError } = await db
      .from("orders")
      .update({ razorpay_order_id: rzpOrder.id })
      .eq("id", order.id)
      .select()
      .single<Order>();
    if (updError) return serverError(updError);
    return NextResponse.json({ checkout: checkoutData(updated) });
  } catch (err) {
    return serverError(err);
  }
}

function serverError(err: unknown) {
  console.error(err);
  return NextResponse.json(
    { error: "Something went wrong creating your order. Please try again." },
    { status: 500 },
  );
}
