/**
 * Display-only formatter. Converts a 24h "HH:MM" (or "HH:MM:SS") time string
 * into Arabic 12-hour format, e.g.:
 *   "00:00" -> "12:00 ص"
 *   "08:00" -> "08:00 ص"
 *   "12:00" -> "12:00 م"
 *   "13:00" -> "01:00 م"
 *   "23:00" -> "11:00 م"
 *
 * IMPORTANT: only use this for what's shown on screen. The underlying
 * "HH:MM" value (slot.start / slot.end / form.timeStart / form.timeEnd)
 * must stay in 24h format — it's what drives slot matching, sorting,
 * and what booking.mapper.ts sends to the DB.
 */

export function formatSlotTime12h(time) {
    if (!time) return "";

    const [hStr, mStr] = time.split(":");
    const hour24 = Number(hStr);
    const minute = mStr ?? "00";

    if (Number.isNaN(hour24)) return time;

    const period = hour24 >= 12 ? "م" : "ص";
    let hour12 = hour24 % 12;
    if (hour12 === 0) hour12 = 12;

    return `${String(hour12).padStart(2, "0")}:${minute} ${period}`;
}

/** Formats a range in RTL-friendly Arabic copy, e.g. "12:00 م إلى 02:00 م" */
export function formatSlotRange12h(start, end) {
    return `${formatSlotTime12h(start)} إلى ${formatSlotTime12h(end)}`;
}