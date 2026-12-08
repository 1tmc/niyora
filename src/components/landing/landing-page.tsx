"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import {
  BookText,
  Briefcase,
  ChevronDown,
  FileSearch,
  FileText,
  GraduationCap,
  Languages,
  ListChecks,
  Menu,
  MessageSquareText,
  ShieldCheck,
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
import { NavLink } from "@/components/ui/nav-link";

const featureItems = [
  {
    title: "Simplify Documents",
    description:
      "Turn complicated language into straightforward explanations.",
    icon: Sparkles,
  },
  {
    title: "AI Summaries",
    description: "Get concise summaries and important takeaways.",
    icon: FileText,
  },
  {
    title: "Ask Your Documents",
    description:
      "Ask questions and receive answers based on document content.",
    icon: MessageSquareText,
  },
  {
    title: "Extract Key Information",
    description:
      "Identify important dates, amounts, names, responsibilities and deadlines.",
    icon: ListChecks,
  },
  {
    title: "Rewrite Content",
    description: "Make text clearer, shorter or more professional.",
    icon: TextCursorInput,
  },
  {
    title: "Translate Documents",
    description: "Understand documents in different languages.",
    icon: Languages,
  },
] as const;

const useCaseItems = [
  {
    title: "Business documents",
    description:
      "Understand agreements, proposals and internal reports with less effort.",
    icon: Briefcase,
  },
  {
    title: "Academic and research papers",
    description:
      "Break down dense reading and capture key points for faster study.",
    icon: GraduationCap,
  },
  {
    title: "Employment documents",
    description:
      "Review offer letters and policy documents in plain, clear language.",
    icon: BookText,
  },
  {
    title: "Financial and administrative documents",
    description:
      "Find key terms, deadlines and responsibilities in forms and statements.",
    icon: Wallet,
  },
] as const;

const sectionLinks = [
  { href: "#features", label: "Features" },
  { href: "#how-it-works", label: "How it works" },
  { href: "#use-cases", label: "Use cases" },
] as const;

function ProductPreview() {
  return (
    <div className="surface-card relative overflow-hidden p-4 sm:p-5">
      <div className="pointer-events-none absolute -right-10 -top-10 h-40 w-40 rounded-full bg-[#F4F0FF]" />
      <div className="relative grid gap-3">
        <div className="rounded-xl border border-[#EAE8F0] bg-white p-3">
          <div className="flex items-center justify-between border-b border-[#F0EEF6] pb-2">
            <div className="flex items-center gap-2 text-sm font-medium text-[#19152B]">
              <FileText className="h-4 w-4 text-[#6D4AFF]" />
              Employment Agreement.pdf
            </div>
            <Badge>Uploaded</Badge>
          </div>
          <div className="mt-3 space-y-2 text-sm leading-6 text-[#686477]">
            <p>
              This agreement outlines employment terms including compensation,
              confidentiality, responsibilities and termination conditions.
            </p>
            <p>
              The employee is expected to comply with internal policies and
              complete role-specific deliverables by agreed timelines.
            </p>
          </div>
        </div>

        <div className="rounded-xl border border-[#EAE8F0] bg-[#F8F5FF] p-3">
          <div className="mb-1 flex items-center gap-2 text-sm font-semibold text-[#19152B]">
            <Sparkles className="h-4 w-4 text-[#6D4AFF]" />
            AI Summary
          </div>
          <p className="text-sm text-[#504B62]">
            Fixed-term employment with defined monthly pay, confidentiality
            obligations and a 30-day notice period for termination.
          </p>
        </div>

        <div className="rounded-xl border border-[#EAE8F0] bg-white p-3">
          <div className="mb-2 text-xs font-medium uppercase tracking-wide text-[#6D4AFF]">
            Q&A Preview
          </div>
          <p className="text-sm text-[#19152B]">
            <span className="font-medium">Question:</span> What is the notice
            period?
          </p>
          <p className="mt-1 text-sm text-[#686477]">
            <span className="font-medium text-[#19152B]">Answer:</span> The
            agreement specifies a 30-day written notice before termination.
          </p>
        </div>
      </div>
    </div>
  );
}

export function LandingPage() {
  const [mobileOpen, setMobileOpen] = useState(false);
  const router = useRouter();

  const closeMenu = () => setMobileOpen(false);

  return (
    <div className="min-h-screen bg-[#FAFAFC] text-[#19152B]">
      <a
        href="#main-content"
        className="sr-only focus:not-sr-only focus:absolute focus:left-4 focus:top-4 focus:z-50 focus:rounded-lg focus:bg-white focus:px-3 focus:py-2"
      >
        Skip to content
      </a>

      <header className="sticky top-0 z-40 border-b border-[#EAE8F0] bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-3 sm:px-6 lg:px-8">
          <Link href="/" aria-label="Niyora home" className="flex items-center">
            <NiyoraLogo size="md" />
          </Link>

          <nav aria-label="Primary" className="hidden items-center gap-1 md:flex">
            {sectionLinks.map((item) => (
              <NavLink key={item.label} href={item.href}>
                {item.label}
              </NavLink>
            ))}
          </nav>

          <div className="hidden items-center gap-3 md:flex">
            <Link
              href="/login"
              className="rounded-lg px-3 py-2 text-sm font-medium text-[#686477] transition-colors hover:text-[#19152B]"
            >
              Sign in
            </Link>
            <Button size="sm" onClick={() => router.push("/signup")}>
              Get started
            </Button>
          </div>

          <button
            type="button"
            className="inline-flex h-10 w-10 items-center justify-center rounded-lg border border-[#EAE8F0] text-[#19152B] transition-colors hover:bg-[#F4F0FF] md:hidden"
            aria-controls="mobile-menu"
            aria-expanded={mobileOpen}
            aria-label={mobileOpen ? "Close menu" : "Open menu"}
            onClick={() => setMobileOpen((prev) => !prev)}
          >
            {mobileOpen ? <X className="h-5 w-5" /> : <Menu className="h-5 w-5" />}
          </button>
        </div>

        {mobileOpen ? (
          <div id="mobile-menu" className="border-t border-[#EAE8F0] bg-white md:hidden">
            <nav aria-label="Mobile" className="mx-auto max-w-6xl px-4 py-4 sm:px-6">
              <div className="grid gap-1">
                {sectionLinks.map((item) => (
                  <NavLink key={item.label} href={item.href} onClick={closeMenu}>
                    {item.label}
                  </NavLink>
                ))}
              </div>
              <div className="mt-4 grid gap-2">
                <Link
                  href="/login"
                  className="inline-flex h-10 items-center justify-center rounded-xl border border-[#EAE8F0] bg-white px-4 text-sm font-medium text-[#19152B]"
                  onClick={closeMenu}
                >
                  Sign in
                </Link>
                <Button
                  onClick={() => {
                    closeMenu();
                    router.push("/signup");
                  }}
                >
                  Get started
                </Button>
              </div>
            </nav>
          </div>
        ) : null}
      </header>

      <main id="main-content" className="overflow-x-hidden">
        <section className="mx-auto grid w-full max-w-6xl gap-10 px-4 pb-14 pt-12 sm:px-6 lg:grid-cols-2 lg:items-center lg:gap-12 lg:px-8 lg:pt-16">
          <div>
            <Badge className="mb-4" variant="neutral">
              AI-powered document intelligence
            </Badge>
            <h1 className="text-4xl font-semibold leading-tight tracking-[-0.03em] text-[#19152B] sm:text-5xl">
              Complex documents.
              <br />
              <span className="text-[#6D4AFF]">Clear understanding.</span>
            </h1>
            <p className="mt-5 max-w-xl text-base leading-7 text-[#686477] sm:text-lg">
              Turn complicated documents into clear explanations, useful
              summaries and answers you can trust. Let AI help you understand
              what matters.
            </p>
            <div className="mt-7 flex flex-col gap-3 sm:flex-row sm:items-center">
              <Button size="lg" onClick={() => router.push("/signup")}>
                Get started free
              </Button>
              <Button
                size="lg"
                variant="secondary"
                onClick={() =>
                  document
                    .getElementById("how-it-works")
                    ?.scrollIntoView({ behavior: "smooth", block: "start" })
                }
              >
                See how it works
              </Button>
            </div>
            <p className="mt-4 text-sm text-[#686477]">
              Understand your documents without spending hours reading them.
            </p>
          </div>

          <ProductPreview />
        </section>

        <section className="border-y border-[#EAE8F0] bg-white" aria-label="Value">
          <div className="mx-auto w-full max-w-6xl px-4 py-12 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#19152B] sm:text-3xl">
              Make every document easier to understand.
            </h2>
            <div className="mt-7 grid gap-4 md:grid-cols-3">
              {[
                "Save time reading lengthy documents.",
                "Understand complicated information.",
                "Find important details faster.",
              ].map((text) => (
                <Card key={text} className="p-5">
                  <div className="flex items-start gap-3">
                    <ShieldCheck className="mt-0.5 h-5 w-5 text-[#6D4AFF]" />
                    <p className="text-sm leading-6 text-[#504B62]">{text}</p>
                  </div>
                </Card>
              ))}
            </div>
          </div>
        </section>

        <section id="features" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#19152B] sm:text-3xl">
            Everything you need to understand your documents.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2 lg:grid-cols-3">
            {featureItems.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-5">
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F0FF] text-[#6D4AFF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#19152B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#686477]">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        <section id="how-it-works" className="border-y border-[#EAE8F0] bg-white">
          <div className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
            <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#19152B] sm:text-3xl">
              Three simple steps. Better understanding.
            </h2>
            <div className="mt-8 grid gap-4 md:grid-cols-3">
              {[
                {
                  title: "Upload",
                  description: "Upload your PDF or text document.",
                  icon: Upload,
                },
                {
                  title: "Choose",
                  description:
                    "Select whether to simplify, summarise or ask questions.",
                  icon: ChevronDown,
                },
                {
                  title: "Understand",
                  description:
                    "Get clear AI-generated results and explore your document.",
                  icon: FileSearch,
                },
              ].map((step, index) => {
                const Icon = step.icon;
                return (
                  <Card key={step.title} className="p-5">
                    <div className="mb-3 flex items-center justify-between">
                      <div className="inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F0FF] text-[#6D4AFF]">
                        <Icon className="h-5 w-5" />
                      </div>
                      <span className="text-sm font-medium text-[#6D4AFF]">
                        {`0${index + 1}`}
                      </span>
                    </div>
                    <h3 className="text-base font-semibold text-[#19152B]">{step.title}</h3>
                    <p className="mt-2 text-sm leading-6 text-[#686477]">
                      {step.description}
                    </p>
                  </Card>
                );
              })}
            </div>
          </div>
        </section>

        <section id="use-cases" className="mx-auto w-full max-w-6xl px-4 py-14 sm:px-6 lg:px-8">
          <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[#19152B] sm:text-3xl">
            One workspace. Different kinds of documents.
          </h2>
          <div className="mt-8 grid gap-4 sm:grid-cols-2">
            {useCaseItems.map((item) => {
              const Icon = item.icon;
              return (
                <Card key={item.title} className="p-5">
                  <div className="mb-3 inline-flex h-10 w-10 items-center justify-center rounded-lg bg-[#F4F0FF] text-[#6D4AFF]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="text-base font-semibold text-[#19152B]">{item.title}</h3>
                  <p className="mt-2 text-sm leading-6 text-[#686477]">
                    {item.description}
                  </p>
                </Card>
              );
            })}
          </div>
        </section>

        <section className="mx-auto w-full max-w-6xl px-4 pb-16 sm:px-6 lg:px-8">
          <div className="surface-card px-6 py-10 text-center sm:px-10">
            <h2 className="text-3xl font-semibold tracking-[-0.02em] text-[#19152B] sm:text-4xl">
              Understand more. Do more.
            </h2>
            <p className="mx-auto mt-3 max-w-2xl text-base text-[#686477] sm:text-lg">
              Start turning complicated documents into clear, useful
              information.
            </p>
            <div className="mt-6">
              <Button size="lg" onClick={() => router.push("/signup")}>
                Get started with Niyora
              </Button>
            </div>
          </div>
        </section>
      </main>

      <footer className="border-t border-[#EAE8F0] bg-white">
        <div className="mx-auto grid w-full max-w-6xl gap-8 px-4 py-10 sm:px-6 md:grid-cols-3 lg:px-8">
          <div>
            <NiyoraLogo size="md" />
            <p className="mt-3 max-w-xs text-sm leading-6 text-[#686477]">
              An intelligent document workspace that helps you simplify complex
              information and get answers with AI.
            </p>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#19152B]">Product</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#686477]">
              <li>
                <a href="#features" className="transition-colors hover:text-[#19152B]">
                  Features
                </a>
              </li>
              <li>
                <a href="#how-it-works" className="transition-colors hover:text-[#19152B]">
                  How it works
                </a>
              </li>
              <li>
                <a href="#use-cases" className="transition-colors hover:text-[#19152B]">
                  Use cases
                </a>
              </li>
            </ul>
          </div>

          <div>
            <h3 className="text-sm font-semibold text-[#19152B]">Company</h3>
            <ul className="mt-3 space-y-2 text-sm text-[#686477]">
              <li>
                <Link href="/privacy" className="transition-colors hover:text-[#19152B]">
                  Privacy
                </Link>
              </li>
              <li>
                <Link href="/terms" className="transition-colors hover:text-[#19152B]">
                  Terms
                </Link>
              </li>
              <li>
                <Link href="/login" className="transition-colors hover:text-[#19152B]">
                  Sign in
                </Link>
              </li>
            </ul>
          </div>
        </div>
        <div className="border-t border-[#EAE8F0] px-4 py-4 text-center text-sm text-[#686477] sm:px-6 lg:px-8">
          {`© ${new Date().getFullYear()} Niyora. All rights reserved.`}
        </div>
      </footer>
    </div>
  );
}
