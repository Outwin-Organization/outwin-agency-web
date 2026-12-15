"use server";

import { z } from "zod";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import {
  DISTANCE_CATEGORIES,
  POWER_SUPPLY_OPTIONS,
  fetchBookingSetups,
  fetchBookingSpaces,
  fetchBookingDetail,
} from "@/lib/supabase/services/bookings.service";
import { createBooking } from "@/features/studio-admin/actions/booking/create-booking.action";
import { authorizeStudioAccess } from "@/lib/studio-admin/authorize";
import { createServiceClient } from "@/lib/supabase/service";
import { fetchSlotAvailability } from "@/lib/supabase/services/booking/slot-availability.service";
import { nullableTrimmedStringSchema } from "@/lib/schemas/inputs/booking-form-inputs.schema";

const OutdoorFieldsSchema = z.object({
  space: z.string().trim().min(1),
  setup: z.string().trim().optional().default(""),
  location_address: z.string().trim().nullable().optional(),
  location_maps_url: z.string().trim().url().or(z.literal("")).nullable().optional(),
  distance_category: z.enum(DISTANCE_CATEGORIES).nullable().optional(),
  is_indoor_location: z.boolean().nullable().optional(),
  has_power_supply: z.enum(POWER_SUPPLY_OPTIONS).nullable().optional(),
  location_description: nullableTrimmedStringSchema,
}).passthrough().superRefine((booking, context) => {
  if (booking.space !== "outdoor") return;
  if (!booking.location_address) {
    context.addIssue({ code: "custom", path: ["location_address"], message: "العنوان مطلوب للتصوير الخارجي" });
  }
  if (!booking.distance_category) {
    context.addIssue({ code: "custom", path: ["distance_category"], message: "نطاق المسافة مطلوب للتصوير الخارجي" });
  }
});

function normalizedOutdoorFields(input: z.infer<typeof OutdoorFieldsSchema>) {
  if (input.space !== "outdoor") {
    return {
      ...input,
      location_address: "",
      location_maps_url: "",
      distance_category: null,
      is_indoor_location: null,
      has_power_supply: null,
      location_description: null,
    };
  }
  return {
    ...input,
    setup: "",
    location_description: input.location_description?.trim() || null,
  };
}

export async function createBookingAction(input: unknown) {
  await authorizeStudioAccess(true);
  return createBooking(normalizedOutdoorFields(OutdoorFieldsSchema.parse(input)));
}

export async function fetchBookingSpacesAction() {
  return fetchBookingSpaces(await createSupabaseServerClient());
}

export async function fetchBookingSetupsAction() {
  return fetchBookingSetups(await createSupabaseServerClient());
}

export async function fetchBookingDetailAction(bookingId: string) {
  await authorizeStudioAccess();
  return fetchBookingDetail(await createSupabaseServerClient(), z.string().uuid().parse(bookingId));
}

// Public booking clients receive availability only, never booking/customer rows.
export async function fetchSlotAvailabilityAction(space: unknown, date: unknown) {
  const spaceId = z.string().trim().min(1).max(100).parse(space);
  const bookingDate = z.string().regex(/^\d{4}-\d{2}-\d{2}$/).parse(date);
  const missingSupabaseConfig = [
    !process.env.NEXT_PUBLIC_SUPABASE_URL && "NEXT_PUBLIC_SUPABASE_URL",
    !process.env.SUPABASE_SERVICE_ROLE_KEY && "SUPABASE_SERVICE_ROLE_KEY",
  ].filter(Boolean);
  if (missingSupabaseConfig.length > 0) {
    throw new Error(`إعداد الخادم ناقص: ${missingSupabaseConfig.join(" و ")}`);
  }
  return fetchSlotAvailability(createServiceClient(), spaceId, bookingDate);
}
