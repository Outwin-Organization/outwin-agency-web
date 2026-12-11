"use client";

import { useEffect, useMemo } from "react";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";

import { fetchSlotAvailabilityAction } from "@/features/studio-admin/actions/bookings.actions";
import type { AvailabilitySlot, DailyAvailabilitySummary } from "@/lib/availability";

const supabase = createClient();

export default function useSlotAvailability(
    spaceId: string,
    date: string
) {
    const queryClient = useQueryClient();
    const safeSpaceReference = typeof spaceId === "string" ? spaceId.trim() : "";
    const safeDate = typeof date === "string" ? date.trim() : "";

    const isEnabled = Boolean(safeSpaceReference && safeDate);
    const queryKey = useMemo(
        () => ["studio-admin", "slot-availability", safeSpaceReference, safeDate],
        [safeSpaceReference, safeDate]
    );

    useEffect(() => {
        if (!isEnabled) return;

        const channel = supabase
            .channel(`realtime-slots-${safeDate}`)
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "bookings" },
                () => {
                    queryClient.invalidateQueries({ queryKey });
                }
            )
            .on(
                "postgres_changes",
                { event: "*", schema: "public", table: "blocked_slots" },
                () => {
                    queryClient.invalidateQueries({ queryKey });
                }
            )
            .subscribe();

        return () => {
            supabase.removeChannel(channel);
        };
    }, [safeDate, isEnabled, queryClient, queryKey]);

    const {
        data,
        isLoading,
        error,
        refetch
    } = useQuery<{
        slots: AvailabilitySlot[];
        summary: DailyAvailabilitySummary | null;
    }>({
        queryKey,

        queryFn: () => fetchSlotAvailabilityAction(safeSpaceReference, safeDate),

        enabled: isEnabled,
        staleTime: 1000 * 60 * 5,
        refetchOnWindowFocus: true,
    });

    return {
        slots: isEnabled ? data?.slots ?? [] : [],
        summary: isEnabled ? data?.summary ?? null : null,
        isLoading: isEnabled ? isLoading : false,
        error,
        refetch,
    };
}
