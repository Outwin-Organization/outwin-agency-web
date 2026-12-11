export function toMinutes(time: string): number {
    const [h, m] = time.split(":").map(Number);
    return h * 60 + m;
}

export function hoursBetween(start: string, end: string): number {
    return (toMinutes(end) - toMinutes(start)) / 60;
}

export function windowsOverlap(a: { start: string; end: string }, b: { start: string; end: string }): boolean {
    return toMinutes(a.start) < toMinutes(b.end) && toMinutes(b.start) < toMinutes(a.end);
}

export function generateSlots(
    start: string,
    end: string,
    durationMinutes: number
) {
    const slots: { start: string; end: string }[] = [];

    let currentMinutes = toMinutes(start);
    const endMinutes = toMinutes(end);

    while (currentMinutes + durationMinutes <= endMinutes) {
        const startH = Math.floor(currentMinutes / 60);
        const startM = currentMinutes % 60;
        const slotStart = `${String(startH).padStart(2, "0")}:${String(startM).padStart(2, "0")}`;

        currentMinutes += durationMinutes;

        const endH = Math.floor(currentMinutes / 60);
        const endM = currentMinutes % 60;
        const slotEnd = `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;

        slots.push({
            start: slotStart,
            end: slotEnd,
        });
    }

    return slots;
}

export function addHoursToTime(time: string, hours: number): string {
    const [h, m] = time.split(":").map(Number);
    const totalMinutes = h * 60 + m + hours * 60;
    const endH = Math.floor(totalMinutes / 60) % 24;
    const endM = totalMinutes % 60;
    return `${String(endH).padStart(2, "0")}:${String(endM).padStart(2, "0")}`;
}
