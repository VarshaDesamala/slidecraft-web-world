import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";

import { Button } from "@/components/ui/button";

const description =
  "Entrepreneur360 helps aspiring entrepreneurs choose a business and location, match government schemes such as PMEGP and MUDRA, and track income, expenses and cash flow.";

export const Route = createFileRoute("/")({
  head: () => ({
    meta: [
      { title: "Entrepreneur360 — Discover a business, find funding, manage finances" },
      { name: "description", content: description },
      { property: "og:title", content: "Entrepreneur360 — Discover a business, find funding, manage finances" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Index,
});

const steps = ["Discover a business", "Find funding", "Manage finances", "Grow the business"];

const questions = [
  {
    number: "01",
    title: "What business should I start, and where?",
    text: "Business suggestions, location analysis and competitor analysis on a map.",
    to: "/discover",
    action: "Analyse an idea",
  },
  {
    number: "02",
    title: "How can I arrange funding?",
    text: "Government schemes, eligibility checks, loan comparison and EMI calculation.",
    to: "/funding",
    action: "Check schemes",
  },
  {
    number: "03",
    title: "How do I manage finances after starting?",
    text: "Income, expenses, budgets, profit and loss, and cash flow in one place.",
    to: "/finance",
    action: "Open the tracker",
  },
] as const;

const existing = [
  "Separate tools for each stage",
  "Schemes searched manually",
  "No link between location, budget and funding",
  "Generic bookkeeping only",
  "No eligibility estimate before applying",
];

const proposed = [
  "One platform with four modules",
  "Schemes matched by business, investment and location",
  "Map-based location and competitor analysis",
  "Transparent loan and EMI calculations",
  "Dashboard, cash-flow tracking and PDF reports",
];

const landscape = [
  {
    work: "Government schemes (PMEGP, MUDRA)",
    provides: "Credit-linked subsidy (PMEGP) and loans for micro units (MUDRA)",
    gap: "Applicants must read each scheme and check eligibility alone",
  },
  {
    work: "Accounting tools (Tally, Zoho Books)",
    provides: "Bookkeeping, invoicing and GST support",
    gap: "No opportunity discovery or scheme matching",
  },
  {
    work: "Map and trend tools (Google Maps, Google Trends)",
    provides: "Competitor visibility and search interest",
    gap: "No link to budget, funding or profitability",
  },
  {
    work: "Loan comparison portals",
    provides: "Interest rate and EMI comparison",
    gap: "Generic loans, not matched to business type and location",
  },
];

function Index() {
  return (
    <>
      <section className="bg-ink text-ink-foreground">
        <div className="mx-auto grid max-w-6xl gap-10 px-4 py-16 sm:px-6 lg:grid-cols-[minmax(0,1fr)_22rem] lg:py-24">
          <div>
            <p className="eyebrow text-primary">Discover · Fund · Manage · Grow</p>
            <h1 className="mt-4 text-5xl font-bold sm:text-7xl">Entrepreneur360</h1>
            <div className="rule-bar mt-6" />
            <p className="mt-6 max-w-2xl text-xl opacity-90 sm:text-2xl">
              An Integrated Business Opportunity Discovery and Financial Management Platform
            </p>
            <div className="mt-8 flex flex-wrap gap-3">
              <Button asChild size="lg" className="rounded-full">
                <Link to="/discover">
                  Start with your idea <ArrowRight />
                </Link>
              </Button>
              <Button
                asChild
                size="lg"
                variant="outline"
                className="rounded-full border-ink-foreground/40 bg-transparent text-ink-foreground hover:bg-ink-foreground/10 hover:text-ink-foreground"
              >
                <Link to="/funding">Check funding</Link>
              </Button>
            </div>
          </div>
          <aside className="self-end rounded-2xl bg-primary p-6 text-primary-foreground">
            <p className="eyebrow">Example input</p>
            <dl className="mt-4 grid gap-3 text-sm">
              {[
                ["Business", "Bakery"],
                ["Location", "Vijayawada"],
                ["Budget", "₹8,00,000"],
                ["Own investment", "₹2,00,000"],
              ].map(([label, value]) => (
                <div key={label} className="flex justify-between gap-4 border-b border-primary-foreground/20 pb-2">
                  <dt>{label}</dt>
                  <dd className="font-display text-base font-bold">{value}</dd>
                </div>
              ))}
            </dl>
            <Link to="/discover" className="mt-5 inline-flex items-center gap-1 text-sm font-semibold underline underline-offset-4">
              Try this example <ArrowRight className="size-4" />
            </Link>
          </aside>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="eyebrow text-brand">One journey</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Three problems, one platform</h2>
        <div className="rule-bar mt-5" />
        <p className="mt-6 max-w-3xl text-lg text-muted-foreground">
          Aspiring entrepreneurs usually face three separate problems: choosing a viable business
          and location, finding suitable government funding, and managing finances once the
          business starts. Entrepreneur360 brings all three together.
        </p>
        <ol className="mt-10 grid gap-4 sm:grid-cols-2 lg:grid-cols-4">
          {steps.map((step, index) => (
            <li key={step} className="rounded-2xl bg-secondary p-5">
              <span className="font-display text-3xl font-bold text-brand">{index + 1}</span>
              <p className="mt-2 font-display text-lg font-semibold">{step}</p>
            </li>
          ))}
        </ol>
      </section>

      <section className="bg-muted">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="eyebrow text-brand">What you can do here</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Three connected questions</h2>
          <div className="rule-bar mt-5" />
          <div className="mt-10 grid gap-5 md:grid-cols-3">
            {questions.map((q) => (
              <article key={q.number} className="flex flex-col rounded-2xl border bg-card p-6">
                <span className="font-display text-4xl font-bold text-primary">{q.number}</span>
                <h3 className="mt-3 text-xl font-semibold">{q.title}</h3>
                <p className="mt-2 flex-1 text-muted-foreground">{q.text}</p>
                <Link
                  to={q.to}
                  className="mt-5 inline-flex items-center gap-1 font-semibold text-brand underline-offset-4 hover:underline"
                >
                  {q.action} <ArrowRight className="size-4" />
                </Link>
              </article>
            ))}
          </div>
        </div>
      </section>

      <section className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
        <p className="eyebrow text-brand">Why it is different</p>
        <h2 className="mt-3 text-3xl font-bold sm:text-4xl">Existing vs proposed solution</h2>
        <div className="rule-bar mt-5" />
        <div className="mt-10 grid gap-5 md:grid-cols-2">
          <div className="rounded-2xl bg-secondary p-7">
            <h3 className="text-2xl font-semibold text-brand">Existing approach</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              {existing.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
          <div className="rounded-2xl bg-ink p-7 text-ink-foreground">
            <h3 className="text-2xl font-semibold text-primary">Proposed: Entrepreneur360</h3>
            <ul className="mt-4 list-disc space-y-2 pl-5">
              {proposed.map((item) => (
                <li key={item}>{item}</li>
              ))}
            </ul>
          </div>
        </div>
        <p className="mt-5 text-muted-foreground">
          Estimated eligibility is shown separately from actual loan approval.
        </p>
      </section>

      <section className="bg-muted">
        <div className="mx-auto max-w-6xl px-4 py-16 sm:px-6">
          <p className="eyebrow text-brand">What exists today</p>
          <h2 className="mt-3 text-3xl font-bold sm:text-4xl">The gap we fill</h2>
          <div className="rule-bar mt-5" />
          <div className="mt-10 grid gap-4">
            {landscape.map((row) => (
              <div key={row.work} className="grid gap-3 rounded-2xl border bg-card p-5 md:grid-cols-3">
                <p className="font-display font-semibold">{row.work}</p>
                <p className="text-muted-foreground">{row.provides}</p>
                <p>
                  <span className="eyebrow mr-2 text-brand">Gap</span>
                  {row.gap}
                </p>
              </div>
            ))}
          </div>
          <p className="mt-8 rounded-2xl bg-primary p-5 font-display text-lg font-semibold text-primary-foreground">
            Research gap: no single platform connects discovery, funding and finance management.
          </p>
        </div>
      </section>
    </>
  );
}
