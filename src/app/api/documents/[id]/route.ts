import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";
import { toClientDocument } from "@/lib/server/document-transform";

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { id } = await context.params;

  const { data, error } = await supabase
    .from("documents")
    .select("id,user_id,filename,file_type,file_size,storage_path,processing_status,extracted_text,extracted_pages,created_at,updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Document not found." }, { status: 404 });
  }

  return NextResponse.json({ document: toClientDocument(data) });
}

export async function PATCH(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { id } = await context.params;
  const body = (await request.json()) as { fileName?: string };
  const fileName = body.fileName?.trim();

  if (!fileName || fileName.length > 255) {
    return NextResponse.json({ error: "A valid filename is required." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("documents")
    .update({ filename: fileName })
    .eq("id", id)
    .eq("user_id", user.id)
    .select("id,user_id,filename,file_type,file_size,storage_path,processing_status,extracted_text,extracted_pages,created_at,updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Unable to rename this document." }, { status: 500 });
  }

  return NextResponse.json({ document: toClientDocument(data) });
}

export async function DELETE(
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

  const { error: storageError } = await supabase.storage
    .from("documents")
    .remove([existing.storage_path]);

  if (storageError) {
    return NextResponse.json({ error: "Unable to remove document file." }, { status: 500 });
  }

  const { error } = await supabase
    .from("documents")
    .delete()
    .eq("id", id)
    .eq("user_id", user.id);

  if (error) {
    return NextResponse.json({ error: "Unable to delete document record." }, { status: 500 });
  }

  return NextResponse.json({ ok: true });
}
