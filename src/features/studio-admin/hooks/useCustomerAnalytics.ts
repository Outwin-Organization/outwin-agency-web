"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

export interface TopCustomerRow {
  id: string;
  name: string;
  initial: string;
  tier: string;
  bookings: number;
  spend: number;
}

export interface CustomerTypeSlice {
  type: string;
  count: number;
  pct: number;
}

export interface CustomerAnalytics {
  topCustomers: TopCustomerRow[];
  newCustomerCount: number;
  returningCustomerCount: number;
  returningPct: number;
  typeDistribution: CustomerTypeSlice[];
  cancellationRatePct: number;
  noShowRatePct: number;
}

const TIER_LABELS: Record<string, string> = {
  vip: "VIP",
  company: "شركة",
  individual: "فرد",
};

/**
 * Reads directly from `customers` (which already carries precomputed
 * `total_bookings`/`total_revenue`/`is_new` — no need to aggregate bookings
 * client-side for those). Cancellation/no-show rates need a join against
 * `booking_statuses.status_key`; that lookup table has no seed data in the
 * migration, so this assumes the app-level contract 'cancelled' / 'no_show'
 * as status_key values — rates will read 0% until the table is seeded with
 * those keys, which is a data problem, not a code problem.
 */
async function fetchCustomerAnalytics(): Promise<CustomerAnalytics> {
  const supabase = createClient();

  const [{ data: customers, error: customersError }, { data: bookingStatusRows, error: bookingsError }] =
    await Promise.all([
      supabase
        .from("customers")
        .select("id, full_name, customer_type, is_new, total_bookings, total_revenue")
        .order("total_revenue", { ascending: false }),
      supabase.from("bookings").select("booking_statuses(status_key)"),
    ]);

  if (customersError) throw customersError;
  if (bookingsError) throw bookingsError;

  type CustomerRow = {
    id: string;
    full_name: string;
    customer_type: string;
    is_new: boolean;
    total_bookings: number;
    total_revenue: number;
  };
  const rows = (customers ?? []) as unknown as CustomerRow[];

  const topCustomers: TopCustomerRow[] = rows.slice(0, 5).map((c) => ({
    id: c.id,
    name: c.full_name,
    initial: c.full_name.trim().charAt(0) || "?",
    tier: TIER_LABELS[c.customer_type] ?? c.customer_type,
    bookings: c.total_bookings,
    spend: c.total_revenue,
  }));

  const newCustomerCount = rows.filter((c) => c.is_new).length;
  const returningCustomerCount = rows.length - newCustomerCount;
  const returningPct = rows.length > 0 ? Math.round((returningCustomerCount / rows.length) * 100) : 0;

  const typeCounts = new Map<string, number>();
  for (const c of rows) {
    typeCounts.set(c.customer_type, (typeCounts.get(c.customer_type) ?? 0) + 1);
  }
  const typeDistribution: CustomerTypeSlice[] = Array.from(typeCounts.entries()).map(([type, count]) => ({
    type: TIER_LABELS[type] ?? type,
    count,
    pct: rows.length > 0 ? Math.round((count / rows.length) * 100) : 0,
  }));

  type BookingStatusRow = { booking_statuses: { status_key: string } | null };
  const statusRows = (bookingStatusRows ?? []) as unknown as BookingStatusRow[];
  const totalBookingsCount = statusRows.length;
  const cancelledCount = statusRows.filter((b) => b.booking_statuses?.status_key === "cancelled").length;
  const noShowCount = statusRows.filter((b) => b.booking_statuses?.status_key === "no_show").length;

  const cancellationRatePct = totalBookingsCount > 0 ? Math.round((cancelledCount / totalBookingsCount) * 1000) / 10 : 0;
  const noShowRatePct = totalBookingsCount > 0 ? Math.round((noShowCount / totalBookingsCount) * 1000) / 10 : 0;

  return {
    topCustomers,
    newCustomerCount,
    returningCustomerCount,
    returningPct,
    typeDistribution,
    cancellationRatePct,
    noShowRatePct,
  };
}

export function useCustomerAnalytics() {
  const query = useQuery({
    queryKey: ["studio-admin", "customer-analytics"],
    queryFn: fetchCustomerAnalytics,
  });

  return { data: query.data, isLoading: query.isLoading };
}
