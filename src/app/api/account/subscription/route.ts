import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

function getNumberCandidate(value: unknown): number | null {
  if (typeof value === "number" && Number.isFinite(value)) {
    return value;
  }
  if (typeof value === "string" && value.trim().length > 0) {
    const parsed = Number(value);
    if (Number.isFinite(parsed)) {
      return parsed;
    }
  }
  return null;
}

function getStringCandidate(value: unknown): string | null {
  if (typeof value !== "string") {
    return null;
  }

  const trimmed = value.trim();
  return trimmed.length > 0 ? trimmed : null;
}

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { data: usageRows, error } = await supabase
    .from("usage_records")
    .select("credits_consumed")
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: "Unable to load usage information." }, { status: 500 });
  }

  const usageCredits = (usageRows ?? []).reduce(
    (sum, record) => sum + Number(record.credits_consumed ?? 0),
    0,
  );

  const appMeta = user.app_metadata as Record<string, unknown> | undefined;
  const userMeta = user.user_metadata as Record<string, unknown> | undefined;

  const plan =
    getStringCandidate(appMeta?.plan) ??
    getStringCandidate(userMeta?.plan) ??
    null;

  const availableCredits =
    getNumberCandidate(appMeta?.available_credits) ??
    getNumberCandidate(userMeta?.available_credits) ??
    null;

  return NextResponse.json({
    subscription: {
      plan,
      availableCredits,
      usageCredits,
    },
  });
}
