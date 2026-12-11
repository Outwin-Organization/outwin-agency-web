import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import getActiveBookingsForDate from '@/lib/supabase/services/booking/get-active-bookings-for-date.service';
import getBlockedSlotsForDate from '@/lib/supabase/services/booking/get-blocked-slots-for-date.service';
import { fetchTimeSlotSettings } from '@/lib/supabase/services/bookings.service';
import { computeSlotAvailability, getDailyAvailabilitySummary } from '@/lib/availability';

export async function fetchSlotAvailability(client: SupabaseClient, space: string, date: string) {
  const [settings, bookings, blockedSlots] = await Promise.all([
    fetchTimeSlotSettings(client, space),
    getActiveBookingsForDate(client, date, space),
    getBlockedSlotsForDate(client, date, space),
  ]);
  const operatingHours = {
    startHour: Number(settings?.work_start_time?.split(':')[0] ?? 0),
    endHour: Number(settings?.work_end_time?.split(':')[0] ?? 24),
  };
  return {
    slots: computeSlotAvailability({
      date, durationHours: (settings?.slot_duration ?? 60) / 60,
      bookings, blockedSlots, operatingHours,
    }),
    summary: getDailyAvailabilitySummary({ date, bookings, blockedSlots, operatingHours }),
  };
}
