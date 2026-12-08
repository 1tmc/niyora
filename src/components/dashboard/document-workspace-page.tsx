"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useMemo, useState } from "react";
import {
  ArrowLeft,
  ChevronDown,
  ChevronLeft,
  ChevronRight,
  Download,
  FileText,
  FileType,
  ListTree,
  LoaderCircle,
  MessageSquareText,
  Minus,
  Pencil,
  Plus,
  Send,
  Sparkles,
  Trash2,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { cn } from "@/lib/cn";
import type { DemoDocument, DocumentStatus } from "@/components/dashboard/demo-documents";

type WorkspaceProps = {
  document: DemoDocument;
};

type MobilePanel = "info" | "preview" | "assistant";
type QuickAction = "simplify" | "summary" | "extract" | "ask";

type AssistantMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type ResultBlock = {
  title: string;
  points: string[];
  disclaimer?: string;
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

const suggestedQuestions = [
  "What are the most important obligations?",
  "Which deadlines should I track?",
  "Summarize this document in plain language.",
];

const sectionLinks = [
  "Overview",
  "Key clauses",
  "Important dates",
  "Obligations",
] as const;

export function DocumentWorkspacePage({ document }: WorkspaceProps) {
  const router = useRouter();
  const [mobilePanel, setMobilePanel] = useState<MobilePanel>("preview");
  const [menuOpen, setMenuOpen] = useState(false);
  const [zoom, setZoom] = useState(100);
  const [page, setPage] = useState(1);
  const [activeAction, setActiveAction] = useState<QuickAction | null>(null);
  const [resultBlock, setResultBlock] = useState<ResultBlock | null>(null);
  const [messages, setMessages] = useState<AssistantMessage[]>([]);
  const [input, setInput] = useState("");
  const [actionLoading, setActionLoading] = useState<QuickAction | null>(null);
  const [chatLoading, setChatLoading] = useState(false);
  const [chatError, setChatError] = useState<string | null>(null);
  const [uiNotice, setUiNotice] = useState<string | null>(null);

  const pdfSrc = useMemo(() => {
    if (!document.localFileUrl) {
      return null;
    }

    return `${document.localFileUrl}#page=${page}&zoom=${zoom}`;
  }, [document.localFileUrl, page, zoom]);

  const persistConversationTurn = async (
    conversationId: string,
    role: "user" | "assistant",
    content: string,
  ) => {
    await fetch(`/api/conversations/${conversationId}/messages`, {
      method: "POST",
      headers: {
        "Content-Type": "application/json",
      },
      body: JSON.stringify({ role, content }),
    });
  };

  const runQuickAction = async (action: Exclude<QuickAction, "ask">) => {
    if (actionLoading) {
      return;
    }

    setActiveAction(action);
    setChatError(null);
    setUiNotice(null);
    setActionLoading(action);

    try {
      if (action === "simplify") {
        const response = await fetch("/api/ai/simplify", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            documentId: document.id,
            instruction: "Simplify this document in plain language.",
          }),
        });
        const payload = (await response.json()) as {
          error?: string;
          simplifiedText?: string;
          disclaimer?: string;
        };
        if (!response.ok || !payload.simplifiedText) {
          throw new Error(payload.error || "Unable to simplify this document.");
        }

        setResultBlock({
          title: "Simplified version",
          points: [payload.simplifiedText],
          disclaimer: payload.disclaimer,
        });
        return;
      }

      if (action === "summary") {
        const response = await fetch("/api/ai/summaries", {
          method: "POST",
          headers: { "Content-Type": "application/json" },
          body: JSON.stringify({
            mode: "short",
            documentId: document.id,
          }),
        });

        const payload = (await response.json()) as {
          error?: string;
          summary?: string;
          importantPoints?: string[];
          disclaimer?: string;
        };

        if (!response.ok || !payload.summary) {
          throw new Error(payload.error || "Unable to generate summary.");
        }

        setResultBlock({
          title: "Summary",
          points: [payload.summary, ...(payload.importantPoints ?? [])],
          disclaimer: payload.disclaimer,
        });
        return;
      }

      const response = await fetch("/api/ai/extract", {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({
          documentId: document.id,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        dates?: string[];
        names?: string[];
        amounts?: string[];
        obligations?: string[];
        disclaimer?: string;
      };

      if (!response.ok) {
        throw new Error(payload.error || "Unable to extract key information.");
      }

      const points = [
        ...(payload.dates ?? []).map((item) => `Date: ${item}`),
        ...(payload.names ?? []).map((item) => `Name: ${item}`),
        ...(payload.amounts ?? []).map((item) => `Amount: ${item}`),
        ...(payload.obligations ?? []).map((item) => `Obligation: ${item}`),
      ];

      setResultBlock({
        title: "Extracted information",
        points: points.length > 0 ? points : ["No explicit dates, names, amounts, or obligations were found."],
        disclaimer: payload.disclaimer,
      });
    } catch (actionError) {
      setChatError(actionError instanceof Error ? actionError.message : "Unable to process this request.");
    } finally {
      setActionLoading(null);
    }
  };

  const sendMessage = async () => {
    const value = input.trim();
    if (!value || chatLoading) {
      return;
    }

    setChatError(null);
    setChatLoading(true);
    setUiNotice(null);

    const userMessage: AssistantMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: value,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setInput("");
    setActiveAction("ask");

    try {
      const history = nextMessages.map((message) => ({
        role: message.role,
        content: message.content,
      }));

      const response = await fetch("/api/ai/ask", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          question: value,
          documentId: document.id,
          history,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        answer?: string;
        sources?: Array<{ label: string; quote: string }>;
        missingInformation?: string | null;
        disclaimer?: string;
      };

      if (!response.ok || !payload.answer) {
        throw new Error(payload.error || "Unable to answer this question.");
      }

      const sourceLines = (payload.sources ?? []).map(
        (source) => `${source.label}: "${source.quote}"`,
      );

      const assistantContent = [
        payload.answer,
        sourceLines.length > 0 ? `Sources:\n${sourceLines.join("\n")}` : "",
        payload.missingInformation ? `Missing information: ${payload.missingInformation}` : "",
        payload.disclaimer ?? "",
      ]
        .filter(Boolean)
        .join("\n\n");

      const assistantMessage: AssistantMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: assistantContent,
      };

      setMessages((prev) => [...prev, assistantMessage]);

      // Persist chat turns for dashboard-level conversation history.
      try {
        const conversationResponse = await fetch("/api/conversations", {
          method: "POST",
          headers: {
            "Content-Type": "application/json",
          },
          body: JSON.stringify({
            documentId: document.id,
            title: value.slice(0, 60),
          }),
        });

        const conversationPayload = (await conversationResponse.json()) as {
          conversation?: { id: string };
          error?: string;
        };

        if (conversationResponse.ok && conversationPayload.conversation?.id) {
          const conversationId = conversationPayload.conversation.id;
          await persistConversationTurn(conversationId, "user", value);
          await persistConversationTurn(conversationId, "assistant", assistantContent);
        }
      } catch {
        setUiNotice("Answer generated, but conversation history could not be saved.");
      }
    } catch (sendError) {
      const message = sendError instanceof Error ? sendError.message : "Unable to answer this question.";
      setChatError(message);
      setMessages((prev) => prev.filter((entry) => entry.id !== userMessage.id));
      setInput(value);
    } finally {
      setChatLoading(false);
    }
  };

  const downloadDocument = async () => {
    setUiNotice(null);

    try {
      const response = await fetch(`/api/documents/${document.id}/download`, {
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

  const removeDocument = async () => {
    setUiNotice(null);

    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: "DELETE",
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to delete this document.");
      }

      router.push("/dashboard/documents");
    } catch (deleteError) {
      setUiNotice(deleteError instanceof Error ? deleteError.message : "Unable to delete this document.");
    }
  };

  const renameDocument = async () => {
    const nextName = window.prompt("Enter a new filename", document.fileName);
    if (!nextName) {
      return;
    }

    setUiNotice(null);

    try {
      const response = await fetch(`/api/documents/${document.id}`, {
        method: "PATCH",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({ fileName: nextName.trim() }),
      });
      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to rename this document.");
      }

      window.location.reload();
    } catch (renameError) {
      setUiNotice(renameError instanceof Error ? renameError.message : "Unable to rename this document.");
    }
  };

  return (
    <div className="space-y-4">
      <section className="surface-card p-5 sm:p-6">
        <div className="flex flex-wrap items-start justify-between gap-4">
          <div>
            <Link
              href="/dashboard/documents"
              className="inline-flex items-center gap-1 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text)]"
            >
              <ArrowLeft className="h-4 w-4" />
              Back to Documents
            </Link>
            <h2 className="mt-3 text-2xl font-semibold tracking-[-0.025em] text-[var(--color-text)] sm:text-3xl">
              {document.fileName}
            </h2>
            <div className="mt-2 flex flex-wrap items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              <Badge variant="neutral">{document.type}</Badge>
              <span>{document.size}</span>
              <span>{document.addedLabel}</span>
              <Badge variant={statusVariant(document.status)}>{document.status}</Badge>
            </div>
          </div>

          <div className="relative">
            <button
              type="button"
              className="inline-flex h-10 items-center gap-2 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
              onClick={() => setMenuOpen((prev) => !prev)}
              aria-expanded={menuOpen}
              aria-haspopup="menu"
            >
              Actions
              <ChevronDown className="h-4 w-4" />
            </button>
            {menuOpen ? (
              <div className="absolute right-0 z-10 mt-2 w-44 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-1.5 shadow-md">
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                  onClick={() => {
                    setMenuOpen(false);
                    void renameDocument();
                  }}
                >
                  <Pencil className="h-4 w-4" />
                  Rename
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                  onClick={() => {
                    setMenuOpen(false);
                    void downloadDocument();
                  }}
                >
                  <Download className="h-4 w-4" />
                  Download
                </button>
                <button
                  type="button"
                  className="flex w-full items-center gap-2 rounded-lg px-3 py-2 text-left text-sm text-[var(--color-error)] hover:bg-[var(--color-subtle-violet)]"
                  onClick={() => {
                    setMenuOpen(false);
                    void removeDocument();
                  }}
                >
                  <Trash2 className="h-4 w-4" />
                  Delete
                </button>
              </div>
            ) : null}
          </div>
        </div>
      </section>

      {uiNotice ? (
        <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-subtle-violet)] px-4 py-3 text-sm text-[var(--color-primary-hover)]">
          {uiNotice}
        </div>
      ) : null}

      <section className="grid gap-4 lg:grid-cols-[minmax(0,0.82fr)_minmax(0,1.4fr)_minmax(0,1.02fr)]">
        <div className="surface-card p-4 lg:hidden">
          <div className="grid grid-cols-3 gap-2">
            {[
              { key: "info", label: "Info" },
              { key: "preview", label: "Preview" },
              { key: "assistant", label: "Assistant" },
            ].map((item) => (
              <button
                key={item.key}
                type="button"
                className={cn(
                  "rounded-lg border px-3 py-2 text-sm font-medium transition-colors",
                  mobilePanel === item.key
                    ? "border-[var(--color-border-strong)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface-strong)] text-[var(--color-text-secondary)] hover:bg-[var(--color-page)]",
                )}
                onClick={() => setMobilePanel(item.key as MobilePanel)}
              >
                {item.label}
              </button>
            ))}
          </div>
        </div>

        <aside className={cn("space-y-4", mobilePanel !== "info" ? "lg:block hidden" : "") }>
          <Card className="p-4">
            <h3 className="text-base font-semibold text-[var(--color-text)]">Document information</h3>
            <div className="mt-4 space-y-3 text-sm text-[var(--color-text-secondary)]">
              <div className="flex items-center gap-2">
                {document.type === "TXT" ? (
                  <FileType className="h-4 w-4 text-[var(--color-primary)]" />
                ) : (
                  <FileText className="h-4 w-4 text-[var(--color-primary)]" />
                )}
                {document.fileName}
              </div>
              <p>Type: {document.type}</p>
              <p>Size: {document.size}</p>
              <p>Added: {document.addedLabel}</p>
              <p>Status: {document.status}</p>
            </div>
          </Card>

          <Card className="p-4">
            <div className="mb-3 inline-flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
              <ListTree className="h-4 w-4 text-[var(--color-primary)]" />
              Navigate
            </div>
            <div className="space-y-2">
              {sectionLinks.map((item) => (
                <button
                  key={item}
                  type="button"
                  className="w-full rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                >
                  {item}
                </button>
              ))}
            </div>
          </Card>
        </aside>

        <main className={cn("space-y-4", mobilePanel !== "preview" ? "lg:block hidden" : "") }>
          <Card className="p-4">
            <div className="mb-3 flex flex-wrap items-center justify-between gap-2 border-b border-[var(--color-border)] pb-3">
              <div className="text-sm font-medium text-[var(--color-text)]">Original document preview</div>
              <div className="flex flex-wrap items-center gap-2">
                <button
                  type="button"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]"
                  onClick={() => setZoom((prev) => Math.max(50, prev - 10))}
                  aria-label="Zoom out"
                >
                  <Minus className="h-4 w-4" />
                </button>
                <span className="text-xs text-[var(--color-muted)]">{zoom}%</span>
                <button
                  type="button"
                  className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]"
                  onClick={() => setZoom((prev) => Math.min(200, prev + 10))}
                  aria-label="Zoom in"
                >
                  <Plus className="h-4 w-4" />
                </button>

                {document.type === "PDF" ? (
                  <>
                    <button
                      type="button"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]"
                      onClick={() => setPage((prev) => Math.max(1, prev - 1))}
                      aria-label="Previous page"
                    >
                      <ChevronLeft className="h-4 w-4" />
                    </button>
                    <span className="text-xs text-[var(--color-muted)]">Page {page}</span>
                    <button
                      type="button"
                      className="inline-flex h-8 w-8 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]"
                      onClick={() => setPage((prev) => prev + 1)}
                      aria-label="Next page"
                    >
                      <ChevronRight className="h-4 w-4" />
                    </button>
                  </>
                ) : null}
              </div>
            </div>

            {document.type === "PDF" ? (
              pdfSrc ? (
                <div className="overflow-hidden rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)]">
                  <iframe title="PDF preview" src={pdfSrc} className="h-[620px] w-full" />
                </div>
              ) : (
                <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-8 text-center">
                  <p className="text-sm font-medium text-[var(--color-text)]">Preview unavailable</p>
                  <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
                    This PDF preview is currently unavailable from secure storage. Use Download to open the source file.
                  </p>
                </div>
              )
            ) : (
              <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-5">
                <p className="mb-3 text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">
                  TXT content preview
                </p>
                <pre className="whitespace-pre-wrap font-sans text-sm leading-7 text-[var(--color-text-secondary)]">
                  {document.previewContent}
                </pre>
              </div>
            )}
          </Card>
        </main>

        <aside className={cn("space-y-4", mobilePanel !== "assistant" ? "lg:block hidden" : "") }>
          <Card className="p-4">
            <div className="mb-3 flex items-center justify-between gap-2">
              <h3 className="text-lg font-semibold tracking-[-0.02em] text-[var(--color-text)]">
                Understand this document
              </h3>
              <Badge variant="neutral">AI</Badge>
            </div>

            <div className="grid gap-2 sm:grid-cols-2 lg:grid-cols-1">
              <button
                type="button"
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                onClick={() => void runQuickAction("simplify")}
              >
                {actionLoading === "simplify" ? "Simplifying..." : "Simplify document"}
              </button>
              <button
                type="button"
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                onClick={() => void runQuickAction("summary")}
              >
                {actionLoading === "summary" ? "Generating summary..." : "Generate summary"}
              </button>
              <button
                type="button"
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                onClick={() => void runQuickAction("extract")}
              >
                {actionLoading === "extract" ? "Extracting..." : "Extract key information"}
              </button>
              <button
                type="button"
                className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-3 py-2 text-left text-sm text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                onClick={() => setActiveAction("ask")}
              >
                Ask a question
              </button>
            </div>

            {resultBlock ? (
              <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-4">
                <p className="text-sm font-semibold text-[var(--color-text)]">{resultBlock.title}</p>
                <ul className="mt-2 space-y-1.5 text-sm text-[var(--color-text-secondary)]">
                  {resultBlock.points.map((point) => (
                    <li key={point} className="flex gap-2">
                      <Sparkles className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                      <span>{point}</span>
                    </li>
                  ))}
                </ul>
                {resultBlock.disclaimer ? (
                  <p className="mt-3 text-xs text-[var(--color-muted)]">{resultBlock.disclaimer}</p>
                ) : null}
              </div>
            ) : null}

            {chatError ? (
              <p className="mt-3 text-sm text-[var(--color-error)]">{chatError}</p>
            ) : null}

            <div className="mt-4 rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)]">
              <div className="max-h-64 space-y-3 overflow-auto p-3">
                {messages.length === 0 ? (
                  <div className="rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] px-3 py-3 text-sm text-[var(--color-muted)]">
                    Ask a question to start document-grounded AI analysis.
                  </div>
                ) : (
                  messages.map((message) => (
                    <div
                      key={message.id}
                      className={cn(
                        "rounded-lg px-3 py-2 text-sm",
                        message.role === "assistant"
                          ? "bg-[var(--color-subtle-violet)] text-[var(--color-text-secondary)]"
                          : "bg-[var(--color-surface-soft)] text-[var(--color-text)]",
                      )}
                    >
                      <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
                        {message.role === "assistant" ? "AI" : "You"}
                      </p>
                      <p>{message.content}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="border-t border-[var(--color-border)] p-3">
                <div className="mb-2 flex flex-wrap gap-1.5">
                  {suggestedQuestions.map((question) => (
                    <button
                      key={question}
                      type="button"
                      className="rounded-full border border-[var(--color-border)] bg-[var(--color-surface-strong)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]"
                      onClick={() => setInput(question)}
                    >
                      {question}
                    </button>
                  ))}
                </div>

                <div className="flex gap-2">
                  <label className="sr-only" htmlFor="assistant-message">
                    Ask a question
                  </label>
                  <input
                    id="assistant-message"
                    className="input-base h-10"
                    placeholder="Ask a question about this document"
                    value={input}
                    onChange={(event) => setInput(event.target.value)}
                    onKeyDown={(event) => {
                      if (event.key === "Enter") {
                        event.preventDefault();
                        void sendMessage();
                      }
                    }}
                  />
                  <Button onClick={() => void sendMessage()} disabled={chatLoading}>
                    {chatLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                    Ask
                  </Button>
                </div>

                <div className="mt-2 flex justify-between">
                  <button
                    type="button"
                    className="text-xs font-medium text-[var(--color-muted)] hover:text-[var(--color-text)]"
                    onClick={() => {
                      setMessages([]);
                      setResultBlock(null);
                      setActiveAction(null);
                      setChatError(null);
                    }}
                  >
                    Clear conversation
                  </button>
                  {activeAction ? (
                    <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted)]">
                      <MessageSquareText className="h-3.5 w-3.5" />
                      Grounded mode
                    </span>
                  ) : null}
                </div>
              </div>
            </div>
          </Card>
        </aside>
      </section>
    </div>
  );
}
