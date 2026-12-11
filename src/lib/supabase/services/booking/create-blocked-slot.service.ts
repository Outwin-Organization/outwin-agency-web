import type { SupabaseClient } from "@supabase/supabase-js";
import type { BlockSlotInputType } from "@/lib/schemas/inputs/block-slot-inputs.schema";
import { checkSlotConflicts, type SlotConflict } from "./check-slot-conflicts.service";
import { findActiveFullDayBlock, type ExistingFullDayBlock } from "./check-day-already-blocked.service";

/** Thrown when active bookings overlap the requested block and the caller hasn't opted to proceed anyway. */
export class SlotConflictError extends Error {
  conflicts: SlotConflict[];
  constructor(conflicts: SlotConflict[]) {
    super("توجد حجوزات نشطة تتعارض مع هذا الحظر");
    this.name = "SlotConflictError";
    this.conflicts = conflicts;
  }
}

/** Thrown when the requested date already has an active full-day block --
 * covers both a duplicate full-day block and a slot block inside that day. */
export class DayAlreadyBlockedError extends Error {
  block: ExistingFullDayBlock;
  constructor(block: ExistingFullDayBlock) {
    super("هذا اليوم محظور بالكامل بالفعل");
    this.name = "DayAlreadyBlockedError";
    this.block = block;
  }
}

const FULL_DAY_START = "00:00";
const FULL_DAY_END = "23:59";

export interface CreateBlockedSlotResult {
  id: string;
}

/**
 * UC-15: blocking a single slot is a hard stop if it overlaps an active booking --
 * the caller must cancel the booking first, so conflicts always throw.
 *
 * UC-16: blocking a full day only warns -- bookings that day keep existing and
 * keep rendering on the calendar, the day is blocked around them. Pass
 * `data.force = true` (after the caller has shown the warning) to proceed
 * despite conflicts; otherwise conflicts are returned without inserting.
 */
export default async function createBlockedSlot(
  data: BlockSlotInputType,
  supabase: SupabaseClient
): Promise<CreateBlockedSlotResult | { conflicts: SlotConflict[] }> {
  const {
    data: { user },
  } = await supabase.auth.getUser();
  if (!user) throw new Error("لا يمكن حظر موعد بدون تسجيل الدخول");

  const existingFullDayBlock = await findActiveFullDayBlock(data.date, supabase);
  if (existingFullDayBlock) throw new DayAlreadyBlockedError(existingFullDayBlock);

  const isFullDay = data.mode === "day";
  const timeFrom = isFullDay ? FULL_DAY_START : data.timeFrom!;
  const timeTo = isFullDay ? FULL_DAY_END : data.timeTo!;

  const conflicts = await checkSlotConflicts(
    { space: data.space, date: data.date, timeFrom, timeTo },
    supabase
  );

  if (conflicts.length > 0) {
    if (!isFullDay) throw new SlotConflictError(conflicts);
    if (!data.force) return { conflicts };
  }

  const { data: row, error } = await supabase
    .from("blocked_slots")
    .insert({
      slot_date: data.date,
      start_time: timeFrom,
      end_time: timeTo,
      space_type: data.space,
      reason: data.reason,
      blocked_by: user.id,
    })
    .select("id")
    .single();
  if (error) throw error;

  return { id: row.id };
}
