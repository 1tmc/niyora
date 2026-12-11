"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import { LifeBuoy, Mail, Search, Ticket } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";

type TicketItem = {
  id: string;
  reference: string;
  category: string;
  priority: string;
  status: string;
  statusLabel: string;
  subject: string;
  description: string;
  created_at: string;
  updated_at: string;
};

type TicketAttachment = {
  path: string;
  signedUrl: string | null;
  fileName: string;
};

type TicketReply = {
  id: string;
  ticket_id: string;
  user_id: string;
  message: string;
  created_at: string;
  attachments: TicketAttachment[];
};

type TicketDetails = {
  id: string;
  reference: string;
  category: string;
  priority: string;
  status: string;
  statusLabel: string;
  subject: string;
  description: string;
  created_at: string;
  updated_at: string;
  attachments: TicketAttachment[];
};

const knowledgeBase = [
  {
    id: "kb-1",
    title: "How document processing works",
    body: "Upload PDF or TXT files to extract text, then use Ask AI or Summaries for grounded analysis.",
    tags: ["upload", "pdf", "parsing", "summaries"],
  },
  {
    id: "kb-2",
    title: "Why uploads can fail",
    body: "Common causes include unsupported files, oversized files, or corrupted PDFs. Try re-exporting the source PDF before re-uploading.",
    tags: ["errors", "upload", "pdf"],
  },
  {
    id: "kb-3",
    title: "Resetting your password",
    body: "Use the reset flow from Settings or Forgot Password. You will receive a secure email link to set a new password.",
    tags: ["account", "security", "password"],
  },
  {
    id: "kb-4",
    title: "Understanding credit usage",
    body: "Every AI action logs usage records tied to your account. You can review totals in dashboard settings.",
    tags: ["usage", "credits", "billing"],
  },
  {
    id: "kb-5",
    title: "Improving answer quality",
    body: "Use specific questions, reference the relevant document, and request a concise output format for better responses.",
    tags: ["ask ai", "quality", "prompts"],
  },
];

function formatDate(value: string) {
  const date = new Date(value);
  if (Number.isNaN(date.getTime())) {
    return "-";
  }

  return new Intl.DateTimeFormat("en-US", {
    month: "short",
    day: "numeric",
    year: "numeric",
    hour: "numeric",
    minute: "2-digit",
  }).format(date);
}

function priorityLabel(priority: string) {
  return priority.charAt(0).toUpperCase() + priority.slice(1);
}

const supportEmail = process.env.NEXT_PUBLIC_SUPPORT_EMAIL?.trim() || null;

export default function SupportRoute() {
  const [tickets, setTickets] = useState<TicketItem[]>([]);
  const [loadingTickets, setLoadingTickets] = useState(true);
  const [ticketsError, setTicketsError] = useState<string | null>(null);

  const [activeTicketId, setActiveTicketId] = useState<string | null>(null);
  const [activeTicket, setActiveTicket] = useState<TicketDetails | null>(null);
  const [activeReplies, setActiveReplies] = useState<TicketReply[]>([]);
  const [loadingActiveTicket, setLoadingActiveTicket] = useState(false);
  const [activeTicketError, setActiveTicketError] = useState<string | null>(null);

  const [search, setSearch] = useState("");

  const [subject, setSubject] = useState("");
  const [category, setCategory] = useState("technical");
  const [priority, setPriority] = useState("normal");
  const [description, setDescription] = useState("");
  const [attachments, setAttachments] = useState<File[]>([]);
  const [createLoading, setCreateLoading] = useState(false);
  const [createError, setCreateError] = useState<string | null>(null);
  const [createFeedback, setCreateFeedback] = useState<string | null>(null);

  const [replyMessage, setReplyMessage] = useState("");
  const [replyAttachments, setReplyAttachments] = useState<File[]>([]);
  const [replyLoading, setReplyLoading] = useState(false);
  const [replyError, setReplyError] = useState<string | null>(null);

  const filteredKnowledgeBase = useMemo(() => {
    const query = search.trim().toLowerCase();
    if (!query) {
      return knowledgeBase;
    }

    return knowledgeBase.filter((entry) => {
      const source = `${entry.title} ${entry.body} ${entry.tags.join(" ")}`.toLowerCase();
      return source.includes(query);
    });
  }, [search]);

  async function loadTickets() {
    setLoadingTickets(true);
    setTicketsError(null);
    try {
      const response = await fetch("/api/support/tickets", { cache: "no-store" });
      const payload = (await response.json()) as { tickets?: TicketItem[]; error?: string };

      if (!response.ok || !payload.tickets) {
        throw new Error(payload.error || "Unable to load support tickets.");
      }

      setTickets(payload.tickets);

      if (!activeTicketId && payload.tickets.length > 0) {
        setActiveTicketId(payload.tickets[0].id);
      }
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load support tickets.";
      setTicketsError(message);
    } finally {
      setLoadingTickets(false);
    }
  }

  async function loadTicketDetails(ticketId: string) {
    setLoadingActiveTicket(true);
    setActiveTicketError(null);
    try {
      const response = await fetch(`/api/support/tickets/${ticketId}`, { cache: "no-store" });
      const payload = (await response.json()) as {
        ticket?: TicketDetails;
        replies?: TicketReply[];
        error?: string;
      };

      if (!response.ok || !payload.ticket) {
        throw new Error(payload.error || "Unable to load ticket details.");
      }

      setActiveTicket(payload.ticket);
      setActiveReplies(payload.replies ?? []);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to load ticket details.";
      setActiveTicketError(message);
      setActiveTicket(null);
      setActiveReplies([]);
    } finally {
      setLoadingActiveTicket(false);
    }
  }

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTickets();
  }, []);

  useEffect(() => {
    if (!activeTicketId) {
      setActiveTicket(null);
      setActiveReplies([]);
      return;
    }

    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadTicketDetails(activeTicketId);
  }, [activeTicketId]);

  const onCreateTicket = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    setCreateLoading(true);
    setCreateError(null);
    setCreateFeedback(null);

    try {
      const formData = new FormData();
      formData.set("subject", subject);
      formData.set("category", category);
      formData.set("priority", priority);
      formData.set("description", description);
      attachments.forEach((file) => formData.append("attachments", file));

      const response = await fetch("/api/support/tickets", {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as { ticket?: TicketItem; error?: string };
      if (!response.ok || !payload.ticket) {
        throw new Error(payload.error || "Unable to create support ticket.");
      }

      setCreateFeedback(`Support ticket ${payload.ticket.reference} created.`);
      setSubject("");
      setCategory("technical");
      setPriority("normal");
      setDescription("");
      setAttachments([]);
      await loadTickets();
      setActiveTicketId(payload.ticket.id);
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to create support ticket.";
      setCreateError(message);
    } finally {
      setCreateLoading(false);
    }
  };

  const onReply = async (event: React.FormEvent<HTMLFormElement>) => {
    event.preventDefault();
    if (!activeTicketId) {
      return;
    }

    setReplyLoading(true);
    setReplyError(null);

    try {
      const formData = new FormData();
      formData.set("message", replyMessage);
      replyAttachments.forEach((file) => formData.append("attachments", file));

      const response = await fetch(`/api/support/tickets/${activeTicketId}/replies`, {
        method: "POST",
        body: formData,
      });

      const payload = (await response.json()) as { error?: string };
      if (!response.ok) {
        throw new Error(payload.error || "Unable to send reply.");
      }

      setReplyMessage("");
      setReplyAttachments([]);
      await loadTicketDetails(activeTicketId);
      await loadTickets();
    } catch (error) {
      const message = error instanceof Error ? error.message : "Unable to send reply.";
      setReplyError(message);
    } finally {
      setReplyLoading(false);
    }
  };

  return (
    <section className="space-y-4">
      <div className="surface-card p-6 sm:p-7">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">
          Help & Support
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-secondary)]">
          Find answers quickly, contact support, and track your ticket history.
        </p>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Knowledge base" description="Search common answers and troubleshooting guidance." />
          <label className="field-with-icon-left block">
            <Search className="field-icon-left h-4 w-4" />
            <input
              value={search}
              onChange={(event) => setSearch(event.target.value)}
              className="input-base input-with-left-icon h-10"
              placeholder="Search topics, workflows, and issues"
            />
          </label>
          <div className="mt-4 space-y-3">
            {filteredKnowledgeBase.length === 0 ? (
              <p className="text-sm text-[var(--color-text-secondary)]">No matches found for your search.</p>
            ) : (
              filteredKnowledgeBase.map((item) => (
                <article key={item.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                  <h3 className="text-sm font-semibold text-[var(--color-text)]">{item.title}</h3>
                  <p className="mt-1 text-sm text-[var(--color-text-secondary)]">{item.body}</p>
                </article>
              ))
            )}
          </div>
        </Card>

        <Card>
          <CardHeader title="Contact" description="Direct support channels for your workspace." />
          <div className="space-y-3 text-sm text-[var(--color-text-secondary)]">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div className="flex items-center gap-2 text-[var(--color-text)]">
                <Mail className="h-4 w-4 text-[var(--color-primary)]" />
                <span className="font-medium">Support email</span>
              </div>
              {supportEmail ? (
                <a className="mt-2 inline-block text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]" href={`mailto:${supportEmail}`}>
                  {supportEmail}
                </a>
              ) : (
                <p className="mt-2">Email support is not configured, use the form below to create a ticket.</p>
              )}
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div className="flex items-center gap-2 text-[var(--color-text)]">
                <LifeBuoy className="h-4 w-4 text-[var(--color-primary)]" />
                <span className="font-medium">Coverage</span>
              </div>
              <p className="mt-2">Technical support, account issues, billing requests, and AI output concerns.</p>
            </div>
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div className="flex items-center gap-2 text-[var(--color-text)]">
                <Ticket className="h-4 w-4 text-[var(--color-primary)]" />
                <span className="font-medium">Ticketing</span>
              </div>
              <p className="mt-2">All tickets and replies are private and scoped to your account via RLS.</p>
            </div>
          </div>
        </Card>
      </div>

      <div className="grid gap-4 xl:grid-cols-3">
        <Card className="xl:col-span-2">
          <CardHeader title="Create support ticket" description="Share details and optional screenshots to get help faster." />
          <form className="space-y-4" onSubmit={onCreateTicket}>
            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Subject</span>
              <input
                className="input-base h-10"
                value={subject}
                onChange={(event) => setSubject(event.target.value)}
                placeholder="Short title for your issue"
                maxLength={180}
                required
              />
            </label>

            <div className="grid gap-3 sm:grid-cols-2">
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Category</span>
                <select
                  className="input-base input-select input-with-right-icon h-10"
                  value={category}
                  onChange={(event) => setCategory(event.target.value)}
                >
                  <option value="technical">Technical issue</option>
                  <option value="document_processing">Document processing</option>
                  <option value="ai_functionality">AI functionality</option>
                  <option value="account">Account</option>
                  <option value="billing">Billing</option>
                  <option value="other">Other</option>
                </select>
              </label>

              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Priority</span>
                <select
                  className="input-base input-select input-with-right-icon h-10"
                  value={priority}
                  onChange={(event) => setPriority(event.target.value)}
                >
                  <option value="low">Low</option>
                  <option value="normal">Normal</option>
                  <option value="high">High</option>
                </select>
              </label>
            </div>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Message</span>
              <textarea
                className="input-base min-h-[140px]"
                value={description}
                onChange={(event) => setDescription(event.target.value)}
                placeholder="Describe the issue, expected behavior, and what you have already tried."
                maxLength={8000}
                required
              />
            </label>

            <label className="block">
              <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Attachments (up to 3 images)</span>
              <input
                type="file"
                accept="image/png,image/jpeg,image/webp,image/gif"
                multiple
                className="input-base h-11 pt-2"
                onChange={(event) => {
                  const files = Array.from(event.target.files ?? []).slice(0, 3);
                  setAttachments(files);
                }}
              />
            </label>

            {attachments.length > 0 ? (
              <p className="text-xs text-[var(--color-text-secondary)]">
                Selected: {attachments.map((file) => file.name).join(", ")}
              </p>
            ) : null}

            {createError ? <p className="text-sm text-[var(--color-error)]">{createError}</p> : null}
            {createFeedback ? <p className="text-sm text-[var(--color-success)]">{createFeedback}</p> : null}

            <Button type="submit" disabled={createLoading}>
              {createLoading ? "Creating ticket..." : "Submit ticket"}
            </Button>
          </form>
        </Card>

        <Card>
          <CardHeader title="My tickets" description="Open and recent requests." />
          {loadingTickets ? <p className="text-sm text-[var(--color-text-secondary)]">Loading tickets...</p> : null}
          {ticketsError ? <p className="text-sm text-[var(--color-error)]">{ticketsError}</p> : null}
          {!loadingTickets && tickets.length === 0 ? (
            <p className="text-sm text-[var(--color-text-secondary)]">No tickets yet. Create your first ticket from the form.</p>
          ) : null}
          <div className="space-y-2">
            {tickets.map((ticket) => (
              <button
                key={ticket.id}
                type="button"
                onClick={() => setActiveTicketId(ticket.id)}
                className={`w-full rounded-xl border p-3 text-left transition-colors ${
                  ticket.id === activeTicketId
                    ? "border-[var(--color-border-strong)] bg-[var(--color-subtle-violet)]"
                    : "border-[var(--color-border)] bg-[var(--color-surface)] hover:bg-[var(--color-subtle-violet)]"
                }`}
              >
                <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">{ticket.reference}</p>
                <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">{ticket.subject}</p>
                <p className="mt-1 text-xs text-[var(--color-text-secondary)]">
                  {ticket.statusLabel} • {priorityLabel(ticket.priority)}
                </p>
              </button>
            ))}
          </div>
        </Card>
      </div>

      <Card>
        <CardHeader title="Ticket details" description="View status, attachments, and send follow-up replies." />
        {!activeTicketId ? (
          <p className="text-sm text-[var(--color-text-secondary)]">Select a ticket to view details.</p>
        ) : null}
        {loadingActiveTicket ? <p className="text-sm text-[var(--color-text-secondary)]">Loading ticket details...</p> : null}
        {activeTicketError ? <p className="text-sm text-[var(--color-error)]">{activeTicketError}</p> : null}

        {activeTicket ? (
          <div className="space-y-4">
            <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
              <div className="flex flex-wrap items-center gap-x-3 gap-y-1 text-xs text-[var(--color-text-secondary)]">
                <span>{activeTicket.reference}</span>
                <span>•</span>
                <span>{activeTicket.statusLabel}</span>
                <span>•</span>
                <span>{priorityLabel(activeTicket.priority)}</span>
                <span>•</span>
                <span>{formatDate(activeTicket.created_at)}</span>
              </div>
              <h3 className="mt-2 text-base font-semibold text-[var(--color-text)]">{activeTicket.subject}</h3>
              <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--color-text-secondary)]">{activeTicket.description}</p>

              {activeTicket.attachments.length > 0 ? (
                <div className="mt-3 space-y-2">
                  <p className="text-xs font-medium uppercase tracking-wide text-[var(--color-muted)]">Attachments</p>
                  <div className="flex flex-wrap gap-2">
                    {activeTicket.attachments.map((attachment) => (
                      <a
                        key={attachment.path}
                        href={attachment.signedUrl ?? undefined}
                        target={attachment.signedUrl ? "_blank" : undefined}
                        rel={attachment.signedUrl ? "noreferrer" : undefined}
                        className="rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                      >
                        {attachment.fileName}
                      </a>
                    ))}
                  </div>
                </div>
              ) : null}
            </div>

            <div className="space-y-3">
              {activeReplies.length === 0 ? (
                <p className="text-sm text-[var(--color-text-secondary)]">No replies yet.</p>
              ) : (
                activeReplies.map((reply) => (
                  <article key={reply.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-3">
                    <p className="text-xs text-[var(--color-muted)]">{formatDate(reply.created_at)}</p>
                    <p className="mt-2 whitespace-pre-wrap text-sm text-[var(--color-text-secondary)]">{reply.message}</p>
                    {reply.attachments.length > 0 ? (
                      <div className="mt-2 flex flex-wrap gap-2">
                        {reply.attachments.map((attachment) => (
                          <a
                            key={attachment.path}
                            href={attachment.signedUrl ?? undefined}
                            target={attachment.signedUrl ? "_blank" : undefined}
                            rel={attachment.signedUrl ? "noreferrer" : undefined}
                            className="rounded-lg border border-[var(--color-border)] px-2.5 py-1 text-xs text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                          >
                            {attachment.fileName}
                          </a>
                        ))}
                      </div>
                    ) : null}
                  </article>
                ))
              )}
            </div>

            <form className="space-y-3" onSubmit={onReply}>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Reply</span>
                <textarea
                  className="input-base min-h-[110px]"
                  value={replyMessage}
                  onChange={(event) => setReplyMessage(event.target.value)}
                  maxLength={8000}
                  required
                />
              </label>
              <label className="block">
                <span className="mb-1.5 block text-sm font-medium text-[var(--color-text)]">Reply attachments (optional)</span>
                <input
                  type="file"
                  accept="image/png,image/jpeg,image/webp,image/gif"
                  multiple
                  className="input-base h-11 pt-2"
                  onChange={(event) => {
                    const files = Array.from(event.target.files ?? []).slice(0, 3);
                    setReplyAttachments(files);
                  }}
                />
              </label>
              {replyAttachments.length > 0 ? (
                <p className="text-xs text-[var(--color-text-secondary)]">
                  Selected: {replyAttachments.map((file) => file.name).join(", ")}
                </p>
              ) : null}
              {replyError ? <p className="text-sm text-[var(--color-error)]">{replyError}</p> : null}
              <Button type="submit" disabled={replyLoading}>
                {replyLoading ? "Sending reply..." : "Send reply"}
              </Button>
            </form>
          </div>
        ) : null}
      </Card>

      <Card className="p-4">
        <div className="flex flex-wrap items-center gap-x-4 gap-y-2 text-sm text-[var(--color-text-secondary)]">
          <Link href="/privacy" className="hover:text-[var(--color-text)]">Privacy Policy</Link>
          <Link href="/terms" className="hover:text-[var(--color-text)]">Terms of Service</Link>
          <Link href="/dashboard/settings" className="hover:text-[var(--color-text)]">Settings</Link>
        </div>
      </Card>
    </section>
  );
}
