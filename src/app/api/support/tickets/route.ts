import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

const MAX_SUBJECT_LENGTH = 180;
const MAX_DESCRIPTION_LENGTH = 8000;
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

function generateTicketReference() {
  const timePart = Date.now().toString(36).toUpperCase();
  const randomPart = Math.random().toString(36).slice(2, 8).toUpperCase();
  return `NYR-${timePart}-${randomPart}`;
}

function toStatusLabel(value: string) {
  return value.replace(/_/g, " ");
}

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .select("id,reference,category,priority,status,subject,description,created_at,updated_at")
    .eq("user_id", user.id)
    .order("updated_at", { ascending: false });

  if (error) {
    return NextResponse.json({ error: "Unable to load support tickets." }, { status: 500 });
  }

  return NextResponse.json({
    tickets: (data ?? []).map((ticket) => ({
      ...ticket,
      statusLabel: toStatusLabel(ticket.status),
    })),
  });
}

export async function POST(request: Request) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const formData = await request.formData();
  const subject = String(formData.get("subject") ?? "").trim();
  const category = String(formData.get("category") ?? "").trim();
  const priority = String(formData.get("priority") ?? "").trim();
  const description = String(formData.get("description") ?? "").trim();

  if (!subject || subject.length > MAX_SUBJECT_LENGTH) {
    return NextResponse.json({ error: "Subject is required and must be under 180 characters." }, { status: 400 });
  }

  if (!description || description.length > MAX_DESCRIPTION_LENGTH) {
    return NextResponse.json({ error: "Detailed message is required and must be under 8,000 characters." }, { status: 400 });
  }

  if (!(["technical", "account", "billing", "document_processing", "ai_functionality", "other"] as const).includes(category as never)) {
    return NextResponse.json({ error: "Invalid support category." }, { status: 400 });
  }

  if (!(["low", "normal", "high"] as const).includes(priority as never)) {
    return NextResponse.json({ error: "Invalid support priority." }, { status: 400 });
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

  const ticketId = crypto.randomUUID();
  const reference = generateTicketReference();
  const attachmentPaths: string[] = [];

  for (const attachment of attachments) {
    const path = `${user.id}/${ticketId}/${crypto.randomUUID()}-${sanitizeFilename(attachment.name)}`;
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

      return NextResponse.json({ error: "Unable to upload support attachments." }, { status: 500 });
    }

    attachmentPaths.push(path);
  }

  const { data, error } = await supabase
    .from("support_tickets")
    .insert({
      id: ticketId,
      user_id: user.id,
      reference,
      category,
      priority,
      status: "open",
      subject,
      description,
      attachment_paths: attachmentPaths,
    })
    .select("id,reference,category,priority,status,subject,description,attachment_paths,created_at,updated_at")
    .single();

  if (error || !data) {
    if (attachmentPaths.length > 0) {
      await supabase.storage.from("support-attachments").remove(attachmentPaths);
    }

    return NextResponse.json({ error: "Unable to create support ticket." }, { status: 500 });
  }

  return NextResponse.json({
    ticket: {
      ...data,
      statusLabel: toStatusLabel(data.status),
    },
  });
}
