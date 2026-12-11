import Link from "next/link";

const lastUpdated = "December 11, 2026";

const sections = [
  { id: "overview", title: "1. Overview" },
  { id: "information-we-collect", title: "2. Information We Collect" },
  { id: "how-we-use", title: "3. How We Use Information" },
  { id: "legal-basis", title: "4. Legal Basis" },
  { id: "retention", title: "5. Retention" },
  { id: "security", title: "6. Security" },
  { id: "your-rights", title: "7. Your Rights" },
  { id: "children", title: "8. Children" },
  { id: "international", title: "9. International Transfers" },
  { id: "contact", title: "10. Contact" },
];

export default function PrivacyPage() {
  return (
    <main className="mx-auto w-full max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
      <div className="surface-card p-6 sm:p-8">
        <p className="text-xs uppercase tracking-wide text-[var(--color-muted)]">Niyora AI legal</p>
        <h1 className="mt-2 text-3xl font-semibold tracking-[-0.025em] text-[var(--color-text)] sm:text-4xl">
          Privacy Policy
        </h1>
        <p className="mt-3 text-sm text-[var(--color-text-secondary)]">
          Last updated: {lastUpdated}
        </p>
        <p className="mt-4 max-w-3xl text-sm leading-6 text-[var(--color-text-secondary)]">
          This policy explains how Niyora AI collects, uses, and protects personal data. Replace bracketed placeholders below with
          your final legal business details before production launch.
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
          <section id="overview" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">1. Overview</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Niyora AI ("we", "us", "our") provides document intelligence software. This Privacy Policy applies to our website,
              dashboard, APIs, and support workflows.
            </p>
          </section>

          <section id="information-we-collect" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">2. Information We Collect</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              We may collect account identifiers (name, email), authentication metadata, uploaded files, AI interaction content,
              usage records, and support ticket details including attachments.
            </p>
          </section>

          <section id="how-we-use" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">3. How We Use Information</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              We process data to provide the service, secure accounts, troubleshoot failures, improve product performance,
              and communicate product or security updates when allowed by your preferences.
            </p>
          </section>

          <section id="legal-basis" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">4. Legal Basis</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Processing is based on contract performance, legitimate interest, legal obligations, and consent where required.
              If you operate under GDPR or similar frameworks, include jurisdiction-specific legal language here.
            </p>
          </section>

          <section id="retention" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">5. Retention</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Data is retained only as long as needed for service delivery, compliance, dispute resolution, and support.
              Account deletion requests remove profile and workspace data subject to technical and legal limits.
            </p>
          </section>

          <section id="security" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">6. Security</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              We use access controls, row-level policies, encrypted transport, and least-privilege storage policies to protect
              user data. No security method is absolute, and users should follow secure password and access practices.
            </p>
          </section>

          <section id="your-rights" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">7. Your Rights</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Depending on your location, you may have rights to access, correct, delete, or export personal data, and to object
              to certain processing. Contact us using the information below to submit requests.
            </p>
          </section>

          <section id="children" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">8. Children</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Niyora AI is not intended for children under the minimum legal age in your jurisdiction. We do not knowingly collect
              personal data from children.
            </p>
          </section>

          <section id="international" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">9. International Transfers</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Your data may be processed in countries other than where you reside. Add contractual safeguards and transfer
              mechanisms applicable to your business operations and regions.
            </p>
          </section>

          <section id="contact" className="scroll-mt-24">
            <h2 className="text-xl font-semibold text-[var(--color-text)]">10. Contact</h2>
            <p className="mt-2 text-sm leading-6 text-[var(--color-text-secondary)]">
              Data controller: [Legal Entity Name]. Address: [Business Address]. Email: [privacy@your-domain.com].
            </p>
          </section>

          <div className="rounded-xl border border-[var(--color-border)] bg-[var(--color-surface)] p-4 text-sm text-[var(--color-text-secondary)]">
            Also review our <Link href="/terms" className="text-[var(--color-primary)] hover:text-[var(--color-primary-hover)]">Terms of Service</Link>.
          </div>
        </article>
      </div>
    </main>
  );
}
