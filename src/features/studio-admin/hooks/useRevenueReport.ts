"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

export interface WeeklyRevenueBar {
  label: string;
  amount: number;
}

export interface MonthlyRevenuePoint {
  label: string;
  value: number;
}

export interface RevenueBySpaceRow {
  space_type: string;
  bookings: number;
  revenue: number;
  pct: number;
  trendPct: number;
}

export interface RevenueReport {
  weeklyBars: WeeklyRevenueBar[];
  monthlyTrend: MonthlyRevenuePoint[];
  bySpace: RevenueBySpaceRow[];
}

const AR_MONTHS = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const toISODate = (d: Date) => d.toISOString().split("T")[0];

/**
 * Single revenue query shared by /reports (weekly bars + per-space table)
 * and /reports/executive (6-month trend) — both read from `invoices`, the
 * same table `useInvoices.ts` already queries for the invoice list, just
 * grouped differently here instead of duplicating the base query shape.
 */
async function fetchRevenueReport(): Promise<RevenueReport> {
  const supabase = createClient();

  const sixMonthsAgo = new Date();
  sixMonthsAgo.setMonth(sixMonthsAgo.getMonth() - 6);
  sixMonthsAgo.setDate(1);

  const { data, error } = await supabase
    .from("invoices")
    .select("total_amount, issue_date, bookings(space_type)")
    .gte("issue_date", toISODate(sixMonthsAgo))
    .order("issue_date", { ascending: true });

  if (error) throw error;

  type InvoiceRow = {
    total_amount: number;
    issue_date: string;
    bookings: { space_type: string } | null;
  };
  const rows = (data ?? []) as unknown as InvoiceRow[];

  // ── Monthly trend (last 6 months, oldest → newest) ──
  const monthBuckets = new Map<string, number>();
  for (let i = 5; i >= 0; i--) {
    const d = new Date();
    d.setDate(1);
    d.setMonth(d.getMonth() - i);
    monthBuckets.set(`${d.getFullYear()}-${d.getMonth()}`, 0);
  }
  for (const row of rows) {
    const d = new Date(row.issue_date);
    const key = `${d.getFullYear()}-${d.getMonth()}`;
    if (monthBuckets.has(key)) {
      monthBuckets.set(key, (monthBuckets.get(key) ?? 0) + row.total_amount);
    }
  }
  const monthlyTrend: MonthlyRevenuePoint[] = Array.from(monthBuckets.entries()).map(([key, value]) => {
    const monthIndex = Number(key.split("-")[1]);
    return { label: AR_MONTHS[monthIndex], value };
  });

  // ── Weekly bars (current month, week-of-month buckets) ──
  const now = new Date();
  const monthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const weekBuckets = new Map<number, number>();
  for (const row of rows) {
    const d = new Date(row.issue_date);
    if (d.getFullYear() !== now.getFullYear() || d.getMonth() !== now.getMonth()) continue;
    const weekIndex = Math.floor((d.getDate() - 1 + monthStart.getDay()) / 7);
    weekBuckets.set(weekIndex, (weekBuckets.get(weekIndex) ?? 0) + row.total_amount);
  }
  const weekCount = Math.max(weekBuckets.size, Math.ceil((monthStart.getDay() + 31) / 7));
  const weeklyBars: WeeklyRevenueBar[] = Array.from({ length: weekCount }, (_, i) => ({
    label: `الأسبوع ${i + 1}`,
    amount: weekBuckets.get(i) ?? 0,
  }));

  // ── Per-space breakdown with month-over-month growth ──
  const thisMonthStart = new Date(now.getFullYear(), now.getMonth(), 1);
  const lastMonthStart = new Date(now.getFullYear(), now.getMonth() - 1, 1);
  const lastMonthEnd = new Date(now.getFullYear(), now.getMonth(), 0);

  const spaceTotals = new Map<string, { bookings: number; revenue: number; thisMonth: number; lastMonth: number }>();
  let grandTotal = 0;

  for (const row of rows) {
    const space = row.bookings?.space_type ?? "غير محدد";
    const entry = spaceTotals.get(space) ?? { bookings: 0, revenue: 0, thisMonth: 0, lastMonth: 0 };
    entry.bookings += 1;
    entry.revenue += row.total_amount;
    grandTotal += row.total_amount;

    const d = new Date(row.issue_date);
    if (d >= thisMonthStart) entry.thisMonth += row.total_amount;
    else if (d >= lastMonthStart && d <= lastMonthEnd) entry.lastMonth += row.total_amount;

    spaceTotals.set(space, entry);
  }

  const bySpace: RevenueBySpaceRow[] = Array.from(spaceTotals.entries())
    .map(([space_type, v]) => ({
      space_type,
      bookings: v.bookings,
      revenue: v.revenue,
      pct: grandTotal > 0 ? Math.round((v.revenue / grandTotal) * 100) : 0,
      trendPct: v.lastMonth > 0 ? Math.round(((v.thisMonth - v.lastMonth) / v.lastMonth) * 100) : 0,
    }))
    .sort((a, b) => b.revenue - a.revenue);

  return { weeklyBars, monthlyTrend, bySpace };
}

export function useRevenueReport() {
  const query = useQuery({
    queryKey: ["studio-admin", "revenue-report"],
    queryFn: fetchRevenueReport,
  });

  return { data: query.data, isLoading: query.isLoading };
}
