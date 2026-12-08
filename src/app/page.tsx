import { NiyoraLogo } from "@/components/brand/niyora-logo";
import { Badge } from "@/components/ui/badge";
import { Button } from "@/components/ui/button";
import { Card, CardHeader } from "@/components/ui/card";
import { Input } from "@/components/ui/input";
import { NavLink } from "@/components/ui/nav-link";

export default function Home() {
  return (
    <div className="flex min-h-screen flex-col">
      <header className="border-b border-[#EAE8F0] bg-white/90 backdrop-blur">
        <div className="mx-auto flex w-full max-w-6xl items-center justify-between px-4 py-4 sm:px-6 lg:px-8">
          <NiyoraLogo size="md" />
          <nav aria-label="Primary" className="hidden items-center gap-1 sm:flex">
            <NavLink active href="#">Workspace</NavLink>
            <NavLink href="#">Documents</NavLink>
            <NavLink href="#">Insights</NavLink>
          </nav>
          <Button size="sm" variant="secondary">Contact Sales</Button>
        </div>
      </header>

      <main className="mx-auto flex w-full max-w-6xl flex-1 flex-col gap-6 px-4 py-8 sm:px-6 lg:px-8">
        <section className="surface-card bg-gradient-to-br from-white to-[#F8F5FF] p-6 sm:p-8">
          <div className="flex flex-col gap-4">
            <Badge className="w-fit" variant="neutral">AI-Powered Document Intelligence</Badge>
            <h1 className="max-w-3xl text-3xl font-semibold tracking-[-0.02em] text-[#19152B] sm:text-4xl">
              Understand more. Do more.
            </h1>
            <p className="max-w-2xl text-base text-[#686477] sm:text-lg">
              Your intelligent document workspace. Simplify complex information,
              discover insights and get answers with AI.
            </p>
            <form className="mt-2 flex w-full max-w-2xl flex-col gap-3 sm:flex-row" action="#">
              <label className="sr-only" htmlFor="document-query">Ask a question</label>
              <Input
                id="document-query"
                placeholder="Ask a question about your document"
              />
              <Button className="sm:min-w-40" type="submit">Start Exploring</Button>
            </form>
          </div>
        </section>

        <section aria-label="Foundation preview" className="grid gap-4 md:grid-cols-3">
          <Card>
            <CardHeader
              title="Clarity"
              description="AI-generated summaries that distill long documents into key points."
            />
            <div className="flex items-center justify-between">
              <Badge variant="success">Ready</Badge>
              <Button size="sm" variant="ghost">View</Button>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Analysis"
              description="Structured insights with important clauses and obligations highlighted."
            />
            <div className="flex items-center justify-between">
              <Badge>In Progress</Badge>
              <Button size="sm" variant="ghost">Inspect</Button>
            </div>
          </Card>

          <Card>
            <CardHeader
              title="Reliability"
              description="Answer quality checks and traceable references across uploaded files."
            />
            <div className="flex items-center justify-between">
              <Badge variant="error">Attention</Badge>
              <Button size="sm" variant="ghost">Resolve</Button>
            </div>
          </Card>
        </section>
      </main>
    </div>
  );
}
