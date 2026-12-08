"use client";

import Link from "next/link";
import { useState } from "react";
import { Button } from "@/components/ui/button";
import { buildAppUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/client";

export default function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const callbackUrl = buildAppUrl("/auth/callback", { next: "/reset-password" });
      const { error: resetError } = await supabase.auth.resetPasswordForEmail(email.trim(), {
        redirectTo: callbackUrl,
      });

      if (resetError) {
        throw resetError;
      }

      setSuccess("Password reset email sent. Check your inbox.");
    } catch (submitError) {
      const message = submitError instanceof Error
        ? submitError.message
        : "Unable to send reset email. Please try again.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-10 sm:px-6">
      <section className="surface-card w-full p-6 sm:p-7">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">Reset password</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Enter your email and we will send a reset link.</p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Email</span>
            <input
              type="email"
              value={email}
              onChange={(event) => setEmail(event.target.value)}
              className="input-base h-10"
              placeholder="you@example.com"
              required
            />
          </label>

          {error ? <p className="text-sm text-[var(--color-error)]">{error}</p> : null}
          {success ? <p className="text-sm text-[var(--color-success)]">{success}</p> : null}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Sending..." : "Send reset link"}
          </Button>
        </form>

        <div className="mt-4 text-sm">
          <Link href="/login" className="text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
            Back to sign in
          </Link>
        </div>
      </section>
    </main>
  );
}
