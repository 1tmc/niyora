"use client";

import { useEffect, useMemo, useState } from "react";
import { LoaderCircle, Send, Sparkles } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type ConversationMessage = {
  id: string;
  role: "user" | "assistant";
  content: string;
};

type AskResult = {
  answer: string;
  foundInDocument: boolean;
  missingInformation: string | null;
  sources: Array<{ label: string; quote: string }>;
  disclaimer: string;
};

type DocumentOption = {
  id: string;
  fileName: string;
};

export function AskPage() {
  const [documents, setDocuments] = useState<DocumentOption[]>([]);
  const [selectedDocumentId, setSelectedDocumentId] = useState("");
  const [messages, setMessages] = useState<ConversationMessage[]>([]);
  const [question, setQuestion] = useState("");
  const [loading, setLoading] = useState(false);
  const [initialLoading, setInitialLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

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

  const askQuestion = async () => {
    const value = question.trim();
    if (!selectedDocument || !value || loading) {
      return;
    }

    setError(null);
    setLoading(true);

    const userMessage: ConversationMessage = {
      id: `u-${Date.now()}`,
      role: "user",
      content: value,
    };

    const nextMessages = [...messages, userMessage];
    setMessages(nextMessages);
    setQuestion("");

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
          documentId: selectedDocument.id,
          history,
        }),
      });

      const payload = (await response.json()) as AskResult & { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to get an answer right now.");
      }

      const answerMessage: ConversationMessage = {
        id: `a-${Date.now() + 1}`,
        role: "assistant",
        content: payload.answer,
      };

      const sourceLines = payload.sources.map(
        (source) => `${source.label}: "${source.quote}"`,
      );

      const additionalNotes = [
        ...sourceLines,
        payload.missingInformation ? `Missing information: ${payload.missingInformation}` : "",
        payload.disclaimer,
      ].filter(Boolean);

      setMessages((prev) => [
        ...prev,
        answerMessage,
        {
          id: `s-${Date.now() + 2}`,
          role: "assistant",
          content: additionalNotes.join("\n\n"),
        },
      ]);
    } catch (requestError) {
      const message =
        requestError instanceof Error
          ? requestError.message
          : "Unable to get an answer right now.";
      setError(message);
      setMessages((prev) => prev.filter((message) => message.id !== userMessage.id));
      setQuestion(value);
    } finally {
      setLoading(false);
    }
  };

  const canSend = Boolean(selectedDocument && question.trim().length > 0 && !loading);

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)]">
          Ask AI
        </h2>
        <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
          Ask questions grounded in your selected document and continue the conversation with context.
        </p>
      </section>

      <section className="grid gap-4 lg:grid-cols-[minmax(0,0.9fr)_minmax(0,1.3fr)]">
        <Card className="p-5 sm:p-6">
          <h3 className="text-base font-semibold text-[var(--color-text)]">Select document</h3>
          <p className="mt-1 text-sm text-[var(--color-text-secondary)]">
            Questions are answered only from this document content.
          </p>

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
                  setMessages([]);
                  setError(null);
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

          <div className="mt-5">
            <Button
              variant="secondary"
              onClick={() => {
                setMessages([]);
                setError(null);
              }}
            >
              Start new conversation
            </Button>
          </div>
        </Card>

        <Card className="p-5 sm:p-6">
          <div className="mb-3 flex items-center justify-between">
            <h3 className="text-base font-semibold text-[var(--color-text)]">Conversation</h3>
            <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted)]">
              <Sparkles className="h-3.5 w-3.5" />
              Grounded AI
            </span>
          </div>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)]">
            <div className="max-h-80 space-y-3 overflow-auto p-3">
              {messages.length === 0 ? (
                <div className="rounded-lg border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-4 text-sm text-[var(--color-muted)]">
                  Ask a question like “What are the key obligations?” or “Which dates are important?”
                </div>
              ) : (
                messages.map((message) => (
                  <div
                    key={message.id}
                    className={
                      message.role === "assistant"
                        ? "rounded-lg bg-[var(--color-subtle-violet)] px-3 py-2 text-sm text-[var(--color-text-secondary)]"
                        : "rounded-lg bg-[var(--color-surface-soft)] px-3 py-2 text-sm text-[var(--color-text)]"
                    }
                  >
                    <p className="mb-1 text-[11px] font-medium uppercase tracking-wide text-[var(--color-muted)]">
                      {message.role === "assistant" ? "AI" : "You"}
                    </p>
                    <p className="whitespace-pre-wrap">{message.content}</p>
                  </div>
                ))
              )}
            </div>

            <div className="border-t border-[var(--color-border)] p-3">
              <label className="sr-only" htmlFor="ask-input">
                Ask a question
              </label>
              <div className="flex gap-2">
                <input
                  id="ask-input"
                  className="input-base h-10"
                  placeholder="Ask a question about this document"
                  value={question}
                  disabled={!selectedDocument || loading}
                  onChange={(event) => setQuestion(event.target.value)}
                  onKeyDown={(event) => {
                    if (event.key === "Enter") {
                      event.preventDefault();
                      void askQuestion();
                    }
                  }}
                />
                <Button disabled={!canSend} onClick={() => void askQuestion()}>
                  {loading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : <Send className="h-4 w-4" />}
                  Ask
                </Button>
              </div>
            </div>
          </div>

          {error ? (
            <p className="mt-3 text-sm text-[var(--color-error)]">{error}</p>
          ) : null}

          {!selectedDocument ? (
            <p className="mt-3 text-sm text-[var(--color-muted)]">
              Select a document to begin.
            </p>
          ) : null}

          <p className="mt-3 text-xs text-[var(--color-muted)]">
            AI output is generated from provided document content and may be incomplete.
          </p>
        </Card>
      </section>
    </div>
  );
}
