import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createFileRoute } from "@tanstack/react-router";
import { Download, Trash2 } from "lucide-react";
import { useEffect, useId, useState, type FormEvent } from "react";
import { Bar, BarChart, CartesianGrid, Legend, ResponsiveContainer, Tooltip, XAxis, YAxis } from "recharts";
import { toast } from "sonner";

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
import { SignInButtons } from "@/integrations/auth/auth-controls";
import { lovable } from "@/integrations/lovable-client";
import {
  addTransaction,
  CATEGORIES,
  currentMonth,
  deleteBudget,
  deleteTransaction,
  fetchBudgets,
  fetchMonthlyTotals,
  fetchMonthTransactions,
  monthLabel,
  saveBudget,
  today,
  type Kind,
} from "@/lib/finance";
import { buildMonthlyReport, downloadBlob, loadPdfTools, type PdfTools } from "@/lib/finance-report";
import { formatInr } from "@/lib/format";

const description =
  "Record income and expenses, set budgets, and see profit and loss and cash flow, with a downloadable PDF report.";

export const Route = createFileRoute("/finance")({
  validateSearch: (search): { error?: string; error_description?: string } => {
    const error = search["error"];
    const detail = search["error_description"];
    return {
      ...(typeof error === "string" ? { error } : {}),
      ...(typeof detail === "string" ? { error_description: detail } : {}),
    };
  },
  head: () => ({
    meta: [
      { title: "Manage finances: income, expenses and cash flow — Entrepreneur360" },
      { name: "description", content: description },
      { property: "og:title", content: "Manage finances: income, expenses and cash flow — Entrepreneur360" },
      { property: "og:description", content: description },
      { property: "og:type", content: "website" },
      { name: "twitter:card", content: "summary_large_image" },
    ],
  }),
  component: Finance,
});

function Finance() {
  const { data: session, isPending } = lovable.auth.useSession();
  const search = Route.useSearch();

  return (
    <div className="mx-auto max-w-6xl px-4 py-12 sm:px-6">
      <PageHeading eyebrow="Step 3 · Finance" title="How do I manage finances after starting?">
        Income, expenses, budgets, profit and loss, and cash flow in one place.
      </PageHeading>

      {search.error && (
        <div role="alert" className="mt-8 rounded-2xl border border-destructive p-4">
          <p className="font-semibold text-destructive">Sign-in did not complete.</p>
          {search.error_description && <p className="mt-1 text-sm">{search.error_description}</p>}
        </div>
      )}

      {session ? (
        <Tracker userId={session.user.id} />
      ) : (
        <section className="mt-10 rounded-2xl bg-ink p-8 text-ink-foreground">
          <h2 className="text-2xl font-bold">Sign in to keep your records</h2>
          <p className="mt-2 max-w-2xl opacity-85">
            Your income and expenses are saved to your own account, so they are there when you come
            back and nobody else can see them.
          </p>
          {isPending ? (
            <p className="mt-6 text-sm opacity-80">Checking your account…</p>
          ) : (
            <SignInButtons
              locale="en"
              callbackURL="/finance"
              errorCallbackURL="/finance"
              className="mt-6 flex flex-wrap items-center gap-2"
            />
          )}
        </section>
      )}
    </div>
  );
}

function QueryError({ error }: { error: unknown }) {
  return (
    <p role="alert" className="rounded-2xl border border-destructive p-4 text-sm text-destructive">
      We couldn't load this: {error instanceof Error ? error.message : "unknown error"}
    </p>
  );
}

function Tracker({ userId }: { userId: string }) {
  const queryClient = useQueryClient();
  const [month, setMonth] = useState(currentMonth);
  const [kind, setKind] = useState<Kind>("income");
  const [category, setCategory] = useState<string>("Sales");
  const [amount, setAmount] = useState(0);
  const [date, setDate] = useState(today);
  const [note, setNote] = useState("");
  const [budgetCategory, setBudgetCategory] = useState<string>("Raw materials");
  const [budgetLimit, setBudgetLimit] = useState(0);
  const [pdfTools, setPdfTools] = useState<PdfTools | null>(null);
  const ids = { kind: useId(), category: useId(), date: useId(), note: useId(), month: useId(), budget: useId() };

  useEffect(() => {
    let active = true;
    void loadPdfTools().then((tools) => {
      if (active) setPdfTools(tools);
    });
    return () => {
      active = false;
    };
  }, []);

  const totals = useQuery({ queryKey: ["finance", userId, "totals"], queryFn: fetchMonthlyTotals });
  const budgets = useQuery({ queryKey: ["finance", userId, "budgets"], queryFn: fetchBudgets });
  const entries = useQuery({
    queryKey: ["finance", userId, "month", month],
    queryFn: () => fetchMonthTransactions(month),
  });

  const refresh = () => queryClient.invalidateQueries({ queryKey: ["finance", userId] });
  const onError = (error: Error) => toast.error(error.message);

  const add = useMutation({
    mutationFn: addTransaction,
    onSuccess: async () => {
      setAmount(0);
      setNote("");
      toast.success("Entry saved");
      await refresh();
    },
    onError,
  });
  const remove = useMutation({ mutationFn: deleteTransaction, onSuccess: refresh, onError });
  const setBudget = useMutation({
    mutationFn: () => saveBudget(userId, budgetCategory, budgetLimit),
    onSuccess: async () => {
      setBudgetLimit(0);
      await refresh();
    },
    onError,
  });
  const removeBudget = useMutation({ mutationFn: deleteBudget, onSuccess: refresh, onError });

  function submit(event: FormEvent) {
    event.preventDefault();
    if (amount <= 0) {
      toast.error("Enter an amount above zero.");
      return;
    }
    add.mutate({ kind, category, amount, occurred_on: date, note: note.trim() });
    setMonth(`${date.slice(0, 7)}-01`);
  }

  const allTotals = totals.data ?? [];
  const months = [...new Set([currentMonth(), ...allTotals.map((t) => t.month)])].sort().reverse();
  const monthTotals = allTotals.filter((t) => t.month === month);
  const sumOf = (k: Kind) => monthTotals.filter((t) => t.kind === k).reduce((s, t) => s + t.total, 0);
  const income = sumOf("income");
  const expense = sumOf("expense");
  const profit = income - expense;
  const spentBy = new Map(monthTotals.filter((t) => t.kind === "expense").map((t) => [t.category, t.total]));

  let running = 0;
  const cashFlow = [...new Set(allTotals.map((t) => t.month))].sort().map((m) => {
    const inMonth = allTotals.filter((t) => t.month === m);
    const monthIncome = inMonth.filter((t) => t.kind === "income").reduce((s, t) => s + t.total, 0);
    const monthExpense = inMonth.filter((t) => t.kind === "expense").reduce((s, t) => s + t.total, 0);
    running += monthIncome - monthExpense;
    return {
      month: monthLabel(m).replace(/(\w{3})\w* (\d{4})/, "$1 $2"),
      Income: monthIncome,
      Expenses: monthExpense,
      balance: running,
    };
  });

  return (
    <div className="mt-10 grid gap-10">
      <section aria-label="Add an entry" className="rounded-2xl bg-secondary p-6">
        <h2 className="text-xl font-bold">Add income or an expense</h2>
        <form onSubmit={submit} className="mt-4 grid gap-5 md:grid-cols-2 lg:grid-cols-5">
          <div className="grid gap-1.5">
            <Label htmlFor={ids.kind}>Type</Label>
            <Select
              value={kind}
              onValueChange={(next) => {
                const nextKind: Kind = next === "income" ? "income" : "expense";
                setKind(nextKind);
                setCategory(CATEGORIES[nextKind][0] ?? "");
              }}
            >
              <SelectTrigger id={ids.kind} className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                <SelectItem value="income">Income</SelectItem>
                <SelectItem value="expense">Expense</SelectItem>
              </SelectContent>
            </Select>
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={ids.category}>Category</Label>
            <Select value={category} onValueChange={setCategory}>
              <SelectTrigger id={ids.category} className="bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES[kind].map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <NumberField label="Amount" prefix="₹" value={amount} onChange={setAmount} />
          <div className="grid gap-1.5">
            <Label htmlFor={ids.date}>Date</Label>
            <Input
              id={ids.date}
              type="date"
              required
              value={date}
              onChange={(event) => setDate(event.target.value)}
              className="bg-card"
            />
          </div>
          <div className="grid gap-1.5">
            <Label htmlFor={ids.note}>Note (optional)</Label>
            <Input
              id={ids.note}
              value={note}
              maxLength={200}
              onChange={(event) => setNote(event.target.value)}
              className="bg-card"
            />
          </div>
          <div className="lg:col-span-5">
            <Button type="submit" size="lg" className="rounded-full" disabled={add.isPending}>
              {add.isPending ? "Saving…" : "Save entry"}
            </Button>
          </div>
        </form>
      </section>

      <section aria-label="Dashboard">
        <div className="flex flex-wrap items-end justify-between gap-4">
          <h2 className="text-2xl font-bold">Profit and loss</h2>
          <div className="flex flex-wrap items-end gap-3">
            <div className="grid gap-1.5">
              <Label htmlFor={ids.month}>Month</Label>
              <Select value={month} onValueChange={setMonth}>
                <SelectTrigger id={ids.month} className="w-48 bg-card">
                  <SelectValue />
                </SelectTrigger>
                <SelectContent>
                  {months.map((m) => (
                    <SelectItem key={m} value={m}>
                      {monthLabel(m)}
                    </SelectItem>
                  ))}
                </SelectContent>
              </Select>
            </div>
            <Button
              type="button"
              variant="outline"
              className="rounded-full"
              disabled={!pdfTools || !entries.data || entries.data.length === 0}
              onClick={() => {
                if (!pdfTools || !entries.data) return;
                downloadBlob(
                  buildMonthlyReport(pdfTools, month, entries.data),
                  `entrepreneur360-report-${month.slice(0, 7)}.pdf`,
                );
              }}
            >
              <Download /> Download PDF report
            </Button>
          </div>
        </div>

        {totals.isError ? (
          <div className="mt-5">
            <QueryError error={totals.error} />
          </div>
        ) : (
          <div className="mt-5 grid gap-5 md:grid-cols-3">
            <div className="rounded-2xl border bg-card p-6">
              <p className="eyebrow text-positive">Income</p>
              <p className="mt-2 font-display text-3xl font-bold" data-testid="total-income">
                {formatInr(income)}
              </p>
            </div>
            <div className="rounded-2xl border bg-card p-6">
              <p className="eyebrow text-brand">Expenses</p>
              <p className="mt-2 font-display text-3xl font-bold" data-testid="total-expense">
                {formatInr(expense)}
              </p>
            </div>
            <div className="rounded-2xl bg-ink p-6 text-ink-foreground">
              <p className="eyebrow text-primary">{profit >= 0 ? "Net profit" : "Net loss"}</p>
              <p className="mt-2 font-display text-3xl font-bold" data-testid="net-profit">
                {formatInr(Math.abs(profit))}
              </p>
            </div>
          </div>
        )}
      </section>

      <section aria-label="Cash flow">
        <h2 className="text-2xl font-bold">Cash flow</h2>
        {cashFlow.length === 0 ? (
          <p className="mt-3 text-muted-foreground">
            Your month-by-month cash flow appears here after your first entry.
          </p>
        ) : (
          <>
            <div className="mt-4 h-72 rounded-2xl border bg-card p-4">
              <ResponsiveContainer width="100%" height="100%">
                <BarChart data={cashFlow}>
                  <CartesianGrid vertical={false} stroke="var(--border)" />
                  <XAxis dataKey="month" stroke="var(--muted-foreground)" fontSize={12} />
                  <YAxis
                    stroke="var(--muted-foreground)"
                    fontSize={12}
                    width={70}
                    tickFormatter={(value: number) => formatInr(value)}
                  />
                  <Tooltip
                    formatter={(value) => formatInr(Number(value))}
                    cursor={{ fill: "var(--muted)" }}
                    contentStyle={{
                      background: "var(--card)",
                      border: "1px solid var(--border)",
                      borderRadius: "0.75rem",
                      color: "var(--foreground)",
                    }}
                  />
                  <Legend />
                  <Bar dataKey="Income" fill="var(--chart-1)" radius={[4, 4, 0, 0]} />
                  <Bar dataKey="Expenses" fill="var(--chart-2)" radius={[4, 4, 0, 0]} />
                </BarChart>
              </ResponsiveContainer>
            </div>
            <p className="mt-3 text-sm text-muted-foreground">
              Cash balance across all recorded months:{" "}
              <strong className="text-foreground">{formatInr(running)}</strong>
            </p>
          </>
        )}
      </section>

      <section aria-label="Budgets">
        <h2 className="text-2xl font-bold">Monthly budgets</h2>
        <form
          className="mt-4 flex flex-wrap items-end gap-4"
          onSubmit={(event) => {
            event.preventDefault();
            if (budgetLimit <= 0) {
              toast.error("Enter a limit above zero.");
              return;
            }
            setBudget.mutate();
          }}
        >
          <div className="grid gap-1.5">
            <Label htmlFor={ids.budget}>Expense category</Label>
            <Select value={budgetCategory} onValueChange={setBudgetCategory}>
              <SelectTrigger id={ids.budget} className="w-48 bg-card">
                <SelectValue />
              </SelectTrigger>
              <SelectContent>
                {CATEGORIES.expense.map((option) => (
                  <SelectItem key={option} value={option}>
                    {option}
                  </SelectItem>
                ))}
              </SelectContent>
            </Select>
          </div>
          <div className="w-44">
            <NumberField label="Monthly limit" prefix="₹" value={budgetLimit} onChange={setBudgetLimit} />
          </div>
          <Button type="submit" variant="outline" className="rounded-full" disabled={setBudget.isPending}>
            Set budget
          </Button>
        </form>
        {budgets.isError && (
          <div className="mt-4">
            <QueryError error={budgets.error} />
          </div>
        )}
        {budgets.data && budgets.data.length === 0 && (
          <p className="mt-4 text-muted-foreground">No budgets yet. Set a limit to track spending against it.</p>
        )}
        <ul className="mt-5 grid gap-3 md:grid-cols-2">
          {(budgets.data ?? []).map((budget) => {
            const spent = spentBy.get(budget.category) ?? 0;
            const over = spent > budget.monthly_limit;
            return (
              <li key={budget.id} className="rounded-2xl border bg-card p-4">
                <div className="grid grid-cols-[minmax(0,1fr)_auto] items-center gap-3">
                  <p className="truncate font-semibold">{budget.category}</p>
                  <Button
                    type="button"
                    size="icon-sm"
                    variant="ghost"
                    aria-label={`Remove ${budget.category} budget`}
                    onClick={() => removeBudget.mutate(budget.id)}
                  >
                    <Trash2 />
                  </Button>
                </div>
                <div className="mt-2 h-2 overflow-hidden rounded-full bg-muted">
                  <div
                    className={`h-full ${over ? "bg-destructive" : "bg-primary"}`}
                    style={{ width: `${Math.min(100, (spent / budget.monthly_limit) * 100)}%` }}
                  />
                </div>
                <p className={`mt-2 text-sm ${over ? "font-semibold text-destructive" : "text-muted-foreground"}`}>
                  {formatInr(spent)} of {formatInr(budget.monthly_limit)} spent in {monthLabel(month)}
                  {over && " — over budget"}
                </p>
              </li>
            );
          })}
        </ul>
      </section>

      <section aria-label="Entries">
        <h2 className="text-2xl font-bold">Entries in {monthLabel(month)}</h2>
        {entries.isError && (
          <div className="mt-4">
            <QueryError error={entries.error} />
          </div>
        )}
        {entries.data && entries.data.length === 0 && (
          <p className="mt-3 text-muted-foreground">Nothing recorded for this month yet.</p>
        )}
        {entries.data && entries.data.length > 0 && (
          <div className="mt-4 overflow-x-auto rounded-2xl border bg-card">
            <table className="w-full min-w-[36rem] text-left text-sm">
              <thead className="bg-muted">
                <tr>
                  <th className="p-3 font-semibold">Date</th>
                  <th className="p-3 font-semibold">Category</th>
                  <th className="p-3 font-semibold">Note</th>
                  <th className="p-3 text-right font-semibold">Amount</th>
                  <th className="p-3" />
                </tr>
              </thead>
              <tbody>
                {entries.data.map((entry) => (
                  <tr key={entry.id} className="border-t">
                    <td className="p-3 whitespace-nowrap">{entry.occurred_on}</td>
                    <td className="p-3">{entry.category}</td>
                    <td className="p-3 text-muted-foreground">{entry.note}</td>
                    <td
                      className={`p-3 text-right font-semibold whitespace-nowrap ${
                        entry.kind === "income" ? "text-positive" : ""
                      }`}
                    >
                      {entry.kind === "income" ? "+" : "−"}
                      {formatInr(entry.amount)}
                    </td>
                    <td className="p-3 text-right">
                      <Button
                        type="button"
                        size="icon-sm"
                        variant="ghost"
                        aria-label={`Delete ${entry.category} entry of ${formatInr(entry.amount)}`}
                        onClick={() => remove.mutate(entry.id)}
                      >
                        <Trash2 />
                      </Button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
