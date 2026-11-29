# CreditDesk

Website where Indian businesses order and pay for:

1. **Buyer credit report**: a credit research opinion on a company they plan to sell to on credit.
2. **Surety-readiness diagnostic**: scores a contractor's finances out of 100.

The owner writes each report by hand and uploads the PDF from the Admin page within 48 hours.

- Next.js 16 (App Router, TypeScript, Tailwind), hosted on Vercel
- Supabase: email login, `orders` table with Row Level Security, private storage buckets `accounts` and `reports`
- Razorpay: order created on the server, payment marked Paid only after signature verification (checkout + webhook)
- Resend: "report ready" email to the customer, "new order" email to the owner

**Setup:** see [SETUP.md](SETUP.md). Settings template: [.env.example](.env.example). Prices and wording: `src/config/site.ts`.

```
npm install
npm run dev
```
