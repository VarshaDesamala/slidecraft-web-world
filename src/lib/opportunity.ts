/**
 * Opportunity score, 0 to 100. It blends how crowded the area already is with
 * how well the budget covers a typical start-up cost. Kept simple on purpose
 * so the page can show exactly how the number is made.
 */

/** 100 with no competitors nearby, 50 with 8, falling towards 0 as the area fills up. */
export function competitionScore(competitors: number): number {
  return 100 / (1 + Math.max(0, competitors) / 8);
}

/** 100 when the budget covers the top of the typical range; under 60 when it is below the bottom. */
export function budgetScore(budget: number, minCost: number, maxCost: number): number {
  if (budget >= maxCost) return 100;
  if (budget < minCost) return 60 * (Math.max(0, budget) / minCost);
  return 60 + (40 * (budget - minCost)) / (maxCost - minCost);
}

export function opportunityScore(
  competitors: number,
  budget: number,
  minCost: number,
  maxCost: number,
): number {
  return Math.round(
    0.6 * competitionScore(competitors) + 0.4 * budgetScore(budget, minCost, maxCost),
  );
}

export function competitionLabel(competitors: number): string {
  if (competitors <= 3) return "Few competitors";
  if (competitors <= 12) return "Moderate competition";
  return "Crowded area";
}

export function budgetLabel(budget: number, minCost: number, maxCost: number): string {
  if (budget < minCost) return "Below the usual starting cost";
  if (budget >= maxCost) return "Covers even a larger set-up";
  return "Within the usual range";
}
