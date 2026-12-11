﻿import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import { buildBookingRequirementsSnapshotFromForm } from "@/lib/booking/requirements-snapshot";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { generateInvoiceItemsWithMetadataFromBooking } from "@/lib/utils/functions/generate-invoice-items";

export function calculateTotalPrice(input: BookingFormValues, priceConfigs: PriceConfig[]): number {
    const isPhotographerBooking = input.customer_type === "photographer";
    const requirementsSnapshot = buildBookingRequirementsSnapshotFromForm(input, {
        priceConfigs,
        spaceLabel: input.space,
        serviceLabel: isPhotographerBooking ? "photographer_rental" : input.service,
        setupLabel: isPhotographerBooking ? input.photographer_rental_type : input.setup,
    });

    return generateInvoiceItemsWithMetadataFromBooking({
        id: "booking-price-preview",
        booking_customer_type: isPhotographerBooking ? "photographer" : "client",
        photographer_rental_type: isPhotographerBooking ? input.photographer_rental_type || null : null,
        photographer_equipments: isPhotographerBooking ? input.photographer_equipments ?? [] : [],
        space_type: input.space,
        setup_type: isPhotographerBooking ? input.photographer_rental_type || input.setup : input.setup,
        service_type: isPhotographerBooking ? "photographer_rental" : input.service,
        session_key: input.session,
        session_price: input.session_price,
        requirements_snapshot: requirementsSnapshot,
        requirements_version: requirementsSnapshot.version,
        hours_count: input.duration,
        custom_extra_lighting: input.custom_extra_lighting,
        custom_teleprompter: input.custom_teleprompter,
        custom_gimbal: input.custom_gimbal,
        custom_cameras: input.custom_cameras,
        script_status: input.script_status,
        needs_editing: input.needs_editing,
        editing_type: input.editing_type,
    }, priceConfigs).items.reduce((total, item) => total + item.total_price, 0);
}
