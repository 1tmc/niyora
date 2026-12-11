import { NextResponse } from "next/server";
import {
  extractDocumentContent,
  validateIncomingFile,
} from "@/lib/server/document-processing";
import { enforceRateLimit } from "@/lib/server/rate-limit";
import { requireUser } from "@/lib/server/auth";
import { toClientDocument } from "@/lib/server/document-transform";

function sanitizeFilename(name: string) {
  return name.replace(/[^a-zA-Z0-9._-]/g, "_");
}

export async function POST(request: Request) {
  let stage = "init";
  let fileMeta: { name: string; size: number; type: string } | null = null;

  try {
    stage = "require_user";
    const { supabase, user, errorResponse } = await requireUser();
    if (errorResponse || !user) {
      return errorResponse;
    }

    stage = "rate_limit";
    const rate = enforceRateLimit(`ingest:${user.id}`, {
      limit: 12,
      windowMs: 60_000,
    });

    if (!rate.allowed) {
      return NextResponse.json(
        { error: "Too many upload attempts. Please wait a minute and try again." },
        { status: 429 },
      );
    }

    stage = "read_form_data";
    const formData = await request.formData();
    const file = formData.get("file");
    if (!(file instanceof File)) {
      return NextResponse.json({ error: "No file was provided." }, { status: 400 });
    }
    fileMeta = { name: file.name, size: file.size, type: file.type || "unknown" };

    stage = "validate_file";
    const validationError = validateIncomingFile(file);
    if (validationError) {
      return NextResponse.json({ error: validationError }, { status: 400 });
    }

    stage = "extract_content";
    const extracted = await extractDocumentContent(file);
    const type = file.name.toLowerCase().endsWith(".txt") ? "TXT" : "PDF";
    const storagePath = `${user.id}/${crypto.randomUUID()}-${sanitizeFilename(file.name)}`;

    stage = "upload_storage";
    const { error: uploadError } = await supabase.storage
      .from("documents")
      .upload(storagePath, file, {
        upsert: false,
        contentType: file.type || undefined,
      });

    if (uploadError) {
      return NextResponse.json({ error: "Unable to upload file to storage." }, { status: 500 });
    }

    stage = "insert_document";
    const { data: inserted, error: insertError } = await supabase
      .from("documents")
      .insert({
        user_id: user.id,
        filename: file.name,
        file_type: type,
        file_size: file.size,
        storage_path: storagePath,
        processing_status: "ready",
        extracted_text: extracted.text,
        extracted_pages: extracted.pages,
      })
      .select("id,user_id,filename,file_type,file_size,storage_path,processing_status,extracted_text,extracted_pages,created_at,updated_at")
      .single();

    if (insertError || !inserted) {
      await supabase.storage.from("documents").remove([storagePath]);
      return NextResponse.json({ error: "Unable to save document record." }, { status: 500 });
    }

    stage = "insert_usage_record";
    await supabase.from("usage_records").insert({
      user_id: user.id,
      operation_type: "document_uploads",
      credits_consumed: 1,
      related_document_id: inserted.id,
    });

    return NextResponse.json({ document: toClientDocument(inserted) });
  } catch (error) {
    if (process.env.NODE_ENV !== "production") {
      const err = error instanceof Error ? error : new Error(String(error));
      console.error("[documents/ingest] failed", {
        stage,
        fileMeta,
        errorName: err.name,
        errorMessage: err.message,
        errorStack: err.stack,
      });
    }

    const message = error instanceof Error ? error.message : "Unable to process this document.";

    return NextResponse.json(
      {
        error: message,
      },
      {
        status: 500,
      },
    );
  }
}
