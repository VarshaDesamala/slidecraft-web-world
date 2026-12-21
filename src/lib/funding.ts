import type { Sector } from "@/lib/businesses";

/**
 * Scheme matching and loan maths. Everything here is an estimate from the
 * published scheme conditions: it never stands for a bank's approval.
 */

export type Applicant = {
  projectCost: number;
  ownInvestment: number;
  sector: Sector;
  area: "urban" | "rural";
  /** Special: women, SC/ST/OBC, minorities, ex-servicemen, differently abled, hill and border areas. */
  category: "general" | "special";
  age: number;
  passedClass8: boolean;
  isNewBusiness: boolean;
};

export type SchemeMatch = {
  id: "pmegp" | "mudra";
  name: string;
  about: string;
  eligible: boolean;
  /** Short line under the name, e.g. the MUDRA category. */
  headline: string;
  /** Conditions the applicant does not meet. Empty when eligible. */
  blockers: string[];
  figures: Array<{ label: string; amount: number }>;
};

export const PMEGP = {
  maxCost: { manufacturing: 5000000, service: 2000000 },
  /** Above this project cost the applicant must have passed class 8. */
  educationThreshold: { manufacturing: 1000000, service: 500000 },
  ownContributionRate: { general: 0.1, special: 0.05 },
  subsidyRate: {
    general: { urban: 0.15, rural: 0.25 },
    special: { urban: 0.25, rural: 0.35 },
  },
} as const;

export const MUDRA = {
  shishuMax: 50000,
  kishoreMax: 500000,
  tarunMax: 1000000,
  tarunPlusMax: 2000000,
} as const;

function rupees(amount: number): string {
  return `₹${Math.round(amount).toLocaleString("en-IN")}`;
}

export function loanNeeded(projectCost: number, ownInvestment: number): number {
  return Math.max(0, projectCost - ownInvestment);
}

export function matchPmegp(a: Applicant): SchemeMatch {
  const blockers: string[] = [];
  const maxCost = PMEGP.maxCost[a.sector];
  const minOwn = PMEGP.ownContributionRate[a.category] * a.projectCost;
  const subsidyRate = PMEGP.subsidyRate[a.category][a.area];

  if (a.age < 18) blockers.push("Applicants must be at least 18 years old.");
  if (!a.isNewBusiness) blockers.push("PMEGP supports new units only, not existing businesses.");
  if (a.projectCost > maxCost) {
    blockers.push(
      `Project cost is above the ${rupees(maxCost)} limit for ${a.sector} units.`,
    );
  }
  if (a.projectCost > PMEGP.educationThreshold[a.sector] && !a.passedClass8) {
    blockers.push(
      `Projects above ${rupees(PMEGP.educationThreshold[a.sector])} need the applicant to have passed class 8.`,
    );
  }
  if (a.ownInvestment < minOwn) {
    blockers.push(
      `You need to put in at least ${rupees(minOwn)} yourself (${Math.round(
        PMEGP.ownContributionRate[a.category] * 100,
      )}% of the project cost).`,
    );
  }

  return {
    id: "pmegp",
    name: "PMEGP",
    about: "Prime Minister's Employment Generation Programme: a bank loan with a government subsidy for new micro units.",
    eligible: blockers.length === 0,
    headline: `${Math.round(subsidyRate * 100)}% subsidy for ${a.category} category, ${a.area} area`,
    blockers,
    figures: [
      { label: "Estimated subsidy", amount: subsidyRate * a.projectCost },
      { label: "Minimum own contribution", amount: minOwn },
      { label: "Loan after your investment", amount: loanNeeded(a.projectCost, a.ownInvestment) },
    ],
  };
}

export function mudraCategory(loan: number): "Shishu" | "Kishore" | "Tarun" | "Tarun Plus" | null {
  if (loan <= 0) return null;
  if (loan <= MUDRA.shishuMax) return "Shishu";
  if (loan <= MUDRA.kishoreMax) return "Kishore";
  if (loan <= MUDRA.tarunMax) return "Tarun";
  if (loan <= MUDRA.tarunPlusMax) return "Tarun Plus";
  return null;
}

export function matchMudra(a: Applicant): SchemeMatch {
  const loan = loanNeeded(a.projectCost, a.ownInvestment);
  const category = mudraCategory(loan);
  const blockers: string[] = [];

  if (a.age < 18) blockers.push("Applicants must be at least 18 years old.");
  if (loan <= 0) blockers.push("Your own investment already covers the project, so no loan is needed.");
  if (loan > MUDRA.tarunPlusMax) {
    blockers.push(`MUDRA loans go up to ${rupees(MUDRA.tarunPlusMax)}; you need ${rupees(loan)}.`);
  }
  if (category === "Tarun Plus") {
    blockers.push(
      `Loans above ${rupees(MUDRA.tarunMax)} (Tarun Plus) are only for borrowers who have already repaid a Tarun loan.`,
    );
  }

  return {
    id: "mudra",
    name: "MUDRA",
    about: "Pradhan Mantri MUDRA Yojana: collateral-free loans for micro and small non-farm businesses.",
    eligible: blockers.length === 0,
    headline: category ? `${category} category` : "No matching category",
    blockers,
    figures: [{ label: "Loan you would apply for", amount: loan }],
  };
}

/** Monthly instalment on a reducing-balance loan. */
export function emi(principal: number, annualRatePercent: number, months: number): number {
  if (principal <= 0 || months <= 0) return 0;
  const r = annualRatePercent / 12 / 100;
  if (r === 0) return principal / months;
  const growth = Math.pow(1 + r, months);
  return (principal * r * growth) / (growth - 1);
}

export function loanSummary(principal: number, annualRatePercent: number, months: number) {
  const monthly = emi(principal, annualRatePercent, months);
  const totalPayment = monthly * months;
  return { emi: monthly, totalPayment, totalInterest: Math.max(0, totalPayment - principal) };
}
