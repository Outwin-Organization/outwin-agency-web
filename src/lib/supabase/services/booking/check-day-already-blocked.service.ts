import type { SupabaseClient } from "@supabase/supabase-js";

export interface ExistingFullDayBlock {
  id: string;
  reason: string;
  spaceType: string;
}

const FULL_DAY_START = "00:00:00";
const FULL_DAY_END = "23:59:00";

/**
 * UC-16: a date that already has an active full-day block can't be blocked
 * again, in whole or in part. Mirrors the isFullyBlocked convention already
 * used by useCalendarData's getAvailability -- any full-day blocked_slots row
 * for the date counts, regardless of space.
 */
export async function findActiveFullDayBlock(
  date: string,
  supabase: SupabaseClient
): Promise<ExistingFullDayBlock | null> {
  const { data, error } = await supabase
    .from("blocked_slots")
    .select("id, reason, space_type")
    .eq("slot_date", date)
    .eq("start_time", FULL_DAY_START)
    .gte("end_time", FULL_DAY_END)
    .is("unblocked_at", null)
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!data) return null;

  return { id: data.id, reason: data.reason, spaceType: data.space_type };
}
