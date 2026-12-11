import { buildBookingRequirementsSnapshotFromForm } from "../booking/requirements-snapshot";
import type { Booking } from "../schemas/booking.schema";

const MOCK_IDS = {
    payment_status_id: "22222222-2222-4222-8222-222222222222",
    created_by: "33333333-3333-4333-8333-333333333333",
};

function formatTimeToDB(time: string): string {
    if (!time) return "";

    const arabicMatch = time.match(/(\d+):(\d+)\s?(ص|م)/);
    if (arabicMatch) {
        let hour = Number(arabicMatch[1]);
        const minute = Number(arabicMatch[2]);
        const period = arabicMatch[3];

        if (period === "م" && hour !== 12) {
            hour += 12;
        }
        if (period === "ص" && hour === 12) {
            hour = 0;
        }
        return `${String(hour).padStart(2, "0")}:${String(minute).padStart(2, "0")}:00`;
    }

    const cleanTime = time.trim();
    if (/^\d{2}:\d{2}$/.test(cleanTime)) {
        return `${cleanTime}:00`;
    }
    if (/^\d{2}:\d{2}:\d{2}$/.test(cleanTime)) {
        return cleanTime;
    }

    return cleanTime;
}

export function mapBookingFormToValues(form): Booking {
    const hours = Number(form.duration) || 1;
    const bookingCustomerType = form.customer_type === "photographer" ? "photographer" : "client";
    const serviceType = bookingCustomerType === "photographer" ? "photographer_rental" : form.service || "";
    const setupType = bookingCustomerType === "photographer"
        ? form.photographer_rental_type || "space_only"
        : form.space === "outdoor"
            ? "outdoor"
            : form.setup || "";
    const requirementsSnapshot = buildBookingRequirementsSnapshotFromForm(form);

    return {
        id: crypto.randomUUID(),
        customer_id: null,
        customer_type: "public",
        booking_customer_type: bookingCustomerType,
        photographer_rental_type: bookingCustomerType === "photographer" ? form.photographer_rental_type || null : null,
        photographer_equipments: bookingCustomerType === "photographer" ? form.photographer_equipments ?? [] : [],
        customer_name: form.customer_name || "",
        confirmation_method: form.confirmation_method || "whatsapp",
        customer_phone: form.customer_phone || "",
        customer_email: form.customer_email || null,
        space_type: form.space || "",
        service_type: serviceType,
        session_key: bookingCustomerType === "client" ? form.session || null : null,
        session_price: bookingCustomerType === "client" ? Number(form.session_price ?? 0) || null : null,
        requirements_snapshot: requirementsSnapshot,
        requirements_version: requirementsSnapshot.version,
        pricing_review_required: false,
        pricing_review_reason: null,
        setup_type: setupType,
        location_address: form.location_address || null,
        location_maps_url: form.location_maps_url || null,
        distance_category: form.distance_category ?? null,
        is_indoor_location: form.is_indoor_location ?? null,
        has_power_supply: form.has_power_supply ?? null,
        location_description: form.location_description || null,
        booking_date: form.date || "",
        time_slot_start: formatTimeToDB(form.timeStart),
        time_slot_end: formatTimeToDB(form.timeEnd),
        hours_count: hours,
        status_id: "e2f87970-b469-4c5e-8fb2-9a36d1f6cf83",
        payment_status_id: MOCK_IDS.payment_status_id,
        manual_price: null,
        is_manual: Boolean(form.is_manual),
        expires_at: new Date(
            Date.now() + 24 * 60 * 60 * 1000
        ).toISOString(),
        crew_notified: false,
        created_by: MOCK_IDS.created_by,
        booking_number: null,
        is_archived: false,
        archived_at: null,
        created_at: new Date().toISOString(),
        updated_at: new Date().toISOString(),
        cancellation_reason: null,
        attendees: form.attendees ?? null,
        script_status: form.script_status || null,
        script_idea: form.script_idea || null,
        script_file_name: form.script_file_name || null,
        script_file_url: form.script_file_url || null,
        script_file_path: form.script_file_path || null,
        equipment_option: form.equipment_option || null,
        needs_photographer: form.needs_photographer || null,
        needs_editing: form.needs_editing || null,
        editing_type: form.editing_type || null,
        raw_media_delivery: form.raw_media_delivery || null,
        custom_cameras: form.custom_cameras || null,
        custom_extra_lighting: Boolean(form.custom_extra_lighting),
        custom_teleprompter: Boolean(form.custom_teleprompter),
        custom_gimbal: Boolean(form.custom_gimbal),
        custom_notes: form.custom_notes || null,
    };
}
