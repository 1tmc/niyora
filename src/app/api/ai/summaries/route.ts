import { NextResponse } from "next/server";
import { summarizeDocument } from "@/lib/server/ai-service";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/auth";
import { getOwnedDocument } from "@/lib/server/document-access";

export async function POST(request: Request) {
  try {
    const { supabase, user, errorResponse } = await requireUser();
    if (errorResponse || !user) {
      return errorResponse;
    }

    const rate = enforceRateLimit(`summaries:${user.id}`, {
      limit: 18,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many summary requests. Please wait and try again." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as {
      mode?: "standard" | "short";
      documentId?: string;
    };

    const mode = body.mode === "short" ? "short" : "standard";
    const documentId = body.documentId?.trim();

    if (!documentId) {
      return NextResponse.json({ error: "Document is required." }, { status: 400 });
    }

    const document = await getOwnedDocument({ userId: user.id, documentId });
    if (!document || !document.extracted_text) {
      return NextResponse.json({ error: "Document text is unavailable." }, { status: 404 });
    }

    const result = await summarizeDocument({
      documentContent: document.extracted_text,
      pages: (document.extracted_pages as Array<{ pageNumber: number; text: string }> | null) ?? undefined,
      mode,
    });

    await supabase.from("usage_records").insert([
      {
        user_id: user.id,
        operation_type: "ai_summaries",
        credits_consumed: 1,
        related_document_id: document.id,
      },
      {
        user_id: user.id,
        operation_type: "information_extraction",
        credits_consumed: 1,
        related_document_id: document.id,
      },
    ]);

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to generate summary.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
