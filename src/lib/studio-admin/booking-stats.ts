import { hoursBetween } from "@/lib/utils/functions/booking-slots";
import type { BookingListRow } from "@/lib/supabase/services/booking/fetch-all-bookings.service";

export interface BookingDashboardStats {
  todayCount: number;
  weekCount: number;
  monthHours: number;
}

function toISODate(d: Date): string {
  return d.toISOString().split("T")[0];
}

function startOfIsoWeek(d: Date): Date {
  const day = d.getDay();
  const diff = (day === 0 ? -6 : 1) - day;
  const start = new Date(d);
  start.setDate(d.getDate() + diff);
  return start;
}

function isCountableBooking(b: BookingListRow): boolean {
  const statusKey = b.booking_statuses?.status_key;
  return statusKey !== "cancelled" && statusKey !== "expired";
}

function bookingHours(booking: BookingListRow): number {
  const storedHours = Number(booking.hours_count);
  return Number.isFinite(storedHours) && storedHours > 0
    ? storedHours
    : hoursBetween(booking.time_slot_start, booking.time_slot_end);
}

/**
 * UC-09 dashboard statistics -- scheduled-date based (booking_date), not
 * creation-date, so "today's bookings" means sessions happening today, not
 * bookings submitted today. Reused by both the dashboard overview and the
 * bookings-page stats card so the numbers stay consistent everywhere.
 */
export function computeBookingDashboardStats(bookings: BookingListRow[]): BookingDashboardStats {
  const now = new Date();
  const todayISO = toISODate(now);
  const weekStart = toISODate(startOfIsoWeek(now));
  const weekEnd = toISODate(new Date(startOfIsoWeek(now).getTime() + 6 * 86_400_000));
  const monthPrefix = todayISO.slice(0, 7);

  let todayCount = 0;
  let weekCount = 0;
  let monthHours = 0;

  for (const b of bookings) {
    if (b.booking_date === todayISO) todayCount += 1;
    if (b.booking_date >= weekStart && b.booking_date <= weekEnd) weekCount += 1;
    if (isCountableBooking(b) && b.booking_date.startsWith(monthPrefix)) {
      monthHours += bookingHours(b);
    }
  }

  return { todayCount, weekCount, monthHours };
}

const NEW_BOOKING_WINDOW_MS = 48 * 3_600_000;

/** UC-09: a booking is "New" if it was created within the last 48 hours. */
export function isBookingNew(createdAt: string): boolean {
  return Date.now() - new Date(createdAt).getTime() < NEW_BOOKING_WINDOW_MS;
}
