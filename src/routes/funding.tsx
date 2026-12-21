import { createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight, CircleCheck, CircleX } from "lucide-react";
import { useId, useState } from "react";

import { NumberField } from "@/components/number-field";
import { PageHeading } from "@/components/page-heading";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import {
  Select,
  SelectContent,
  SelectItem,
  SelectTrigger,
  SelectValue,
} from "@/components/ui/select";
import { Switch } from "@/components/ui/switch";
import { findBusiness, type Sector } from "@/lib/businesses";
import { formatInr } from "@/lib/format";
import { loanNeeded, loanSummary, matchMudra, matchPmegp, type Applicant } from "@/lib/funding";
import { usePlan } from "@/lib/plan-context";

const description =
  "Check estimated eligibility for PMEGP and MUDRA, see how much loan you need, and compare EMIs across loan offers.";

export const Route = createFileRoute("/funding")({
  head: () => ({
    meta: [
      { title: "Find funding: PMEGP, MUDRA and EMI calculator — Entrepreneur360" },
      { name: "description", content: description },
      { property: "og:title", content: "Find funding: PMEGP, MUDRA and EMI calculator — Entrepreneur360" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Funding,
});

function Choice<T extends string>({
  label,
  value,
  onChange,
  options,
}: {
  label: string;
  value: T;
  onChange: (value: T) => void;
  options: ReadonlyArray<{ value: T; label: string }>;
}) {
  const id = useId();
  return (
    <div className="grid gap-1.5">
      <Label htmlFor={id}>{label}</Label>
      <Select value={value} onValueChange={(next) => onChange(next as T)}>
        <SelectTrigger id={id} className="bg-card">
          <SelectValue />
        </SelectTrigger>
        <SelectContent>
          {options.map((option) => (
            <SelectItem key={option.value} value={option.value}>
              {option.label}
            </SelectItem>
          ))}
        </SelectContent>
      </Select>
    </div>
  );
}

type Offer = { name: string; rate: number; months: number };

function Funding() {
  const { plan, setPlan } = usePlan();
  const business = findBusiness(plan.businessId);
  const [sector, setSector] = useState<Sector>(business.sector);
  const [area, setArea] = useState<Applicant["area"]>("urban");
  const [category, setCategory] = useState<Applicant["category"]>("general");
  const [age, setAge] = useState(25);
  const [passedClass8, setPassedClass8] = useState(true);
  const [isNewBusiness, setIsNewBusiness] = useState(true);
  const class8Id = useId();
  const newBusinessId = useId();

  // Example offers only: visitors replace them with the quotes their banks give.
  const [offers, setOffers] = useState<Offer[]>([
    { name: "Bank A", rate: 9.5, months: 60 },
    { name: "Bank B", rate: 11, months: 60 },
    { name: "Bank C", rate: 12.5, months: 84 },
  ]);

  const applicant: Applicant = {
    projectCost: plan.budget,
    ownInvestment: plan.ownInvestment,
    sector,
    area,
    category,
    age,
    passedClass8,
    isNewBusiness,
  };
  const schemes = [matchPmegp(applicant), matchMudra(applicant)];
  const loan = loanNeeded(plan.budget, plan.ownInvestment);
  const summaries = offers.map((offer) => loanSummary(loan, offer.rate, offer.months));
  const cheapest = Math.min(...summaries.map((s) => s.totalPayment));

  function updateOffer(index: number, change: Partial<Offer>) {
    setOffers(offers.map((offer, i) => (i === index ? { ...offer, ...change } : offer)));
  }

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeading eyebrow="Step 2 · Funding" title="How can I arrange funding?">
        Match your plan against PMEGP and MUDRA conditions, then see what the loan would cost each
        month.
      </PageHeading>

      <section aria-label="Your details" className="mt-10 rounded-2xl bg-secondary p-6">
        <h2 className="text-xl font-bold">Your plan</h2>
        <div className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-4">
          <NumberField
            label="Project cost (budget)"
            prefix="₹"
            step={10000}
            value={plan.budget}
            onChange={(budget) => setPlan({ ...plan, budget })}
          />
          <NumberField
            label="Own investment"
            prefix="₹"
            step={10000}
            value={plan.ownInvestment}
            onChange={(ownInvestment) => setPlan({ ...plan, ownInvestment })}
          />
          <Choice
            label="Type of unit"
            value={sector}
            onChange={setSector}
            options={[
              { value: "manufacturing", label: "Manufacturing" },
              { value: "service", label: "Service or trading" },
            ]}
          />
          <Choice
            label="Location"
            value={area}
            onChange={setArea}
            options={[
              { value: "urban", label: "Urban" },
              { value: "rural", label: "Rural" },
            ]}
          />
          <Choice
            label="Applicant category"
            value={category}
            onChange={setCategory}
            options={[
              { value: "general", label: "General" },
              { value: "special", label: "Special (women, SC/ST/OBC, minorities and others)" },
            ]}
          />
          <NumberField label="Your age" value={age} onChange={setAge} suffix="years" />
          <div className="flex items-center gap-3 self-end pb-1.5">
            <Switch id={class8Id} checked={passedClass8} onCheckedChange={setPassedClass8} />
            <Label htmlFor={class8Id}>Passed class 8</Label>
          </div>
          <div className="flex items-center gap-3 self-end pb-1.5">
            <Switch id={newBusinessId} checked={isNewBusiness} onCheckedChange={setIsNewBusiness} />
            <Label htmlFor={newBusinessId}>This is a new business</Label>
          </div>
        </div>
      </section>

      <section aria-label="Scheme matches" className="mt-10">
        <h2 className="text-2xl font-bold">Estimated scheme eligibility</h2>
        <p className="mt-1 text-muted-foreground">
          An estimate from the published conditions. It is not a loan approval: the bank and the
          scheme office decide.
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-2">
          {schemes.map((scheme) => (
            <article
              key={scheme.id}
              data-testid={`scheme-${scheme.id}`}
              className="rounded-2xl border bg-card p-6"
            >
              <div className="flex flex-wrap items-center justify-between gap-3">
                <h3 className="text-2xl font-bold">{scheme.name}</h3>
                <span
                  className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-sm font-semibold ${
                    scheme.eligible ? "bg-positive text-ink-foreground" : "bg-muted text-foreground"
                  }`}
                >
                  {scheme.eligible ? <CircleCheck className="size-4" /> : <CircleX className="size-4" />}
                  {scheme.eligible ? "Likely eligible" : "Not matched"}
                </span>
              </div>
              <p className="mt-2 text-sm text-muted-foreground">{scheme.about}</p>
              <p className="mt-4 font-semibold text-brand">{scheme.headline}</p>
              {scheme.blockers.length > 0 ? (
                <ul className="mt-3 list-disc space-y-1 pl-5 text-sm">
                  {scheme.blockers.map((blocker) => (
                    <li key={blocker}>{blocker}</li>
                  ))}
                </ul>
              ) : (
                <dl className="mt-3 grid gap-2 text-sm">
                  {scheme.figures.map((figure) => (
                    <div key={figure.label} className="flex justify-between gap-4 border-b pb-2">
                      <dt className="text-muted-foreground">{figure.label}</dt>
                      <dd className="font-display font-bold">{formatInr(figure.amount)}</dd>
                    </div>
                  ))}
                </dl>
              )}
            </article>
          ))}
        </div>
      </section>

      <section aria-label="Loan comparison" className="mt-12">
        <h2 className="text-2xl font-bold">Loan and EMI comparison</h2>
        <p className="mt-1 text-muted-foreground">
          Loan needed: <strong className="text-foreground">{formatInr(loan)}</strong> (budget minus
          own investment). The three offers are examples — replace the rates and periods with the
          quotes your banks give you.
        </p>
        <div className="mt-5 grid gap-5 md:grid-cols-3">
          {offers.map((offer, index) => {
            const summary = summaries[index];
            if (!summary) return null;
            const best = loan > 0 && summary.totalPayment === cheapest;
            return (
              <article
                key={index}
                data-testid={`offer-${index}`}
                className={`rounded-2xl p-6 ${best ? "bg-ink text-ink-foreground" : "border bg-card"}`}
              >
                <div className="flex items-center gap-2">
                  <Input
                    aria-label={`Offer ${index + 1} name`}
                    value={offer.name}
                    onChange={(event) => updateOffer(index, { name: event.target.value })}
                    className="bg-card font-semibold text-foreground"
                  />
                  {best && (
                    <span className="shrink-0 rounded-full bg-primary px-2.5 py-1 text-xs font-semibold text-primary-foreground">
                      Lowest total
                    </span>
                  )}
                </div>
                <div className={`mt-4 grid grid-cols-2 gap-3 ${best ? "[&_label]:text-ink-foreground [&_span]:text-ink-foreground [&_input]:text-foreground" : ""}`}>
                  <NumberField
                    label="Interest rate"
                    suffix="%"
                    step={0.1}
                    value={offer.rate}
                    onChange={(rate) => updateOffer(index, { rate })}
                  />
                  <NumberField
                    label="Period"
                    suffix="mo"
                    value={offer.months}
                    onChange={(months) => updateOffer(index, { months })}
                  />
                </div>
                <p className="eyebrow mt-5 opacity-80">Monthly EMI</p>
                <p className="mt-1 font-display text-3xl font-bold" data-testid={`emi-${index}`}>
                  {formatInr(summary.emi)}
                </p>
                <dl className="mt-4 grid gap-1.5 text-sm">
                  <div className="flex justify-between gap-3">
                    <dt className="opacity-80">Total interest</dt>
                    <dd className="font-semibold">{formatInr(summary.totalInterest)}</dd>
                  </div>
                  <div className="flex justify-between gap-3">
                    <dt className="opacity-80">Total repayment</dt>
                    <dd className="font-semibold">{formatInr(summary.totalPayment)}</dd>
                  </div>
                </dl>
              </article>
            );
          })}
        </div>
        <p className="mt-4 text-sm text-muted-foreground">
          EMI = P × r × (1 + r)ⁿ ÷ ((1 + r)ⁿ − 1), where P is the loan, r the monthly interest rate
          and n the number of months.
        </p>
      </section>

      <section className="mt-12 grid gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
        <p className="font-display text-xl font-bold">
          Once the business is running, track every rupee in and out.
        </p>
        <Button asChild size="lg" className="rounded-full bg-ink text-ink-foreground hover:bg-ink/90">
          <Link to="/finance">
            Manage finances <ArrowRight />
          </Link>
        </Button>
      </section>
    </div>
  );
}
