# Before going live – checklist

The site is live at https://credit-desk-pearl.vercel.app in **TEST MODE**. No real money can move yet.
Tick these off before you take real orders.

## 1. Wording and legal
- [ ] Confirm the **disclaimer** in `src/config/site.ts`. The ending after "not insurance" is a suggestion.
- [ ] Have your lawyer or CA write the **Terms**, **Privacy** and **Refund** pages (`src/app/terms`, `privacy`, `refunds`). Remove the yellow "Placeholder text" box when done (`src/components/LegalPage.tsx`).
- [ ] Put your real legal name, address and GSTIN in the Terms page.
- [ ] Check whether you need any registration for credit research in India (ask your CA/lawyer).

## 2. Prices and business details
- [ ] Set your real **prices** in `src/config/site.ts` (now ₹4,999 / ₹9,999 / ₹19,999 + GST).
- [ ] Change **supportEmail** in the same file.
- [ ] Decide how you'll issue **GST invoices**. Razorpay doesn't create them automatically. Use your accounting software, or Razorpay Invoices.

## 3. Razorpay – switch to real payments
- [ ] Finish **KYC / account activation** in the Razorpay dashboard (business documents, bank account).
- [ ] Switch the dashboard to **Live Mode** → Account & Settings → API Keys → **Generate Live Key**.
- [ ] In Vercel → Environment Variables, replace `RAZORPAY_KEY_ID` and `RAZORPAY_KEY_SECRET` with the live keys. Choose type **Secret** when saving.
- [ ] In Live Mode, add a **new webhook**: same URL `/api/razorpay/webhook`, a new secret, events `payment.captured` and `order.paid`. Put that secret in `RAZORPAY_WEBHOOK_SECRET` (type **Secret**).
- [ ] Redeploy, then make one small real payment yourself and refund it.

## 4. Email (Resend)
- [ ] Sign up at resend.com and create an API key. Add it in Vercel as `RESEND_API_KEY` (type **Secret**).
- [ ] Buy or choose a **domain** (for example creditdesk.in) and verify it in Resend → Domains (add the DNS records it shows).
- [ ] Set `EMAIL_FROM` to something like `CreditDesk <reports@yourdomain.in>`.
- [ ] In Supabase → Authentication → Emails → **SMTP Settings**, connect Resend too, so sign-up emails don't hit Supabase's low free limit.

## 5. Your own web address (optional but recommended)
- [ ] Vercel → Domains → add your domain. Then update `NEXT_PUBLIC_SITE_URL` in Vercel, the Site URL and Redirect URLs in Supabase, and the Razorpay webhook URL.

## 6. Security housekeeping
- [ ] Re-save `SUPABASE_SECRET_KEY` in Vercel as type **Secret** (it's currently "Config").
- [ ] Turn on **2-factor sign-in** for GitHub, Vercel, Supabase and Razorpay.
- [ ] Delete the downloaded Razorpay keys CSV from the project folder.
- [ ] Delete the test users `test.customer@creditdesk.test` and `test.admin@creditdesk.test` (Supabase → Authentication → Users), and the test orders (Supabase → Table Editor → orders).
- [ ] Supabase free projects pause after a week of no activity. Upgrade, or open the site regularly, once you have customers.
