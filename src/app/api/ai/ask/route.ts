import { NextResponse } from "next/server";
import { AiProviderError, askFromDocument } from "@/lib/server/ai-service";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/auth";
import { getOwnedDocument } from "@/lib/server/document-access";

const MAX_QUESTION_CHARS = 1000;

export async function POST(request: Request) {
  try {
    const { supabase, user, errorResponse } = await requireUser();
    if (errorResponse || !user) {
      return errorResponse;
    }

    const rate = enforceRateLimit(`ask:${user.id}`, {
      limit: 30,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many AI question requests. Please wait and try again." },
        { status: 429 },
      );
    }

    const body = (await request.json()) as {
      question?: string;
      documentId?: string;
      history?: Array<{ role: "user" | "assistant"; content: string }>;
    };

    const question = body.question?.trim();
    const documentId = body.documentId?.trim();

    if (!question) {
      return NextResponse.json({ error: "Question is required." }, { status: 400 });
    }

    if (question.length > MAX_QUESTION_CHARS) {
      return NextResponse.json(
        { error: "Question is too long. Maximum 1,000 characters." },
        { status: 400 },
      );
    }

    if (!documentId) {
      return NextResponse.json({ error: "Document is required." }, { status: 400 });
    }

    const document = await getOwnedDocument({ userId: user.id, documentId });
    if (!document || !document.extracted_text) {
      return NextResponse.json({ error: "Document text is unavailable." }, { status: 404 });
    }

    const result = await askFromDocument({
      question,
      documentContent: document.extracted_text,
      pages: (document.extracted_pages as Array<{ pageNumber: number; text: string }> | null) ?? undefined,
      history: body.history,
    });

    await supabase.from("usage_records").insert({
      user_id: user.id,
      operation_type: "ai_questions",
      credits_consumed: 1,
      related_document_id: document.id,
    });

    return NextResponse.json(result);
  } catch (error) {
    if (error instanceof AiProviderError) {
      return NextResponse.json(
        {
          error: error.message,
          code: error.details.code,
        },
        { status: error.details.status },
      );
    }

    const message = error instanceof Error ? error.message : "Unable to answer this question.";
    return NextResponse.json({ error: message }, { status: 500 });
  }
}
