import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

export async function DELETE(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { id } = await context.params;

  const { error } = await supabase
    .from("conversations")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: "Unable to delete conversation." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
