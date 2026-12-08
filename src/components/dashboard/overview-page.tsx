"use client";

import Link from "next/link";
import { useEffect, useMemo, useState } from "react";
import {
  ArrowRight,
  Clock3,
  FileText,
  Filter,
  MessageSquareText,
  Search,
  Sparkles,
  Upload,
  LoaderCircle,
} from "lucide-react";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type OverviewDocument = {
  id: string;
  fileName: string;
  type: "PDF" | "TXT";
  addedLabel: string;
  addedAt: number;
  status: "Ready" | "Processing" | "Failed";
};

type DashboardStats = {
  totalDocuments: number;
  processedDocuments: number;
  aiConversations: number;
  usageCredits: number;
};

const quickActions = [
  {
    title: "Simplify a Document",
    description: "Turn difficult language into clear explanations.",
    href: "/dashboard/upload",
    icon: FileText,
  },
  {
    title: "Summarise a Document",
    description: "Generate concise AI summaries with key takeaways.",
    href: "/dashboard/summaries",
    icon: Sparkles,
  },
  {
    title: "Ask AI About a Document",
    description: "Ask direct questions and get grounded answers.",
    href: "/dashboard/ask",
    icon: MessageSquareText,
  },
] as const;

function statusVariant(status: OverviewDocument["status"]) {
  if (status === "Ready") {
    return "success" as const;
  }

  if (status === "Failed") {
    return "error" as const;
  }

  return "neutral" as const;
}

export function OverviewPage() {
  const [documents, setDocuments] = useState<OverviewDocument[]>([]);
  const [stats, setStats] = useState<DashboardStats>({
    totalDocuments: 0,
    processedDocuments: 0,
    aiConversations: 0,
    usageCredits: 0,
  });
  const [search, setSearch] = useState("");
  const [typeFilter, setTypeFilter] = useState<"All" | OverviewDocument["type"]>("All");
  const [sortBy, setSortBy] = useState<"newest" | "oldest" | "name">("newest");
  const [loading, setLoading] = useState(true);
  const [errorMessage, setErrorMessage] = useState<string | null>(null);

  const loadData = async () => {
    setLoading(true);
    setErrorMessage(null);

    try {
      const [docsResponse, statsResponse] = await Promise.all([
        fetch("/api/documents", { cache: "no-store" }),
        fetch("/api/dashboard/stats", { cache: "no-store" }),
      ]);

      const docsPayload = (await docsResponse.json()) as {
        error?: string;
        documents?: OverviewDocument[];
      };
      const statsPayload = (await statsResponse.json()) as {
        error?: string;
        totalDocuments?: number;
        processedDocuments?: number;
        aiConversations?: number;
        usageCredits?: number;
      };

      if (!docsResponse.ok) {
        throw new Error(docsPayload.error || "Unable to load documents.");
      }

      if (!statsResponse.ok) {
        throw new Error(statsPayload.error || "Unable to load dashboard stats.");
      }

      setDocuments(docsPayload.documents ?? []);
      setStats({
        totalDocuments: statsPayload.totalDocuments ?? 0,
        processedDocuments: statsPayload.processedDocuments ?? 0,
        aiConversations: statsPayload.aiConversations ?? 0,
        usageCredits: statsPayload.usageCredits ?? 0,
      });
    } catch (loadError) {
      setErrorMessage(loadError instanceof Error ? loadError.message : "Unable to load dashboard data.");
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => {
    // eslint-disable-next-line react-hooks/set-state-in-effect
    void loadData();
  }, []);

  const filteredDocuments = useMemo(() => {
    const query = search.trim().toLowerCase();

    return documents
      .filter((doc) => {
        const matchesSearch = query.length === 0 || doc.fileName.toLowerCase().includes(query);
        const matchesType = typeFilter === "All" || doc.type === typeFilter;
        return matchesSearch && matchesType;
      })
      .sort((a, b) => {
        if (sortBy === "name") {
          return a.fileName.localeCompare(b.fileName);
        }

        if (sortBy === "oldest") {
          return a.addedAt - b.addedAt;
        }

        return b.addedAt - a.addedAt;
      })
      .slice(0, 6);
  }, [documents, search, sortBy, typeFilter]);

  return (
    <div className="space-y-6">
      <section className="surface-card p-6 sm:p-7">
        <p className="text-sm font-medium text-[var(--color-primary)]">Welcome back to Niyora.</p>
        <h2 className="mt-1 text-2xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">
          Your intelligent document workspace.
        </h2>
        <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
          Manage your documents, generate summaries and ask questions with AI.
        </p>
        <div className="mt-5">
          <Link href="/dashboard/upload">
            <Button>
              <Upload className="h-4 w-4" />
              Upload a document
            </Button>
          </Link>
        </div>
      </section>

      <section className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4" aria-label="Statistics">
        {loading ? (
          <Card className="col-span-full p-5 text-sm text-[var(--color-text-secondary)]">
            <span className="inline-flex items-center gap-2">
              <LoaderCircle className="h-4 w-4 animate-spin" />
              Loading dashboard metrics...
            </span>
          </Card>
        ) : (
          [
            { label: "Total Documents", value: String(stats.totalDocuments) },
            { label: "Documents Processed", value: String(stats.processedDocuments) },
            { label: "AI Conversations", value: String(stats.aiConversations) },
            { label: "Usage Credits", value: String(stats.usageCredits) },
          ].map((stat) => (
            <Card key={stat.label} className="p-5">
              <p className="text-sm text-[var(--color-text-secondary)]">{stat.label}</p>
              <p className="mt-2 text-3xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">{stat.value}</p>
            </Card>
          ))
        )}
      </section>

      <section>
        <h3 className="mb-3 text-lg font-semibold text-[var(--color-text)]">Quick Actions</h3>
        <div className="grid gap-4 lg:grid-cols-3">
          {quickActions.map((action) => {
            const Icon = action.icon;
            return (
              <Link key={action.title} href={action.href}>
                <Card className="group h-full p-5 transition-colors hover:bg-[var(--color-surface-soft)]">
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[var(--color-subtle-violet)] text-[var(--color-primary)]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h4 className="text-base font-semibold text-[var(--color-text)]">{action.title}</h4>
                  <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">{action.description}</p>
                  <p className="mt-4 inline-flex items-center gap-1 text-sm font-medium text-[var(--color-primary)]">
                    Open
                    <ArrowRight className="h-4 w-4" />
                  </p>
                </Card>
              </Link>
            );
          })}
        </div>
      </section>

      <section className="surface-card p-5 sm:p-6">
        <div className="mb-4 flex flex-col gap-3 md:flex-row md:items-center md:justify-between">
          <div>
            <h3 className="text-lg font-semibold text-[var(--color-text)]">Recent Documents</h3>
            <p className="mt-1 text-sm text-[var(--color-text-secondary)]">Your latest uploaded documents.</p>
          </div>
        </div>

        <div className="mb-4 grid gap-3 sm:grid-cols-2 lg:grid-cols-3">
          <label className="relative sm:col-span-2">
            <Search className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <span className="sr-only">Search documents</span>
            <input
              type="search"
              className="input-base h-10 pl-9"
              placeholder="Search documents"
              value={search}
              onChange={(event) => setSearch(event.target.value)}
            />
          </label>

          <label className="relative">
            <Filter className="pointer-events-none absolute left-3 top-1/2 h-4 w-4 -translate-y-1/2 text-[var(--color-muted)]" />
            <span className="sr-only">Filter by type</span>
            <select
              className="input-base h-10 appearance-none pl-9"
              value={typeFilter}
              onChange={(event) =>
                setTypeFilter(event.target.value as "All" | OverviewDocument["type"])
              }
            >
              <option value="All">All file types</option>
              <option value="PDF">PDF</option>
              <option value="TXT">TXT</option>
            </select>
          </label>

          <label>
            <span className="sr-only">Sort documents</span>
            <select
              className="input-base h-10"
              value={sortBy}
              onChange={(event) =>
                setSortBy(event.target.value as "newest" | "oldest" | "name")
              }
            >
              <option value="newest">Sort: Newest</option>
              <option value="oldest">Sort: Oldest</option>
              <option value="name">Sort: Name</option>
            </select>
          </label>
        </div>

        {errorMessage ? (
          <div className="rounded-xl border border-[var(--color-error)] bg-[var(--color-subtle-violet)] p-4 text-sm text-[var(--color-error)]">
            {errorMessage}
          </div>
        ) : null}

        {!loading && filteredDocuments.length === 0 ? (
          <div className="rounded-xl border border-dashed border-[var(--color-border-strong)] bg-[var(--color-surface-soft)] p-8 text-center">
            <p className="text-base font-medium text-[var(--color-text)]">No documents found</p>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Try adjusting search or filters, or upload your first document.
            </p>
          </div>
        ) : (
          <div className="space-y-3">
            {filteredDocuments.map((doc) => (
              <article key={doc.id} className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-4">
                <div className="flex items-start justify-between gap-3">
                  <div>
                    <h4 className="text-sm font-semibold text-[var(--color-text)]">{doc.fileName}</h4>
                    <p className="mt-1 text-xs text-[var(--color-muted)]">
                      {doc.type} · {doc.addedLabel}
                    </p>
                  </div>
                  <Badge variant={statusVariant(doc.status)}>{doc.status}</Badge>
                </div>
                <div className="mt-3 flex items-center justify-between">
                  <span className="inline-flex items-center gap-1 text-xs text-[var(--color-muted)]">
                    <Clock3 className="h-3.5 w-3.5" />
                    Added {doc.addedLabel}
                  </span>
                  <Link href={`/dashboard/documents/${doc.id}`}>
                    <Button size="sm" variant="secondary">View</Button>
                  </Link>
                </div>
              </article>
            ))}
          </div>
        )}
      </section>
    </div>
  );
}
