"use server";
import { authorizeStudioAccess } from "@/lib/studio-admin/authorize";

import { resolveBookingCatalog } from "@/lib/supabase/services/booking/booking-catalog.service";
import { BookingFormSchema, type BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import getBookingStatusId from "@/lib/supabase/services/booking/get-booking-status-id.service";
import getPaymentStatusId from "@/lib/supabase/services/booking/get-payment-status-id.service";
import { fetchUser } from "@/lib/supabase/services/auth/user/fetch-user.service";
import { fetchProfile } from "@/lib/supabase/services/auth/user/fetch-profile.service";
import { uploadScriptToSupabaseService } from "@/lib/supabase/services/booking/upload-script-to-supabase.service";
import getActiveBookingsForDate from "@/lib/supabase/services/booking/get-active-bookings-for-date.service";
import getBlockedSlotsForDate from "@/lib/supabase/services/booking/get-blocked-slots-for-date.service";
import { validateBookingRequest, SystemClock, getBookingExpiryTimestamp } from "@/lib/availability";
import {
    resolveBookingCustomerType,
    resolveBookingServiceType,
    resolveBookingSetupType,
} from "@/lib/booking/booking-form-mapping";
import {
    BOOKING_SLOT_TAKEN_MESSAGE,
    BOOKING_SUBMISSION_ERROR_MESSAGE,
    BOOKING_UPLOAD_ERROR_MESSAGE,
    bookingFailure,
    logBookingActionError,
    missingEnvVars,
    safeBookingActionMessage,
} from "@/lib/booking/booking-action-errors";
import {
    createBooking as createBookingRecord,
    createBookingNumber,
    getOrCreateBookingCustomer,
    type CreateBookingInput,
} from "@/lib/supabase/services/bookings.service";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10MB

const ALLOWED_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
];

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"];
const ALLOWED_ROLES = new Set(["studio_manager"]);
const BOOKING_SERVER_ENV = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"];
const AUTH_REQUIRED_MESSAGE = "يجب تسجيل الدخول لإنشاء حجز.";
const PERMISSION_DENIED_MESSAGE = "ليست لديك صلاحية إنشاء الحجوزات.";

function databaseFields(
    input: BookingFormValues,
    requiredIds: { statusId: string; paymentStatusId: string; createdBy: string; bookingNumber: string; customerId: string }
): CreateBookingInput {
    const clock = new SystemClock();

    return {
        customer_id: requiredIds.customerId,
        booking_customer_type: resolveBookingCustomerType(input),
        photographer_rental_type: resolveBookingCustomerType(input) === "photographer" ? input.photographer_rental_type || null : null,
        photographer_equipments: resolveBookingCustomerType(input) === "photographer" ? input.photographer_equipments ?? [] : [],
        customer_type: "manual",
        customer_name: input.customer_name,
        confirmation_method: input.confirmation_method,
        customer_phone: input.customer_phone,
        customer_email: input.customer_email || null,
        space_type: input.space,
        service_type: resolveBookingServiceType(input),
        setup_type: resolveBookingSetupType(input),
        location_address: input.space === "outdoor" ? input.location_address || null : null,
        location_maps_url: input.space === "outdoor" ? input.location_maps_url || null : null,
        distance_category: input.space === "outdoor" ? input.distance_category || null : null,
        is_indoor_location: input.space === "outdoor" ? input.is_indoor_location ?? null : null,
        has_power_supply: input.space === "outdoor" ? input.has_power_supply || null : null,
        location_description: input.space === "outdoor" ? input.location_description?.trim() || null : null,
        booking_date: input.date,
        time_slot_start: input.timeStart,
        time_slot_end: input.timeEnd,
        hours_count: input.duration,
        status_id: requiredIds.statusId,
        payment_status_id: requiredIds.paymentStatusId,
        is_manual: input.is_manual,
        expires_at: getBookingExpiryTimestamp(clock),
        crew_notified: false,
        created_by: requiredIds.createdBy,
        booking_number: requiredIds.bookingNumber,
        attendees: input.attendees,
        script_status: input.script_status,
        script_idea: input.script_idea || null,
        script_file_name: input.script_file_name || null,
        script_file_url: input.script_file_url || null,
        script_file_path: input.script_file_path || null,
        equipment_option: input.equipment_option,
        needs_photographer: input.needs_photographer,
        needs_editing: input.needs_editing,
        editing_type: input.needs_editing === "yes" ? input.editing_type || null : null,
        raw_media_delivery: input.needs_editing === "no" ? input.raw_media_delivery ?? null : null,
        custom_cameras: input.custom_cameras || null,
        custom_extra_lighting: input.custom_extra_lighting,
        custom_teleprompter: input.custom_teleprompter,
        custom_gimbal: input.custom_gimbal,
        custom_notes: input.custom_notes || input.notes || null,
    };
}

export async function createBooking(values: unknown) {
    try {
        const input = BookingFormSchema.parse(values);
        const missingConfig = missingEnvVars(BOOKING_SERVER_ENV);
        if (missingConfig.length > 0) {
            logBookingActionError("CREATE BOOKING CONFIG ERROR:", { missingConfig });
            return bookingFailure();
        }

        const user = await fetchUser();
        if (!user) return bookingFailure(AUTH_REQUIRED_MESSAGE);

        const profile = await fetchProfile(user.id);
        if (!profile || !ALLOWED_ROLES.has(profile.role)) {
            return bookingFailure(PERMISSION_DENIED_MESSAGE);
        }

        const supabase = await createSupabaseServerClient();
        const [activeBookings, blockedSlots] = await Promise.all([
            getActiveBookingsForDate(supabase, input.date, input.space),
            getBlockedSlotsForDate(supabase, input.date, input.space),
        ]);

        const validation = validateBookingRequest({
            date: input.date,
            start: input.timeStart,
            end: input.timeEnd,
            bookings: activeBookings,
            blockedSlots,
            clock: new SystemClock(),
        });

        if (!validation.valid) {
            return bookingFailure(BOOKING_SLOT_TAKEN_MESSAGE);
        }

        const catalog = await resolveBookingCatalog(supabase, {
            space: input.space, service: resolveBookingServiceType(input), setup: input.setup,
        });
        if ((input.space !== 'outdoor' && !catalog.space) || !catalog.service) {
            throw new Error('Selected booking catalog references are unavailable.');
        }

        const [statusId, paymentStatusId, bookingNumber, customerId] = await Promise.all([
            getBookingStatusId("pending", supabase),
            getPaymentStatusId("unpaid", supabase),
            createBookingNumber(supabase),
            getOrCreateBookingCustomer(supabase, {
                customerName: input.customer_name,
                customerPhone: input.customer_phone,
                customerEmail: input.customer_email || null,
                customerType: "manual",
            }),
        ]);

        const bookingId = await createBookingRecord(
            supabase,
            {
                ...databaseFields(input, { statusId, paymentStatusId, createdBy: user.id, bookingNumber, customerId }),
                space_type_id: catalog.space?.id ?? null,
                service_id: catalog.service?.id ?? null,
                setup_id: catalog.setup?.id ?? null,
            }
        );

        return {
            success: true as const,
            error: undefined,
            message: undefined,
            data: { id: bookingId, bookingNumber },
            bookingId,
        };
    } catch (error) {
        const message = safeBookingActionMessage(error, BOOKING_SUBMISSION_ERROR_MESSAGE);
        logBookingActionError("CREATE BOOKING ERROR:", error);
        return bookingFailure(message);
    }
}

export async function createPublicBookingAction(values: unknown) {
    return createBooking(values);
}

export async function uploadBookingScript(formData: FormData) {
    try {
        await authorizeStudioAccess(true);
        const file = formData.get("file") as File | null;

        if (!file || file.size === 0) {
            return { success: false as const, error: "لم يتم اختيار أي ملف" };
        }

        if (file.size > MAX_FILE_SIZE) {
            return {
                success: false as const,
                error: "حجم الملف يتجاوز الحد المسموح به (10 ميجابايت)",
            };
        }

        const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
        const isValidType = ALLOWED_TYPES.includes(file.type);
        const isValidExtension = ALLOWED_EXTENSIONS.includes(fileExtension);

        if (!isValidType && !isValidExtension) {
            return {
                success: false as const,
                error: "نوع الملف غير مدعوم. يرجى رفع ملف PDF, Word أو Text",
            };
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const missingConfig = missingEnvVars(BOOKING_SERVER_ENV);
        if (missingConfig.length > 0) {
            logBookingActionError("UPLOAD BOOKING SCRIPT CONFIG ERROR:", { missingConfig });
            return bookingFailure(BOOKING_UPLOAD_ERROR_MESSAGE);
        }

        const supabase = await createSupabaseServerClient();
        const { publicUrl, path } = await uploadScriptToSupabaseService(
            supabase,
            buffer,
            file.name,
            file.type || "application/octet-stream"
        );

        return {
            success: true as const,
            error: undefined,
            message: undefined,
            data: {
                fileUrl: publicUrl,
                filePath: path,
                fileName: file.name,
            },
        };
    } catch (error) {
        console.error("🔴 CREATE PUBLIC BOOKING ERROR DETAILED:", error);

        const message = safeBookingActionMessage(error, BOOKING_SUBMISSION_ERROR_MESSAGE);
        logBookingActionError("CREATE PUBLIC BOOKING ERROR:", error);
        return bookingFailure(message);
    }
}
