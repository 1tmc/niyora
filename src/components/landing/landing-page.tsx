"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useEffect, useRef, useState } from "react";
import { AnimatePresence, motion, useReducedMotion } from "motion/react";
import {
  Briefcase,
  Building2,
  CheckCircle2,
  FileDigit,
  FileSearch,
  FileSignature,
  FileText,
  GraduationCap,
  Heart,
  Languages,
  LoaderCircle,
  MessageSquareText,
  ScanText,
  Sparkles,
  TextCursorInput,
  Upload,
  Wallet,
  X,
} from "lucide-react";
import { NiyoraLogo } from "@/components/brand/niyora-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";
import { ThemeToggle } from "@/components/ui/theme-toggle";
import { cn } from "@/lib/cn";

type ShowcaseTab = "features" | "how" | "use-cases" | "pricing";

type PricingPlan = {
  name: "Basic" | "Standard" | "Business";
  monthlyPrice: string;
  highlighted?: boolean;
  features: string[];
  ctaLabel: string;
  ctaHref: string;
};

const headlineText = "Documents, understood.";
const rotatingHeroLines = [
  "Summaries that stay grounded in your source.",
  "Answers you can verify in seconds.",
  "Clarity for legal, business and personal documents.",
] as const;

const showcaseTabs: Array<{ key: ShowcaseTab; label: string }> = [
  { key: "features", label: "Features" },
  { key: "how", label: "How it works" },
  { key: "use-cases", label: "Use cases" },
  { key: "pricing", label: "Pricing" },
];

const featureItems = [
  {
    title: "Simplify Documents",
    description: "Turn complicated language into straightforward explanations.",
    icon: Sparkles,
  },
  {
    title: "AI Summaries",
    description: "Get concise summaries and important takeaways.",
    icon: FileText,
  },
  {
    title: "Ask Your Documents",
    description: "Ask questions and receive grounded answers instantly.",
    icon: MessageSquareText,
  },
  {
    title: "Extract Key Information",
    description: "Identify important dates, amounts and responsibilities.",
    icon: FileSearch,
  },
  {
    title: "Rewrite Content",
    description: "Make text clearer, shorter, sharper or more formal.",
    icon: TextCursorInput,
  },
  {
    title: "Translate Documents",
    description: "Understand documents across languages with confidence.",
    icon: Languages,
  },
] as const;

const useCaseItems = [
  {
    title: "Business documents",
    icon: Building2,
    accent: "Project proposals and partner agreements.",
  },
  {
    title: "Employment contracts",
    icon: FileSignature,
    accent: "Offers, policies and legal clauses.",
  },
  {
    title: "Academic research",
    icon: GraduationCap,
    accent: "Long papers and dense references.",
  },
  {
    title: "Financial documents",
    icon: Wallet,
    accent: "Statements, forecasts and records.",
  },
  {
    title: "Administrative documents",
    icon: FileDigit,
    accent: "Forms, notices and procedures.",
  },
  {
    title: "Everyday paperwork",
    icon: Briefcase,
    accent: "Bills, letters and personal records.",
  },
] as const;

const pricingPlans: PricingPlan[] = [
  {
    name: "Basic",
    monthlyPrice: "€0.99/month",
    features: [
      "50 monthly credits.",
      "Up to 25 uploads.",
      "Up to 25 AI questions.",
      "Basic summaries and simplification.",
    ],
    ctaLabel: "Start Basic",
    ctaHref: "/signup?plan=basic",
  },
  {
    name: "Standard",
    monthlyPrice: "€2.00/month",
    highlighted: true,
    features: [
      "100 monthly credits.",
      "Up to 50 uploads.",
      "Up to 50 AI questions.",
      "Advanced summaries, extraction, rewriting and limited translation.",
    ],
    ctaLabel: "Choose Standard",
    ctaHref: "/signup?plan=standard",
  },
  {
    name: "Business",
    monthlyPrice: "€2.50/month",
    features: [
      "Unlimited uploads and questions subject to fair-use limits.",
      "Full AI document toolkit.",
      "Document comparison.",
      "Advanced extraction.",
      "Full translation.",
      "Priority processing and support.",
    ],
    ctaLabel: "Go Business",
    ctaHref: "/signup?plan=business",
  },
];

const STORY_VIEWED_KEY = "niyora-story-viewed";

function getTrialUsedPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem("niyora-trial-used") === "true";
}

function getStoryViewedPreference() {
  if (typeof window === "undefined") {
    return false;
  }

  return window.localStorage.getItem(STORY_VIEWED_KEY) === "true";
}

const panelContainerVariants = {
  hidden: { opacity: 0, y: 8 },
  show: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.28, ease: "easeOut" },
  },
  exit: {
    opacity: 0,
    y: -8,
    transition: { duration: 0.2, ease: "easeIn" },
  },
} as const;

const staggerContainerVariants = {
  hidden: {},
  show: {
    transition: {
      staggerChildren: 0.055,
      delayChildren: 0.03,
    },
  },
} as const;

const staggerItemVariants = {
  hidden: { opacity: 0, y: 8, scale: 0.99 },
  show: {
    opacity: 1,
    y: 0,
    scale: 1,
    transition: {
      type: "spring",
      stiffness: 280,
      damping: 24,
      mass: 0.75,
    },
  },
} as const;

function ProductPreview({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.div
      className="surface-card glass-luxe relative overflow-hidden rounded-3xl p-4 sm:p-5"
      initial={reducedMotion ? false : { opacity: 0, y: 10 }}
      animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
      transition={{ duration: 0.32 }}
    >
      <div className="glass-orb glass-orb-violet right-[-48px] top-[-44px]" />
      <div className="glass-orb glass-orb-blue bottom-[-56px] left-[-44px]" />
      <div className="pointer-events-none absolute inset-x-0 top-0 h-24 bg-[var(--color-subtle-violet)]" />

      <div className="relative space-y-3">
        <div className="glass-luxe-soft relative rounded-2xl p-3.5">
          <div className="mb-2 flex items-center justify-between">
            <p className="text-[0.7rem] font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
              Workspace pulse
            </p>
            <Badge variant="neutral">Active</Badge>
          </div>
          <div className="grid grid-cols-3 gap-2 text-center">
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-2">
              <p className="text-[0.66rem] uppercase tracking-wide text-[var(--color-muted)]">Docs</p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">24</p>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-2">
              <p className="text-[0.66rem] uppercase tracking-wide text-[var(--color-muted)]">Q&A</p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">126</p>
            </div>
            <div className="rounded-lg border border-[var(--color-border)] bg-[var(--color-surface-soft)] p-2">
              <p className="text-[0.66rem] uppercase tracking-wide text-[var(--color-muted)]">Saved</p>
              <p className="mt-1 text-sm font-semibold text-[var(--color-text)]">8.4h</p>
            </div>
          </div>
        </div>

        <div className="glass-luxe-soft rounded-2xl p-3.5">
          <div className="flex items-center justify-between border-b border-[var(--color-border)] pb-2.5">
            <div className="flex items-center gap-2 text-sm font-semibold text-[var(--color-text)]">
              <FileText className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              Employment Agreement.pdf
            </div>
            <Badge variant="neutral">Live</Badge>
          </div>
          <div className="mt-3 grid gap-2 text-[0.8rem] leading-5 text-[var(--color-text-secondary)]">
            <p>Section 4.2: Termination requires 30 days written notice from either party.</p>
            <p>Section 5.1: Confidential information remains protected after employment ends.</p>
          </div>
        </div>

        <div className="grid gap-3 sm:grid-cols-2">
          <div className="glass-luxe-soft rounded-2xl p-3.5">
            <div className="mb-2 flex items-center gap-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">
              <Sparkles className="h-4 w-4" aria-hidden="true" />
              Simplified summary
            </div>
            <p className="text-sm leading-6 text-[var(--color-text-secondary)]">
              Fixed-term agreement with defined compensation, confidentiality obligations and a 30-day notice window.
            </p>
          </div>

          <div className="glass-luxe-soft relative rounded-2xl p-3.5">
            <div className="glass-orb glass-orb-magenta bottom-[-58px] right-[-44px]" />
            <div className="mb-2 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-primary)]">AI Q&A</div>
            <p className="text-sm text-[var(--color-text)]">
              <span className="font-semibold">Q:</span> Can either side end the contract early?
            </p>
            <p className="mt-1 text-sm leading-6 text-[var(--color-text-secondary)]">
              <span className="font-semibold text-[var(--color-text)]">A:</span> Yes, with written notice at least 30 days before termination.
            </p>
          </div>
        </div>
      </div>
    </motion.div>
  );
}

function FeaturesPanel({
  trialText,
  trialAction,
  trialResult,
  trialDisclaimer,
  trialError,
  trialLoading,
  trialUsed,
  reducedMotion,
  onTrialTextChange,
  onTrialActionChange,
  onRunTrial,
}: {
  trialText: string;
  trialAction: "simplify" | "summarise";
  trialResult: string | null;
  trialDisclaimer: string | null;
  trialError: string | null;
  trialLoading: boolean;
  trialUsed: boolean;
  reducedMotion: boolean;
  onTrialTextChange: (value: string) => void;
  onTrialActionChange: (value: "simplify" | "summarise") => void;
  onRunTrial: () => void;
}) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="space-y-4"
      transition={reducedMotion ? { duration: 0 } : undefined}
    >
      <motion.div
        variants={staggerItemVariants}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:grid sm:gap-3 sm:overflow-visible sm:pb-0 sm:snap-none sm:grid-cols-2 xl:grid-cols-3"
      >
        {featureItems.map((item) => {
          const Icon = item.icon;
          return (
            <Card
              key={item.title}
              className="glass-luxe group relative min-w-[84%] snap-start overflow-hidden p-4 transition-transform duration-300 hover:-translate-y-0.5 sm:min-w-0"
            >
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <h3 className="text-sm font-semibold text-[var(--color-text)]">{item.title}</h3>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">{item.description}</p>
            </Card>
          );
        })}
      </motion.div>

      <motion.div variants={staggerItemVariants} className="glass-luxe-strong rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between gap-3">
          <p className="text-sm font-semibold text-[var(--color-text)]">Try a one-time AI preview</p>
          <Badge variant="neutral">Guest demo</Badge>
        </div>

        {trialUsed ? (
          <div className="space-y-3">
            <p className="text-sm text-[var(--color-text-secondary)]">
              Your one-time preview has been used. Continue with full access after account creation.
            </p>
            <div className="flex flex-wrap gap-2">
              <Link href="/signup">
                <Button size="sm">Get started</Button>
              </Link>
              <Link
                href="/login"
                className="inline-flex h-9 items-center text-sm text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]"
              >
                Sign in
              </Link>
            </div>
          </div>
        ) : (
          <div className="grid gap-3 md:grid-cols-[minmax(0,1.3fr)_minmax(0,0.7fr)]">
            <textarea
              value={trialText}
              onChange={(event) => onTrialTextChange(event.target.value)}
              className="input-base min-h-[112px] resize-y"
              placeholder="Paste a paragraph and run a quick AI operation..."
              aria-label="Trial text"
            />
            <div>
              <div className="grid gap-2">
                <button
                  type="button"
                  className={cn(
                    "rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                    trialAction === "simplify"
                      ? "border-[var(--color-primary)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]"
                      : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]",
                  )}
                  onClick={() => onTrialActionChange("simplify")}
                >
                  Simplify
                </button>
                <button
                  type="button"
                  className={cn(
                    "rounded-lg border px-3 py-2 text-left text-sm transition-colors",
                    trialAction === "summarise"
                      ? "border-[var(--color-primary)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]"
                      : "border-[var(--color-border)] text-[var(--color-text-secondary)] hover:bg-[var(--color-subtle-violet)]",
                  )}
                  onClick={() => onTrialActionChange("summarise")}
                >
                  Summarise
                </button>
              </div>
              <Button
                className="mt-3 w-full"
                size="sm"
                onClick={onRunTrial}
                disabled={trialLoading || trialText.trim().length === 0}
              >
                {trialLoading ? <LoaderCircle className="h-4 w-4 animate-spin" /> : null}
                {trialLoading ? "Processing" : "Try Niyora AI"}
              </Button>
            </div>
          </div>
        )}

        {trialError ? <p className="mt-3 text-xs text-[var(--color-error)]">{trialError}</p> : null}

        {trialResult ? (
          <div className="glass-luxe mt-3 rounded-xl p-3">
            <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">AI Result</p>
            <p className="mt-1 whitespace-pre-wrap text-sm leading-6 text-[var(--color-text-secondary)]">{trialResult}</p>
            {trialDisclaimer ? <p className="mt-2 text-xs text-[var(--color-muted)]">{trialDisclaimer}</p> : null}
          </div>
        ) : null}
      </motion.div>
    </motion.div>
  );
}

function HowItWorksPanel({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="space-y-4"
      transition={reducedMotion ? { duration: 0 } : undefined}
    >
      <motion.div
        variants={staggerItemVariants}
        className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 md:grid md:gap-3 md:overflow-visible md:pb-0 md:snap-none md:grid-cols-3"
      >
        {[
          {
            title: "Upload your document",
            description: "Bring your PDF or text file into a secure workspace.",
            icon: Upload,
          },
          {
            title: "Choose what you need",
            description: "Pick simplify, summary, extraction, rewrite or Q&A.",
            icon: ScanText,
          },
          {
            title: "Understand your document",
            description: "Get fast, grounded output for better decisions.",
            icon: CheckCircle2,
          },
        ].map((step, index) => {
          const Icon = step.icon;
          return (
            <Card key={step.title} className="glass-luxe relative min-w-[84%] snap-start p-4 md:min-w-0">
              {index < 2 ? (
                <div className="pointer-events-none absolute right-[-0.8rem] top-1/2 hidden h-px w-5 bg-[var(--color-border-strong)] md:block" />
              ) : null}
              <div className="mb-3 inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]">
                <Icon className="h-4.5 w-4.5" />
              </div>
              <p className="text-sm font-semibold text-[var(--color-text)]">{step.title}</p>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">{step.description}</p>
            </Card>
          );
        })}
      </motion.div>

      <motion.div variants={staggerItemVariants} className="glass-luxe-strong rounded-2xl p-4">
        <div className="mb-3 flex items-center justify-between border-b border-[var(--color-border)] pb-2">
          <p className="text-sm font-semibold text-[var(--color-text)]">Mini workflow preview</p>
          <Badge variant="neutral">Live model</Badge>
        </div>
        <div className="grid gap-3 lg:grid-cols-[1.05fr_0.95fr]">
          <div className="glass-luxe-soft rounded-xl p-3">
            <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Input document</p>
            <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
              Employment Contract.pdf is uploaded and ready for analysis.
            </p>
            <div className="mt-3 rounded-md border border-[var(--color-border)] bg-[var(--color-surface-strong)] p-2 text-xs text-[var(--color-muted)]">
              12 pages • 1.8 MB • Processing complete
            </div>
          </div>

          <div className="space-y-2">
            <div className="glass-luxe-soft rounded-xl p-3 text-sm text-[var(--color-text-secondary)]">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">Action</p>
              <p className="mt-1">Summarise obligations and termination terms.</p>
            </div>
            <div className="glass-luxe-soft rounded-xl p-3 text-sm text-[var(--color-text-secondary)]">
              <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-primary)]">Output</p>
              <p className="mt-1">30-day notice required. Confidentiality survives termination.</p>
            </div>
          </div>
        </div>
      </motion.div>
    </motion.div>
  );
}

function UseCasesPanel({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 sm:grid sm:gap-3 sm:overflow-visible sm:pb-0 sm:snap-none sm:grid-cols-2 xl:grid-cols-3"
      transition={reducedMotion ? { duration: 0 } : undefined}
    >
      {useCaseItems.map((item) => {
        const Icon = item.icon;
        return (
          <motion.div key={item.title} variants={staggerItemVariants} className="min-w-[84%] snap-start sm:min-w-0">
            <Card className="glass-luxe group overflow-hidden p-4 transition-all duration-300 hover:-translate-y-0.5">
              <div className="mb-3 flex items-center justify-between">
                <div className="inline-flex h-9 w-9 items-center justify-center rounded-lg border border-[var(--color-border)] bg-[var(--color-subtle-violet)] text-[var(--color-primary)]">
                  <Icon className="h-4.5 w-4.5" />
                </div>
                <div className="h-8 w-16 rounded-md border border-[var(--color-border)] bg-[linear-gradient(120deg,rgba(109,74,255,0.18),rgba(69,145,255,0.1))]" />
              </div>
              <p className="text-sm font-semibold text-[var(--color-text)]">{item.title}</p>
              <p className="mt-1 text-xs leading-5 text-[var(--color-text-secondary)]">{item.accent}</p>
            </Card>
          </motion.div>
        );
      })}
    </motion.div>
  );
}

function PricingPanel({ reducedMotion }: { reducedMotion: boolean }) {
  return (
    <motion.div
      variants={staggerContainerVariants}
      initial="hidden"
      whileInView="show"
      viewport={{ once: true, amount: 0.2 }}
      className="flex snap-x snap-mandatory gap-3 overflow-x-auto overscroll-x-contain pb-2 xl:grid xl:gap-3 xl:overflow-visible xl:pb-0 xl:snap-none xl:grid-cols-3"
      transition={reducedMotion ? { duration: 0 } : undefined}
    >
      {pricingPlans.map((plan) => (
        <motion.div key={plan.name} variants={staggerItemVariants} className="h-full min-w-[84%] snap-start xl:min-w-0">
          <Card
            className={cn(
              "glass-luxe h-full p-4",
              plan.highlighted
                ? "glass-luxe-strong border-[var(--color-primary)] shadow-[var(--shadow-glow)]"
                : "",
            )}
          >
            <div className="flex h-full flex-col">
              <div className="mb-3 flex items-start justify-between gap-3">
                <div>
                  <p className="text-base font-semibold text-[var(--color-text)]">{plan.name}</p>
                  <p className="text-sm text-[var(--color-text-secondary)]">{plan.monthlyPrice}</p>
                </div>
                {plan.highlighted ? <Badge>Recommended</Badge> : null}
              </div>

              <ul className="flex-1 space-y-1.5 text-xs leading-5 text-[var(--color-text-secondary)]">
                {plan.features.map((feature) => (
                  <li key={`${plan.name}-${feature}`} className="flex gap-2">
                    <CheckCircle2 className="mt-0.5 h-3.5 w-3.5 shrink-0 text-[var(--color-primary)]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>

              <div className="mt-4">
                <Link href={plan.ctaHref}>
                  <Button className="w-full" variant={plan.highlighted ? "primary" : "secondary"} size="sm">
                    {plan.ctaLabel}
                  </Button>
                </Link>
              </div>
            </div>
          </Card>
        </motion.div>
      ))}
    </motion.div>
  );
}

export function LandingPage() {
  const [activeShowcase, setActiveShowcase] = useState<ShowcaseTab>("features");
  const [typedCount, setTypedCount] = useState(0);
  const [activeHeroLine, setActiveHeroLine] = useState(0);
  const [trialText, setTrialText] = useState("");
  const [trialAction, setTrialAction] = useState<"simplify" | "summarise">("simplify");
  const [trialResult, setTrialResult] = useState<string | null>(null);
  const [trialDisclaimer, setTrialDisclaimer] = useState<string | null>(null);
  const [trialError, setTrialError] = useState<string | null>(null);
  const [trialLoading, setTrialLoading] = useState(false);
  const [trialUsed, setTrialUsed] = useState(getTrialUsedPreference);
  const [storyViewed, setStoryViewed] = useState(getStoryViewedPreference);
  const [storyOpen, setStoryOpen] = useState(false);
  const showcaseRef = useRef<HTMLElement | null>(null);
  const router = useRouter();
  const reducedMotion = !!useReducedMotion();

  const typedHeadline = reducedMotion ? headlineText : headlineText.slice(0, typedCount);
  const activeShowcaseIndex = showcaseTabs.findIndex((tab) => tab.key === activeShowcase);

  const activateShowcase = (next: ShowcaseTab) => {
    if (next === activeShowcase) {
      return;
    }

    setActiveShowcase(next);
  };

  const scrollToShowcase = (tab?: ShowcaseTab) => {
    if (tab) {
      activateShowcase(tab);
    }

    showcaseRef.current?.scrollIntoView({ behavior: reducedMotion ? "auto" : "smooth", block: "start" });
  };

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setTypedCount((previousCount) => {
        if (previousCount >= headlineText.length) {
          window.clearInterval(timer);
          return previousCount;
        }

        return previousCount + 1;
      });
    }, 60);

    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  useEffect(() => {
    if (reducedMotion) {
      return;
    }

    const timer = window.setInterval(() => {
      setActiveHeroLine((previous) => (previous + 1) % rotatingHeroLines.length);
    }, 2600);

    return () => window.clearInterval(timer);
  }, [reducedMotion]);

  const runTrial = async () => {
    const value = trialText.trim();
    if (!value || trialUsed || trialLoading) {
      return;
    }

    setTrialLoading(true);
    setTrialError(null);

    try {
      const response = await fetch("/api/ai/trial", {
        method: "POST",
        headers: {
          "Content-Type": "application/json",
        },
        body: JSON.stringify({
          text: value,
          action: trialAction,
        }),
      });

      const payload = (await response.json()) as {
        error?: string;
        trialUsed?: boolean;
        result?: {
          result: string;
          disclaimer: string;
        };
      };

      if (!response.ok || !payload.result) {
        if (payload.trialUsed) {
          setTrialUsed(true);
          window.localStorage.setItem("niyora-trial-used", "true");
        }
        throw new Error(payload.error || "Unable to run the trial right now.");
      }

      setTrialResult(payload.result.result);
      setTrialDisclaimer(payload.result.disclaimer);
      setTrialUsed(true);
      window.localStorage.setItem("niyora-trial-used", "true");
    } catch (error) {
      setTrialError(error instanceof Error ? error.message : "Unable to run trial.");
    } finally {
      setTrialLoading(false);
    }
  };

  const openStory = () => {
    setStoryOpen(true);
    if (!storyViewed) {
      setStoryViewed(true);
      window.localStorage.setItem(STORY_VIEWED_KEY, "true");
    }
  };

  const closeStory = () => {
    setStoryOpen(false);
  };

  return (
    <div className="min-h-screen bg-[var(--color-page)] text-[var(--color-text)]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-[var(--color-surface-strong)] focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[var(--color-border)] bg-[var(--color-glass)] backdrop-blur-xl">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Niyora AI home" className="flex items-center">
            <span className="hidden sm:block">
              <NiyoraLogo size="md" />
            </span>
            <span className="sm:hidden">
              <NiyoraLogo size="sm" symbolOnly />
            </span>
          </Link>

          <div className="flex items-center gap-2 sm:gap-3">
            <ThemeToggle />
            <Link
              href="/login"
              className="hidden rounded-lg px-3 py-2 text-sm font-medium text-[var(--color-text-secondary)] transition-colors hover:text-[var(--color-text)] sm:inline-flex"
            >
              Sign in
            </Link>
            <Button size="sm" onClick={() => router.push("/signup")}>
              Get started
            </Button>
          </div>
        </div>
      </header>

      <main id="main-content" className="overflow-x-hidden">
        <section className="mx-auto grid w-full max-w-6xl gap-8 px-4 pb-8 pt-10 sm:px-6 md:pt-12 lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-8 lg:pb-10">
          <motion.div
            initial={reducedMotion ? false : { opacity: 0, y: 10 }}
            animate={reducedMotion ? {} : { opacity: 1, y: 0 }}
            transition={{ duration: 0.32 }}
          >
            <Badge className="mb-4" variant="neutral">
              AI-powered document intelligence
            </Badge>
            <h1 className="font-display min-h-[3rem] text-4xl font-bold leading-[1.02] tracking-[-0.03em] text-[var(--color-text)] sm:min-h-[4rem] sm:text-5xl lg:text-6xl">
              <span className="sr-only">Documents, understood.</span>
              <span aria-hidden="true">
                {typedHeadline}
                {!reducedMotion && typedHeadline.length < headlineText.length ? (
                  <span className="ml-0.5 animate-pulse text-[var(--color-primary)]">|</span>
                ) : null}
              </span>
            </h1>
            <div className="mt-3 min-h-[1.7rem]">
              <p key={activeHeroLine} className="text-sm font-medium text-[var(--color-primary)] sm:text-base">
                {rotatingHeroLines[activeHeroLine]}
              </p>
            </div>
            <p className="mt-4 max-w-xl text-base leading-7 text-[var(--color-text-secondary)] sm:text-lg">
              Turn complex documents into clear answers, useful insights and better decisions with AI.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" onClick={() => router.push("/signup")}>Get started free</Button>
              <Button size="lg" variant="secondary" onClick={() => scrollToShowcase("features")}>Explore Niyora AI</Button>
            </div>
            <div className="mt-4 inline-flex items-center gap-2 text-sm text-[var(--color-text-secondary)]">
              <CheckCircle2 className="h-4 w-4 text-[var(--color-primary)]" aria-hidden="true" />
              Built for high-clarity document workflows.
            </div>
          </motion.div>

          <ProductPreview reducedMotion={reducedMotion} />
        </section>

        <section
          id="showcase"
          ref={showcaseRef}
          className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6 lg:px-8"
          aria-label="Interactive product showcase"
        >
          <div className="glass-luxe-strong relative overflow-hidden rounded-3xl p-3 sm:p-4 lg:p-5">
            <div className="glass-orb glass-orb-violet left-[-64px] top-[20%]" />
            <div className="glass-orb glass-orb-blue right-[-74px] top-[56%]" />

            <div className="relative grid gap-4 lg:grid-cols-[0.32fr_0.68fr] lg:gap-6">
              <aside className="glass-luxe rounded-2xl p-3 sm:p-4">
                <p className="mb-3 px-1 text-xs font-semibold uppercase tracking-[0.12em] text-[var(--color-muted)]">
                  Product showcase
                </p>

                <div className="relative -mx-1 overflow-x-auto px-1 pb-1 lg:mx-0 lg:overflow-visible lg:px-0 lg:pb-0">
                  <div className="relative flex min-w-max gap-2 lg:min-w-0 lg:flex-col lg:gap-2">
                    <span className="pointer-events-none absolute bottom-3 left-[17px] top-3 hidden w-px bg-[linear-gradient(180deg,rgba(109,74,255,0.36),rgba(109,74,255,0.08))] lg:block" />

                    {showcaseTabs.map((item, index) => {
                      const active = activeShowcase === item.key;
                      const visited = index <= activeShowcaseIndex;

                      return (
                        <motion.button
                          key={item.key}
                          type="button"
                          onClick={() => activateShowcase(item.key)}
                          whileHover={reducedMotion ? undefined : { y: -1 }}
                          whileTap={reducedMotion ? undefined : { scale: 0.985 }}
                          className={cn(
                            "group relative rounded-xl px-3 py-2.5 text-left text-sm focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[var(--color-primary)]",
                            active ? "text-[var(--color-primary)]" : "text-[var(--color-text-secondary)] hover:text-[var(--color-text)]",
                          )}
                          aria-current={active ? "true" : undefined}
                        >
                          {active ? (
                            <motion.span
                              layoutId="showcase-active-indicator"
                              transition={{ type: "spring", stiffness: 360, damping: 34, mass: 0.65 }}
                              className="absolute inset-0 rounded-xl border border-[var(--color-border)] bg-[var(--color-subtle-violet)]"
                            />
                          ) : null}

                          <span className="relative inline-flex items-center gap-2.5">
                            <span className="relative inline-flex h-3 w-3 items-center justify-center">
                              <span
                                className={cn(
                                  "h-2.5 w-2.5 rounded-full border transition-colors",
                                  active || visited
                                    ? "border-[var(--color-primary)] bg-[var(--color-primary)]"
                                    : "border-[var(--color-border-strong)] bg-[var(--color-page)]",
                                )}
                              />
                              {active && !reducedMotion ? (
                                <motion.span
                                  className="absolute h-3.5 w-3.5 rounded-full"
                                  style={{ backgroundColor: "rgb(var(--color-primary-rgb) / 0.28)" }}
                                  animate={{ scale: [1, 1.35, 1], opacity: [0.65, 0.15, 0.65] }}
                                  transition={{ duration: 1.6, repeat: Infinity, ease: "easeInOut" }}
                                />
                              ) : null}
                            </span>
                            {item.label}
                          </span>
                        </motion.button>
                      );
                    })}
                  </div>
                </div>
              </aside>

              <div className="glass-luxe rounded-2xl p-4 sm:p-5 lg:p-6">
                <div className="mb-4 flex items-center justify-between border-b border-[var(--color-border)] pb-3">
                  <h2 className="text-xl font-semibold tracking-[-0.02em] text-[var(--color-text)] sm:text-2xl">
                    {activeShowcase === "features"
                      ? "Feature capabilities"
                      : activeShowcase === "how"
                        ? "How Niyora AI works"
                        : activeShowcase === "use-cases"
                          ? "Real-world use cases"
                          : "Simple pricing"}
                  </h2>
                  <Badge variant="neutral">Interactive</Badge>
                </div>

                <AnimatePresence mode="wait" initial={false}>
                  <motion.div
                    key={activeShowcase}
                    variants={reducedMotion ? undefined : panelContainerVariants}
                    initial={reducedMotion ? false : "hidden"}
                    animate={reducedMotion ? {} : "show"}
                    exit={reducedMotion ? {} : "exit"}
                  >
                    {activeShowcase === "features" ? (
                      <FeaturesPanel
                        trialText={trialText}
                        trialAction={trialAction}
                        trialResult={trialResult}
                        trialDisclaimer={trialDisclaimer}
                        trialError={trialError}
                        trialLoading={trialLoading}
                        trialUsed={trialUsed}
                        reducedMotion={reducedMotion}
                        onTrialTextChange={setTrialText}
                        onTrialActionChange={setTrialAction}
                        onRunTrial={() => void runTrial()}
                      />
                    ) : null}

                    {activeShowcase === "how" ? <HowItWorksPanel reducedMotion={reducedMotion} /> : null}
                    {activeShowcase === "use-cases" ? <UseCasesPanel reducedMotion={reducedMotion} /> : null}
                    {activeShowcase === "pricing" ? <PricingPanel reducedMotion={reducedMotion} /> : null}
                  </motion.div>
                </AnimatePresence>
              </div>
            </div>
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-8 sm:px-6 lg:px-8">
          <div className="glass-luxe-strong rounded-3xl px-5 py-7 text-center sm:px-8">
            <h2 className="text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)] sm:text-4xl">
              Ready to make every document easier to understand?
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-sm leading-6 text-[var(--color-text-secondary)] sm:text-base">
              Start with Niyora AI and move from raw files to confident decisions in minutes.
            </p>
            <div className="mt-5 flex flex-col items-center justify-center gap-3 sm:flex-row">
              <Button size="lg" onClick={() => router.push("/signup")}>Get started now</Button>
              <Button size="lg" variant="secondary" onClick={() => scrollToShowcase("pricing")}>See pricing</Button>
            </div>
          </div>
        </section>
      </main>

      <footer id="footer" className="border-t border-[var(--color-border)] bg-[var(--color-glass)] backdrop-blur-xl">
        <div className="mx-auto grid w-full max-w-6xl gap-4 px-4 py-6 sm:px-6 lg:grid-cols-[1fr_auto] lg:items-center lg:px-8">
          <div>
            <NiyoraLogo size="sm" />
            <p className="mt-2 max-w-md text-sm text-[var(--color-text-secondary)]">
              Niyora AI helps you turn dense documents into clear actions with grounded AI guidance.
            </p>
          </div>

          <div className="flex flex-wrap items-center gap-x-5 gap-y-2 text-sm text-[var(--color-text-secondary)]">
            <button type="button" className="hover:text-[var(--color-text)]" onClick={() => scrollToShowcase("features")}>Product</button>
            <button type="button" className="hover:text-[var(--color-text)]" onClick={() => scrollToShowcase("pricing")}>Pricing</button>
            <Link href="/privacy" className="hover:text-[var(--color-text)]">Privacy</Link>
            <Link href="/terms" className="hover:text-[var(--color-text)]">Terms</Link>
            <Link href="/login" className="hover:text-[var(--color-text)]">Sign in</Link>
            <Link href="/signup" className="hover:text-[var(--color-text)]">Get started</Link>
          </div>
        </div>
        <div className="border-t border-[var(--color-border)] px-4 py-3 text-center text-xs text-[var(--color-text-secondary)] sm:px-6 lg:px-8">
          {`© ${new Date().getFullYear()} Niyora AI. All rights reserved.`}
        </div>
      </footer>

      <div className="pointer-events-none fixed bottom-5 right-4 z-40 w-[calc(100%-2rem)] max-w-[22rem] sm:bottom-7 sm:right-6 sm:w-80">
        <AnimatePresence mode="wait">
          {storyOpen ? (
            <motion.div
              key="story-expanded"
              initial={reducedMotion ? false : { opacity: 0, x: 16, y: 12 }}
              animate={reducedMotion ? {} : { opacity: 1, x: 0, y: 0 }}
              exit={reducedMotion ? {} : { opacity: 0, x: 12, y: 8 }}
              transition={{ duration: 0.28, ease: "easeOut" }}
              className="pointer-events-auto glass-luxe-strong rounded-2xl border border-[var(--color-border)] p-4 shadow-[var(--shadow-md)]"
            >
              <div className="mb-2 flex items-start justify-between gap-3">
                <div>
                  <p className="text-xs font-semibold uppercase tracking-wide text-[var(--color-muted)]">The story behind Niyora</p>
                </div>
                <button
                  type="button"
                  aria-label="Close story"
                  onClick={closeStory}
                  className="inline-flex h-7 w-7 items-center justify-center rounded-lg border border-[var(--color-border)] text-[var(--color-text-secondary)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <p className="text-sm leading-6 text-[var(--color-text-secondary)]">
                Niyora is more than just a name. It&apos;s a name inspired by my family.
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                Laura is my wife, and Niya is our little daughter. She is just three months old, and together they are the two people who mean the most to me.
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                I brought inspiration from their names together to create Niyora - an AI built with love, purpose, and the hope of helping people understand more and do more.
              </p>
              <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
                A little piece of my family is behind the technology.
              </p>
              <p className="mt-3 text-sm font-semibold text-[var(--color-text)]">Niyora AI - Understand more. Do more.</p>
            </motion.div>
          ) : !storyViewed ? (
            <motion.button
              key="story-teaser"
              type="button"
              initial={reducedMotion ? false : { opacity: 0, x: 16, y: 8 }}
              animate={
                reducedMotion
                  ? {}
                  : {
                    opacity: 1,
                    x: 0,
                    y: 0,
                    boxShadow: [
                      "var(--shadow-md)",
                      "0 0 0 1px rgb(var(--color-primary-rgb) / 0.24), 0 16px 38px rgb(34 24 74 / 0.22)",
                      "var(--shadow-md)",
                    ],
                  }
              }
              exit={reducedMotion ? {} : { opacity: 0, x: 12, y: 8 }}
              transition={
                reducedMotion
                  ? { duration: 0.3, ease: "easeOut" }
                  : { duration: 0.3, ease: "easeOut", boxShadow: { duration: 2.4, repeat: Infinity } }
              }
              className="pointer-events-auto glass-luxe rounded-2xl border border-[var(--color-border)] p-4 text-left shadow-[var(--shadow-md)]"
              onClick={openStory}
              aria-label="Discover the story behind Niyora"
            >
              <div className="mb-2 flex items-center justify-between">
                <span className="inline-flex items-center gap-1.5 text-xs font-medium text-[var(--color-primary)]">
                  <Sparkles className="h-3.5 w-3.5" />
                  A personal note
                </span>
                <Heart className="h-4 w-4 text-[var(--color-primary)]" />
              </div>
              <p className="text-sm font-medium text-[var(--color-text)]">There&apos;s a story behind Niyora...</p>
              <span className="mt-3 inline-block text-sm font-semibold text-[var(--color-primary)] transition-colors hover:text-[var(--color-primary-hover)]">
                Discover the story
              </span>
            </motion.button>
          ) : (
            <motion.button
              key="story-reopen"
              type="button"
              initial={reducedMotion ? false : { opacity: 0, x: 16, y: 12 }}
              animate={reducedMotion ? {} : { opacity: 1, x: 0, y: 0 }}
              exit={reducedMotion ? {} : { opacity: 0, x: 12, y: 8 }}
              transition={{ duration: 0.24, ease: "easeOut" }}
              className="pointer-events-auto inline-flex items-center gap-2 rounded-full border border-[var(--color-border)] bg-[var(--color-glass-strong)] px-3 py-2 text-xs font-medium text-[var(--color-text-secondary)] shadow-[var(--shadow-sm)] transition-colors hover:bg-[var(--color-subtle-violet)] hover:text-[var(--color-text)]"
              onClick={openStory}
              aria-label="Reopen the story behind Niyora"
            >
              <Heart className="h-3.5 w-3.5 text-[var(--color-primary)]" />
              Story behind Niyora
            </motion.button>
          )}
        </AnimatePresence>
      </div>
    </div>
  );
}
