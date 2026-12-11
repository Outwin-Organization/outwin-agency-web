"use client";

import { useMemo } from "react";
import { useQuery } from "@tanstack/react-query";
import type { EventInput } from "@fullcalendar/react";
import { createClient } from "@/lib/supabase/client";
import { getBookingStatusConfig } from "@/lib/studio-admin/booking-status";
import { getBlockReasonLabel } from "@/lib/schemas/inputs/block-slot-inputs.schema";
import { getDailyAvailabilitySummary, type DailyAvailabilitySummary } from "@/lib/availability";
import fetchCalendarData, {
  defaultCalendarRange,
  type CalendarBooking,
  type CalendarBlockedSlot,
  type CalendarDateRange,
} from "@/lib/supabase/services/booking/fetch-calendar-data.service";

export type { CalendarBooking, CalendarBlockedSlot, CalendarDateRange };
export { defaultCalendarRange };

export type DailyAvailability = DailyAvailabilitySummary;

// دالة مساعدة لتوحيد صيغة التاريخ YYYY-MM-DD بدون مشاكل Timezone
function normalizeDate(dateStr: string | Date): string {
  if (typeof dateStr === "string") {
    return dateStr.split("T")[0];
  }
  const y = dateStr.getFullYear();
  const m = String(dateStr.getMonth() + 1).padStart(2, "0");
  const d = String(dateStr.getDate()).padStart(2, "0");
  return `${y}-${m}-${d}`;
}

function toEvent(item: CalendarBooking): EventInput {
  const config = getBookingStatusConfig(item.status);

  return {
    id: item.id,
    title: item.title,
    start: `${item.booking_date}T${item.time_slot_start}:00`,
    end: `${item.booking_date}T${item.time_slot_end}:00`,
    className: [
      `status-${item.status}`,
      config.classes.bg,
      config.classes.text,
      config.classes.border,
    ].join(" "),
    extendedProps: {
      status: item.status,
      space_type: item.space_type,
      icon: config.icon,
      kind: "booking",
      config,
    },
  };
}

function toBlockedEvent(item: CalendarBlockedSlot): EventInput {
  const config = getBookingStatusConfig("blocked");
  const isFullDay = item.end_time === null || !item.end_time || item.start_time === null || !item.start_time;

  return {
    id: item.id,
    title: getBlockReasonLabel(item.reason),
    allDay: false,
    start: isFullDay ? `${item.slot_date}T08:00:00` : `${item.slot_date}T${item.start_time}:00`,
    end: isFullDay ? `${item.slot_date}T22:00:00` : `${item.slot_date}T${item.end_time}:00`,
    className: [
      "status-blocked",
      config.classes.bg,
      config.classes.text,
      config.classes.border,
    ].join(" "),
    extendedProps: {
      status: "blocked",
      icon: config.icon,
      kind: "blocked",
      isFullDay,
      config,
    },
  };
}

export function useCalendarData(range?: CalendarDateRange) {
  const resolvedRange = useMemo(() => range ?? defaultCalendarRange(), [range]);

  const query = useQuery({
    queryKey: ["studio-admin", "calendar-data", resolvedRange.from, resolvedRange.to],
    queryFn: async () => {
      const supabase = createClient();
      try {
        const result = await fetchCalendarData(resolvedRange, supabase);
        return result;
      } catch (err) {
        console.error("❌ Error Inside fetchCalendarData:", err);
        throw err;
      }
    },
  });

  const bookings = useMemo(() => query.data?.bookings ?? [], [query.data]);
  const blockedSlots = useMemo(() => query.data?.blockedSlots ?? [], [query.data]);

  const events = useMemo<EventInput[]>(
    () => [...bookings.map(toEvent), ...blockedSlots.map(toBlockedEvent)],
    [bookings, blockedSlots]
  );

  const getAvailability = (dateStr: string, spaceType?: string): DailyAvailability => {
    const targetDate = normalizeDate(dateStr);

    // 1️⃣ فلترة الحجوزات لهذا اليوم والمقابلة للاستوديو المختار
    const filteredBookings = bookings.filter((b) => {
      if (b.status === "cancelled" || b.status === "expired") return false;

      const bookingDate = normalizeDate(b.booking_date);
      if (bookingDate !== targetDate) return false;

      if (!spaceType || spaceType === "all") return true;
      return b.space_type === spaceType;
    });

    // 2️⃣ فلترة الحظر لهذا اليوم
    const filteredBlocked = blockedSlots.filter((b) => {
      const slotDate = normalizeDate(b.slot_date);
      if (slotDate !== targetDate) return false;

      const slotSpace = (b as { space_type?: string | null }).space_type;
      if (!slotSpace || !spaceType || spaceType === "all") return true;
      return slotSpace === spaceType;
    });

    // 3️⃣ استخدام دالة الحساب المجمعة مع استخدام المسميات الصحيحة (time_slot_start / time_slot_end)
    return getDailyAvailabilitySummary({
      date: targetDate,
      bookings: filteredBookings.map((b) => ({
        start: b.time_slot_start, // 👈 تصحيح المسمى هنا
        end: b.time_slot_end,     // 👈 تصحيح المسمى هنا
      })),
      blockedSlots: filteredBlocked.map((b) => ({
        id: b.id,
        start: b.start_time,
        end: b.end_time,
        reason: b.reason,
      })),
    });
  };

  return {
    bookings,
    blockedSlots,
    events,
    getAvailability,
    isLoading: query.isLoading,
    isError: query.isError,
    error: query.error,
  };
}
