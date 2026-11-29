import "server-only";
import { Resend } from "resend";
import { adminEmail, siteUrl } from "@/lib/env";
import { orderRef, products, site, type ProductId } from "@/config/site";

/**
 * Sends email through Resend. If RESEND_API_KEY is not set yet, the email is
 * skipped (and noted in the server log) so the rest of the site still works.
 */
/** Returns true if the email was accepted by Resend. */
async function send(to: string, subject: string, html: string): Promise<boolean> {
  const key = process.env.RESEND_API_KEY;
  const from = process.env.EMAIL_FROM || `${site.name} <onboarding@resend.dev>`;
  if (!key) {
    console.warn(`[email skipped – no RESEND_API_KEY] subject="${subject}"`);
    return false;
  }
  try {
    const { error } = await new Resend(key).emails.send({ from, to, subject, html });
    if (error) {
      console.error("[email failed]", error);
      return false;
    }
    return true;
  } catch (err) {
    console.error("[email failed]", err);
    return false;
  }
}

function escape(text: string) {
  return text.replace(/[&<>"']/g, (c) => `&#${c.charCodeAt(0)};`);
}

type OrderForEmail = {
  id: string;
  report_type: ProductId;
  company_name: string | null;
  contact_name: string;
  contact_email: string;
};

export async function sendReportReadyEmail(order: OrderForEmail) {
  const link = `${siteUrl()}/my-reports`;
  const what = escape(order.company_name || products[order.report_type].name);
  return send(
    order.contact_email,
    `Your ${site.name} report is ready (${orderRef(order.id)})`,
    `<div style="font-family:Arial,sans-serif;color:#0F1B2D;line-height:1.6">
      <p>Hello ${escape(order.contact_name)},</p>
      <p>Your <strong>${escape(products[order.report_type].name)}</strong> for <strong>${what}</strong> is ready.</p>
      <p><a href="${link}" style="display:inline-block;background:#0E5C73;color:#fff;padding:12px 20px;border-radius:10px;text-decoration:none">Download your report</a></p>
      <p>Order reference: ${orderRef(order.id)}</p>
      <p style="font-size:12px;color:#5b6676">${escape(site.disclaimer)}</p>
    </div>`,
  );
}

export async function sendNewOrderEmailToOwner(order: OrderForEmail) {
  const to = adminEmail();
  if (!to) return;
  await send(
    to,
    `New paid order ${orderRef(order.id)} – ${products[order.report_type].shortName}`,
    `<div style="font-family:Arial,sans-serif;color:#0F1B2D;line-height:1.6">
      <p>A new order has been paid.</p>
      <p><strong>${escape(products[order.report_type].name)}</strong><br/>
      Company: ${escape(order.company_name || "–")}<br/>
      Customer: ${escape(order.contact_name)} (${escape(order.contact_email)})</p>
      <p><a href="${siteUrl()}/admin/orders/${order.id}">Open in Admin</a></p>
    </div>`,
  );
}
