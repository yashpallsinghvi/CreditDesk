// Checks that Supabase and Razorpay settings work. Prints no secrets.
// Run with:  node --env-file=.env.local scripts/check-setup.mjs
import { createClient } from "@supabase/supabase-js";
import Razorpay from "razorpay";

const db = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.SUPABASE_SECRET_KEY, {
  auth: { persistSession: false },
});

const orders = await db.from("orders").select("id", { count: "exact", head: true });
console.log("Orders table:", orders.error ? `PROBLEM – ${orders.error.message}` : `OK (${orders.count} orders)`);

const buckets = await db.storage.listBuckets();
if (buckets.error) console.log("Storage:", `PROBLEM – ${buckets.error.message}`);
else
  for (const id of ["accounts", "reports"]) {
    const b = buckets.data.find((x) => x.id === id);
    console.log(`Bucket ${id}:`, b ? (b.public ? "PROBLEM – it is public" : "OK (private)") : "MISSING");
  }

const anon = createClient(process.env.NEXT_PUBLIC_SUPABASE_URL, process.env.NEXT_PUBLIC_SUPABASE_PUBLISHABLE_KEY, {
  auth: { persistSession: false },
});
const anonRead = await anon.from("orders").select("id");
console.log(
  "Public key cannot read orders:",
  anonRead.error || (anonRead.data ?? []).length === 0 ? "OK" : "PROBLEM – orders visible without login",
);

try {
  const rzp = new Razorpay({ key_id: process.env.RAZORPAY_KEY_ID, key_secret: process.env.RAZORPAY_KEY_SECRET });
  await rzp.orders.all({ count: 1 });
  console.log("Razorpay keys:", process.env.RAZORPAY_KEY_ID.startsWith("rzp_test_") ? "OK (test mode)" : "WORK, but NOT test keys");
} catch (e) {
  console.log("Razorpay keys: PROBLEM –", e?.error?.description ?? e?.message ?? e);
}
