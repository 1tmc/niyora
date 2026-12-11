"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { useRouter } from "next/navigation";
import { LogoutButton } from "@/components/dashboard/logout-button";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { buildAppUrl } from "@/lib/site-url";
import { createClient } from "@/lib/supabase/client";

type ProfileData = {
  id: string;
  full_name: string | null;
  email: string | null;
  created_at: string;
};

type PreferencesData = {
  theme: "system" | "light" | "dark";
  language: "en" | "fr";
  email_notifications: boolean;
  product_updates: boolean;
};

type SubscriptionData = {
  plan: string | null;
  availableCredits: number | null;
  usageCredits: number;
};

function formatDate(value: string | null | undefined) {
  if (!value) {
    return "-";
  }

  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
  }).format(date);
}

function applyThemePreference(theme: "system" | "light" | "dark") {
  if (typeof window === "undefined") {
    return;
  }

  if (theme === "system") {
    window.localStorage.setItem("niyora-theme", "system");
    const systemTheme = window.matchMedia("(prefers-color-scheme: dark)").matches ? "dark" : "light";
    document.documentElement.setAttribute("data-theme", systemTheme);
    return;
  }

  window.localStorage.setItem("niyora-theme", theme);
  document.documentElement.setAttribute("data-theme", theme);
}

const defaultPreferences: PreferencesData = {
  theme: "system",
  language: "en",
  email_notifications: true,
  product_updates: true,
};

export default function SettingsRoute() {
  const router = useRouter();
  const [loading, setLoading] = useState(true);
  const [profile, setProfile] = useState<ProfileData | null>(null);
  const [nameInput, setNameInput] = useState("");
  const [savingProfile, setSavingProfile] = useState(false);
  const [profileFeedback, setProfileFeedback] = useState<string | null>(null);
  const [profileError, setProfileError] = useState<string | null>(null);

  const [preferences, setPreferences] = useState<PreferencesData>(defaultPreferences);
  const [savingPreferences, setSavingPreferences] = useState(false);
  const [preferencesFeedback, setPreferencesFeedback] = useState<string | null>(null);
  const [preferencesError, setPreferencesError] = useState<string | null>(null);

  const [subscription, setSubscription] = useState<SubscriptionData | null>(null);
  const [usageError, setUsageError] = useState<string | null>(null);

  const [passwordLoading, setPasswordLoading] = useState(false);
  const [passwordFeedback, setPasswordFeedback] = useState<string | null>(null);
  const [passwordError, setPasswordError] = useState<string | null>(null);

  const [deleteConfirm, setDeleteConfirm] = useState("");
  const [deleteLoading, setDeleteLoading] = useState(false);
  const [deleteError, setDeleteError] = useState<string | null>(null);

  useEffect(() => {
    async function loadData() {
      setLoading(true);
      setProfileError(null);
      setUsageError(null);
      setPreferencesError(null);

      try {
        const [profileRes, preferencesRes, subscriptionRes] = await Promise.all([
          fetch("/api/profile", { cache: "no-store" }),
          fetch("/api/preferences", { cache: "no-store" }),
          fetch("/api/account/subscription", { cache: "no-store" }),
        ]);

        const profilePayload = (await profileRes.json()) as { profile?: ProfileData; error?: string };
        const preferencesPayload = (await preferencesRes.json()) as { preferences?: PreferencesData; error?: string };
        const subscriptionPayload = (await subscriptionRes.json()) as {
          subscription?: SubscriptionData;
          error?: string;
        };

        if (!profileRes.ok || !profilePayload.profile) {
          throw new Error(profilePayload.error || "Unable to load profile.");
        }

        setProfile(profilePayload.profile);
        setNameInput(profilePayload.profile.full_name ?? "");

        if (preferencesRes.ok && preferencesPayload.preferences) {
          setPreferences(preferencesPayload.preferences);
          applyThemePreference(preferencesPayload.preferences.theme);
        }

        if (subscriptionRes.ok && subscriptionPayload.subscription) {
          setSubscription(subscriptionPayload.subscription);
        } else {
          setUsageError(subscriptionPayload.error || "Unable to load usage and subscription details.");
        }
      } catch (error) {
        const message = error instanceof Error ? error.message : "Unable to load settings.";
        setProfileError(message);
      } finally {
        setLoading(false);
      }
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, []);

  const memberSince = useMemo(() => formatDate(profile?.created_at), [profile?.created_at]);

  const onSaveProfile = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingProfile(true);
    setProfileError(null);
    setProfileFeedback(null);

    try {
      const response = await fetch("/api/profile", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          fullName: nameInput,
        }),
      });

      const payload = (await response.json()) as { profile?: ProfileData; error?: string };
      if (!response.ok || !payload.profile) {
        throw new Error(payload.error || "Unable to update profile.");
      }

      setProfile(payload.profile);
      setNameInput(payload.profile.full_name ?? "");
      setProfileFeedback("Profile updated successfully.");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to update profile.";
      setProfileError(message);
    } finally {
      setSavingProfile(false);
    }
  };

  const onSavePreferences = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setSavingPreferences(true);
    setPreferencesError(null);
    setPreferencesFeedback(null);

    try {
      const response = await fetch("/api/preferences", {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          theme: preferences.theme,
          language: preferences.language,
          emailNotifications: preferences.email_notifications,
          productUpdates: preferences.product_updates,
        }),
      });

      const payload = (await response.json()) as { preferences?: PreferencesData; error?: string };
      if (!response.ok || !payload.preferences) {
        throw new Error(payload.error || "Unable to save preferences.");
      }

      setPreferences(payload.preferences);
      applyThemePreference(payload.preferences.theme);
      setPreferencesFeedback("Preferences saved.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to save preferences.";
      setPreferencesError(message);
    } finally {
      setSavingPreferences(false);
    }
  };

  const onSendPasswordReset = async () => {
    if (!profile?.email) {
      setPasswordError("No account email available for reset.");
      return;
    }

    setPasswordLoading(true);
    setPasswordError(null);
    setPasswordFeedback(null);

    try {
      const supabase = createClient();
      const callbackUrl = buildAppUrl("/auth/callback", { next: "/reset-password" });

      const { error } = await supabase.auth.resetPasswordForEmail(profile.email, {
        redirectTo: callbackUrl,
      });

      if (error) {
        throw error;
      }

      setPasswordFeedback("Password reset email sent.");
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to send password reset email.";
      setPasswordError(message);
    } finally {
      setPasswordLoading(false);
    }
  };

  const onDeleteAccount = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setDeleteError(null);

    if (deleteConfirm !== "DELETE") {
      setDeleteError("Type DELETE exactly to confirm account deletion.");
      return;
    }

    setDeleteLoading(true);

    try {
      const response = await fetch("/api/account/delete", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ confirmation: deleteConfirm }),
      });

      const payload = (await response.json()) as { ok?: boolean; error?: string };
      if (!response.ok || !payload.ok) {
        throw new Error(payload.error || "Unable to delete account.");
      }

      router.replace("/");
      router.refresh();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to delete account.";
      setDeleteError(message);
      setDeleteLoading(false);
    }
  };

  if (loading) {
    return (
      <section className="space-y-4">
        <div className="surface-card p-6 sm:p-7">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">Settings</h2>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">Loading your account settings...</p>
        </div>
      </section>
    );
  }

  return (
    <section className="space-y-4">
      <div className="surface-card p-6 sm:p-7">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">Settings</h2>
        <p className="mt-2 max-w-2xl text-sm text-[var(--color-text-secondary)]">
          Update your profile, manage workspace preferences, and control account access.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader
            title="Profile"
            description="Manage your account identity details."
          />
          <form className="space-y-4" onSubmit={onSaveProfile}>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Full name</span>
              <input
                className="input-base h-10"
                value={nameInput}
                onChange={(event) => setNameInput(event.target.value)}
                placeholder="Your full name"
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Email</p>
                <p className="mt-1 text-sm text-[var(--color-text)]">{profile?.email ?? "-"}</p>
              </div>
              <div>
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Member since</p>
                <p className="mt-1 text-sm text-[var(--color-text)]">{memberSince}</p>
              </div>
            </div>

            {profileError ? <p className="text-sm text-[var(--color-error)]">{profileError}</p> : null}
            {profileFeedback ? <p className="text-sm text-[var(--color-success)]">{profileFeedback}</p> : null}

            <Button type="submit" disabled={savingProfile}>
              {savingProfile ? "Saving profile..." : "Save profile"}
            </Button>
          </form>
        </Card>

        <Card>
          <CardHeader
            title="Subscription & Usage"
            description="Your live plan and credit usage details."
          />
          {usageError ? <p className="text-sm text-[var(--color-error)]">{usageError}</p> : null}
          <div className="space-y-3 text-sm text-[var(--color-text-secondary)]">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Credits used</p>
              <p className="mt-1 font-medium text-[var(--color-text)]">{subscription?.usageCredits ?? 0}</p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Available credits</p>
              <p className="mt-1 font-medium text-[var(--color-text)]">
                {subscription?.availableCredits ?? "Not set"}
              </p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-2">
        <Card>
          <CardHeader
            title="Preferences"
            description="Persisted workspace options for your account."
          />
          <form className="space-y-4" onSubmit={onSavePreferences}>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Theme</span>
              <select
                className="input-base input-select input-with-right-icon h-10"
                value={preferences.theme}
                onChange={(event) => {
                  const theme = event.target.value as PreferencesData["theme"];
                  setPreferences((prev) => ({ ...prev, theme }));
                  applyThemePreference(theme);
                }}
              >
                <option value="system">System</option>
                <option value="light">Light</option>
                <option value="dark">Dark</option>
              </select>
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Language</span>
              <select
                className="input-base input-select input-with-right-icon h-10"
                value={preferences.language}
                onChange={(event) => setPreferences((prev) => ({
                  ...prev,
                  language: event.target.value as PreferencesData["language"],
                }))}
              >
                <option value="en">English</option>
                <option value="fr">French</option>
              </select>
            </label>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">Email notifications</p>
                <p className="text-xs text-[var(--color-text-secondary)]">Receive account and ticket updates by email.</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.email_notifications}
                onChange={(event) => setPreferences((prev) => ({
                  ...prev,
                  email_notifications: event.target.checked,
                }))}
                className="h-4 w-4"
              />
            </label>

            <label className="flex items-center justify-between gap-3 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div>
                <p className="text-sm font-medium text-[var(--color-text)]">Product updates</p>
                <p className="text-xs text-[var(--color-text-secondary)]">Get product announcements and release updates.</p>
              </div>
              <input
                type="checkbox"
                checked={preferences.product_updates}
                onChange={(event) => setPreferences((prev) => ({
                  ...prev,
                  product_updates: event.target.checked,
                }))}
                className="h-4 w-4"
              />
            </label>

            {preferencesError ? <p className="text-sm text-[var(--color-error)]">{preferencesError}</p> : null}
            {preferencesFeedback ? <p className="text-sm text-[var(--color-success)]">{preferencesFeedback}</p> : null}

            <Button type="submit" disabled={savingPreferences}>
              {savingPreferences ? "Saving preferences..." : "Save preferences"}
            </Button>
          </form>
        </Card>

        <Card>
          <CardHeader
            title="Security & Account"
            description="Password reset, sign-out, and account deletion controls."
          />
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <p className="text-sm font-medium text-[var(--color-text)]">Password reset</p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Send a secure reset link to your account email.
              </p>
              <div className="mt-3">
                <Button type="button" variant="secondary" onClick={onSendPasswordReset} disabled={passwordLoading}>
                  {passwordLoading ? "Sending..." : "Send reset email"}
                </Button>
              </div>
              {passwordError ? <p className="mt-2 text-sm text-[var(--color-error)]">{passwordError}</p> : null}
              {passwordFeedback ? <p className="mt-2 text-sm text-[var(--color-success)]">{passwordFeedback}</p> : null}
            </div>

            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <p className="text-sm font-medium text-[var(--color-text)]">Sign out</p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">End this session on your current device.</p>
              <div className="mt-3">
                <LogoutButton className="inline-flex h-10 items-center justify-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-glass-strong)] px-4 text-sm font-medium text-[var(--color-text)] shadow-[var(--shadow-sm)] transition-colors hover:bg-[var(--color-subtle-violet)] disabled:cursor-not-allowed disabled:opacity-50" />
              </div>
            </div>

            <form className="rounded-xl border border-[var(--color-danger)]/40 bg-[var(--color-danger-soft)]/20 p-3" onSubmit={onDeleteAccount}>
              <p className="text-sm font-semibold text-[var(--color-text)]">Delete account</p>
              <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                Permanently remove your account, documents, conversations, usage records, and support history.
              </p>
              <label className="mt-3 block">
                <span className="mb-1 block text-xs font-medium text-[var(--color-text)]">Type DELETE to confirm</span>
                <input
                  className="input-base h-10"
                  value={deleteConfirm}
                  onChange={(event) => setDeleteConfirm(event.target.value)}
                />
              </label>
              {deleteError ? <p className="mt-2 text-sm text-[var(--color-error)]">{deleteError}</p> : null}
              <div className="mt-3">
                <Button type="submit" disabled={deleteLoading}>
                  {deleteLoading ? "Deleting account..." : "Delete account permanently"}
                </Button>
              </div>
            </form>
          </div>
        </Card>
      </div>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--color-text-secondary)]">
          <Link href="/privacy" className="hover:text-[var(--color-text)]">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-[var(--color-text)]">Terms of Service</Link>
          <Link href="/dashboard/support" className="hover:text-[var(--color-text)]">Help & Support</Link>
        </div>
      </Card>
    </section>
  );
}
