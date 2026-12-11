"use client";

import { useEffect, useMemo, useRef, useState } from "react";
import {
  AlertCircle,
  Eye,
  FileText,
  LoaderCircle,
  RefreshCw,
  Trash2,
  UploadCloud,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { useToast } from "@/components/ui/toast-provider";
import { cn } from "@/lib/cn";

type ProcessingState = "idle" | "processing" | "ready";
type PreviewType = "pdf" | "txt" | null;

const MAX_FILE_SIZE_BYTES = 20 * 1024 * 1024;
const ALLOWED_EXTENSIONS = ["pdf", "txt"];

function formatBytes(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

function getFileExtension(fileName: string) {
  const segments = fileName.toLowerCase().split(".");
  return segments.length > 1 ? segments.at(-1) ?? "" : "";
}

function validateFile(file: File) {
  const extension = getFileExtension(file.name);

  if (!ALLOWED_EXTENSIONS.includes(extension)) {
    return "Unsupported format. Please upload a PDF or TXT file.";
  }

  if (file.size > MAX_FILE_SIZE_BYTES) {
    return "File is too large. Maximum allowed size is 20 MB.";
  }

  return null;
}

function toUploadErrorMessage(message: string) {
  const lower = message.toLowerCase();

  if (lower.includes("too many upload attempts")) {
    return "Too many upload attempts. Please wait a minute and try again.";
  }

  if (lower.includes("unsupported") || lower.includes("pdf") || lower.includes("txt")) {
    return "Only PDF or TXT files are supported right now.";
  }

  if (lower.includes("too large") || lower.includes("20 mb")) {
    return "This file is too large. Please upload a file under 20 MB.";
  }

  return "We could not upload your document right now. Please try again.";
}

export function UploadPage() {
  const inputRef = useRef<HTMLInputElement | null>(null);
  const timerRef = useRef<number | null>(null);
  const toast = useToast();

  const [selectedFile, setSelectedFile] = useState<File | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);
  const [dragging, setDragging] = useState(false);
  const [previewType, setPreviewType] = useState<PreviewType>(null);
  const [previewUrl, setPreviewUrl] = useState<string | null>(null);
  const [textPreview, setTextPreview] = useState("");
  const [showPreview, setShowPreview] = useState(false);
  const [processingState, setProcessingState] = useState<ProcessingState>("idle");
  const [uploadMessage, setUploadMessage] = useState<string | null>(null);

  const hasValidFile = Boolean(selectedFile) && !errorMessage;
  const extension = selectedFile ? getFileExtension(selectedFile.name).toUpperCase() : "";

  const guidanceText = useMemo(() => {
    if (processingState === "processing") {
      return "Extracting readable content from your document for AI analysis.";
    }

    if (processingState === "ready") {
      return "Document is ready for Ask AI, summaries, simplification and extraction.";
    }

    return "Upload one document at a time. Supported formats: PDF and TXT. Max size: 20 MB.";
  }, [processingState]);

  useEffect(() => {
    return () => {
      if (previewUrl) {
        URL.revokeObjectURL(previewUrl);
      }

      if (timerRef.current) {
        window.clearTimeout(timerRef.current);
      }
    };
  }, [previewUrl]);

  const clearSelectedFile = () => {
    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    if (inputRef.current) {
      inputRef.current.value = "";
    }

    if (timerRef.current) {
      window.clearTimeout(timerRef.current);
      timerRef.current = null;
    }

    setSelectedFile(null);
    setErrorMessage(null);
    setPreviewType(null);
    setTextPreview("");
    setShowPreview(false);
    setProcessingState("idle");
    setUploadMessage(null);
  };

  const applyFile = async (file: File) => {
    const validationError = validateFile(file);

    if (validationError) {
      clearSelectedFile();
      setErrorMessage(validationError);
      toast.error("Upload error", validationError);
      return;
    }

    if (previewUrl) {
      URL.revokeObjectURL(previewUrl);
      setPreviewUrl(null);
    }

    setSelectedFile(file);
    setErrorMessage(null);
    setProcessingState("idle");
    setShowPreview(false);
    setUploadMessage(null);

    const fileExtension = getFileExtension(file.name);

    if (fileExtension === "pdf") {
      setPreviewType("pdf");
      setPreviewUrl(URL.createObjectURL(file));
      setTextPreview("");
      return;
    }

    setPreviewType("txt");
    const fileContent = await file.text();
    setTextPreview(fileContent.slice(0, 12000));
  };

  const onFileSelect = async (files: FileList | null) => {
    if (!files || files.length === 0) {
      return;
    }

    await applyFile(files[0]);
  };

  const onDrop = async (event: React.DragEvent<HTMLDivElement>) => {
    event.preventDefault();
    event.stopPropagation();
    setDragging(false);
    await onFileSelect(event.dataTransfer.files);
  };

  const onContinue = async () => {
    if (!hasValidFile || processingState === "processing") {
      return;
    }

    if (!selectedFile) {
      return;
    }

    setProcessingState("processing");
    setErrorMessage(null);
    setUploadMessage(null);

    try {
      const formData = new FormData();
      formData.append("file", selectedFile);

      const response = await fetch("/api/documents/ingest", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as {
        error?: string;
        document?: {
          id: string;
          fileName: string;
          type: "PDF" | "TXT";
          size: string;
          sizeBytes?: number;
          addedLabel: string;
          addedAt: number;
          status: "Ready" | "Processing" | "Failed";
          previewContent: string;
          content: string;
          pages?: Array<{ pageNumber: number; text: string }>;
          hasLocalFile: boolean;
        };
      };

      if (!response.ok || !payload.document) {
        throw new Error(payload.error || "Unable to process this document.");
      }

      setUploadMessage("Document uploaded and processed. You can now use Ask AI and AI Summaries from your library.");
      setProcessingState("ready");
      toast.success(
        "Document uploaded",
        "Your document is ready for Ask AI, Summaries, Simplify, and Extract.",
      );
    } catch (uploadError) {
      setProcessingState("idle");
      const rawMessage =
        uploadError instanceof Error ? uploadError.message : "Unable to process this document.";
      const message = toUploadErrorMessage(rawMessage);
      setErrorMessage(
        message,
      );
      toast.error("Upload failed", message);
    }
  };

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">
          Upload a document
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
          Upload a document and let Niyora AI help you understand it.
        </p>
      </section>

      <section className="grid gap-5 lg:grid-cols-[minmax(0,1.15fr)_minmax(0,0.85fr)]">
        <Card className="p-5 sm:p-6">
          <div
            role="button"
            tabIndex={0}
            onDrop={onDrop}
            onDragOver={(event) => {
              event.preventDefault();
              setDragging(true);
            }}
            onDragLeave={(event) => {
              event.preventDefault();
              setDragging(false);
            }}
            onKeyDown={(event) => {
              if ((event.key === "Enter" || event.key === " ") && inputRef.current) {
                event.preventDefault();
                inputRef.current.click();
              }
            }}
            onClick={() => inputRef.current?.click()}
            className={cn(
              "group rounded-2xl border-2 border-dashed bg-[var(--color-surface-soft)] px-5 py-10 text-center transition-colors",
              dragging
                ? "border-[var(--color-primary)] bg-[var(--color-subtle-violet)]"
                : "border-[var(--color-border-strong)] hover:border-[var(--color-primary)] hover:bg-[var(--color-subtle-violet)]",
              errorMessage ? "border-[var(--color-error)] bg-[var(--color-subtle-violet)]" : "",
              hasValidFile ? "border-[var(--color-primary)]" : "",
            )}
            aria-label="Drag and drop a document or browse files"
          >
            <UploadCloud
              className={cn(
                "mx-auto h-10 w-10",
                dragging || hasValidFile ? "text-[var(--color-primary)]" : "text-[var(--color-muted)]",
              )}
              aria-hidden="true"
            />
            <p className="mt-4 font-display text-xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">
              Drag and drop your document
            </p>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">or choose a file from your device</p>

            <div className="mt-5">
              <Button
                type="button"
                variant="secondary"
                onClick={(event) => {
                  event.stopPropagation();
                  inputRef.current?.click();
                }}
              >
                Browse files
              </Button>
            </div>

            <input
              ref={inputRef}
              type="file"
              accept=".pdf,.txt,application/pdf,text/plain"
              className="sr-only"
              onChange={(event) => {
                void onFileSelect(event.target.files);
              }}
            />

            <div className="mt-5 text-xs text-[var(--color-muted)]">
              PDF or TXT · Up to 20 MB · One document at a time
            </div>
          </div>

          {errorMessage ? (
            <div
              role="alert"
              className="mt-4 rounded-xl border border-[var(--color-error)] bg-[var(--color-subtle-violet)] p-3 text-sm text-[var(--color-error)]"
            >
              <div className="flex items-start gap-2">
                <AlertCircle className="mt-0.5 h-4 w-4" aria-hidden="true" />
                <p>{errorMessage}</p>
              </div>
            </div>
          ) : null}

          <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-4 py-3 text-sm text-[var(--color-text-secondary)]">
            {guidanceText}
          </div>

          {selectedFile ? (
            <article className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-4">
              <div className="flex flex-wrap items-start justify-between gap-3">
                <div className="flex min-w-0 items-start gap-3">
                  <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-subtle-violet)] text-[var(--color-primary)]">
                    <FileText className="h-5 w-5" aria-hidden="true" />
                  </div>
                  <div className="min-w-0">
                    <p className="truncate text-sm font-semibold text-[var(--color-text)]">{selectedFile.name}</p>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {formatBytes(selectedFile.size)} · {extension}
                    </p>
                  </div>
                </div>

                <Badge variant="neutral">Selected</Badge>
              </div>

              <div className="mt-4 flex flex-wrap gap-2">
                <Button
                  type="button"
                  variant="secondary"
                  size="sm"
                  onClick={() => setShowPreview((prev) => !prev)}
                >
                  <Eye className="h-4 w-4" />
                  {showPreview ? "Hide preview" : "Preview"}
                </Button>
                <Button type="button" variant="ghost" size="sm" onClick={clearSelectedFile}>
                  <Trash2 className="h-4 w-4" />
                  Remove
                </Button>
                <Button
                  type="button"
                  variant="ghost"
                  size="sm"
                  onClick={() => inputRef.current?.click()}
                >
                  <RefreshCw className="h-4 w-4" />
                  Select another
                </Button>
              </div>
            </article>
          ) : null}

          <div className="mt-5">
            <Button
              type="button"
              size="lg"
              className="w-full sm:w-auto"
              disabled={!hasValidFile || processingState === "processing"}
              onClick={onContinue}
            >
              {processingState === "processing" ? (
                <>
                  <LoaderCircle className="h-4 w-4 animate-spin" />
                  Processing document...
                </>
              ) : (
                "Continue with document"
              )}
            </Button>
          </div>

          {processingState === "ready" ? (
            <div className="mt-4 rounded-xl border border-[var(--color-success)] bg-[var(--color-surface-soft)] p-4 text-sm text-[var(--color-success)]">
              <p className="font-medium">Document ready</p>
              <p className="mt-1">{uploadMessage}</p>
            </div>
          ) : null}
        </Card>

        <Card className="p-5 sm:p-6">
          <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--color-text)]">
            Document preview
          </h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Preview is available for selected PDF and TXT files.
          </p>

          {!selectedFile ? (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-8 text-center text-sm text-[var(--color-muted)]">
              Select a document to preview its contents.
            </div>
          ) : !showPreview ? (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-8 text-center text-sm text-[var(--color-muted)]">
              Click preview to inspect your selected document.
            </div>
          ) : previewType === "pdf" && previewUrl ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)]">
              <iframe
                title="PDF preview"
                src={previewUrl}
                className="h-[420px] w-full"
              />
            </div>
          ) : previewType === "txt" ? (
            <div className="mt-4 overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)]">
              <pre className="max-h-[420px] overflow-auto whitespace-pre-wrap p-4 text-sm leading-6 text-[var(--color-text-secondary)]">
                {textPreview || "The text file appears to be empty."}
              </pre>
            </div>
          ) : (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-8 text-center text-sm text-[var(--color-muted)]">
              Preview is not available for this file.
            </div>
          )}
        </Card>
      </section>
    </div>
  );
}
