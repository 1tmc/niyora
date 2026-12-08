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

  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (conversationError || !conversation) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  const { data, error } = await supabase
    .from("messages")
    .select("id,conversation_id,user_id,role,content,created_at")
    .eq("conversation_id", id)
    .order("created_at", { ascending: true });

  if (error) {
    return NextResponse.json({ error: "Unable to load messages." }, { status: 500 });
  }

  return NextResponse.json({ messages: data ?? [] });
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

  const { data: conversation, error: conversationError } = await supabase
    .from("conversations")
    .select("id")
    .eq("id", id)
    .eq("user_id", user.id)
    .single();

  if (conversationError || !conversation) {
    return NextResponse.json({ error: "Conversation not found." }, { status: 404 });
  }

  const body = (await request.json()) as {
    role?: "user" | "assistant";
    content?: string;
  };

  if (!body.content || !body.role) {
    return NextResponse.json({ error: "Role and content are required." }, { status: 400 });
  }

  if (!(["user", "assistant"] as const).includes(body.role)) {
    return NextResponse.json({ error: "Invalid role." }, { status: 400 });
  }

  const content = body.content.trim();
  if (!content || content.length > 12000) {
    return NextResponse.json({ error: "Message content is invalid." }, { status: 400 });
  }

  const { data, error } = await supabase
    .from("messages")
    .insert({
      conversation_id: id,
      user_id: user.id,
      role: body.role,
      content,
    })
    .select("id,conversation_id,user_id,role,content,created_at")
    .single();

  if (error || !data) {
    return NextResponse.json({ error: "Unable to save message." }, { status: 500 });
  }

  return NextResponse.json({ message: data });
}
