"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  FileText,
  FileType,
  Filter,
  MoreHorizontal,
  Pencil,
  Search,
  Trash2,
  Upload,
  Download,
  Clock3,
  LoaderCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type DocumentStatus = "Ready" | "Processing" | "Failed";
type DocumentType = "PDF" | "TXT";
type SortBy = "recent" | "oldest" | "name";

type LibraryDocument = {
  id: string;
  fileName: string;
  type: DocumentType;
  size: string;
  addedLabel: string;
  addedAt: number;
  status: DocumentStatus;
  previewContent: string;
  hasLocalFile: boolean;
};

function statusVariant(status: DocumentStatus) {
  if (status === "Ready") {
    return "success" as const;
  }
  if (status === "Failed") {
    return "error" as const;
  }
  return "neutral" as const;
}

function typeIcon(type: DocumentType) {
  if (type === "TXT") {
    return FileType;
  }
  return FileText;
}

export function DocumentsPage() {
  const [documents, setDocuments] = useState<LibraryDocument[]>([]);
  const [loading, setLoading] = useState(true);
  const [now] = useState(() => Date.now());
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | DocumentType>("All");
  const [statusFilter, setStatusFilter] = useState<"All" | DocumentStatus>("All");
  const [sortBy, setSortBy] = useState<SortBy>("recent");
  const [openMenuId, setOpenMenuId] = useState<string | null>(null);
  const [renameDocId, setRenameDocId] = useState<string | null>(null);
  const [renameValue, setRenameValue] = useState("");
  const [deleteDocId, setDeleteDocId] = useState<string | null>(null);
  const [uiNotice, setUiNotice] = useState<string | null>(null);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadDocuments = async () => {
    setErrorMessage(null);
    setLoading(true);

    try {
      const response = await fetch("/api/documents", { cache: "no-store" });
      const payload = (await response.json()) as {
        error?: string;
        documents?: LibraryDocument[];
      };

      if (!response.ok) {
        throw new Error(payload.error || "Unable to load documents.");
      }

      setDocuments(payload.documents ?? []);
    } catch (loadError) {
      setErrorMessage(loadError instanceof Error ? loadError.message : "Unable to load documents.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDocuments();
  }, []);

  useEffect(() => {
    function onKeyDown(event: KeyboardEvent) {
      if (event.key === "Escape") {
        setOpenMenuId(null);
        setRenameDocId(null);
        setDeleteDocId(null);
      }
    }

    function onPointerDown(event: MouseEvent) {
      const target = event.target as HTMLElement;
      if (!target.closest("[data-doc-action-root]")) {
        setOpenMenuId(null);
      }
    }

    document.addEventListener("keydown", onKeyDown);
    document.addEventListener("mousedown", onPointerDown);

    return () => {
      document.removeEventListener("keydown", onKeyDown);
      document.removeEventListener("mousedown", onPointerDown);
    };
  }, []);

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    const result = documents
      .filter((doc) => {
        const matchesSearch =
          query.length === 0 || doc.fileName.toLowerCase().includes(query);
        const matchesType = typeFilter === "All" || doc.type === typeFilter;
        const matchesStatus =
          statusFilter === "All" || doc.status === statusFilter;

        return matchesSearch && matchesType && matchesStatus;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return a.fileName.localeCompare(b.fileName);
        }
        if (sortBy === "oldest") {
          return a.addedAt - b.addedAt;
        }
        return b.addedAt - a.addedAt;
      });

    return result;
  }, [documents, search, typeFilter, statusFilter, sortBy]);

  const stats = useMemo(() => {
    const total = documents.length;
    const processed = documents.filter((doc) => doc.status === "Ready").length;
    const recentThreshold = now - 7 * 24 * 60 * 60 * 1000;
    const recentlyAdded = documents.filter((doc) => doc.addedAt >= recentThreshold).length;
    return { total, processed, recentlyAdded };
  }, [documents, now]);

  const canShowNoSearchResults =
    documents.length > 0 && filteredDocuments.length === 0 && search.trim().length > 0;

  const canShowNoFilterResults =
    documents.length > 0 &&
    filteredDocuments.length === 0 &&
    search.trim().length === 0 &&
    (typeFilter !== "All" || statusFilter !== "All");

  const onRenameOpen = (doc: LibraryDocument) => {
    setRenameDocId(doc.id);
    setRenameValue(doc.fileName);
    setOpenMenuId(null);
  };

  const onRenameConfirm = async () => {
    if (!renameDocId) {
      return;
    }

    const trimmed = renameValue.trim();
    if (!trimmed) {
      return;
    }

    try {
      const response = await fetch(`/api/documents/${renameDocId}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fileName: trimmed }),
      });

      const payload = (await response.json()) as {
        error?: string;
        document?: LibraryDocument;
      };

      if (!response.ok || !payload.document) {
        throw new Error(payload.error || "Unable to rename this document.");
      }

      setDocuments((prev) =>
        prev.map((doc) => (doc.id === renameDocId ? payload.document! : doc)),
      );
      setRenameDocId(null);
      setRenameValue("");
    } catch (renameError) {
      setUiNotice(renameError instanceof Error ? renameError.message : "Unable to rename this document.");
    }
  };

  const onDeleteConfirm = async () => {
    if (!deleteDocId) {
      return;
    }

    try {
      const response = await fetch(`/api/documents/${deleteDocId}`, {
        method: "DELETE",
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to delete this document.");
      }

      setDocuments((prev) => prev.filter((doc) => doc.id !== deleteDocId));
      setDeleteDocId(null);
      setOpenMenuId(null);
    } catch (deleteError) {
      setUiNotice(deleteError instanceof Error ? deleteError.message : "Unable to delete this document.");
    }
  };

  const onDownload = async (documentId: string) => {
    try {
      const response = await fetch(`/api/documents/${documentId}/download`, {
        cache: "no-store",
      });
      const payload = (await response.json()) as { error?: string; signedUrl?: string };
      if (!response.ok || !payload.signedUrl) {
        throw new Error(payload.error || "Unable to generate secure file URL.");
      }

      window.open(payload.signedUrl, "_blank", "noopener,noreferrer");
    } catch (downloadError) {
      setUiNotice(downloadError instanceof Error ? downloadError.message : "Unable to download this document.");
    }
  };

  const selectedForDelete =
    documents.find((doc) => doc.id === deleteDocId) ?? null;

  if (loading) {
    return (
      <section className="surface-card flex items-center justify-center gap-2 p-8 text-[var(--color-text-secondary)]">
        <LoaderCircle className="h-4 w-4 animate-spin" />
        Loading documents...
      </section>
    );
  }

  return (
    <div className="space-y-6">
      <section className="surface-card flex flex-col gap-4 p-6 sm:flex-row sm:items-center sm:justify-between sm:p-7">
        <div>
          <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">
            My Documents
          </h2>
          <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
            Manage, explore and understand your documents in one place.
          </p>
        </div>

        <Link href="/dashboard/upload">
          <Button>
            <Upload className="h-4 w-4" />
            Upload document
          </Button>
        </Link>
      </section>

      <section className="grid gap-4 sm:grid-cols-3" aria-label="Document overview">
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Total Documents
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">{stats.total}</p>
          <p className="mt-2 text-xs text-[var(--color-muted)]">From your document library</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Processed Documents
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">
            {stats.processed}
          </p>
          <p className="mt-2 text-xs text-[var(--color-muted)]">AI-ready documents</p>
        </Card>
        <Card className="p-4">
          <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
            Recently Added
          </p>
          <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">
            {stats.recentlyAdded}
          </p>
          <p className="mt-2 text-xs text-[var(--color-muted)]">Recently added documents</p>
        </Card>
      </section>

      <section className="surface-card p-5 sm:p-6">
        <div className="grid gap-3 lg:grid-cols-[minmax(0,1.4fr)_repeat(3,minmax(0,0.8fr))]">
          <label className="field-with-icon-left">
            <Search className="field-icon-left h-4 w-4" />
            <span className="sr-only">Search documents by filename</span>
            <input
              type="search"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="input-base input-with-left-icon h-10"
              placeholder="Search by filename"
            />
          </label>

          <label className="field-with-icon-left">
            <Filter className="field-icon-left h-4 w-4" />
            <span className="sr-only">Filter by document type</span>
            <select
              className="input-base input-select input-with-left-icon input-with-right-icon h-10"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as "All" | DocumentType)
              }
            >
              <option value="All">Type: All</option>
              <option value="PDF">Type: PDF</option>
              <option value="TXT">Type: TXT</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Filter by status</span>
            <select
              className="input-base input-select input-with-right-icon h-10"
              value={statusFilter}
              onChange={(event) =>
                setStatusFilter(event.target.value as "All" | DocumentStatus)
              }
            >
              <option value="All">Status: All</option>
              <option value="Ready">Status: Ready</option>
              <option value="Processing">Status: Processing</option>
              <option value="Failed">Status: Failed</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Sort documents</span>
            <select
              className="input-base input-select input-with-right-icon h-10"
              value={sortBy}
              onChange={(event) => setSortBy(event.target.value as SortBy)}
            >
              <option value="recent">Sort: Recently added</option>
              <option value="oldest">Sort: Oldest first</option>
              <option value="name">Sort: Name A-Z</option>
            </select>
          </label>
        </div>
      </section>

      {errorMessage ? (
        <div className="rounded-xl border border-[var(--color-error)] bg-[var(--color-subtle-violet)] px-4 py-3 text-sm text-[var(--color-error)]">
          {errorMessage}
        </div>
      ) : null}

      {uiNotice ? (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-subtle-violet)] px-4 py-3 text-sm text-[var(--color-primary-hover)]">
          {uiNotice}
        </div>
      ) : null}

      {documents.length === 0 ? (
        <section className="surface-card p-8 text-center sm:p-10">
          <p className="text-lg font-semibold text-[var(--color-text)]">Your library is empty</p>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Upload your first document to begin analysis workflows.
          </p>
          <div className="mt-5">
            <Link href="/dashboard/upload">
              <Button>
                <Upload className="h-4 w-4" />
                Upload document
              </Button>
            </Link>
          </div>
        </section>
      ) : canShowNoSearchResults ? (
        <section className="surface-card p-8 text-center sm:p-10">
          <p className="text-lg font-semibold text-[var(--color-text)]">No search results</p>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            No documents match “{search.trim()}”. Try another filename.
          </p>
        </section>
      ) : canShowNoFilterResults ? (
        <section className="surface-card p-8 text-center sm:p-10">
          <p className="text-lg font-semibold text-[var(--color-text)]">No matching documents</p>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            No documents match the selected type or status filters.
          </p>
        </section>
      ) : (
        <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-3" aria-label="Document cards">
          {filteredDocuments.map((doc) => {
            const Icon = typeIcon(doc.type);
            const isMenuOpen = openMenuId === doc.id;

            return (
              <Card
                key={doc.id}
                className="group p-4 transition-colors hover:bg-[var(--color-surface-soft)] focus-within:ring-2 focus-within:ring-[color:rgb(var(--color-primary-rgb)/0.45)]"
              >
                <div className="flex items-start justify-between gap-3">
                  <div className="flex min-w-0 items-start gap-3">
                    <div className="inline-flex h-10 w-10 shrink-0 items-center justify-center rounded-lg bg-[var(--color-subtle-violet)] text-[var(--color-primary)]">
                      <Icon className="h-5 w-5" aria-hidden="true" />
                    </div>
                    <div className="min-w-0">
                      <h3 className="truncate text-sm font-semibold text-[var(--color-text)]">
                        {doc.fileName}
                      </h3>
                      <p className="mt-1 text-xs text-[var(--color-muted)]">
                        {doc.type} · {doc.size}
                      </p>
                    </div>
                  </div>

                  <div className="relative" data-doc-action-root>
                    <button
                      type="button"
                      className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                      aria-haspopup="menu"
                      aria-expanded={isMenuOpen}
                      aria-label={`Open actions for ${doc.fileName}`}
                      onClick={() =>
                        setOpenMenuId((prev) => (prev === doc.id ? null : doc.id))
                      }
                    >
                      <MoreHorizontal className="h-4 w-4" />
                    </button>

                    {isMenuOpen ? (
                      <div className="absolute right-0 z-10 mt-2 w-44 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-1.5 shadow-md">
                        <Link
                          href={`/dashboard/documents/${doc.id}`}
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                          onClick={() => setOpenMenuId(null)}
                        >
                          View document
                        </Link>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                          onClick={() => onRenameOpen(doc)}
                        >
                          <Pencil className="h-4 w-4" />
                          Rename
                        </button>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                          onClick={() => {
                            setOpenMenuId(null);
                            void onDownload(doc.id);
                          }}
                        >
                          <Download className="h-4 w-4" />
                          Download
                        </button>
                        <button
                          type="button"
                          className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-error)] transition-colors hover:bg-[var(--color-subtle-violet)]"
                          onClick={() => {
                            setDeleteDocId(doc.id);
                            setOpenMenuId(null);
                          }}
                        >
                          <Trash2 className="h-4 w-4" />
                          Delete
                        </button>
                      </div>
                    ) : null}
                  </div>
                </div>

                <div className="mt-4 flex flex-wrap items-center justify-between gap-2 border-t border-[var(--color-border)] pt-3">
                  <div className="inline-flex items-center gap-1.5 text-xs text-[var(--color-muted)]">
                    <Clock3 className="h-3.5 w-3.5" />
                    {doc.addedLabel}
                  </div>
                  <Badge variant={statusVariant(doc.status)}>{doc.status}</Badge>
                </div>
              </Card>
            );
          })}
        </section>
      )}

      {renameDocId ? (
        <section
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text)]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Rename document"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-5 shadow-[var(--shadow-md)]">
            <h3 className="text-lg font-semibold text-[var(--color-text)]">Rename document</h3>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Update the document filename in your library.</p>
            <label className="mt-4 block">
              <span className="sr-only">New filename</span>
              <input
                className="input-base"
                value={renameValue}
                onChange={(event) => setRenameValue(event.target.value)}
                placeholder="Enter a new filename"
                autoFocus
              />
            </label>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setRenameDocId(null)}>
                Cancel
              </Button>
              <Button onClick={() => void onRenameConfirm()} disabled={renameValue.trim().length === 0}>
                Save name
              </Button>
            </div>
          </div>
        </section>
      ) : null}

      {selectedForDelete ? (
        <section
          className="fixed inset-0 z-50 flex items-center justify-center bg-[var(--color-text)]/45 p-4"
          role="dialog"
          aria-modal="true"
          aria-label="Confirm deletion"
        >
          <div className="w-full max-w-md rounded-2xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-5 shadow-[var(--shadow-md)]">
            <h3 className="text-lg font-semibold text-[var(--color-text)]">Delete document?</h3>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Remove {selectedForDelete.fileName} from your document library.
              This cannot be undone.
            </p>
            <div className="mt-4 flex justify-end gap-2">
              <Button variant="ghost" onClick={() => setDeleteDocId(null)}>
                Cancel
              </Button>
              <Button className="border-[var(--color-error)] bg-[var(--color-error)] hover:brightness-95" onClick={() => void onDeleteConfirm()}>
                Delete
              </Button>
            </div>
          </div>
        </section>
      ) : null}
    </div>
  );
}
