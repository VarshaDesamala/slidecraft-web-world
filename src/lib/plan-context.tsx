import { createContext, useContext, useState, type ReactNode } from "react";

export type Plan = {
  businessId: string;
  city: string;
  budget: number;
  ownInvestment: number;
};

/** The example from the project deck, used until the visitor enters their own plan. */
export const EXAMPLE_PLAN: Plan = {
  businessId: "bakery",
  city: "Vijayawada",
  budget: 800000,
  ownInvestment: 200000,
};

const PlanContext = createContext<{ plan: Plan; setPlan: (plan: Plan) => void } | null>(null);

/** Keeps the visitor's plan while they move between Discover and Funding. */
export function PlanProvider({ children }: { children: ReactNode }) {
  const [plan, setPlan] = useState<Plan>(EXAMPLE_PLAN);
  return <PlanContext.Provider value={{ plan, setPlan }}>{children}</PlanContext.Provider>;
}

export function usePlan() {
  const value = useContext(PlanContext);
  if (!value) throw new Error("usePlan must be used inside PlanProvider");
  return value;
}
