import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { data, error } = await supabase
    .from("conversations")
    .select("id,user_id,document_id,title,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Unable to load conversations." }, { status: 500 });
  }

  return NextResponse.json({ conversations: data ?? [] });
}

export async function POST(request: Request) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const body = (await request.json()) as {
    title?: string;
    documentId?: string | null;
  };

  const title = body.title?.trim() || "New conversation";
  const documentId = body.documentId?.trim() || null;

  if (documentId) {
    const { data: document, error: documentError } = await supabase
      .from("documents")
      .select("id")
      .eq("id", documentId)
      .eq("user_id", user.id)
      .single();

    if (documentError || !document) {
      return NextResponse.json({ error: "Document not found." }, { status: 404 });
    }
  }

  const { data, error } = await supabase
    .from("conversations")
    .insert({
      user_id: user.id,
      document_id: documentId,
      title: title.slice(0, 120),
    })
    .select("id,user_id,document_id,title,created_at,updated_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Unable to create conversation." }, { status: 500 });
  }

  return NextResponse.json({ conversation: data });
}
