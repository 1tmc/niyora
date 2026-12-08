export type UsageCategory =
  | "document_uploads"
  | "ai_questions"
  | "ai_summaries"
  | "document_simplification"
  | "information_extraction"
  | "translation"
  | "rewriting";

export type UsageEvent = {
  actorId: string;
  category: UsageCategory;
  units?: number;
  metadata?: Record<string, string | number | boolean>;
};

type UsageRecord = {
  totals: Record<UsageCategory, number>;
  updatedAt: number;
};

const usageStore = new Map<string, UsageRecord>();

function createEmptyTotals(): Record<UsageCategory, number> {
  return {
    document_uploads: 0,
    ai_questions: 0,
    ai_summaries: 0,
    document_simplification: 0,
    information_extraction: 0,
    translation: 0,
    rewriting: 0,
  };
}

export function trackUsage(event: UsageEvent) {
  const units = Math.max(1, Math.floor(event.units ?? 1));
  const existing = usageStore.get(event.actorId) ?? {
    totals: createEmptyTotals(),
    updatedAt: Date.now(),
  };

  existing.totals[event.category] += units;
  existing.updatedAt = Date.now();

  usageStore.set(event.actorId, existing);
}

export function getUsageSnapshot(actorId: string) {
  return usageStore.get(actorId) ?? {
    totals: createEmptyTotals(),
    updatedAt: Date.now(),
  };
}
