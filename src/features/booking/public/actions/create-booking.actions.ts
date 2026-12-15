"use server";

import { BookingFormSchema, type BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import { createServiceClient } from "@/lib/supabase/service";
import getBookingStatusId from "@/lib/supabase/services/booking/get-booking-status-id.service";
import getPaymentStatusId from "@/lib/supabase/services/booking/get-payment-status-id.service";
import { uploadScriptToSupabaseService } from "@/lib/supabase/services/booking/upload-script-to-supabase.service";
import getActiveBookingsForDate from "@/lib/supabase/services/booking/get-active-bookings-for-date.service";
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
import fetchAllPriceConfigs from "@/lib/supabase/services/prices/fetch-all-price-configs.service";
import getBlockedSlotsForDate from "@/lib/supabase/services/booking/get-blocked-slots-for-date.service";
import { getSessionOption } from "@/lib/booking/session-catalog";
import { getSessionPriceConfigKey, getPhotographerPriceKey } from "@/lib/booking/session-price-mapping";
import { resolveBookingCatalog } from "@/lib/supabase/services/booking/booking-catalog.service";
import { getBookingSetupLabel } from "@/lib/booking/setup-options";
import { calculateTotalPrice } from "@/lib/utils/functions/price-calculator";
import {
    createBooking,
    createBookingNumber,
    fetchDefaultBookingCreatorId,
    getOrCreateBookingCustomer,
    type CreateBookingInput,
} from "@/lib/supabase/services/bookings.service";
import {
    buildBookingRequirementsSnapshotFromForm,
    buildBookingRequirementsSummary,
} from "@/lib/booking/requirements-snapshot";

const MAX_FILE_SIZE = 10 * 1024 * 1024;

const ALLOWED_TYPES = [
    "application/pdf",
    "application/msword",
    "application/vnd.openxmlformats-officedocument.wordprocessingml.document",
    "text/plain",
];

const ALLOWED_EXTENSIONS = [".pdf", ".doc", ".docx", ".txt"];
const BOOKING_SERVICE_ENV = ["NEXT_PUBLIC_SUPABASE_URL", "SUPABASE_SERVICE_ROLE_KEY"];

function databaseFields(
    input: BookingFormValues,
    requiredIds: { statusId: string; paymentStatusId: string; createdBy: string; bookingNumber: string; customerId: string },
    computedPricing: { basePrice: number; totalAmount: number; sessionPrice: number | null },
    requirementsSnapshot: ReturnType<typeof buildBookingRequirementsSnapshotFromForm>,
    catalog: Awaited<ReturnType<typeof resolveBookingCatalog>>,
    sessionPriceConfigId: string | null,
) {
    const total = computedPricing.totalAmount || 0;
    const paid = 0;
    const balance = total - paid;
    const discount = 0;
    const deposit = 0;

    return {
        customer_id: requiredIds.customerId,
        booking_customer_type: resolveBookingCustomerType(input),
        photographer_rental_type: resolveBookingCustomerType(input) === "photographer" ? input.photographer_rental_type || null : null,
        photographer_equipments: resolveBookingCustomerType(input) === "photographer" ? input.photographer_equipments ?? [] : [],
        customer_type: "public",
        customer_name: input.customer_name,
        confirmation_method: input.confirmation_method,
        customer_phone: input.customer_phone,
        customer_email: input.customer_email || null,
        created_by: requiredIds.createdBy,
        booking_number: requiredIds.bookingNumber,
        space_type: input.space,
        space_type_id: catalog.space?.id ?? null,
        service_type: catalog.service?.key ?? resolveBookingServiceType(input),
        service_id: catalog.service?.id ?? null,
        setup_id: catalog.setup?.id ?? null,
        session_price_config_id: sessionPriceConfigId,
        session_key: requirementsSnapshot.session.key,
        session_price: computedPricing.sessionPrice,
        requirements_snapshot: requirementsSnapshot,
        requirements_version: requirementsSnapshot.version,
        pricing_review_required: false,
        pricing_review_reason: null,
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
        attendees: input.attendees ? Number(input.attendees) : null,
        base_price: computedPricing.basePrice,
        discount_amount: discount,
        total_amount: total,
        deposit_required: deposit,
        amount_paid: paid,
        balance_due: balance,
        status_id: requiredIds.statusId,
        payment_status_id: requiredIds.paymentStatusId,
        is_manual: false,
        expires_at: getBookingExpiryTimestamp(new SystemClock()),
        crew_notified: false,
        script_status: input.script_status || null,
        script_idea: input.script_idea || null,
        script_file_name: input.script_file_name || null,
        script_file_url: input.script_file_url || null,
        script_file_path: input.script_file_path || null,
        equipment_option: input.equipment_option || null,
        needs_photographer: input.needs_photographer || null,
        needs_editing: input.needs_editing || null,
        editing_type: input.needs_editing === "yes" ? input.editing_type || null : null,
        raw_media_delivery: input.needs_editing === "no" ? input.raw_media_delivery ?? null : null,
        custom_cameras: input.custom_cameras ? String(input.custom_cameras) : null,
        custom_extra_lighting: Boolean(input.custom_extra_lighting),
        custom_teleprompter: Boolean(input.custom_teleprompter),
        custom_gimbal: Boolean(input.custom_gimbal),
        custom_notes: input.custom_notes || input.notes || null,
    };
}

export async function createPublicBookingAction(values: unknown) {
    try {
        const input = BookingFormSchema.parse(values);
        const missingConfig = missingEnvVars(BOOKING_SERVICE_ENV);
        if (missingConfig.length > 0) {
            logBookingActionError("CREATE PUBLIC BOOKING CONFIG ERROR:", { missingConfig });
            return bookingFailure();
        }

        const supabase = createServiceClient();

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
            return bookingFailure(validation.reason || BOOKING_SLOT_TAKEN_MESSAGE);
        }

        let priceConfigs = [];
        if (input.space !== "outdoor") {
            try {
                priceConfigs = await fetchAllPriceConfigs(supabase);
            } catch (priceError) {
                logBookingActionError("FETCH PRICE CONFIGS ERROR:", priceError);
                return bookingFailure("تعذر الحصول على قائمة الأسعار الحالية. يرجى إعادة المحاولة.");
            }
            if (priceConfigs.length === 0) {
                return bookingFailure("نظام الأسعار غير متوفر حالياً. يرجى التواصل مع الدعم الفني.");
            }
        }

        const resolvedCatalog = await resolveBookingCatalog(supabase, {
            space: input.space,
            service: resolveBookingServiceType(input),
            setup: input.setup || null,
        });
        if ((!resolvedCatalog.space && input.space !== "outdoor") || (input.customer_type !== "photographer" && !resolvedCatalog.service)) {
            return bookingFailure("المساحة أو الخدمة المختارة غير متاحة. يرجى إعادة الاختيار.");
        }
        const catalog = {
            spaceKey: resolvedCatalog.space?.key ?? input.space,
            setupKey: resolvedCatalog.setup?.key ?? null,
        };
        const selectedSession = input.space === "outdoor" || input.customer_type === "photographer"
            ? null
            : getSessionOption(input.session || "", resolvedCatalog.service?.key || "", catalog.spaceKey);
        if (input.space !== "outdoor" && input.customer_type !== "photographer" && !selectedSession) {
            return bookingFailure("الباقة المختارة غير متاحة لهذا المكان ونوع المحتوى.");
        }
        const sessionPriceKey = input.customer_type === "photographer"
            ? getPhotographerPriceKey(catalog.spaceKey, input.photographer_rental_type || "space_only")
            : selectedSession ? getSessionPriceConfigKey(selectedSession.key) : null;
        const sessionPriceConfig = sessionPriceKey
            ? priceConfigs.find((config) => config.key === sessionPriceKey && config.is_active)
            : null;
        if ((selectedSession || input.customer_type === "photographer") && !sessionPriceConfig) {
            return bookingFailure("الباقة المختارة ليس لها سعر حالي متاح. يرجى إعادة الاختيار.");
        }
        const sessionPrice = sessionPriceConfig ? Number(sessionPriceConfig.price) : null;
        if (sessionPrice !== null && (!Number.isFinite(sessionPrice) || sessionPrice < 0)) {
            return bookingFailure("سعر الباقة غير متاح حاليا.");
        }
        const pricedInput = {
            ...input,
            session: input.customer_type === "photographer" ? sessionPriceKey || "" : input.session,
            session_price: sessionPrice ?? 0,
        };
        const calculatedBasePrice = input.space === "outdoor"
            ? 0
            : calculateTotalPrice({ ...pricedInput, space: catalog.spaceKey, setup: catalog.setupKey ?? "" }, priceConfigs);

        const requirementsSnapshot = buildBookingRequirementsSnapshotFromForm(
            {
                ...pricedInput,
                space: catalog.spaceKey,
            },
            {
                priceConfigs,
                spaceId: resolvedCatalog.space?.id,
                serviceId: resolvedCatalog.service?.id,
                setupId: resolvedCatalog.setup?.id,
                spaceLabel: resolvedCatalog.space?.label ?? "تصوير خارجي",
                serviceLabel: resolvedCatalog.service?.label,
                setupLabel: getBookingSetupLabel(input.setup) ?? resolvedCatalog.setup?.label,
                setupCode: resolvedCatalog.setup?.key,
            }
        );
        requirementsSnapshot.space.key = input.space;
        requirementsSnapshot.service.key = resolvedCatalog.service?.key ?? resolveBookingServiceType(input);
        requirementsSnapshot.session.price_config_id = sessionPriceConfig?.id ?? null;
        if (sessionPriceConfig) requirementsSnapshot.session.label = sessionPriceConfig.name_ar;
        const summary = buildBookingRequirementsSummary(requirementsSnapshot);

        const [statusId, paymentStatusId, createdBy, bookingNumber, customerId] = await Promise.all([
            getBookingStatusId("pending", supabase),
            getPaymentStatusId("unpaid", supabase),
            fetchDefaultBookingCreatorId(supabase),
            createBookingNumber(supabase),
            getOrCreateBookingCustomer(supabase, {
                customerName: input.customer_name,
                customerPhone: input.customer_phone,
                customerEmail: input.customer_email || null,
                customerType: "public",
            }),
        ]);

        const bookingId = await createBooking(
            supabase,
            databaseFields(
                input,
                { statusId, paymentStatusId, createdBy, bookingNumber, customerId },
                {
                    basePrice: calculatedBasePrice,
                    totalAmount: calculatedBasePrice,
                    sessionPrice,
                },
                requirementsSnapshot,
                resolvedCatalog,
                sessionPriceConfig?.id ?? null,
            ) as CreateBookingInput
        );

        return {
            success: true as const,
            error: undefined,
            message: undefined,
            data: { id: bookingId, bookingNumber, summary },
        };

    } catch (error) {
        logBookingActionError("CREATE PUBLIC BOOKING ERROR:", error);

        return bookingFailure(safeBookingActionMessage(error, BOOKING_SUBMISSION_ERROR_MESSAGE));
    }
}

export async function uploadBookingScript(formData: FormData) {
    try {
        const file = formData.get("file") as File | null;

        if (!file || file.size === 0) {
            return { success: false as const, error: "لم يتم اختيار أي ملف", data: undefined };
        }

        if (file.size > MAX_FILE_SIZE) {
            return {
                success: false as const,
                error: "حجم الملف يتجاوز الحد المسموح به (10 ميجابايت)",
                data: undefined,
            };
        }

        const fileExtension = "." + file.name.split(".").pop()?.toLowerCase();
        const isValidType = ALLOWED_TYPES.includes(file.type);
        const isValidExtension = ALLOWED_EXTENSIONS.includes(fileExtension);

        if (!isValidType && !isValidExtension) {
            return {
                success: false as const,
                error: "نوع الملف غير مدعوم. يرجى رفع ملف PDF, Word أو Text",
                data: undefined,
            };
        }

        const arrayBuffer = await file.arrayBuffer();
        const buffer = Buffer.from(arrayBuffer);
        const missingConfig = missingEnvVars(BOOKING_SERVICE_ENV);
        if (missingConfig.length > 0) {
            logBookingActionError("UPLOAD PUBLIC BOOKING SCRIPT CONFIG ERROR:", { missingConfig });
            return bookingFailure(BOOKING_UPLOAD_ERROR_MESSAGE);
        }

        const supabase = createServiceClient();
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
        logBookingActionError("UPLOAD SCRIPT ERROR:", error);

        return {
            success: false as const,
            error: BOOKING_UPLOAD_ERROR_MESSAGE,
            data: undefined,
        };
    }
}
