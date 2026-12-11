import { FixedClock } from "@/lib/availability/clock";
import {
    computeSlotAvailability,
    getDailyAvailabilitySummary,
    validateBookingRequest,
} from "@/lib/availability/availability-service";
import { getEarliestBookableDate, isDateAllowed, windowsOverlap } from "@/lib/availability/rules";

// Fixed "today" for every test: 2026-07-15 (matches the session's current date).
const clock = new FixedClock(new Date("2026-07-15T10:00:00.000Z"));

describe("availability rules — min-advance-date", () => {
    it("computes today + 2 days as the earliest bookable date", () => {
        expect(getEarliestBookableDate(clock)).toBe("2026-07-17");
    });

    it("uses the Cairo calendar date across the UTC midnight boundary", () => {
        const cairoNextDay = new FixedClock(new Date("2026-07-15T22:30:00.000Z"));

        expect(getEarliestBookableDate(cairoNextDay)).toBe("2026-07-18");
        expect(isDateAllowed("2026-07-17", cairoNextDay)).toBe(false);
        expect(isDateAllowed("2026-07-18", cairoNextDay)).toBe(true);
    });

    it("rejects today and tomorrow", () => {
        expect(isDateAllowed("2026-07-15", clock)).toBe(false);
        expect(isDateAllowed("2026-07-16", clock)).toBe(false);
    });

    it("allows the next working day after a Friday minimum date and beyond", () => {
        expect(isDateAllowed("2026-07-18", clock)).toBe(true);
        expect(isDateAllowed("2026-07-20", clock)).toBe(true);
    });

    it("rejects Friday bookings", () => {
        expect(isDateAllowed("2026-07-17", clock)).toBe(false);
    });

    it("respects a custom minAdvanceDays override", () => {
        expect(isDateAllowed("2026-07-16", clock, 1)).toBe(true);
        expect(isDateAllowed("2026-07-15", clock, 1)).toBe(false);
    });
});

describe("windowsOverlap", () => {
    it("detects overlapping windows", () => {
        expect(windowsOverlap({ start: "10:00", end: "12:00" }, { start: "11:00", end: "13:00" })).toBe(true);
    });

    it("does not flag adjacent (touching) windows as overlapping", () => {
        expect(windowsOverlap({ start: "10:00", end: "12:00" }, { start: "12:00", end: "13:00" })).toBe(false);
    });

    it("does not flag disjoint windows as overlapping", () => {
        expect(windowsOverlap({ start: "10:00", end: "11:00" }, { start: "14:00", end: "15:00" })).toBe(false);
    });
});

describe("computeSlotAvailability", () => {
    it("tags windows available, reserved, and blocked correctly", () => {
        const slots = computeSlotAvailability({
            date: "2026-07-18",
            durationHours: 2,
            operatingHours: { startHour: 8, endHour: 14 },
            bookings: [{ id: "b1", start: "10:00", end: "12:00" }],
            blockedSlots: [{ id: "k1", start: "12:00", end: "14:00", reason: "Maintenance" }],
        });

        expect(slots).toEqual([
            { start: "08:00", end: "10:00", state: "available" },
            { start: "10:00", end: "12:00", state: "reserved" },
            { start: "12:00", end: "14:00", state: "blocked", reason: "Maintenance" },
        ]);
    });

    it("treats a null-bounded blocked window as a full-day block on every slot", () => {
        const slots = computeSlotAvailability({
            date: "2026-07-18",
            durationHours: 4,
            operatingHours: { startHour: 8, endHour: 16 },
            bookings: [],
            blockedSlots: [{ id: "k1", start: null, end: null, reason: "Public holiday" }],
        });

        expect(slots).toHaveLength(2);
        expect(slots.every((s) => s.state === "blocked")).toBe(true);
    });
});

describe("validateBookingRequest", () => {
    const base = {
        start: "10:00",
        end: "12:00",
        bookings: [],
        blockedSlots: [],
        clock,
    };

    it("rejects a date earlier than the minimum advance window", () => {
        const result = validateBookingRequest({ ...base, date: "2026-07-16" });
        expect(result.valid).toBe(false);
        expect(result.reason).toMatch(/advance/i);
    });

    it("reports a non-working day separately from the lead-time rule", () => {
        const result = validateBookingRequest({ ...base, date: "2026-07-17" });

        expect(result).toEqual({ valid: false, reason: "The selected date is not a working day." });
    });

    it("rejects a request overlapping an existing active booking", () => {
        const result = validateBookingRequest({
            ...base,
            date: "2026-07-18",
            bookings: [{ id: "b1", start: "11:00", end: "13:00" }],
        });
        expect(result.valid).toBe(false);
        expect(result.reason).toMatch(/reserved/i);
    });

    it("rejects a request overlapping a blocked slot", () => {
        const result = validateBookingRequest({
            ...base,
            date: "2026-07-18",
            blockedSlots: [{ id: "k1", start: "09:00", end: "11:00", reason: "Closed" }],
        });
        expect(result.valid).toBe(false);
        expect(result.reason).toMatch(/blocked/i);
    });

    it("accepts a valid, non-conflicting, sufficiently-advanced request", () => {
        const result = validateBookingRequest({ ...base, date: "2026-07-18" });
        expect(result).toEqual({ valid: true });
    });
});

describe("getDailyAvailabilitySummary", () => {
    it("computes total/booked/blocked/remaining hours", () => {
        const summary = getDailyAvailabilitySummary({
            date: "2026-07-18",
            operatingHours: { startHour: 8, endHour: 22 },
            bookings: [{ start: "10:00", end: "12:00" }],
            blockedSlots: [{ id: "k1", start: "14:00", end: "15:00", reason: "Cleaning" }],
        });

        expect(summary).toEqual({
            date: "2026-07-18",
            totalHours: 14,
            bookedHours: 2,
            blockedHours: 1,
            remainingHours: 11,
            isFullyBlocked: false,
            dailyHourLimitReached: false,
        });
    });

    it("treats a full-day block as consuming all remaining hours", () => {
        const summary = getDailyAvailabilitySummary({
            date: "2026-07-18",
            operatingHours: { startHour: 8, endHour: 22 },
            bookings: [{ start: "10:00", end: "12:00" }],
            blockedSlots: [{ id: "k1", start: null, end: null, reason: "Holiday" }],
        });

        expect(summary.isFullyBlocked).toBe(true);
        expect(summary.remainingHours).toBe(0);
        expect(summary.dailyHourLimitReached).toBe(false);
    });

    it("flags the day as unavailable once booked hours reach the daily limit", () => {
        const summary = getDailyAvailabilitySummary({
            date: "2026-07-18",
            operatingHours: { startHour: 8, endHour: 22 },
            bookings: [
                { start: "08:00", end: "12:00" },
                { start: "14:00", end: "18:00" },
            ],
            blockedSlots: [],
        });

        expect(summary.bookedHours).toBe(8);
        expect(summary.dailyHourLimitReached).toBe(true);
    });
});
