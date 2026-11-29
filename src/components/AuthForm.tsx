"use client";
import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import { createClient } from "@/lib/supabase/client";

type Mode = "sign-in" | "sign-up" | "forgot" | "reset";

const titles: Record<Mode, string> = {
  "sign-in": "Sign in",
  "sign-up": "Create your account",
  forgot: "Reset your password",
  reset: "Choose a new password",
};

export function AuthForm({ mode }: { mode: Mode }) {
  const router = useRouter();
  const params = useSearchParams();
  const rawNext = params.get("next") ?? "/my-reports";
  const next = rawNext.startsWith("/") && !rawNext.startsWith("//") ? rawNext : "/my-reports";

  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [busy, setBusy] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [message, setMessage] = useState<string | null>(
    params.get("confirmed")
      ? "Your email is confirmed. Please sign in."
      : params.get("link") === "expired"
        ? "That email link has already been used or has expired. Try signing in – if it says your email is not confirmed, use “Forgot password?” to get a fresh link."
        : null,
  );

  async function onSubmit(e: React.FormEvent) {
    e.preventDefault();
    setBusy(true);
    setError(null);
    setMessage(null);
    const supabase = createClient();
    const callback = (to: string) =>
      `${window.location.origin}/auth/callback?next=${encodeURIComponent(to)}`;

    try {
      if (mode === "sign-in") {
        const { error } = await supabase.auth.signInWithPassword({ email, password });
        if (error) throw error;
        router.push(next);
        router.refresh();
        return;
      }
      if (mode === "sign-up") {
        const { data, error } = await supabase.auth.signUp({
          email,
          password,
          options: { emailRedirectTo: callback(next) },
        });
        if (error) throw error;
        if (data.session) {
          router.push(next);
          router.refresh();
          return;
        }
        setMessage("Almost done! We've emailed you a link. Click it to confirm your email, then sign in.");
      }
      if (mode === "forgot") {
        const { error } = await supabase.auth.resetPasswordForEmail(email, {
          redirectTo: callback("/reset-password"),
        });
        if (error) throw error;
        setMessage("If that email has an account, a reset link is on its way.");
      }
      if (mode === "reset") {
        const { error } = await supabase.auth.updateUser({ password });
        if (error) throw error;
        router.push("/my-reports");
        router.refresh();
        return;
      }
    } catch (err) {
      setError(err instanceof Error ? err.message : "Something went wrong. Please try again.");
    }
    setBusy(false);
  }

  return (
    <div className="container-page flex justify-center py-14">
      <form onSubmit={onSubmit} className="card w-full max-w-md p-6 sm:p-8">
        <h1 className="text-2xl font-bold">{titles[mode]}</h1>

        {mode !== "reset" && (
          <div className="mt-6">
            <label htmlFor="email" className="field-label">Email</label>
            <input id="email" type="email" required autoComplete="email" className="field"
              value={email} onChange={(e) => setEmail(e.target.value)} />
          </div>
        )}

        {mode !== "forgot" && (
          <div className="mt-4">
            <label htmlFor="password" className="field-label">
              {mode === "reset" ? "New password" : "Password"}
            </label>
            <input id="password" type="password" required minLength={8} className="field"
              autoComplete={mode === "sign-in" ? "current-password" : "new-password"}
              value={password} onChange={(e) => setPassword(e.target.value)} />
            {mode !== "sign-in" && <p className="mt-1 text-xs text-muted">At least 8 characters.</p>}
          </div>
        )}

        {error && <p className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700" role="alert">{error}</p>}
        {message && <p className="mt-4 rounded-xl bg-teal-light p-3 text-sm text-teal-dark" role="status">{message}</p>}

        <button type="submit" disabled={busy} className="btn-primary mt-6 w-full">
          {busy ? "Please wait…" : { "sign-in": "Sign in", "sign-up": "Create account", forgot: "Send reset link", reset: "Save new password" }[mode]}
        </button>

        <div className="mt-6 space-y-2 text-center text-sm text-muted">
          {mode === "sign-in" && (
            <>
              <p>New here? <Link className="font-semibold text-teal" href={`/sign-up?next=${encodeURIComponent(next)}`}>Create an account</Link></p>
              <p><Link className="text-teal" href="/forgot-password">Forgot password?</Link></p>
            </>
          )}
          {mode === "sign-up" && (
            <p>Already have an account? <Link className="font-semibold text-teal" href={`/sign-in?next=${encodeURIComponent(next)}`}>Sign in</Link></p>
          )}
          {mode === "forgot" && <p><Link className="text-teal" href="/sign-in">Back to sign in</Link></p>}
        </div>
      </form>
    </div>
  );
}
