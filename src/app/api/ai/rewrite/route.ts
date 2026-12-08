import { NextResponse } from "next/server";
import { rewriteDocument } from "@/lib/server/ai-service";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/auth";
import { getOwnedDocument } from "@/lib/server/document-access";

export async function POST(request: Request) {
  try {
    const { supabase, user, errorResponse } = await requireUser();
    if (errorResponse || !user) {
      return errorResponse;
    }

    const rate = enforceRateLimit(`rewrite:${user.id}`, {
      limit: 18,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many rewrite requests. Please wait and try again." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as {
      documentId?: string;
      rewriteInstruction?: string;
    };

    const documentId = body.documentId?.trim();
    const rewriteInstruction = body.rewriteInstruction?.trim();

    if (!documentId) {
      return NextResponse.json({ error: "Document is required." }, { status: 400 });
    }

    if (!rewriteInstruction) {
      return NextResponse.json({ error: "Rewrite instruction is required." }, { status: 400 });
    }

    const document = await getOwnedDocument({ userId: user.id, documentId });
    if (!document || !document.extracted_text) {
      return NextResponse.json({ error: "Document text is unavailable." }, { status: 404 });
    }

    const result = await rewriteDocument({
      documentContent: document.extracted_text,
      rewriteInstruction,
    });

    await supabase.from("usage_records").insert({
      user_id: user.id,
      operation_type: "rewriting",
      credits_consumed: 1,
      related_document_id: document.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    const message = error instanceof Error ? error.message : "Unable to rewrite content.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
