import type { SupabaseClient } from "@supabase/supabase-js";

export interface BookingEditAvailabilityInput {
  bookingId: string;
  spaceType: string;
  bookingDate: string;
  timeSlotStart: string;
  timeSlotEnd: string;
}

export interface BookingEditAvailabilityResult {
  available: boolean;
  conflicts: Array<{ id: string; type: "booking" | "blocked_slot" }>;
}

type BookingConflictRow = {
  id: string;
  time_slot_start: string;
  time_slot_end: string;
  booking_statuses?: { status_key?: string } | { status_key?: string }[] | null;
};

type BlockedSlotConflictRow = {
  id: string;
  start_time: string;
  end_time: string;
};

function overlaps(startA: string, endA: string, startB: string, endB: string): boolean {
  return startA < endB && startB < endA;
}

function statusKeyForBooking(booking: BookingConflictRow): string {
  const status = Array.isArray(booking.booking_statuses)
    ? booking.booking_statuses[0]?.status_key
    : booking.booking_statuses?.status_key;

  return status ?? "";
}

async function bookingConflictRows(input: BookingEditAvailabilityInput, supabase: SupabaseClient) {
  const { data: bookings, error } = await supabase
    .from("bookings")
    .select("id, time_slot_start, time_slot_end, booking_statuses(status_key)")
    .eq("space_type", input.spaceType)
    .eq("booking_date", input.bookingDate)
    .neq("id", input.bookingId);

  if (error) throw error;
  return (bookings ?? []) as BookingConflictRow[];
}

async function blockedSlotConflictRows(input: BookingEditAvailabilityInput, supabase: SupabaseClient) {
  const { data: blockedSlots, error } = await supabase
    .from("blocked_slots")
    .select("id, start_time, end_time, unblocked_at")
    .eq("space_type", input.spaceType)
    .eq("slot_date", input.bookingDate)
    .is("unblocked_at", null);

  if (error) throw error;
  return (blockedSlots ?? []) as BlockedSlotConflictRow[];
}

function activeBookingConflicts(input: BookingEditAvailabilityInput, bookings: BookingConflictRow[]) {
  return bookings
    .filter((booking) => !["cancelled", "draft", "expired", "rejected"].includes(statusKeyForBooking(booking)))
    .filter((booking) => overlaps(input.timeSlotStart, input.timeSlotEnd, booking.time_slot_start, booking.time_slot_end))
    .map((booking) => ({ id: booking.id, type: "booking" as const }));
}

function blockedSlotConflicts(input: BookingEditAvailabilityInput, blockedSlots: BlockedSlotConflictRow[]) {
  return blockedSlots
    .filter((slot) => overlaps(input.timeSlotStart, input.timeSlotEnd, slot.start_time, slot.end_time))
    .map((slot) => ({ id: slot.id, type: "blocked_slot" as const }));
}

export default async function validateBookingEditAvailability(
  input: BookingEditAvailabilityInput,
  supabase: SupabaseClient
): Promise<BookingEditAvailabilityResult> {
  const [bookings, blockedSlots] = await Promise.all([
    bookingConflictRows(input, supabase),
    blockedSlotConflictRows(input, supabase),
  ]);
  const conflicts = [...activeBookingConflicts(input, bookings), ...blockedSlotConflicts(input, blockedSlots)];

  return {
    available: conflicts.length === 0,
    conflicts,
  };
}
