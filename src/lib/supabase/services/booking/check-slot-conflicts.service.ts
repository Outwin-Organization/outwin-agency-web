import type { SupabaseClient } from "@supabase/supabase-js";

export interface SlotConflict {
  id: string;
  customerName: string;
  timeFrom: string;
  timeTo: string;
  statusKey: string;
  statusLabel: string;
}

interface ConflictQuery {
  space: string;
  date: string;
  /** Omit for a full-day check (UC-16) -- any active booking that day conflicts. */
  timeFrom?: string;
  timeTo?: string;
}

type BookingRow = {
  id: string;
  time_slot_start: string;
  time_slot_end: string;
  customers: { full_name: string } | null;
  booking_statuses: { status_key: string; status_name_ar: string } | null;
};

/**
 * Active (non-cancelled/expired) bookings that overlap the given space/date/time
 * range. Reused by create-blocked-slot.service.ts for both UC-15 (single slot,
 * hard-blocks the block) and UC-16 (full day, surfaces a warning that can be
 * overridden with `force`).
 */
export async function checkSlotConflicts(
  query: ConflictQuery,
  supabase: SupabaseClient
): Promise<SlotConflict[]> {
  const { data, error } = await supabase
    .from("bookings")
    .select(
      "id, time_slot_start, time_slot_end, customers(full_name), booking_statuses(status_key, status_name_ar)"
    )
    .eq("space_type", query.space)
    .eq("booking_date", query.date);
  if (error) throw error;

  const rows = ((data ?? []) as unknown as BookingRow[]).filter(
    (b) => !["cancelled", "draft", "expired", "rejected"].includes(b.booking_statuses?.status_key ?? "")
  );

  const overlapping =
    query.timeFrom && query.timeTo
      ? rows.filter((b) => b.time_slot_start < query.timeTo! && query.timeFrom! < b.time_slot_end)
      : rows;

  return overlapping.map((b) => ({
    id: b.id,
    customerName: b.customers?.full_name ?? "—",
    timeFrom: b.time_slot_start.slice(0, 5),
    timeTo: b.time_slot_end.slice(0, 5),
    statusKey: b.booking_statuses?.status_key ?? "pending",
    statusLabel: b.booking_statuses?.status_name_ar ?? "",
  }));
}
