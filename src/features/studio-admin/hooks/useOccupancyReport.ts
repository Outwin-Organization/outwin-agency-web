"use client";

import { useMemo } from "react";
import { useCalendarData, type CalendarDateRange } from "@/features/studio-admin/hooks/useCalendarData";

export interface OccupancyReport {
  averageOccupancyPct: number;
  totalBookings: number;
  totalHoursBooked: number;
  totalHoursAvailable: number;
}

const toISODate = (d: Date) => d.toISOString().split("T")[0];

function currentMonthRange(): CalendarDateRange {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth(), 1);
  const to = new Date(now.getFullYear(), now.getMonth() + 1, 0);
  return { from: toISODate(from), to: toISODate(to) };
}

function eachDate(range: CalendarDateRange): string[] {
  const dates: string[] = [];
  const cursor = new Date(range.from);
  const end = new Date(range.to);
  while (cursor <= end) {
    dates.push(toISODate(cursor));
    cursor.setDate(cursor.getDate() + 1);
  }
  return dates;
}

/**
 * Reuses `useCalendarData` (the same bookings/blocked_slots query the calendar
 * page uses) rather than re-querying — aggregates its per-day `getAvailability`
 * math across the range instead of duplicating the occupancy calculation.
 */
export function useOccupancyReport(range: CalendarDateRange = currentMonthRange()) {
  const { bookings, getAvailability, isLoading } = useCalendarData(range);

  const report = useMemo<OccupancyReport>(() => {
    const dates = eachDate(range);
    let totalHoursBooked = 0;
    let totalHoursAvailable = 0;

    for (const date of dates) {
      const day = getAvailability(date);
      totalHoursBooked += day.bookedHours;
      totalHoursAvailable += day.totalHours - day.blockedHours;
    }

    const averageOccupancyPct = totalHoursAvailable > 0 ? Math.round((totalHoursBooked / totalHoursAvailable) * 100) : 0;

    return {
      averageOccupancyPct,
      totalBookings: bookings.length,
      totalHoursBooked,
      totalHoursAvailable,
    };
    // eslint-disable-next-line react-hooks/exhaustive-deps
  }, [bookings, range.from, range.to]);

  return { data: report, isLoading };
}
