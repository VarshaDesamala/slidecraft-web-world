const inr = new Intl.NumberFormat("en-IN", {
  style: "currency",
  currency: "INR",
  maximumFractionDigits: 0,
});

/** Rupees in Indian digit grouping, e.g. ₹8,00,000. */
export function formatInr(amount: number): string {
  return inr.format(Math.round(amount));
}
