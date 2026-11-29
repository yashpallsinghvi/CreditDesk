-- =====================================================================
--  CreditDesk database setup
--  Paste ALL of this into Supabase → SQL Editor → New query → Run.
--  It is safe to run more than once.
-- =====================================================================

-- 1. ORDERS TABLE ------------------------------------------------------
create table if not exists public.orders (
  id                   uuid primary key default gen_random_uuid(),
  user_id              uuid not null references auth.users (id) on delete cascade,
  report_type          text not null check (report_type in ('buyer', 'surety', 'pack5')),
  status               text not null default 'pending_payment'
                         check (status in ('pending_payment', 'paid', 'in_progress', 'delivered', 'cancelled')),

  -- what the customer asked for
  company_name         text,
  cin                  text,
  credit_amount        numeric(14, 2),
  credit_terms         text,
  accounts_paths       text[] not null default '{}',
  notes                text,

  -- who ordered
  contact_name         text not null,
  contact_email        text not null,
  mobile               text not null,
  gstin                text,
  accepted_terms_at    timestamptz not null,

  -- money (all in paise: ₹1 = 100 paise)
  base_paise           integer not null,
  gst_paise            integer not null,
  total_paise          integer not null,
  paid_with_credit     boolean not null default false,

  -- Razorpay
  razorpay_order_id    text unique,
  razorpay_payment_id  text,

  -- delivery
  report_path          text,

  created_at           timestamptz not null default now(),
  paid_at              timestamptz,
  delivered_at         timestamptz
);

create index if not exists orders_user_id_idx on public.orders (user_id, created_at desc);
create index if not exists orders_status_idx on public.orders (status, created_at desc);

-- 2. ROW LEVEL SECURITY -------------------------------------------------
-- Customers may only READ their own orders. They cannot create or change
-- orders directly – the website's server does that after checking prices
-- and payment signatures.
alter table public.orders enable row level security;

drop policy if exists "Customers can read their own orders" on public.orders;
create policy "Customers can read their own orders"
  on public.orders for select
  to authenticated
  using ((select auth.uid()) = user_id);

revoke all on public.orders from anon;
revoke insert, update, delete on public.orders from authenticated;
grant select on public.orders to authenticated;
grant all on public.orders to service_role;

-- 3. PRIVATE FILE STORAGE ----------------------------------------------
-- Two private buckets: customers' audited accounts, and finished reports.
-- No public access and no storage policies: files are only reachable through
-- short-lived signed links that the server creates after checking permissions.
insert into storage.buckets (id, name, public, file_size_limit, allowed_mime_types)
values
  ('accounts', 'accounts', false, 26214400, array['application/pdf']),
  ('reports',  'reports',  false, 26214400, array['application/pdf'])
on conflict (id) do update
  set public = false,
      file_size_limit = excluded.file_size_limit,
      allowed_mime_types = excluded.allowed_mime_types;
