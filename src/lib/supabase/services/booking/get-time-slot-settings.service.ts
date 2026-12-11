import type { SupabaseClient } from "@supabase/supabase-js";

export interface TimeSlotSettings {
    slot_duration: number;
    work_start_time: string;
    work_end_time: string;
}

export const DEFAULT_TIME_SLOT_SETTINGS: TimeSlotSettings = {
    slot_duration: 60,
    work_start_time: "09:00:00",
    work_end_time: "22:00:00",
};

const UUID_PATTERN = /^[0-9a-f]{8}-[0-9a-f]{4}-[1-5][0-9a-f]{3}-[89ab][0-9a-f]{3}-[0-9a-f]{12}$/i;

async function resolveSpaceTypeId(
    supabase: SupabaseClient,
    spaceReference: string
): Promise<string | null> {
    if (UUID_PATTERN.test(spaceReference)) return spaceReference;

    const { data: spaceType, error } = await supabase
        .from("space_types")
        .select("id")
        .eq("space_key", spaceReference)
        .maybeSingle();

    if (error) throw error;
    return spaceType?.id ?? null;
}

export default async function getTimeSlotSettings(
    supabase: SupabaseClient,
    spaceReference: string
): Promise<TimeSlotSettings> {
    const normalizedReference = spaceReference.trim();
    if (!normalizedReference || normalizedReference === "outdoor") {
        return DEFAULT_TIME_SLOT_SETTINGS;
    }

    const spaceTypeId = await resolveSpaceTypeId(supabase, normalizedReference);
    if (!spaceTypeId) return DEFAULT_TIME_SLOT_SETTINGS;

    const { data, error } = await supabase
        .from("time_slots")
        .select("slot_duration, work_start_time, work_end_time")
        .eq("space_type_id", spaceTypeId)
        .maybeSingle();

    if (error) {
        throw new Error(`Failed to fetch time slot settings: ${error.message}`);
    }

    if (!data) {
        return DEFAULT_TIME_SLOT_SETTINGS;
    }

    return {
        slot_duration: data.slot_duration ?? DEFAULT_TIME_SLOT_SETTINGS.slot_duration,
        work_start_time: data.work_start_time ?? DEFAULT_TIME_SLOT_SETTINGS.work_start_time,
        work_end_time: data.work_end_time ?? DEFAULT_TIME_SLOT_SETTINGS.work_end_time,
    };
}
