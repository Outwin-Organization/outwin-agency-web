/**
 * Three-color visual model for the FullCalendar views only: available (no
 * event), booked (any booking event, regardless of its workflow sub-status),
 * and manually blocked (blocked_slots). Distinct from BOOKING_STATUS_CONFIG
 * (src/lib/studio-admin/booking-status.ts), which still drives the detailed
 * six-status badges on booking lists/detail pages/invoices.
 */
export type CalendarColorKey = "available" | "booked" | "blocked";

export interface CalendarColorConfig {
  key: CalendarColorKey;
  label: string;
  classes: {
    text: string;
    bg: string;
    border: string;
  };
}

export const CALENDAR_COLOR_CONFIG: Record<CalendarColorKey, CalendarColorConfig> = {
  available: {
    key: "available",
    label: "متاح",
    classes: {
      text: "text-calendar-available",
      bg: "bg-calendar-available-bg",
      border: "border-calendar-available",
    },
  },
  booked: {
    key: "booked",
    label: "محجوز",
    classes: {
      text: "text-calendar-booked",
      bg: "bg-calendar-booked-bg",
      border: "border-calendar-booked",
    },
  },
  blocked: {
    key: "blocked",
    label: "محظور",
    classes: {
      text: "text-calendar-blocked",
      bg: "bg-calendar-blocked-bg",
      border: "border-calendar-blocked",
    },
  },
};

/**
 * Buckets a calendar event's existing extendedProps into the 3-color model.
 * Reads the `type`/`kind`/`status` fields already set by the calendar data
 * hooks -- doesn't compute or duplicate any booking status logic.
 */
export function getCalendarColorKey(extendedProps: {
  type?: unknown;
  kind?: unknown;
  status?: unknown;
}): CalendarColorKey {
  const isBlocked =
    extendedProps.type === "blocked" ||
    extendedProps.kind === "blocked" ||
    extendedProps.status === "blocked";
  return isBlocked ? "blocked" : "booked";
}

export function getCalendarColorConfig(extendedProps: {
  type?: unknown;
  kind?: unknown;
  status?: unknown;
}): CalendarColorConfig {
  return CALENDAR_COLOR_CONFIG[getCalendarColorKey(extendedProps)];
}
