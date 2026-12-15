"use client";

import { hydrateBookingCatalogRows } from "@/lib/supabase/services/booking/booking-catalog.service";
import type { Booking } from "@/lib/schemas/booking.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export type BookingListRow = Booking;

type BookingStatusRelation = NonNullable<Booking["booking_statuses"]>;
type BookingRowWithStatusRelation = Omit<Booking, "booking_statuses"> & {
  booking_statuses?: BookingStatusRelation | BookingStatusRelation[] | null;
};

export function normalizeBookingStatusRelation<
  T extends { booking_statuses?: BookingStatusRelation | BookingStatusRelation[] | null },
>(row: T): Omit<T, "booking_statuses"> & { booking_statuses: BookingStatusRelation | null } {
  const bookingStatuses = row.booking_statuses;
  return {
    ...row,
    booking_statuses: Array.isArray(bookingStatuses)
      ? bookingStatuses[0] ?? null
      : bookingStatuses ?? null,
  };
}

export default async function fetchAllBookings(
  supabase: SupabaseClient
): Promise<Booking[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      booking_statuses (
        status_key
      )
    `)
    .eq("is_archived", false)
    .order("created_at", { ascending: false });

  if (error) throw error;

  const bookings = (data ?? []).map((row) =>
    normalizeBookingStatusRelation(row as BookingRowWithStatusRelation)
  );
  return hydrateBookingCatalogRows(supabase, bookings);
}
