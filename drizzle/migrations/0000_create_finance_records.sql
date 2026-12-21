CREATE TABLE public.transactions (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  kind text NOT NULL CHECK (kind IN ('income', 'expense')),
  category text NOT NULL,
  amount numeric(14,2) NOT NULL CHECK (amount > 0),
  occurred_on date NOT NULL DEFAULT current_date,
  note text NOT NULL DEFAULT '',
  created_at timestamptz NOT NULL DEFAULT now()
);
CREATE INDEX transactions_user_date_idx ON public.transactions (user_id, occurred_on DESC);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.transactions TO authenticated;
GRANT ALL ON public.transactions TO service_role;
ALTER TABLE public.transactions ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own transactions" ON public.transactions
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users add own transactions" ON public.transactions
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users edit own transactions" ON public.transactions
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own transactions" ON public.transactions
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE TABLE public.budgets (
  id uuid PRIMARY KEY DEFAULT gen_random_uuid(),
  user_id uuid NOT NULL DEFAULT auth.uid(),
  category text NOT NULL,
  monthly_limit numeric(14,2) NOT NULL CHECK (monthly_limit > 0),
  created_at timestamptz NOT NULL DEFAULT now(),
  UNIQUE (user_id, category)
);

GRANT SELECT, INSERT, UPDATE, DELETE ON public.budgets TO authenticated;
GRANT ALL ON public.budgets TO service_role;
ALTER TABLE public.budgets ENABLE ROW LEVEL SECURITY;

CREATE POLICY "Users read own budgets" ON public.budgets
  FOR SELECT TO authenticated USING (user_id = (select auth.uid()));
CREATE POLICY "Users add own budgets" ON public.budgets
  FOR INSERT TO authenticated WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users edit own budgets" ON public.budgets
  FOR UPDATE TO authenticated USING (user_id = (select auth.uid())) WITH CHECK (user_id = (select auth.uid()));
CREATE POLICY "Users delete own budgets" ON public.budgets
  FOR DELETE TO authenticated USING (user_id = (select auth.uid()));

CREATE VIEW public.transaction_monthly_totals
WITH (security_invoker = true) AS
SELECT
  user_id,
  date_trunc('month', occurred_on)::date AS month,
  kind,
  category,
  sum(amount) AS total
FROM public.transactions
GROUP BY user_id, date_trunc('month', occurred_on), kind, category;

GRANT SELECT ON public.transaction_monthly_totals TO authenticated;
GRANT ALL ON public.transaction_monthly_totals TO service_role;