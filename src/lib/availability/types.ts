import type { Clock } from "./clock";

export type SlotState = "available" | "reserved" | "blocked";

export interface TimeWindow {
    start: string;
    end: string;
}

export interface AvailabilitySlot extends TimeWindow {
    state: SlotState;
    reason?: string;
}

export interface OperatingHours {
    startHour: number;
    endHour: number;
}

export interface ActiveBookingWindow extends TimeWindow {
    id: string;
}

/** `start`/`end` both null means the entire day is blocked. */
export interface BlockedWindow {
    id: string;
    start: string | null;
    end: string | null;
    reason: string;
}

export interface SlotAvailabilityQuery {
    date: string;
    durationHours: number;
    bookings: ActiveBookingWindow[];
    blockedSlots: BlockedWindow[];
    operatingHours: OperatingHours;
}

export interface BookingRequestValidationInput {
    date: string;
    start: string;
    end: string;
    bookings: ActiveBookingWindow[];
    blockedSlots: BlockedWindow[];
    clock: Clock;
    minAdvanceDays?: number;
}

export interface ValidationResult {
    valid: boolean;
    reason?: string;
}

export interface DailyAvailabilitySummary {
    date: string;
    totalHours: number;
    bookedHours: number;
    blockedHours: number;
    remainingHours: number;
    isFullyBlocked: boolean;
    dailyHourLimitReached: boolean;
}
