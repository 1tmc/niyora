import type { AppDocument } from "@/lib/types";

function formatDate(isoDate: string) {
  return new Intl.DateTimeFormat("en-GB", {
    day: "2-digit",
    month: "short",
    year: "numeric",
  }).format(new Date(isoDate));
}

function formatSize(bytes: number) {
  if (bytes < 1024) {
    return `${bytes} B`;
  }
  if (bytes < 1024 * 1024) {
    return `${(bytes / 1024).toFixed(1)} KB`;
  }
  return `${(bytes / (1024 * 1024)).toFixed(2)} MB`;
}

export function toClientDocument(document: AppDocument) {
  const status: "Ready" | "Failed" | "Processing" =
    document.processing_status === "ready"
      ? "Ready"
      : document.processing_status === "failed"
        ? "Failed"
        : "Processing";

  return {
    id: document.id,
    fileName: document.filename,
    type: document.file_type,
    size: formatSize(document.file_size),
    sizeBytes: document.file_size,
    addedLabel: formatDate(document.created_at),
    addedAt: new Date(document.created_at).getTime(),
    status,
    previewContent: (document.extracted_text || "").slice(0, 350),
    content: document.extracted_text || "",
    pages: document.extracted_pages || [],
    hasLocalFile: true,
    localFileUrl: undefined,
    storagePath: document.storage_path,
  };
}
