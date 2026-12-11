import { z } from "zod";

export const BookingSchema = z.object({
    id: z.string().uuid(),

    customer_id: z.string().uuid().nullable().optional(),
    customer_type: z.string(),
    booking_customer_type: z.enum(["client", "photographer"]).nullish(),
    photographer_rental_type: z.enum(["space_only", "space_and_equipment"]).nullish(),
    photographer_equipments: z.array(z.string()).nullish(),
    customer_name: z.string().min(1),
    confirmation_method: z.enum(["whatsapp", "phone_call"]).nullish(),
    customer_phone: z.string().min(1),
    customer_email: z.string().email().nullish(), // تعديل لـ nullish

    space_type: z.string(),
    space_type_id: z.string().uuid().nullish(),
    service_id: z.string().uuid().nullish(),
    setup_id: z.string().uuid().nullish(),
    session_price_config_id: z.string().uuid().nullish(),
    space_name: z.string().nullish(),
    service_name: z.string().nullish(),
    setup_name: z.string().nullish(),
    service_type: z.string(),
    session_key: z.string().nullish(),
    session_price: z.number().nullish(),
    requirements_snapshot: z.unknown().nullish(),
    requirements_version: z.number().int().min(1).nullish(),
    pricing_review_required: z.boolean().nullish(),
    pricing_review_reason: z.string().nullish(),
    setup_type: z.string(),
    location_address: z.string().nullable(),
    location_maps_url: z.string().nullable(),
    distance_category: z.enum(["inside_damietta", "neighboring_gov", "remote_gov"]).nullable(),
    is_indoor_location: z.boolean().nullable(),
    has_power_supply: z.enum(["yes", "no", "unsure"]).nullable(),
    location_description: z.string().nullable(),

    booking_date: z.string().min(1), // مرونة أكثر للتواريخ

    time_slot_start: z.string().min(1),
    time_slot_end: z.string().min(1),

    hours_count: z.number().int().min(1),

    status_id: z.string().uuid(),

    booking_statuses: z
        .object({
            status_key: z.string(),
        })
        .nullish(),

    payment_status_id: z.string().uuid(),

    manual_price: z.number().nullish(),
    base_price: z.number().min(0).nullish(),
    discount_amount: z.number().min(0).nullish(),
    total_amount: z.number().min(0).nullish(),
    deposit_required: z.number().min(0).nullish(),
    amount_paid: z.number().min(0).nullish(),
    balance_due: z.number().min(0).nullish(),

    is_manual: z.boolean(),

    expires_at: z.string().datetime().nullish(),

    crew_notified: z.boolean(),

    created_by: z.string().uuid(),

    booking_number: z.string().nullish(),
    is_archived: z.boolean().default(false),
    archived_at: z.string().datetime().nullish(),

    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),

    cancellation_reason: z.string().nullish(),

    attendees: z.number().int().min(1).nullish(),

    script_status: z.string().nullish(),
    script_idea: z.string().nullish(),
    script_file_name: z.string().nullish(),
    script_file_url: z.string().nullish(),
    script_file_path: z.string().nullish(),

    equipment_option: z.string().nullish(),
    needs_photographer: z.string().nullish(),
    needs_editing: z.string().nullish(),
    editing_type: z.string().nullish(),
    raw_media_delivery: z.enum(["external_hard_drive", "flash_drive", "cloud_download_link"]).nullish(),

    custom_cameras: z.string().nullish(),
    custom_extra_lighting: z.boolean().default(false),
    custom_teleprompter: z.boolean().default(false),
    custom_gimbal: z.boolean().default(false),
    custom_notes: z.string().nullish(),
});

export type Booking = z.infer<typeof BookingSchema>;
