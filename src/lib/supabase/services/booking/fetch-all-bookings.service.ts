"use client";

import { hydrateBookingCatalogRows } from "@/lib/supabase/services/booking/booking-catalog.service";
import type { Booking } from "@/lib/schemas/booking.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export type BookingListRow = Booking;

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

  return hydrateBookingCatalogRows(supabase, (data ?? []) as Booking[]);
}
