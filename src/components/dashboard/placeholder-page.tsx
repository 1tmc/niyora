import Link from "next/link";
import { ArrowRight } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

type PlaceholderPageProps = {
  title: string;
  description: string;
  ctaLabel: string;
  ctaHref: string;
};

export function PlaceholderPage({
  title,
  description,
  ctaLabel,
  ctaHref,
}: PlaceholderPageProps) {
  return (
    <section className="surface-card p-6 sm:p-7">
      <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">{title}</h2>
      <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-secondary)]">{description}</p>

      <div className="mt-6 grid gap-4 md:grid-cols-3">
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Coming next</h3>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            This page is ready for workflow implementation in the next phase.
          </p>
        </Card>
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Interface ready</h3>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Layout, spacing and interaction patterns are aligned with the app.
          </p>
        </Card>
        <Card className="p-4">
          <h3 className="text-sm font-semibold text-[var(--color-text)]">Action</h3>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Use the primary action below to continue this workflow.
          </p>
        </Card>
      </div>

      <div className="mt-6">
        <Link href={ctaHref}>
          <Button>
            {ctaLabel}
            <ArrowRight className="h-4 w-4" />
          </Button>
        </Link>
      </div>
    </section>
  );
}
