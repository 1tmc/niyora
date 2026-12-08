"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/ui/button";
import { createClient } from "@/lib/supabase/client";

export default function ResetPasswordPage() {
  const router = useRouter();
  const [password, setPassword] = useState("");
  const [confirmPassword, setConfirmPassword] = useState("");
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [success, setSuccess] = useState<string | null>(null);

  const onSubmit = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setError(null);
    setSuccess(null);

    if (password !== confirmPassword) {
      setError("Passwords do not match.");
      return;
    }

    setLoading(true);

    try {
      const supabase = createClient();
      const { error: updateError } = await supabase.auth.updateUser({
        password,
      });

      if (updateError) {
        throw updateError;
      }

      setSuccess("Password updated successfully. Redirecting to login...");
      window.setTimeout(() => {
        router.replace("/login");
      }, 1200);
    } catch (submitError) {
      const message = submitError instanceof Error ? submitError.message : "Unable to reset password.";
      setError(message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <main className="mx-auto flex min-h-screen w-full max-w-md items-center px-4 py-10 sm:px-6">
      <section className="surface-card w-full p-6 sm:p-7">
        <h1 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">Create new password</h1>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Enter a new password for your account.</p>

        <form className="mt-6 space-y-4" onSubmit={onSubmit}>
          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">New password</span>
            <input
              type="password"
              value={password}
              onChange={(event) => setPassword(event.target.value)}
              className="input-base h-10"
              minLength={8}
              required
            />
          </label>

          <label className="block">
            <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Confirm password</span>
            <input
              type="password"
              value={confirmPassword}
              onChange={(event) => setConfirmPassword(event.target.value)}
              className="input-base h-10"
              minLength={8}
              required
            />
          </label>

          {error ? <p className="text-sm text-[var(--color-error)]">{error}</p> : null}
          {success ? <p className="text-sm text-[var(--color-success)]">{success}</p> : null}

          <Button className="w-full" type="submit" disabled={loading}>
            {loading ? "Updating..." : "Update password"}
          </Button>
        </form>
      </section>
    </main>
  );
}
