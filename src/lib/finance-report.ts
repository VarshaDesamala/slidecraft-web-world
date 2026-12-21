import type { jsPDF as JsPdf } from "jspdf";
import type autoTableFn from "jspdf-autotable";

import { monthLabel, type Transaction } from "@/lib/finance";

export type PdfTools = { jsPDF: typeof JsPdf; autoTable: typeof autoTableFn };

/** Loaded ahead of the click so the download starts straight away. */
export async function loadPdfTools(): Promise<PdfTools> {
  const [{ jsPDF }, { default: autoTable }] = await Promise.all([
    import("jspdf"),
    import("jspdf-autotable"),
  ]);
  return { jsPDF, autoTable };
}

// The PDF's built-in fonts have no rupee sign, so amounts are written with "Rs".
function rs(amount: number): string {
  return `Rs ${Math.round(amount).toLocaleString("en-IN")}`;
}

export function buildMonthlyReport(tools: PdfTools, month: string, transactions: Transaction[]): Blob {
  const doc = new tools.jsPDF();
  const income = transactions.filter((t) => t.kind === "income");
  const expense = transactions.filter((t) => t.kind === "expense");
  const sum = (rows: Transaction[]) => rows.reduce((total, row) => total + row.amount, 0);
  const byCategory = (rows: Transaction[]) => {
    const totals = new Map<string, number>();
    for (const row of rows) totals.set(row.category, (totals.get(row.category) ?? 0) + row.amount);
    return [...totals.entries()].sort((a, b) => b[1] - a[1]);
  };
  const brown: [number, number, number] = [45, 24, 10];

  doc.setFontSize(20);
  doc.text("Entrepreneur360", 14, 20);
  doc.setFontSize(12);
  doc.text(`Profit and loss report: ${monthLabel(month)}`, 14, 28);

  tools.autoTable(doc, {
    startY: 36,
    head: [["Summary", "Amount"]],
    body: [
      ["Total income", rs(sum(income))],
      ["Total expenses", rs(sum(expense))],
      ["Net profit / loss", rs(sum(income) - sum(expense))],
    ],
    headStyles: { fillColor: brown },
  });

  tools.autoTable(doc, {
    head: [["Type", "Category", "Amount"]],
    body: [
      ...byCategory(income).map(([category, total]) => ["Income", category, rs(total)]),
      ...byCategory(expense).map(([category, total]) => ["Expense", category, rs(total)]),
    ],
    headStyles: { fillColor: brown },
  });

  tools.autoTable(doc, {
    head: [["Date", "Type", "Category", "Note", "Amount"]],
    body: transactions.map((t) => [
      t.occurred_on,
      t.kind === "income" ? "Income" : "Expense",
      t.category,
      t.note,
      rs(t.amount),
    ]),
    headStyles: { fillColor: brown },
  });

  return doc.output("blob");
}

export function downloadBlob(blob: Blob, filename: string) {
  const url = URL.createObjectURL(blob);
  const a = document.createElement("a");
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  setTimeout(() => URL.revokeObjectURL(url), 30_000);
}
