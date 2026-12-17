"use client";

import { useQuery } from "@tanstack/react-query";
import type { ExpandedBookingDetail } from "@/lib/supabase/services/booking/get-booking-detail-by-id.service";
import { fetchBookingDetailAction } from "@/features/studio-admin/actions/bookings.actions";

export const bookingDetailQueryKey = (id: string | null) => ["studio-admin", "booking-detail", id] as const;

export default function useBookingDetail(id: string | null) {
  return useQuery<ExpandedBookingDetail>({
    queryKey: bookingDetailQueryKey(id),
    queryFn: () => fetchBookingDetailAction(id as string),
    enabled: Boolean(id),
    retry: 1,
    staleTime: 30_000,
  });
}
