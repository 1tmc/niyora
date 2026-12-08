import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { toClientDocument } from "@/lib/server/document-transform";

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { data, error } = await supabase
    .from("documents")
    .select("id,user_id,filename,file_type,file_size,storage_path,processing_status,extracted_text,extracted_pages,created_at,updated_at")
    .eq("user_id", user.id)
    .order("created_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Unable to load documents." }, { status: 500 });
  }

  return NextResponse.json({ documents: (data ?? []).map(toClientDocument) });
}
