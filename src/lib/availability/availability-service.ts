import { generateSlots } from "@/lib/utils/functions/booking-slots";
import { DEFAULT_OPERATING_HOURS, RESOURCE_DAILY_BOOKED_HOUR_LIMIT, hasMinimumAdvance, hoursBetween, isFullDayBlock, isWorkingDay, windowsOverlap } from "./rules";
import type {
    AvailabilitySlot,
    BlockedWindow,
    BookingRequestValidationInput,
    DailyAvailabilitySummary,
    OperatingHours,
    SlotAvailabilityQuery,
    TimeWindow,
    ValidationResult,
} from "./types";

function operatingHoursToWindow(hours: OperatingHours): TimeWindow {
    const startStr = String(hours.startHour).padStart(2, "0");
    const endStr = String(hours.endHour).padStart(2, "0");
    return {
        start: `${startStr}:00`,
        end: `${endStr}:00`,
    };
}

function findBlockingWindow(window: TimeWindow, blockedSlots: BlockedWindow[]): BlockedWindow | undefined {
    return blockedSlots.find((block) => isFullDayBlock(block) || windowsOverlap(window, block as TimeWindow));
}

export function computeSlotAvailability({
    operatingHours,
    durationHours,
    bookings,
    blockedSlots,
}: SlotAvailabilityQuery): AvailabilitySlot[] {
    const { start, end } = operatingHoursToWindow(operatingHours);

    const candidates = generateSlots(
        start,
        end,
        durationHours * 60
    );

    return candidates.map((window): AvailabilitySlot => {
        const blocked = findBlockingWindow(window, blockedSlots);

        if (blocked) {
            return {
                ...window,
                state: "blocked",
                reason: blocked.reason,
            };
        }

        const reserved = bookings.find((booking) =>
            windowsOverlap(window, booking)
        );

        if (reserved) {
            return {
                ...window,
                state: "reserved",
            };
        }

        return {
            ...window,
            state: "available",
        };
    });
}

function bookedHoursForDay(bookings: { start: string; end: string }[]): number {
    return bookings.reduce((sum, booking) => {
        if (!booking.start || !booking.end) return sum;
        return sum + hoursBetween(booking.start, booking.end);
    }, 0);
}

export function validateBookingRequest(input: BookingRequestValidationInput): ValidationResult {
    if (!hasMinimumAdvance(input.date, input.clock, input.minAdvanceDays)) {
        return {
            valid: false,
            reason: `Bookings must be made at least ${input.minAdvanceDays ?? 2} days in advance.`,
        };
    }

    if (!isWorkingDay(input.date)) {
        return { valid: false, reason: "The selected date is not a working day." };
    }

    const requested: TimeWindow = { start: input.start, end: input.end };
    const requestedHours = hoursBetween(requested.start, requested.end);
    if (bookedHoursForDay(input.bookings) + requestedHours > RESOURCE_DAILY_BOOKED_HOUR_LIMIT) {
        return { valid: false, reason: "Daily booked hours limit reached for this resource." };
    }

    const blockingWindow = findBlockingWindow(requested, input.blockedSlots);
    if (blockingWindow) {
        return { valid: false, reason: "The requested time is blocked and cannot be booked." };
    }

    const conflictingBooking = input.bookings.find((booking) => windowsOverlap(requested, booking));
    if (conflictingBooking) {
        return { valid: false, reason: "The requested time is already reserved by another booking." };
    }

    return { valid: true };
}

export function getDailyAvailabilitySummary(input: {
    date: string;
    bookings: { start: string; end: string }[];
    blockedSlots: BlockedWindow[];
    operatingHours?: OperatingHours;
}): DailyAvailabilitySummary {
    const hours = input.operatingHours ?? DEFAULT_OPERATING_HOURS;
    const totalHours = Math.max(0, hours.endHour - hours.startHour);

    const isFullyBlocked = input.blockedSlots.some(isFullDayBlock);

    if (isFullyBlocked) {
        return {
            date: input.date,
            totalHours,
            bookedHours: 0,
            blockedHours: totalHours,
            remainingHours: 0,
            isFullyBlocked: true,
            dailyHourLimitReached: false,
        };
    }

    const bookedHours = bookedHoursForDay(input.bookings);

    const blockedHours = input.blockedSlots.reduce((sum, block) => {
        if (!block.start || !block.end) return sum;
        return sum + hoursBetween(block.start, block.end);
    }, 0);

    const dailyHourLimitReached = bookedHours >= RESOURCE_DAILY_BOOKED_HOUR_LIMIT;

    // حماية الحسابات ألا تتجاوز إجمالي ساعات اليوم المتاحة
    const nonAvailableHours = Math.min(totalHours, bookedHours + blockedHours);
    const remainingHours = Math.max(0, totalHours - nonAvailableHours);

    return {
        date: input.date,
        totalHours,
        bookedHours,
        blockedHours,
        remainingHours,
        isFullyBlocked: false,
        dailyHourLimitReached,
    };
}

export const AvailabilityService = {
    computeSlotAvailability,
    validateBookingRequest,
    getDailyAvailabilitySummary,
};
