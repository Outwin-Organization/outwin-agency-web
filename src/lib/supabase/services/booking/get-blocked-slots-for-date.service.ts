import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlockedWindow } from "@/lib/availability";

export default async function getBlockedSlotsForDate(
    supabase: SupabaseClient,
    date: string,
    spaceType: string
): Promise<BlockedWindow[]> {
    if (!date) {
        return [];
    }

    const { data, error } = await supabase
        .from("blocked_slots")
        .select("id, start_time, end_time, reason")
        .eq("slot_date", date)
        .eq("space_type", spaceType)
        .is("unblocked_at", null);

    if (error) {
        console.error(`[getBlockedSlotsForDate] Error fetching blocked slots on ${date}:`, error);
        throw new Error(`Failed to fetch blocked slots: ${error.message}`);
    }

    return (data ?? []).map((row) => ({
        id: row.id,
        start: row.start_time ? row.start_time.slice(0, 5) : null,
        end: row.end_time ? row.end_time.slice(0, 5) : null,
        reason: row.reason ?? undefined,
    }));
}
