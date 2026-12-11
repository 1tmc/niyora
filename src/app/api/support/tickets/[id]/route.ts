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

function toStatusLabel(value: string) {
  return value.replace(/_/g, " ");
}

async function buildSignedAttachments(
  paths: string[],
  createSignedUrl: (path: string) => Promise<{ data?: { signedUrl?: string } | null; error?: unknown | null }>,
) {
  const items = await Promise.all(
    paths.map(async (path) => {
      const { data, error } = await createSignedUrl(path);
      if (error || !data?.signedUrl) {
        return {
          path,
          signedUrl: null,
          fileName: path.split("/").at(-1) ?? path,
        };
      }

      return {
        path,
        signedUrl: data.signedUrl,
        fileName: path.split("/").at(-1) ?? path,
      };
    }),
  );

  return items;
}

export async function GET(
  _request: Request,
  context: { params: Promise<{ id: string }> },
) {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const { id } = await context.params;

  const { data: ticket, error: ticketError } = await supabase
    .from("support_tickets")
    .select("id,user_id,reference,category,priority,status,subject,description,attachment_paths,created_at,updated_at")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (ticketError || !ticket) {
    return NextResponse.json({ error: "Support ticket not found." }, { status: 404 });
  }

  const { data: replies, error: repliesError } = await supabase
    .from("support_ticket_replies")
    .select("id,ticket_id,user_id,message,attachment_paths,created_at")
    .eq("ticket_id", id)
    .eq("user_id", user.id)
    .order("created_at", { ascending: true });

  if (repliesError) {
    return NextResponse.json({ error: "Unable to load ticket replies." }, { status: 500 });
  }

  const createSignedUrl = (path: string) =>
    supabase.storage.from("support-attachments").createSignedUrl(path, 60 * 10);

  const ticketAttachments = await buildSignedAttachments(
    toStringArray(ticket.attachment_paths),
    createSignedUrl,
  );

  const replyItems = await Promise.all(
    (replies ?? []).map(async (reply) => ({
      ...reply,
      attachments: await buildSignedAttachments(
        toStringArray(reply.attachment_paths),
        createSignedUrl,
      ),
    })),
  );

  return NextResponse.json({
    ticket: {
      ...ticket,
      statusLabel: toStatusLabel(ticket.status),
      attachments: ticketAttachments,
    },
    replies: replyItems,
  });
}
