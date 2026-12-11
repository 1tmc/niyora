import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

const MAX_MESSAGE_LENGTH = 8000;
const MAX_ATTACHMENTS = 3;
const MAX_ATTACHMENT_BYTES = 5 * 1024 * 1024;
const ALLOWED_ATTACHMENT_TYPES = new Set([
  "image/jpeg",
  "image/png",
  "image/webp",
  "image/gif",
]);

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

function toStringArray(value: unknown) {
  if (!Array.isArray(value)) {
    return [] as string[];
  }

  return value
    .map((item) => (typeof item === "string" ? item.trim() : ""))
    .filter((item) => item.length > 0);
}

export async function POST(
  request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { id } = await context.params;

  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .select("id,status")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (ticketError || !ticket) {
    return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });
  }

  const formData = await request.formData();
  const message = String(formData.get("message") ?? "").trim();

  if (!message || message.length > MAX_MESSAGE_LENGTH) {
    return NextResponse.json({ error: "Reply message is required and must be under 8,000 characters." }, { status: 400 });
  }

  const attachments = formData
    .getAll("attachments")
    .filter((entry): entry is File => entry instanceof File && entry.size > 0);

  if (attachments.length > MAX_ATTACHMENTS) {
    return NextResponse.json({ error: "You can upload up to 3 attachments." }, { status: 400 });
  }

  for (const attachment of attachments) {
    if (attachment.size > MAX_ATTACHMENT_BYTES) {
      return NextResponse.json({ error: "Each attachment must be 5 MB or smaller." }, { status: 400 });
    }

    if (!ALLOWED_ATTACHMENT_TYPES.has(attachment.type)) {
      return NextResponse.json({ error: "Attachments must be image files (JPG, PNG, WEBP, GIF)." }, { status: 400 });
    }
  }

  const replyId = crypto.randomUUID();
  const attachmentPaths: string[] = [];

  for (const attachment of attachments) {
    const path = `${user.id}/${id}/replies/${crypto.randomUUID()}-${sanitizeFilename(attachment.name)}`;
    const { error: uploadError } = await supabase.storage
      .from("support-attachments")
      .upload(path, attachment, {
        upsert: false,
        contentType: attachment.type || undefined,
      });

    if (uploadError) {
      if (attachmentPaths.length > 0) {
        await supabase.storage.from("support-attachments").remove(attachmentPaths);
      }

      return NextResponse.json({ error: "Unable to upload reply attachments." }, { status: 500 });
    }

    attachmentPaths.push(path);
  }

  const { data, error } = await supabase
    .from("support_ticket_replies")
    .insert({
      id: replyId,
      ticket_id: id,
      user_id: user.id,
      message,
      attachment_paths: attachmentPaths,
    })
    .select("id,ticket_id,user_id,message,attachment_paths,created_at")
    .single();

  if (error || !data) {
    if (attachmentPaths.length > 0) {
      await supabase.storage.from("support-attachments").remove(attachmentPaths);
    }

    return NextResponse.json({ error: "Unable to send ticket reply." }, { status: 500 });
  }

  if (ticket.status === "resolved" || ticket.status === "closed") {
    await supabase
      .from("support_tickets")
      .update({ status: "open" })
      .eq("id", id)
      .eq("user_id", user.id);
  } else if (ticket.status === "in_progress") {
    await supabase
      .from("support_tickets")
      .update({ status: "awaiting_response" })
      .eq("id", id)
      .eq("user_id", user.id);
  }

  const signedAttachments = await Promise.all(
    toStringArray(data.attachment_paths).map(async (path) => {
      const { data: signed, error: signedError } = await supabase.storage
        .from("support-attachments")
        .createSignedUrl(path, 60 * 10);

      return {
        path,
        signedUrl: signedError || !signed?.signedUrl ? null : signed.signedUrl,
        fileName: path.split("/").at(-1) ?? path,
      };
    }),
  );

  return NextResponse.json({
    reply: {
      ...data,
      attachments: signedAttachments,
    },
  });
}
