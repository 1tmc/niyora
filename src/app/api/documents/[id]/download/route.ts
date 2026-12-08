import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { id } = await context.params;
  const { data: existing, error: existingError } = await supabase
    .from("documents")
    .select("id,storage_path")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (existingError || !existing) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  const { data, error } = await supabase.storage
    .from("documents")
    .createSignedUrl(existing.storage_path, 60 * 5);

  if (error || !data?.signedUrl) {
    return NextResponse.json({ error: "Unable to generate secure file URL." }, { status: 500 });
  }

  return NextResponse.json({ signedUrl: data.signedUrl });
}
