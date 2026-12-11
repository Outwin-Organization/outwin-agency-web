"use client";

import { useQuery } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import fetchAllPendingBookings from "@/lib/supabase/services/booking/fetch-all-pending-bookings.service";

export function useBookingsByStatus(statusId: string) {
    const supabase = createClient();

    const query = useQuery({
        queryKey: ["studio-admin", "bookings", statusId],
        queryFn: () => fetchAllPendingBookings(supabase, statusId),
        enabled: !!statusId,
    });

    return {
        bookings: query.data ?? [],
        error: query.error,
        isLoading: query.isLoading,
        isFetching: query.isFetching,
        refetch: query.refetch,
    };
}

export function useBookingStatuses() {
    const supabase = createClient();

    return useQuery({
        queryKey: ["studio-admin", "booking-statuses"],
        queryFn: async () => {
            const { data, error } = await supabase
                .from("booking_statuses")
                .select("id, status_key, status_name_ar")
                .order("created_at", { ascending: true });

            if (error) throw error;
            return data;
        },
    });
}
