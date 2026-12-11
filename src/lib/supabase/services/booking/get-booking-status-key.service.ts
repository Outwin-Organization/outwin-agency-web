import type { SupabaseClient } from "@supabase/supabase-js";

export default async function getBookingStatusKey(
    statusId: string,
    supabase: SupabaseClient
) {
    const { data, error } = await supabase
        .from("booking_statuses")
        .select("status_key")
        .eq("id", statusId)
        .single();

    if (error) throw error;

    return data.status_key;
}