"use client";

import Link from "next/link";
import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { useToast } from "@/components/ui/toast-provider";
import { buildAppUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/client";

function displayNameForSignup(fullName: string, email: string) {
  if (fullName.trim().length > 0) {
    return fullName.trim();
  }

  const [namePrefix] = email.split("@");
  return namePrefix || "there";
}

function toSignupErrorMessage(message: string) {
  const lower = message.toLowerCase();

  if (lower.includes("already registered") || lower.includes("already exists")) {
    return "This email is already in use. Try signing in instead.";
  }

  if (lower.includes("password")) {
    return "Please use a stronger password with at least 8 characters.";
  }

  return "We could not create your account right now. Please try again.";
}

export default function SignupPage() {
  const router = useRouter();
  const toast = useToast();
  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [info, setInfo] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setInfo(null);
    setLoading(true);

    try {
      const supabase = createClient();
      const callbackUrl = buildAppUrl("/auth/callback", { next: "/dashboard" });

      const { data, error: signUpError } = await supabase.auth.signUp({
        email: email.trim(),
        password,
        options: {
          emailRedirectTo: callbackUrl,
          data: {
            full_name: fullName.trim(),
          },
        },
      });

      if (signUpError) {
        throw signUpError;
      }

      const userEmail = data.user?.email ?? email.trim();
      const displayName = displayNameForSignup(fullName, userEmail);

      if (data.user && !data.session) {
        const infoMessage = "Account created. Please verify your email before signing in.";
        setInfo(infoMessage);
        toast.success(`Welcome ${displayName}`, infoMessage, 5200);
        return;
      }

      toast.success(
        `Welcome ${displayName}`,
        "Your account is ready and you are now signed in.",
      );

      router.replace("/dashboard");
      router.refresh();
    } catch (submitError) {
      const rawMessage = submitError instanceof Error
        ? submitError.message
        : "Unable to create account. Please check your details and redirect URL configuration.";
      const message = toSignupErrorMessage(rawMessage);
      setError(message);
      toast.error("Account creation failed", message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-10 sm:px-6">
      <section className="surface-card w-full p-6 sm:p-7">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">Create your account</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Start your AI document intelligence workspace.</p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Full name</span>
            <input
              type="text"
              value={fullName}
              onChange={(event) => setFullName(event.target.value)}
              className="input-base h-10"
              placeholder="Your name"
            />
          </label>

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
              placeholder="Create a password"
              minLength={8}
              required
            />
          </label>

          {error ? <p className="text-sm text-[var(--color-error)]">{error}</p> : null}
          {info ? <p className="text-sm text-[var(--color-success)]">{info}</p> : null}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Creating account..." : "Create account"}
          </Button>
        </form>

        <div className="mt-4 text-sm">
          <Link href="/login" className="text-[var(--color-text-secondary)] hover:text-[var(--color-text)]">
            Already have an account? Sign in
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
