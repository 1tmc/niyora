import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

type ThemePreference = "system" | "light" | "dark";
type LanguagePreference = "en" | "fr";

const DEFAULT_PREFERENCES = {
  theme: "system" as ThemePreference,
  language: "en" as LanguagePreference,
  email_notifications: true,
  product_updates: true,
};

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { data, error } = await supabase
    .from("user_preferences")
    .select("user_id,theme,language,email_notifications,product_updates,created_at,updated_at")
    .eq("user_id", user.id)
    .maybeSingle();

  if (error) {
    return NextResponse.json({ error: "Unable to load preferences." }, { status: 500 });
  }

  return NextResponse.json({
    preferences: data ?? {
      user_id: user.id,
      ...DEFAULT_PREFERENCES,
      created_at: null,
      updated_at: null,
    },
  });
}

export async function PATCH(request: Request) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const body = (await request.json()) as {
    theme?: ThemePreference;
    language?: LanguagePreference;
    emailNotifications?: boolean;
    productUpdates?: boolean;
  };

  const theme = body.theme;
  const language = body.language;
  const emailNotifications = body.emailNotifications;
  const productUpdates = body.productUpdates;

  if (theme && !(["system", "light", "dark"] as const).includes(theme)) {
    return NextResponse.json({ error: "Invalid theme value." }, { status: 400 });
  }

  if (language && !(["en", "fr"] as const).includes(language)) {
    return NextResponse.json({ error: "Invalid language value." }, { status: 400 });
  }

  if (emailNotifications !== undefined && typeof emailNotifications !== "boolean") {
    return NextResponse.json({ error: "Invalid email notifications value." }, { status: 400 });
  }

  if (productUpdates !== undefined && typeof productUpdates !== "boolean") {
    return NextResponse.json({ error: "Invalid product updates value." }, { status: 400 });
  }

  const payload = {
    user_id: user.id,
    theme: theme ?? DEFAULT_PREFERENCES.theme,
    language: language ?? DEFAULT_PREFERENCES.language,
    email_notifications: emailNotifications ?? DEFAULT_PREFERENCES.email_notifications,
    product_updates: productUpdates ?? DEFAULT_PREFERENCES.product_updates,
  };

  const { data, error } = await supabase
    .from("user_preferences")
    .upsert(payload, { onConflict: "user_id" })
    .select("user_id,theme,language,email_notifications,product_updates,created_at,updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Unable to save preferences." }, { status: 500 });
  }

  return NextResponse.json({ preferences: data });
}
