import { SystemClock } from "./clock";
import type { Clock } from "./clock";
import type { BlockedWindow } from "./types";

export const MIN_ADVANCE_DAYS = 2;

export const DEFAULT_OPERATING_HOURS = { startHour: 8, endHour: 24 } as const;
export const RESOURCE_DAILY_BOOKED_HOUR_LIMIT = 8;

export const BOOKING_HOLD_HOURS = 24;

const BOOKING_TIME_ZONE = "Africa/Cairo";

function calendarDateInBookingTimeZone(date: Date): string {
    return new Intl.DateTimeFormat("en-CA", {
        timeZone: BOOKING_TIME_ZONE,
        year: "numeric",
        month: "2-digit",
        day: "2-digit",
    }).format(date);
}

export function getEarliestBookableDate(
    clock: Clock = new SystemClock(),
    minAdvanceDays: number = MIN_ADVANCE_DAYS
): string {
    const [year, month, day] = calendarDateInBookingTimeZone(clock.now()).split("-").map(Number);
    const earliest = new Date(Date.UTC(year, month - 1, day));
    earliest.setUTCDate(earliest.getUTCDate() + minAdvanceDays);
    return earliest.toISOString().slice(0, 10);
}

export function isWorkingDay(date: string): boolean {
    const parsed = new Date(`${date}T00:00:00.000Z`);
    if (Number.isNaN(parsed.getTime())) return false;
    return parsed.getUTCDay() !== 5;
}

export function isDateAllowed(
    date: string,
    clock: Clock = new SystemClock(),
    minAdvanceDays: number = MIN_ADVANCE_DAYS
): boolean {
    return hasMinimumAdvance(date, clock, minAdvanceDays) && isWorkingDay(date);
}

export function hasMinimumAdvance(
    date: string,
    clock: Clock = new SystemClock(),
    minAdvanceDays: number = MIN_ADVANCE_DAYS
): boolean {
    return date >= getEarliestBookableDate(clock, minAdvanceDays);
}

export function getBookingExpiryTimestamp(clock: Clock, holdHours: number = BOOKING_HOLD_HOURS): string {
    return new Date(clock.now().getTime() + holdHours * 3600_000).toISOString();
}

export function isFullDayBlock(block: BlockedWindow): boolean {
    return block.start === null || block.end === null;
}

export { hoursBetween, toMinutes, windowsOverlap } from "@/lib/utils/functions/booking-slots";
