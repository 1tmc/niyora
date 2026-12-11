import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

function toStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [] as string[];
  }

  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
}

export async function POST(request: Request) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const body = (await request.json()) as { confirmation?: string };
  if (body.confirmation !== "DELETE") {
    return NextResponse.json({ error: "Invalid deletion confirmation." }, { status: 400 });
  }

  const { data: documents, error: documentsError } = await supabase
    .from("documents")
    .select("storage_path")
    .eq("user_id", user.id);

  if (documentsError) {
    return NextResponse.json({ error: "Unable to prepare account deletion." }, { status: 500 });
  }

  const documentPaths = (documents ?? [])
    .map((document) => document.storage_path)
    .filter((path): path is string => typeof path === "string" && path.length > 0);

  const { data: tickets, error: ticketsError } = await supabase
    .from("support_tickets")
    .select("attachment_paths")
    .eq("user_id", user.id);

  if (ticketsError) {
    return NextResponse.json({ error: "Unable to prepare support cleanup." }, { status: 500 });
  }

  const { data: replies, error: repliesError } = await supabase
    .from("support_ticket_replies")
    .select("attachment_paths")
    .eq("user_id", user.id);

  if (repliesError) {
    return NextResponse.json({ error: "Unable to prepare support cleanup." }, { status: 500 });
  }

  const supportAttachmentPaths = [
    ...(tickets ?? []).flatMap((ticket) => toStringArray(ticket.attachment_paths)),
    ...(replies ?? []).flatMap((reply) => toStringArray(reply.attachment_paths)),
  ];

  if (documentPaths.length > 0) {
    const { error: removeDocumentsError } = await supabase.storage
      .from("documents")
      .remove(documentPaths);

    if (removeDocumentsError) {
      return NextResponse.json({ error: "Unable to remove stored documents." }, { status: 500 });
    }
  }

  if (supportAttachmentPaths.length > 0) {
    const { error: removeSupportError } = await supabase.storage
      .from("support-attachments")
      .remove(supportAttachmentPaths);

    if (removeSupportError) {
      return NextResponse.json({ error: "Unable to remove support attachments." }, { status: 500 });
    }
  }

  const deletes = [
    supabase.from("support_ticket_replies").delete().eq("user_id", user.id),
    supabase.from("support_tickets").delete().eq("user_id", user.id),
    supabase.from("usage_records").delete().eq("user_id", user.id),
    supabase.from("messages").delete().eq("user_id", user.id),
    supabase.from("conversations").delete().eq("user_id", user.id),
    supabase.from("documents").delete().eq("user_id", user.id),
    supabase.from("user_preferences").delete().eq("user_id", user.id),
    supabase.from("profiles").delete().eq("id", user.id),
  ];

  const results = await Promise.all(deletes);
  const failure = results.find((result) => result.error);
  if (failure?.error) {
    return NextResponse.json({ error: "Unable to delete account data." }, { status: 500 });
  }

  await supabase.auth.signOut();

  return NextResponse.json({ ok: true });
}
