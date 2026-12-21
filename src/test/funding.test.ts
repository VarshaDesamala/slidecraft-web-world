import { describe, expect, it } from "vitest";

import { emi, loanNeeded, matchMudra, matchPmegp, mudraCategory, type Applicant } from "@/lib/funding";
import { opportunityScore } from "@/lib/opportunity";

// The example from the project deck: bakery, budget ₹8,00,000, own investment ₹2,00,000.
const example: Applicant = {
  projectCost: 800000,
  ownInvestment: 200000,
  sector: "manufacturing",
  area: "urban",
  category: "general",
  age: 24,
  passedClass8: true,
  isNewBusiness: true,
};

describe("loan estimate", () => {
  it("is the budget minus the own investment", () => {
    expect(loanNeeded(800000, 200000)).toBe(600000);
  });

  it("is never negative", () => {
    expect(loanNeeded(100000, 200000)).toBe(0);
  });
});

describe("EMI", () => {
  it("matches the standard reducing-balance formula", () => {
    // ₹6,00,000 at 10% a year over 60 months.
    expect(emi(600000, 10, 60)).toBeCloseTo(12748.23, 1);
  });

  it("splits the loan evenly at 0% interest", () => {
    expect(emi(120000, 0, 12)).toBe(10000);
  });
});

describe("PMEGP matching", () => {
  it("accepts the deck example with a 15% subsidy", () => {
    const match = matchPmegp(example);
    expect(match.eligible).toBe(true);
    expect(match.figures[0]?.amount).toBeCloseTo(120000);
  });

  it("gives special category applicants in rural areas a 35% subsidy", () => {
    const match = matchPmegp({ ...example, category: "special", area: "rural" });
    expect(match.figures[0]?.amount).toBeCloseTo(280000);
  });

  it("rejects existing businesses", () => {
    expect(matchPmegp({ ...example, isNewBusiness: false }).eligible).toBe(false);
  });

  it("rejects service projects above ₹20,00,000", () => {
    const match = matchPmegp({ ...example, sector: "service", projectCost: 2500000, ownInvestment: 500000 });
    expect(match.eligible).toBe(false);
  });

  it("needs class 8 for manufacturing projects above ₹10,00,000", () => {
    const big = { ...example, projectCost: 1200000, ownInvestment: 200000 };
    expect(matchPmegp({ ...big, passedClass8: false }).eligible).toBe(false);
    expect(matchPmegp({ ...big, passedClass8: true }).eligible).toBe(true);
  });

  it("needs 10% own contribution in the general category", () => {
    expect(matchPmegp({ ...example, ownInvestment: 50000 }).eligible).toBe(false);
  });
});

describe("MUDRA matching", () => {
  it("places loans in Shishu, Kishore and Tarun by size", () => {
    expect(mudraCategory(50000)).toBe("Shishu");
    expect(mudraCategory(50001)).toBe("Kishore");
    expect(mudraCategory(500000)).toBe("Kishore");
    expect(mudraCategory(600000)).toBe("Tarun");
    expect(mudraCategory(1000001)).toBe("Tarun Plus");
  });

  it("puts the deck example in Tarun", () => {
    const match = matchMudra(example);
    expect(match.eligible).toBe(true);
    expect(match.headline).toBe("Tarun category");
  });

  it("does not offer Tarun Plus to a first-time borrower", () => {
    expect(matchMudra({ ...example, projectCost: 1700000 }).eligible).toBe(false);
  });
});

describe("opportunity score", () => {
  it("is 100 with no competitors and a budget above the usual range", () => {
    expect(opportunityScore(0, 2000000, 300000, 1500000)).toBe(100);
  });

  it("falls as competitors increase", () => {
    expect(opportunityScore(20, 800000, 300000, 1500000)).toBeLessThan(
      opportunityScore(2, 800000, 300000, 1500000),
    );
  });
});
