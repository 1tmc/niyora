import Link from "next/link";
import { Mail, MessageSquare, ShieldQuestion } from "lucide-react";
import { Button } from "@/components/ui/button";
import { Card } from "@/components/ui/card";

export default function SupportRoute() {
  return (
    <section className="space-y-4">
      <div className="surface-card p-6 sm:p-7">
        <h2 className="text-2xl font-semibold tracking-[-0.02em] text-[var(--color-text)]">
          Help & Support
        </h2>
        <p className="mt-2 max-w-2xl text-sm leading-6 text-[var(--color-text-secondary)]">
          Find support resources and get help with document workflows in Niyora.
        </p>
      </div>

      <div className="grid gap-4 md:grid-cols-3">
        <Card className="p-5">
          <MessageSquare className="h-5 w-5 text-[var(--color-primary)]" />
          <h3 className="mt-3 text-base font-semibold text-[var(--color-text)]">Live chat</h3>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Chat support will be available in a future release.
          </p>
        </Card>
        <Card className="p-5">
          <Mail className="h-5 w-5 text-[var(--color-primary)]" />
          <h3 className="mt-3 text-base font-semibold text-[var(--color-text)]">Email support</h3>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Use support channels once account support is enabled.
          </p>
        </Card>
        <Card className="p-5">
          <ShieldQuestion className="h-5 w-5 text-[var(--color-primary)]" />
          <h3 className="mt-3 text-base font-semibold text-[var(--color-text)]">Knowledge base</h3>
          <p className="mt-2 text-sm text-[var(--color-text-secondary)]">
            Search guides and best practices for document analysis workflows.
          </p>
        </Card>
      </div>

      <div className="surface-card p-5">
        <Link href="/dashboard">
          <Button>Back to overview</Button>
        </Link>
      </div>
    </section>
  );
}
