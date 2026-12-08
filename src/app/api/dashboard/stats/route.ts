import { NextResponse } from "next/server";
import { requireUser } from "@/lib/server/auth";

export async function GET() {
  const { supabase, user, errorResponse } = await requireUser();
  if (errorResponse || !user) {
    return errorResponse;
  }

  const [documentsRes, conversationsRes, usageRes] = await Promise.all([
    supabase
      .from("documents")
      .select("id,processing_status", { count: "exact" })
      .eq("user_id", user.id),
    supabase
      .from("conversations")
      .select("id", { count: "exact" })
      .eq("user_id", user.id),
    supabase
      .from("usage_records")
      .select("credits_consumed")
      .eq("user_id", user.id),
  ]);

  if (documentsRes.error || conversationsRes.error || usageRes.error) {
    return NextResponse.json({ error: "Unable to load dashboard stats." }, { status: 500 });
  }

  const documents = documentsRes.data ?? [];
  const processed = documents.filter((doc) => doc.processing_status === "ready").length;
  const totalUsage = (usageRes.data ?? []).reduce(
    (sum, record) => sum + Number(record.credits_consumed ?? 0),
    0,
  );

  return NextResponse.json({
    totalDocuments: documentsRes.count ?? 0,
    processedDocuments: processed,
    aiConversations: conversationsRes.count ?? 0,
    usageCredits: totalUsage,
  });
}
