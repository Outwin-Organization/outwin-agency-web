"use server";
import { authorizeStudioAccess } from "@/lib/studio-admin/authorize";

import { resolveBookingCatalog } from "@/lib/supabase/services/booking/booking-catalog.service";
import fetchAllPriceConfigs from "@/lib/supabase/services/prices/fetch-all-price-configs.service";
import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  BOOKING_UPDATE_ERROR_MESSAGE,
  BOOKING_VALIDATION_ERROR_MESSAGE,
  bookingFailure,
  logBookingActionError,
  missingEnvVars,
} from "@/lib/booking/booking-action-errors";
import validateBookingEditAvailability from "@/lib/supabase/services/booking/validate-booking-edit-availability.service";
import { isWorkingDay } from "@/lib/availability";
import { updateBooking } from "@/lib/supabase/services/bookings.service";
import { RAW_MEDIA_DELIVERY_VALUES } from "@/lib/booking/raw-media-delivery";
import updateBookingPricing from "@/lib/supabase/services/booking/update-booking-pricing.service";
import { nullableTrimmedStringSchema } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import {
  buildBookingRequirementsSnapshotFromBookingRecord,
  isBookingRequirementsSnapshot,
  readBookingRequirementsSnapshot,
} from "@/lib/booking/requirements-snapshot";

const UpdateBookingActionSchema = z.object({
  id: z.string().uuid(),
  updates: z.object({
    booking_customer_type: z.enum(["client", "photographer"]).nullable().optional(),
    photographer_rental_type: z.enum(["space_only", "space_and_equipment"]).or(z.literal("")).nullable().optional(),
    photographer_equipments: z.array(z.string()).optional(),
    space: z.string().min(1).optional(),
    service: z.string().min(1).optional(),
    setup: z.string().optional(),
    location_address: z.string().trim().nullable().optional(),
    location_maps_url: z.string().trim().url().or(z.literal("")).nullable().optional(),
    distance_category: z.enum(["inside_damietta", "neighboring_gov", "remote_gov"]).nullable().optional(),
    is_indoor_location: z.boolean().nullable().optional(),
    has_power_supply: z.enum(["yes", "no", "unsure"]).nullable().optional(),
    location_description: nullableTrimmedStringSchema,
    date: z.string().min(1).optional(),
    timeStart: z.string().min(1).optional(),
    timeEnd: z.string().min(1).optional(),
    duration: z.number().int().min(1).optional(),
    customer_name: z.string().min(1).optional(),
    confirmation_method: z.enum(["whatsapp", "phone_call"]).optional(),
    customer_phone: z.string().min(1).optional(),
    customer_email: z.string().optional(),
    attendees: z.number().int().min(1).optional(),
    is_manual: z.boolean().optional(),
    script_status: z.string().nullable().optional(),
    script_idea: z.string().nullable().optional(),
    script_file_name: z.string().nullable().optional(),
    script_file_url: z.string().nullable().optional(),
    script_file_path: z.string().nullable().optional(),
    equipment_option: z.string().nullable().optional(),
    needs_photographer: z.union([z.boolean(), z.string()]).optional(),
    needs_editing: z.union([z.boolean(), z.string()]).optional(),
    editing_type: z.string().nullable().optional(),
    raw_media_delivery: z.enum(RAW_MEDIA_DELIVERY_VALUES).nullable().optional(),
    custom_cameras: z.string().nullable().optional(),
    custom_extra_lighting: z.boolean().optional(),
    custom_teleprompter: z.boolean().optional(),
    custom_gimbal: z.boolean().optional(),
    custom_notes: z.string().nullable().optional(),
    base_price: z.number().nonnegative().optional(),
    discount_amount: z.number().nonnegative().optional(),
    deposit_required: z.number().nonnegative().optional(),
    amount_paid: z.number().nonnegative().optional(),
  }),
}).superRefine((input, context) => {
  if (input.updates.space !== "outdoor") {
    if (input.updates.space && !input.updates.setup) {
      context.addIssue({ code: "custom", path: ["updates", "setup"], message: "Studio setup is required" });
    }
    return;
  }
  if (!input.updates.location_address) {
    context.addIssue({ code: "custom", path: ["updates", "location_address"], message: "Outdoor address is required" });
  }
  if (!input.updates.distance_category) {
    context.addIssue({ code: "custom", path: ["updates", "distance_category"], message: "Outdoor distance is required" });
  }
}).superRefine((input, context) => {
  const optedOut = input.updates.needs_editing === false || input.updates.needs_editing === "no";
  if (optedOut && !input.updates.raw_media_delivery) {
    context.addIssue({ code: "custom", path: ["updates", "raw_media_delivery"], message: "Raw media delivery is required" });
  }
});

export type UpdateBookingActionInput = z.infer<typeof UpdateBookingActionSchema>;

const CONFLICT_MESSAGE = "وقت الحجز المحدد لم يعد متاحاً.";
const TIME_RANGE_MESSAGE = "وقت نهاية الحجز يجب أن يكون بعد وقت البداية.";
const CLOSED_DAY_MESSAGE = "يوم الجمعة مغلق ولا يمكن حجزه.";
const BOOKING_SERVER_ENV = ["NEXT_PUBLIC_SUPABASE_URL", "NEXT_PUBLIC_SUPABASE_ANON_KEY"];

function timeMinutes(value: string): number | null {
  const match = /^(\d{2}):(\d{2})/.exec(value);
  if (!match) return null;
  return Number(match[1]) * 60 + Number(match[2]);
}

function bookingFields(
  updates: UpdateBookingActionInput["updates"],
  requirementsSnapshot: ReturnType<typeof buildBookingRequirementsSnapshotFromBookingRecord>,
  requirementsVersion: number
) {
  const leavingOutdoor = updates.space !== undefined && updates.space !== "outdoor";
  return {
    ...(updates.booking_customer_type !== undefined ? { booking_customer_type: updates.booking_customer_type } : {}),
    ...(updates.photographer_rental_type !== undefined ? { photographer_rental_type: updates.photographer_rental_type || null } : {}),
    ...(updates.photographer_equipments !== undefined ? { photographer_equipments: updates.photographer_equipments } : {}),
    ...(updates.space ? { space_type: updates.space } : {}),
    ...(updates.service ? { service_type: updates.service } : {}),
    ...(updates.setup !== undefined ? { setup_type: updates.setup || null } : {}),
    ...(updates.space === "outdoor" ? {
      setup_type: "outdoor",
      location_address: updates.location_address ?? null,
      location_maps_url: updates.location_maps_url || null,
      distance_category: updates.distance_category ?? null,
      is_indoor_location: updates.is_indoor_location ?? null,
      has_power_supply: updates.has_power_supply ?? null,
      location_description: updates.location_description?.trim() || null,
    } : {}),
    ...(leavingOutdoor ? {
      location_address: null,
      location_maps_url: null,
      distance_category: null,
      is_indoor_location: null,
      has_power_supply: null,
      location_description: null,
    } : {}),
    ...(updates.date ? { booking_date: updates.date } : {}),
    ...(updates.timeStart ? { time_slot_start: updates.timeStart } : {}),
    ...(updates.timeEnd ? { time_slot_end: updates.timeEnd } : {}),
    ...(updates.duration ? { hours_count: updates.duration } : {}),
    ...(updates.customer_name ? { customer_name: updates.customer_name } : {}),
    ...(updates.confirmation_method !== undefined ? { confirmation_method: updates.confirmation_method } : {}),
    ...(updates.customer_phone ? { customer_phone: updates.customer_phone } : {}),
    ...(updates.customer_email !== undefined ? { customer_email: updates.customer_email || null } : {}),
    ...(updates.attendees ? { attendees: updates.attendees } : {}),
    ...(updates.is_manual !== undefined ? { is_manual: updates.is_manual } : {}),
    ...(updates.script_status !== undefined ? { script_status: updates.script_status } : {}),
    ...(updates.script_idea !== undefined ? { script_idea: updates.script_idea } : {}),
    ...(updates.script_file_name !== undefined ? { script_file_name: updates.script_file_name } : {}),
    ...(updates.script_file_url !== undefined ? { script_file_url: updates.script_file_url } : {}),
    ...(updates.script_file_path !== undefined ? { script_file_path: updates.script_file_path } : {}),
    ...(updates.equipment_option !== undefined ? { equipment_option: updates.equipment_option } : {}),
    ...(updates.needs_photographer !== undefined ? { needs_photographer: updates.needs_photographer } : {}),
    ...(updates.needs_editing !== undefined ? { needs_editing: updates.needs_editing } : {}),
    ...(updates.editing_type !== undefined ? { editing_type: updates.editing_type } : {}),
    ...(updates.needs_editing === false || updates.needs_editing === "no" ? { editing_type: null } : {}),
    ...(updates.needs_editing === true || updates.needs_editing === "yes"
      ? { raw_media_delivery: null }
      : updates.raw_media_delivery !== undefined
        ? { raw_media_delivery: updates.raw_media_delivery }
        : {}),
    ...(updates.custom_cameras !== undefined ? { custom_cameras: updates.custom_cameras } : {}),
    ...(updates.custom_extra_lighting !== undefined ? { custom_extra_lighting: updates.custom_extra_lighting } : {}),
    ...(updates.custom_teleprompter !== undefined ? { custom_teleprompter: updates.custom_teleprompter } : {}),
    ...(updates.custom_gimbal !== undefined ? { custom_gimbal: updates.custom_gimbal } : {}),
    ...(updates.custom_notes !== undefined ? { custom_notes: updates.custom_notes } : {}),
    requirements_snapshot: requirementsSnapshot,
    requirements_version: requirementsVersion,
    pricing_review_required: false,
    pricing_review_reason: null,
  };
}

async function assertEditAvailability(
  input: UpdateBookingActionInput,
  supabase: Awaited<ReturnType<typeof createSupabaseServerClient>>
) {
  const updates = input.updates;
  if (!updates.space || !updates.date || !updates.timeStart || !updates.timeEnd) return;
  if (!isWorkingDay(updates.date)) throw new Error(CLOSED_DAY_MESSAGE);
  const start = timeMinutes(updates.timeStart);
  const end = timeMinutes(updates.timeEnd);
  if (start === null || end === null || end <= start) throw new Error(TIME_RANGE_MESSAGE);

  const availability = await validateBookingEditAvailability(
    {
      bookingId: input.id,
      spaceType: updates.space,
      bookingDate: updates.date,
      timeSlotStart: updates.timeStart,
      timeSlotEnd: updates.timeEnd,
    },
    supabase
  );

  if (!availability.available) throw new Error(CONFLICT_MESSAGE);
}

export async function updateBookingAction(values: unknown) {
  try {
    await authorizeStudioAccess(true);
    const input = UpdateBookingActionSchema.parse(values);
    const missingConfig = missingEnvVars(BOOKING_SERVER_ENV);
    if (missingConfig.length > 0) {
      logBookingActionError("UPDATE BOOKING CONFIG ERROR:", { missingConfig });
      return bookingFailure(BOOKING_UPDATE_ERROR_MESSAGE);
    }

    const supabase = await createSupabaseServerClient();

    await assertEditAvailability(input, supabase);

    const { data: currentBooking, error: currentBookingError } = await supabase
      .from("bookings")
      .select("*")
      .eq("id", input.id)
      .maybeSingle();

    if (currentBookingError) throw currentBookingError;
    if (!currentBooking) throw new Error("Booking not found.");

    const mergedBooking = {
      ...currentBooking,
      booking_customer_type: input.updates.booking_customer_type ?? currentBooking.booking_customer_type,
      photographer_rental_type: input.updates.photographer_rental_type ?? currentBooking.photographer_rental_type,
      photographer_equipments: input.updates.photographer_equipments ?? currentBooking.photographer_equipments,
      space_type: input.updates.space ?? currentBooking.space_type,
      service_type: input.updates.service ?? currentBooking.service_type,
      setup_type: input.updates.setup ?? currentBooking.setup_type,
      booking_date: input.updates.date ?? currentBooking.booking_date,
      time_slot_start: input.updates.timeStart ?? currentBooking.time_slot_start,
      time_slot_end: input.updates.timeEnd ?? currentBooking.time_slot_end,
      hours_count: input.updates.duration ?? currentBooking.hours_count,
      attendees: input.updates.attendees ?? currentBooking.attendees,
      confirmation_method: input.updates.confirmation_method ?? currentBooking.confirmation_method,
      custom_extra_lighting: input.updates.custom_extra_lighting ?? currentBooking.custom_extra_lighting,
      custom_teleprompter: input.updates.custom_teleprompter ?? currentBooking.custom_teleprompter,
      custom_gimbal: input.updates.custom_gimbal ?? currentBooking.custom_gimbal,
      custom_cameras: input.updates.custom_cameras ?? currentBooking.custom_cameras,
      custom_notes: input.updates.custom_notes ?? currentBooking.custom_notes,
      session_key: currentBooking.session_key,
      session_price: currentBooking.session_price,
    };

    const requirementsVersion = Number(currentBooking.requirements_version ?? 0) + 1;
    const [catalog, priceConfigs] = await Promise.all([
      resolveBookingCatalog(supabase, {
        space: mergedBooking.space_type,
        service: mergedBooking.service_type,
        setup: mergedBooking.setup_type,
      }),
      fetchAllPriceConfigs(supabase),
    ]);
    if ((input.updates.space && input.updates.space !== 'outdoor' && !catalog.space) ||
        (input.updates.service && !catalog.service)) {
      throw new Error('Selected booking catalog references are unavailable.');
    }
    const snapshotContext = {
      priceConfigs,
      spaceLabel: catalog.space?.label,
      serviceLabel: catalog.service?.label,
      setupLabel: catalog.setup?.label,
      setupCode: catalog.setup?.key,
      spaceId: catalog.space?.id,
      serviceId: catalog.service?.id,
      setupId: catalog.setup?.id,
    };
    const rebuilt = buildBookingRequirementsSnapshotFromBookingRecord(mergedBooking, snapshotContext);
    // Rebuilding an unrelated edit must not discard pinned package prices or details.
    const savedSnapshot = isBookingRequirementsSnapshot(mergedBooking.requirements_snapshot)
      ? readBookingRequirementsSnapshot(mergedBooking, snapshotContext)
      : null;
    const editableAddonKeys = new Set([
      'custom_extra_lighting', 'custom_teleprompter', 'custom_gimbal', 'custom_cameras',
      ...(mergedBooking.photographer_equipments ?? []),
      ...(isBookingRequirementsSnapshot(savedSnapshot) ? savedSnapshot.photographer_rental?.equipment_ids ?? [] : []),
    ]);
    const requirementsSnapshot = isBookingRequirementsSnapshot(savedSnapshot)
      ? {
          ...rebuilt,
          session: savedSnapshot.session,
          addons: [
            ...rebuilt.addons,
            ...savedSnapshot.addons.filter((addon) => !editableAddonKeys.has(addon.key)),
          ],
        }
      : rebuilt;
    requirementsSnapshot.version = requirementsVersion;

    if (input.updates.base_price !== undefined) {
      await updateBookingPricing({
        bookingId: input.id,
        basePrice: input.updates.base_price,
        discountAmount: input.updates.discount_amount ?? 0,
        depositRequired: input.updates.deposit_required ?? 0,
        amountPaid: input.updates.amount_paid ?? 0,
      }, supabase);
    }

    const bookingId = await updateBooking(
      supabase,
      input.id,
      bookingFields(input.updates, requirementsSnapshot, requirementsVersion)
    );

    return { success: true as const, error: undefined, message: undefined, data: { id: bookingId } };
  } catch (error) {
    logBookingActionError("UPDATE BOOKING ERROR:", error);

    if (error instanceof z.ZodError) {
      return bookingFailure(BOOKING_VALIDATION_ERROR_MESSAGE);
    }

    if (error instanceof Error && (error.message === CONFLICT_MESSAGE || error.message === TIME_RANGE_MESSAGE || error.message === CLOSED_DAY_MESSAGE)) {
      return bookingFailure(error.message);
    }

    return bookingFailure(BOOKING_UPDATE_ERROR_MESSAGE);
  }
}
