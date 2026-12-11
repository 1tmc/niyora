"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { createClient } from "@/lib/supabase/client";

function displayNameFromUser(email: string, fullName: unknown) {
  if (typeof fullName === "string" && fullName.trim().length > 0) {
    return fullName.trim();
  }

  const [namePrefix] = email.split("@");
  return namePrefix || "there";
}

function toLoginErrorMessage(message: string) {
  const lower = message.toLowerCase();

  if (lower.includes("invalid login credentials")) {
    return "Email or password is incorrect. Please try again.";
  }

  if (lower.includes("email not confirmed")) {
    return "Please verify your email before signing in.";
  }

  return "We could not sign you in right now. Please try again in a moment.";
}

export default function LoginPage() {
  const router = useRouter();
  const params = useSearchParams();
  const toast = useToast();
  const callbackError = params.get("error") || params.get("error_description");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const { data, error: signInError } = await supabase.auth.signInWithPassword({
        email: email.trim(),
        password,
      });

      if (signInError) {
        throw signInError;
      }

      const userEmail = data.user?.email ?? email.trim();
      const fullName = data.user?.user_metadata?.full_name;
      const displayName = displayNameFromUser(userEmail, fullName);

      toast.success(
        `Welcome ${displayName}`,
        "You are signed in to your Niyora AI workspace.",
      );

      const redirectTo = params.get("redirectTo") || "/dashboard";
      router.replace(redirectTo);
      router.refresh();
    } catch (submitError) {
      const rawMessage = submitError instanceof Error ? submitError.message : "Unable to sign in.";
      const message = toLoginErrorMessage(rawMessage);
      setError(message);
      toast.error("Sign in failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-10 sm:px-6">
      <section className="surface-card w-full p-6 sm:p-7">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">Welcome back</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Sign in to continue to your Niyora AI workspace.</p>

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

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-base h-10"
              placeholder="Enter your password"
              required
            />
          </label>

          {error ? <p className="text-sm text-[var(--color-error)]">{error}</p> : null}
          {!error && callbackError ? (
            <p className="text-sm text-[var(--color-error)]">{decodeURIComponent(callbackError)}</p>
          ) : null}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Signing in..." : "Sign in"}
          </Button>
        </form>

        <div className="mt-4 flex items-center justify-between text-sm">
          <Link href="/forgot-password" className="text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">
            Forgot password?
          </Link>
          <Link href="/signup" className="text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
            Create account
          </Link>
        </div>

        <div className="mt-4 flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-secondary)]">
          <Link href="/privacy" className="hover:text-[var(--color-text)]">Privacy</Link>
          <Link href="/terms" className="hover:text-[var(--color-text)]">Terms</Link>
        </div>
      </section>
    </main>
  );
}
