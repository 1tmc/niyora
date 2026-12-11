"use client";

import { useEffect, useMemo, useState } from "react";
import { Copy, LoaderCircle, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type SummaryResult = {
  summary: string;
  importantPoints: string[];
  extracted: {
    dates: string[];
    names: string[];
    amounts: string[];
    obligations: string[];
  };
  disclaimer: string;
};

type DocumentOption = {
  id: string;
  fileName: string;
};

export function SummariesPage() {
  const [documents, setDocuments] = useState<DocumentOption[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [result, setResult] = useState<SummaryResult | null>(null);
  const [loading, setLoading] = useState<"standard" | "short" | null>(null);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [copyStatus, setCopyStatus] = useState<"idle" | "copied" | "failed">("idle");

  const loadDocuments = async () => {
    setInitialLoading(true);
    setError(null);

    try {
      const response = await fetch("/api/documents", { cache: "no-store" });
      const payload = (await response.json()) as {
        error?: string;
        documents?: Array<{ id: string; fileName: string }>;
      };

      if (!response.ok) {
        throw new Error(payload.error || "Unable to load documents.");
      }

      const items = (payload.documents ?? []).map((document) => ({
        id: document.id,
        fileName: document.fileName,
      }));
      setDocuments(items);
      setSelectedDocumentId((prev) => prev || items[0]?.id || "");
    } catch (loadError) {
      setError(loadError instanceof Error ? loadError.message : "Unable to load documents.");
    } finally {
      setInitialLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadDocuments();
  }, []);

  const selectedDocument = useMemo(
    () => documents.find((doc) => doc.id === selectedDocumentId) ?? null,
    [documents, selectedDocumentId],
  );

  const generateSummary = async (mode: "standard" | "short") => {
    if (!selectedDocument || loading) {
      return;
    }

    setLoading(mode);
    setError(null);
    setCopyStatus("idle");

    try {
      const response = await fetch("/api/ai/summaries", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          mode,
          documentId: selectedDocument.id,
        }),
      });

      const payload = (await response.json()) as SummaryResult & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to generate summary right now.");
      }

      setResult(payload);
    } catch (summaryError) {
      const message = summaryError instanceof Error ? summaryError.message : "Unable to generate summary.";
      setError(message);
    } finally {
      setLoading(null);
    }
  };

  const copyResult = async () => {
    if (!result) {
      return;
    }

    const lines = [
      `Summary:\n${result.summary}`,
      "",
      "Important points:",
      ...result.importantPoints.map((point) => `- ${point}`),
      "",
      "Dates:",
      ...result.extracted.dates.map((item) => `- ${item}`),
      "",
      "Names:",
      ...result.extracted.names.map((item) => `- ${item}`),
      "",
      "Amounts:",
      ...result.extracted.amounts.map((item) => `- ${item}`),
      "",
      "Obligations:",
      ...result.extracted.obligations.map((item) => `- ${item}`),
      "",
      result.disclaimer,
    ];

    try {
      await navigator.clipboard.writeText(lines.join("\n"));
      setCopyStatus("copied");
    } catch {
      setCopyStatus("failed");
    }
  };

  const canRun = Boolean(selectedDocument && !loading);

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">
          AI Summaries
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
          Generate real summaries and extract key details from document content.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,0.85fr)_minmax(0,1.35fr)]">
        <Card className="p-5 sm:p-6">
          <h3 className="text-base font-semibold text-[var(--color-text)]">Select document</h3>

          {initialLoading ? (
            <div className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading documents...
            </div>
          ) : documents.length === 0 ? (
            <div className="mt-4 rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-5 text-sm text-[var(--color-muted)]">
              No documents available yet. Upload a PDF or TXT first.
            </div>
          ) : (
            <label className="mt-4 block">
              <span className="sr-only">Document</span>
              <select
                className="input-base input-select input-with-right-icon h-10"
                value={selectedDocumentId}
                onChange={(event) => {
                  setSelectedDocumentId(event.target.value);
                  setResult(null);
                  setError(null);
                  setCopyStatus("idle");
                }}
              >
                {documents.map((document) => (
                  <option key={document.id} value={document.id}>
                    {document.fileName}
                  </option>
                ))}
              </select>
            </label>
          )}

          <div className="mt-5 flex flex-wrap gap-2">
            <Button disabled={!canRun} onClick={() => void generateSummary("standard")}> 
              {loading === "standard" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Sparkles className="h-4 w-4" />}
              Generate summary
            </Button>
            <Button variant="secondary" disabled={!canRun} onClick={() => void generateSummary("short")}> 
              {loading === "short" ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
              Shorter summary
            </Button>
          </div>

          {error ? <p className="mt-3 text-sm text-[var(--color-error)]">{error}</p> : null}

          <p className="mt-4 text-xs text-[var(--color-muted)]">
            AI output is generated from provided document content and is not legal, financial, or professional advice.
          </p>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--color-text)]">Summary output</h3>
            <Button variant="ghost" size="sm" disabled={!result} onClick={() => void copyResult()}>
              <Copy className="h-4 w-4" />
              Copy
            </Button>
          </div>

          {!result ? (
            <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-5 text-sm text-[var(--color-muted)]">
              Generate a summary to view key points and extracted information.
            </div>
          ) : (
            <div className="space-y-4">
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                <p className="text-sm font-semibold text-[var(--color-text)]">Summary</p>
                <p className="mt-2 whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">
                  {result.summary}
                </p>
              </div>

              <div className="rounded-xl border border-[var(--color-border)] p-4">
                <p className="text-sm font-semibold text-[var(--color-text)]">Important points</p>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-text-secondary)]">
                  {result.importantPoints.map((point) => (
                    <li key={point}>• {point}</li>
                  ))}
                </ul>
              </div>

              <div className="grid gap-3 sm:grid-cols-2">
                {[
                  { title: "Dates", values: result.extracted.dates },
                  { title: "Names", values: result.extracted.names },
                  { title: "Amounts", values: result.extracted.amounts },
                  { title: "Obligations", values: result.extracted.obligations },
                ].map((group) => (
                  <div key={group.title} className="rounded-xl border border-[var(--color-border)] p-4">
                    <p className="text-sm font-semibold text-[var(--color-text)]">{group.title}</p>
                    {group.values.length === 0 ? (
                      <p className="mt-2 text-sm text-[var(--color-muted)]">No explicit {group.title.toLowerCase()} found.</p>
                    ) : (
                      <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-text-secondary)]">
                        {group.values.map((value) => (
                          <li key={`${group.title}-${value}`}>• {value}</li>
                        ))}
                      </ul>
                    )}
                  </div>
                ))}
              </div>

              <p className="text-xs text-[var(--color-muted)]">{result.disclaimer}</p>
            </div>
          )}

          {copyStatus === "copied" ? (
            <p className="mt-3 text-xs text-[var(--color-success)]">Copied to clipboard.</p>
          ) : null}
          {copyStatus === "failed" ? (
            <p className="mt-3 text-xs text-[var(--color-error)]">Unable to copy in this browser.</p>
          ) : null}
        </Card>
      </section>
    </div>
  );
}
