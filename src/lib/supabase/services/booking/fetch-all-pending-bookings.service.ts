"use client";

import { hydrateBookingCatalogRows } from "@/lib/supabase/services/booking/booking-catalog.service";
import type { Booking } from "@/lib/schemas/booking.schema";
import type { SupabaseClient } from "@supabase/supabase-js";

export default async function fetchAllPendingBookings(
    supabase: SupabaseClient,
    statusId: string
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
        .eq("status_id", statusId)
        .order("created_at", { ascending: false });

    if (error) throw error;

    return hydrateBookingCatalogRows(supabase, (data ?? []) as Booking[]);
}
