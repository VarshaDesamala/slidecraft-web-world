import { supabase } from "@/integrations/supabase/client";

export type Kind = "income" | "expense";

export const CATEGORIES: Record<Kind, ReadonlyArray<string>> = {
  income: ["Sales", "Services", "Other income"],
  expense: [
    "Raw materials",
    "Rent",
    "Salaries",
    "Utilities",
    "Loan EMI",
    "Marketing",
    "Transport",
    "Other expense",
  ],
};

export type Transaction = {
  id: string;
  kind: Kind;
  category: string;
  amount: number;
  occurred_on: string;
  note: string;
};

export type MonthlyTotal = { month: string; kind: Kind; category: string; total: number };
export type Budget = { id: string; category: string; monthly_limit: number };

// Each call runs as the signed-in person; the database only returns their own rows.

export async function fetchMonthlyTotals(): Promise<MonthlyTotal[]> {
  const { data, error } = await supabase
    .from("transaction_monthly_totals")
    .select("month, kind, category, total")
    .order("month", { ascending: true });
  if (error) throw new Error(error.message);
  return (data ?? []).flatMap((row) =>
    row.month && row.category && (row.kind === "income" || row.kind === "expense")
      ? [{ month: row.month, kind: row.kind, category: row.category, total: Number(row.total ?? 0) }]
      : [],
  );
}

function monthRange(month: string): { from: string; to: string } {
  const [year = 1970, monthNumber = 1] = month.split("-").map(Number);
  const next = new Date(Date.UTC(year, monthNumber, 1)).toISOString().slice(0, 10);
  return { from: month, to: next };
}

/** Every transaction in one month (YYYY-MM-01), read page by page. */
export async function fetchMonthTransactions(month: string): Promise<Transaction[]> {
  const { from, to } = monthRange(month);
  const pageSize = 500;
  const rows: Transaction[] = [];
  for (;;) {
    const { data, error } = await supabase
      .from("transactions")
      .select("id, kind, category, amount, occurred_on, note")
      .gte("occurred_on", from)
      .lt("occurred_on", to)
      .order("occurred_on", { ascending: false })
      .order("id", { ascending: true })
      .range(rows.length, rows.length + pageSize - 1);
    if (error) throw new Error(error.message);
    const page = data ?? [];
    for (const row of page) {
      rows.push({ ...row, kind: row.kind === "income" ? "income" : "expense", amount: Number(row.amount) });
    }
    if (page.length === 0 || page.length < pageSize) return rows;
  }
}

export async function addTransaction(input: Omit<Transaction, "id">): Promise<void> {
  const { error } = await supabase.from("transactions").insert(input);
  if (error) throw new Error(error.message);
}

export async function deleteTransaction(id: string): Promise<void> {
  const { error } = await supabase.from("transactions").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export async function fetchBudgets(): Promise<Budget[]> {
  const { data, error } = await supabase
    .from("budgets")
    .select("id, category, monthly_limit")
    .order("category");
  if (error) throw new Error(error.message);
  return (data ?? []).map((row) => ({ ...row, monthly_limit: Number(row.monthly_limit) }));
}

export async function saveBudget(userId: string, category: string, monthlyLimit: number): Promise<void> {
  const { error } = await supabase
    .from("budgets")
    .upsert({ user_id: userId, category, monthly_limit: monthlyLimit }, { onConflict: "user_id,category" });
  if (error) throw new Error(error.message);
}

export async function deleteBudget(id: string): Promise<void> {
  const { error } = await supabase.from("budgets").delete().eq("id", id);
  if (error) throw new Error(error.message);
}

export function monthLabel(month: string): string {
  return new Date(`${month}T00:00:00Z`).toLocaleDateString("en-IN", {
    month: "long",
    year: "numeric",
    timeZone: "UTC",
  });
}

export function currentMonth(): string {
  const now = new Date();
  return `${now.getFullYear()}-${String(now.getMonth() + 1).padStart(2, "0")}-01`;
}

export function today(): string {
  const now = new Date();
  return `${currentMonth().slice(0, 8)}${String(now.getDate()).padStart(2, "0")}`;
}
