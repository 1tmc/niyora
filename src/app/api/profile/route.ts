import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { data, error } = await supabase
    .from("profiles")
    .select("id,full_name,email,avatar_url,created_at,updated_at")
    .eq("id", user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Unable to load profile." }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}

export async function PATCH(request: Request) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const body = (await request.json()) as {
    fullName?: string;
    avatarUrl?: string | null;
  };

  const fullName = body.fullName?.trim() || null;
  const avatarUrl = body.avatarUrl?.trim() || null;

  const { data, error } = await supabase
    .from("profiles")
    .update({
      full_name: fullName,
      avatar_url: avatarUrl,
      email: user.email ?? null,
    })
    .eq("id", user.id)
    .select("id,full_name,email,avatar_url,created_at,updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Unable to update profile." }, { status: 500 });
  }

  return NextResponse.json({ profile: data });
}
