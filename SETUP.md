# CreditDesk – setup guide (plain English)

This guide covers every step you do yourself in a website dashboard.
Your secret keys go in the file **`.env.local`** in this folder. That file
stays on your computer and is never uploaded to GitHub.

---

## Step A – Supabase (login, database, private file storage)

1. Go to **https://supabase.com** and click **Start your project**. Sign up (GitHub or email).
2. Click **New project**.
   - Name: `CreditDesk`
   - Database password: click **Generate a password** and save it in your password manager. You won't need to give it to anyone.
   - Region: **South Asia (Mumbai)**
   - Click **Create new project** and wait about 2 minutes.
3. Create the tables. In the left sidebar click **SQL Editor**, then **New query**.
   Open `supabase/schema.sql` from this folder in Notepad, copy everything, paste it into the box and click **Run**.
   You should see "Success. No rows returned".
4. Copy the keys. In the left sidebar click **Project Settings** (gear icon), then:
   - **Data API**: copy the **Project URL** and paste it after `NEXT_PUBLIC_SUPABASE_URL=`
   - **API Keys**: copy the **Publishable key** (starts `sb_publishable_`) into `NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY=`
   - On the same page, under **Secret keys**, click the eye/copy icon (or **Create new secret key**) and paste it into `SUPABASE_SECRET_KEY=`
     *(If you only see "anon" and "service_role" keys, use anon for the publishable one and service_role for the secret one.)*
5. Tell Supabase where the website lives. Go to **Authentication** → **URL Configuration**:
   - Site URL: `http://localhost:3000` (change this to your real address later)
   - Under **Redirect URLs** click **Add URL** and add `http://localhost:3000/**`

## Step B – Razorpay (payments, TEST MODE)

1. Go to **https://dashboard.razorpay.com** and sign up with your mobile and email.
2. At the top of the dashboard, make sure the switch says **Test Mode**.
3. Go to **Account & Settings** → **API Keys** → **Generate Test Key** (in older dashboards: Settings → API Keys).
4. A box shows a **Key Id** (starts `rzp_test_`) and **Key Secret**. The secret is shown only once.
   - Key Id → `RAZORPAY_KEY_ID=`
   - Key Secret → `RAZORPAY_KEY_SECRET=`
5. The webhook is set up after Step E, because Razorpay needs a public web address.

**Paying in test mode:** at checkout choose **Netbanking** → any bank → click **Success** on the test page.
Or use UPI ID `success@razorpay`. No real money moves.

## Step C – Resend (the "your report is ready" email) – optional for testing

1. Go to **https://resend.com** and sign up.
2. Click **API Keys** → **Create API Key** → name it `CreditDesk`, permission **Sending access** → **Add**.
3. Copy the key (starts `re_`) into `RESEND_API_KEY=`.
4. Until you verify your own domain, Resend can only deliver to the email you signed up with, from `onboarding@resend.dev`.
   To email real customers: **Domains** → **Add Domain** → type your domain → add the DNS records it shows at your domain registrar → wait for **Verified**, then set
   `EMAIL_FROM=CreditDesk <reports@yourdomain.in>`.

## Step D – GitHub (stores the code)

1. Go to **https://github.com** and sign up / sign in.
2. Click **+** (top right) → **New repository**.
   - Name: `creditdesk`
   - Choose **Private**
   - Do NOT tick "Add a README" or any other box.
   - Click **Create repository**.
3. Copy the address shown (looks like `https://github.com/your-name/creditdesk.git`) and send it to Claude.
   When the code is uploaded the first time, a GitHub sign-in window opens. Sign in there yourself.

## Step E – Vercel (puts the site on the internet)

1. Go to **https://vercel.com/signup** → **Continue with GitHub**.
2. Click **Add New…** → **Project** → find `creditdesk` → **Import**.
3. Open **Environment Variables** and add each line from your `.env.local`
   (name on the left, value on the right). For `NEXT_PUBLIC_SITE_URL`, put the
   Vercel address, e.g. `https://creditdesk.vercel.app`.
4. Click **Deploy**. When it finishes, open the address it shows.
5. Back in **Supabase → Authentication → URL Configuration**: set Site URL to your Vercel
   address and add `https://YOUR-ADDRESS.vercel.app/**` under Redirect URLs.
6. **Razorpay webhook**: Razorpay (Test Mode) → **Account & Settings** → **Webhooks** → **Add New Webhook**
   - Webhook URL: `https://YOUR-ADDRESS.vercel.app/api/razorpay/webhook`
   - Secret: make up a long random password and type it here
   - Active events: tick **payment.captured** and **order.paid**
   - Save. Then add the same secret in Vercel as `RAZORPAY_WEBHOOK_SECRET`
     (Vercel → your project → Settings → Environment Variables) and click **Redeploy**.

---

## Everyday use

- **Change prices / disclaimer / support email:** edit `src/config/site.ts`.
- **Admin page:** sign in with the ADMIN_EMAIL address, then click **Admin** in the menu.
  Open an order → view uploaded accounts → set **In progress** → upload the finished PDF.
  That marks it **Delivered** and emails the customer.
- **Run the site on your computer:** open PowerShell in this folder and type `npm run dev`,
  then visit http://localhost:3000.
