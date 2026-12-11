export type BookingStatusKey =
  | "pending"
  | "under_review"
  | "confirmed"
  | "completed"
  | "cancelled"
  | "expired"
  /** Not a real booking status -- used only for rendering blocked_slots on the calendar. */
  | "blocked";

export interface BookingStatusConfig {
  key: BookingStatusKey;
  label: string;
  icon: string;
  textVar: string;
  bgVar: string;
  /** Tailwind utility classes derived from the same tokens, for JSX className use. */
  classes: {
    text: string;
    bg: string;
    border: string;
  };
}

/**
 * Single source of truth for booking/slot status presentation. Mirrors the
 * seeded rows in public.booking_statuses (status_key, color_code) -- six
 * workflow stages (pending -> under_review -> confirmed -> completed, plus
 * terminal cancelled/expired) reusing the three existing studio-status-*
 * color tokens where the workflow stage maps onto one, and neutral surface
 * tokens for the two stages (under_review, expired) that don't have a
 * dedicated color in globals.css.
 */
export const BOOKING_STATUS_CONFIG: Record<BookingStatusKey, BookingStatusConfig> = {
  pending: {
    key: "pending",
    label: "في الانتظار",
    icon: "pending_actions",
    textVar: "#FF3B30",
    bgVar: "rgba(224, 54, 56, 0.12)",
    classes: {
      text: "text-[#FF3B30]",
      bg: "bg-[#E03638]/15",
      border: "border-[#E03638]/60",
    },
  },
  confirmed: {
    key: "confirmed",
    label: "مؤكد / محجوز",
    icon: "camera",
    textVar: "#FF3B30",
    bgVar: "rgba(224, 54, 56, 0.2)",
    classes: {
      text: "text-[#FF3B30]",
      bg: "bg-[#E03638]/20",
      border: "border-[#E03638]",
    },
  },
  blocked: {
    key: "blocked",
    label: "محظور",
    icon: "block",
    textVar: "#8A99AD",
    bgVar: "rgba(138, 153, 173, 0.15)",
    classes: {
      text: "text-[#8A99AD]",
      bg: "bg-[#8A99AD]/15",
      border: "border-[#8A99AD]/50",
    },
  },
  // باقي الحالات الثانوية
  completed: {
    key: "completed",
    label: "مكتمل",
    icon: "task_alt",
    textVar: "#00D2B4",
    bgVar: "rgba(0, 210, 180, 0.15)",
    classes: {
      text: "text-[#00D2B4]",
      bg: "bg-[#00D2B4]/15",
      border: "border-[#00D2B4]",
    },
  },
  under_review: {
    key: "under_review",
    label: "قيد المراجعة",
    icon: "rate_review",
    textVar: "#8A99AD",
    bgVar: "rgba(138, 153, 173, 0.1)",
    classes: {
      text: "text-[#8A99AD]",
      bg: "bg-[#8A99AD]/10",
      border: "border-[#8A99AD]/30",
    },
  },
  cancelled: {
    key: "cancelled",
    label: "ملغي",
    icon: "event_busy",
    textVar: "#8A99AD",
    bgVar: "transparent",
    classes: {
      text: "text-[#8A99AD]/60",
      bg: "bg-transparent",
      border: "border-[#8A99AD]/20",
    },
  },
  expired: {
    key: "expired",
    label: "منتهي",
    icon: "timer_off",
    textVar: "#8A99AD",
    bgVar: "transparent",
    classes: {
      text: "text-[#8A99AD]/40",
      bg: "bg-transparent",
      border: "border-[#8A99AD]/20",
    },
  },
};
export function getBookingStatusConfig(status: string): BookingStatusConfig {
  return BOOKING_STATUS_CONFIG[status as BookingStatusKey] ?? BOOKING_STATUS_CONFIG.blocked;
}
