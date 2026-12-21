import { useQuery } from "@tanstack/react-query";
import { ClientOnly, createFileRoute, Link } from "@tanstack/react-router";
import { ArrowRight } from "lucide-react";
import { lazy, Suspense, useId, useState, type FormEvent } from "react";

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
import { analyseArea, competitorsFor, SEARCH_RADIUS_METRES } from "@/lib/area-analysis";
import { BUSINESSES, findBusiness } from "@/lib/businesses";
import { formatInr } from "@/lib/format";
import { loanNeeded } from "@/lib/funding";
import { budgetLabel, competitionLabel, opportunityScore } from "@/lib/opportunity";
import { usePlan } from "@/lib/plan-context";

const CompetitorMap = lazy(() => import("@/components/competitor-map"));

const description =
  "Enter a business idea, a town and your budget to see nearby competitors on a map and an opportunity score.";

export const Route = createFileRoute("/discover")({
  head: () => ({
    meta: [
      { title: "Discover a business and location — Entrepreneur360" },
      { name: "description", content: description },
      { property: "og:title", content: "Discover a business and location — Entrepreneur360" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Discover,
});

function Discover() {
  const { plan, setPlan } = usePlan();
  const [businessId, setBusinessId] = useState(plan.businessId);
  const [city, setCity] = useState(plan.city);
  const [budget, setBudget] = useState(plan.budget);
  const [ownInvestment, setOwnInvestment] = useState(plan.ownInvestment);
  const [analysedCity, setAnalysedCity] = useState<string | null>(null);
  const cityId = useId();
  const businessFieldId = useId();

  const area = useQuery({
    queryKey: ["area-analysis", analysedCity],
    queryFn: () => analyseArea(analysedCity ?? ""),
    enabled: analysedCity !== null,
    staleTime: 10 * 60 * 1000,
    retry: false,
  });

  function submit(event: FormEvent) {
    event.preventDefault();
    const trimmed = city.trim();
    if (!trimmed) return;
    setPlan({ businessId, city: trimmed, budget, ownInvestment });
    setAnalysedCity(trimmed);
  }

  const business = findBusiness(plan.businessId);
  const data = area.data;
  const competitors = data ? competitorsFor(business, data.shops) : [];
  const score = opportunityScore(competitors.length, plan.budget, business.minCost, business.maxCost);

  const ideas = data
    ? BUSINESSES.map((option) => {
        const count = competitorsFor(option, data.shops).length;
        return {
          business: option,
          count,
          score: opportunityScore(count, plan.budget, option.minCost, option.maxCost),
        };
      }).sort((a, b) => b.score - a.score)
    : [];

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeading eyebrow="Step 1 · Discover" title="What business should I start, and where?">
        Tell us your idea, the town and your budget. We map existing competitors and score the
        opportunity.
      </PageHeading>

      <form onSubmit={submit} className="mt-10 grid gap-5 rounded-2xl bg-secondary p-6 md:grid-cols-2 lg:grid-cols-4">
        <div className="grid gap-1.5">
          <Label htmlFor={businessFieldId}>Business idea</Label>
          <Select value={businessId} onValueChange={setBusinessId}>
            <SelectTrigger id={businessFieldId} className="bg-card">
              <SelectValue />
            </SelectTrigger>
            <SelectContent>
              {BUSINESSES.map((option) => (
                <SelectItem key={option.id} value={option.id}>
                  {option.name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>
        <div className="grid gap-1.5">
          <Label htmlFor={cityId}>Town or city</Label>
          <Input
            id={cityId}
            value={city}
            onChange={(event) => setCity(event.target.value)}
            placeholder="e.g. Vijayawada"
            required
            className="bg-card"
          />
        </div>
        <NumberField label="Total budget" prefix="₹" value={budget} onChange={setBudget} step={10000} />
        <NumberField
          label="Own investment"
          prefix="₹"
          value={ownInvestment}
          onChange={setOwnInvestment}
          step={10000}
        />
        <div className="md:col-span-2 lg:col-span-4">
          <Button type="submit" size="lg" className="rounded-full" disabled={area.isFetching}>
            {area.isFetching ? "Analysing…" : "Analyse this idea"}
          </Button>
        </div>
      </form>

      {area.isError && (
        <p role="alert" className="mt-6 rounded-2xl border border-destructive p-4 text-destructive">
          {area.error instanceof Error ? area.error.message : "The analysis could not be completed."}
        </p>
      )}

      {analysedCity === null && (
        <p className="mt-8 text-muted-foreground">
          The form starts with the example from our project: a bakery in Vijayawada with a budget of
          ₹8,00,000 and ₹2,00,000 of own investment. Change anything and press Analyse.
        </p>
      )}

      {data && (
        <div className="mt-10 grid gap-8">
          <section aria-label="Opportunity summary" className="grid gap-5 lg:grid-cols-3">
            <div className="rounded-2xl bg-ink p-6 text-ink-foreground">
              <p className="eyebrow text-primary">Opportunity score</p>
              <p className="mt-3 font-display text-6xl font-bold" data-testid="opportunity-score">
                {score}
                <span className="text-2xl opacity-70"> / 100</span>
              </p>
              <p className="mt-3 text-sm opacity-80">
                {business.name} in {data.placeName.split(",")[0]}
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <p className="eyebrow text-brand">Competitors within 3 km</p>
              <p className="mt-3 font-display text-4xl font-bold" data-testid="competitor-count">
                {competitors.length}
              </p>
              <p className="mt-2 font-semibold">{competitionLabel(competitors.length)}</p>
              <p className="mt-1 text-sm text-muted-foreground">
                Counted from OpenStreetMap, which can miss small shops.
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <p className="eyebrow text-brand">Budget fit</p>
              <p className="mt-3 font-display text-4xl font-bold">{formatInr(plan.budget)}</p>
              <p className="mt-2 font-semibold">
                {budgetLabel(plan.budget, business.minCost, business.maxCost)}
              </p>
              <p className="mt-1 text-sm text-muted-foreground">
                Usual starting cost: {formatInr(business.minCost)} to {formatInr(business.maxCost)}{" "}
                (rough guide).
              </p>
            </div>
          </section>

          <section aria-label="Competitor map">
            <h2 className="text-2xl font-bold">Existing {business.name.toLowerCase()} businesses nearby</h2>
            <p className="mt-1 text-sm text-muted-foreground">{data.placeName}</p>
            <div className="mt-4 h-[26rem] overflow-hidden rounded-2xl border">
              <ClientOnly fallback={<div className="h-full bg-muted" />}>
                <Suspense fallback={<div className="h-full bg-muted" />}>
                  <CompetitorMap
                    lat={data.lat}
                    lon={data.lon}
                    radiusMetres={SEARCH_RADIUS_METRES}
                    shops={competitors}
                  />
                </Suspense>
              </ClientOnly>
            </div>
          </section>

          <section aria-label="Business suggestions">
            <h2 className="text-2xl font-bold">Business suggestions for this location and budget</h2>
            <p className="mt-1 text-sm text-muted-foreground">
              Score = 60% competition (fewer nearby competitors scores higher) + 40% budget fit.
            </p>
            <div className="mt-4 overflow-x-auto rounded-2xl border bg-card">
              <table className="w-full min-w-[36rem] text-left text-sm">
                <thead className="bg-muted">
                  <tr>
                    <th className="p-3 font-semibold">Business</th>
                    <th className="p-3 font-semibold">Competitors</th>
                    <th className="p-3 font-semibold">Usual starting cost</th>
                    <th className="p-3 font-semibold">Score</th>
                    <th className="p-3" />
                  </tr>
                </thead>
                <tbody>
                  {ideas.map((idea) => (
                    <tr
                      key={idea.business.id}
                      className={`border-t ${idea.business.id === business.id ? "bg-secondary" : ""}`}
                    >
                      <td className="p-3 font-medium">{idea.business.name}</td>
                      <td className="p-3">{idea.count}</td>
                      <td className="p-3">
                        {formatInr(idea.business.minCost)} – {formatInr(idea.business.maxCost)}
                      </td>
                      <td className="p-3 font-display text-lg font-bold">{idea.score}</td>
                      <td className="p-3 text-right">
                        {idea.business.id !== business.id && (
                          <Button
                            type="button"
                            size="sm"
                            variant="outline"
                            className="rounded-full"
                            onClick={() => {
                              setBusinessId(idea.business.id);
                              setPlan({ ...plan, businessId: idea.business.id });
                            }}
                          >
                            Show on map
                          </Button>
                        )}
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </section>

          <section className="grid gap-4 rounded-2xl bg-primary p-6 text-primary-foreground sm:grid-cols-[minmax(0,1fr)_auto] sm:items-center">
            <div>
              <p className="font-display text-xl font-bold">
                You would need about {formatInr(loanNeeded(plan.budget, plan.ownInvestment))} in funding
              </p>
              <p className="mt-1 text-sm">
                Budget {formatInr(plan.budget)} minus own investment {formatInr(plan.ownInvestment)}.
              </p>
            </div>
            <Button asChild size="lg" className="rounded-full bg-ink text-ink-foreground hover:bg-ink/90">
              <Link to="/funding">
                Find funding <ArrowRight />
              </Link>
            </Button>
          </section>
        </div>
      )}
    </div>
  );
}
