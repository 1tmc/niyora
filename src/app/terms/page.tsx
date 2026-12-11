import Link from "next/link";

const lastUpdated = "December 11, 2026";

const sections = [
  { id: "acceptance", title: "1. Acceptance of Terms" },
  { id: "accounts", title: "2. Accounts and Security" },
  { id: "acceptable-use", title: "3. Acceptable Use" },
  { id: "content", title: "4. Content and Ownership" },
  { id: "billing", title: "5. Billing and Credits" },
  { id: "availability", title: "6. Service Availability" },
  { id: "disclaimer", title: "7. Disclaimer" },
  { id: "liability", title: "8. Limitation of Liability" },
  { id: "termination", title: "9. Suspension and Termination" },
  { id: "law", title: "10. Governing Law" },
  { id: "contact", title: "11. Contact" },
];

export default function TermsPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="surface-card p-6 sm:p-8">
        <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Niyora AI legal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)] sm:text-4xl">
          Terms of Service
        </h1>
        <p className="mt-3 text-sm text-[var(--color-text-secondary)]">Last updated: {lastUpdated}</p>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-[var(--color-text-secondary)]">
          These terms govern use of Niyora AI products and services. Replace bracketed placeholders with final business,
          billing, and jurisdiction details before production launch.
        </p>
      </div>

      <div className="mt-4 grid gap-4 lg:grid-cols-[260px_1fr]">
        <aside className="surface-card h-fit p-4">
          <h2 className="text-sm font-semibold text-[var(--color-text)]">Contents</h2>
          <nav className="mt-3 space-y-2">
            {sections.map((section) => (
              <a
                key={section.id}
                href={`#${section.id}`}
                className="block text-sm text-[var(--color-text-secondary)] hover:text-[var(--color-text)]"
              >
                {section.title}
              </a>
            ))}
          </nav>
        </aside>

        <article className="surface-card space-y-6 p-6 sm:p-8">
          <section id="acceptance" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">1. Acceptance of Terms</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              By accessing or using Niyora AI, you agree to these Terms of Service and applicable policies.
            </p>
          </section>

          <section id="accounts" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">2. Accounts and Security</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              You are responsible for account credentials, authorized access, and activity under your account.
              Notify us promptly if you suspect unauthorized use.
            </p>
          </section>

          <section id="acceptable-use" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">3. Acceptable Use</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              You agree not to misuse the service, disrupt operations, reverse engineer restricted systems, or upload
              unlawful or infringing content.
            </p>
          </section>

          <section id="content" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">4. Content and Ownership</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              You retain ownership of your content. You grant us limited rights required to process and display content
              for service operation, support, and reliability improvements.
            </p>
          </section>

          <section id="billing" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">5. Billing and Credits</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Paid features, billing cycles, refunds, and credit expiration rules should be described here according to
              your pricing policy and jurisdiction.
            </p>
          </section>

          <section id="availability" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">6. Service Availability</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              We may modify, pause, or discontinue features to maintain performance, security, and legal compliance.
            </p>
          </section>

          <section id="disclaimer" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">7. Disclaimer</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              The service is provided "as is" and "as available" to the maximum extent permitted by law.
            </p>
          </section>

          <section id="liability" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">8. Limitation of Liability</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              To the maximum extent permitted by law, liability is limited to direct damages up to the amount paid by you
              in the prior 12 months, excluding liabilities that cannot legally be excluded.
            </p>
          </section>

          <section id="termination" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">9. Suspension and Termination</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              We may suspend or terminate access for significant violations, abuse, or legal requirements.
            </p>
          </section>

          <section id="law" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">10. Governing Law</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Governing law and venue: [Jurisdiction and Court]. Include any mandatory consumer rights language required
              by your target markets.
            </p>
          </section>

          <section id="contact" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">11. Contact</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Legal entity: [Legal Entity Name]. Address: [Business Address]. Contact: [legal@your-domain.com].
            </p>
          </section>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)]">
            Also review our <Link href="/privacy" className="text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">Privacy Policy</Link>.
          </div>
        </article>
      </div>
    </main>
  );
}
