import type { SupabaseClient } from "@supabase/supabase-js";
import type { Setup } from "@/lib/schemas/areas/setup.schema";
import getBookingDetailById, { type ExpandedBookingDetail } from "@/lib/supabase/services/booking/get-booking-detail-by-id.service";
import getTimeSlotSettings, { type TimeSlotSettings } from "@/lib/supabase/services/booking/get-time-slot-settings.service";
import type { RawMediaDelivery } from "@/lib/booking/raw-media-delivery";

export const DISTANCE_CATEGORIES = ["inside_damietta", "neighboring_gov", "remote_gov"] as const;
export const POWER_SUPPLY_OPTIONS = ["yes", "no", "unsure"] as const;

export type DistanceCategory = (typeof DISTANCE_CATEGORIES)[number];
export type PowerSupply = (typeof POWER_SUPPLY_OPTIONS)[number];

export interface OutdoorLocationFields {
  location_address: string | null;
  location_maps_url: string | null;
  distance_category: DistanceCategory | null;
  is_indoor_location: boolean | null;
  has_power_supply: PowerSupply | null;
  location_description: string | null;
}

export interface BookingRecord extends OutdoorLocationFields {
  id: string;
  customer_id: string;
  confirmation_method?: string | null;
  space_type: string;
  setup_type: string;
  raw_media_delivery: RawMediaDelivery | null;
  [field: string]: unknown;
}

export type CreateBookingInput = Omit<Partial<BookingRecord>, keyof OutdoorLocationFields | "space_type" | "setup_type"> &
  OutdoorLocationFields & { space_type: string; setup_type: string };

export type UpdateBookingInput = Partial<Omit<CreateBookingInput, "space_type">> & {
  space_type?: string;
};

export interface SpaceOption {
  id: string;
  space_key: string;
  space_name_ar: string;
  space_name_en: string;
  description: string | null;
  icon: string | null;
  features: string[] | null;
}

export interface BookingCustomerInput {
  customerName: string;
  customerPhone: string;
  customerEmail: string | null;
  customerType: string;
}

export async function createBooking(supabase: SupabaseClient, input: CreateBookingInput): Promise<string> {
  const { data: booking, error } = await supabase.from("bookings").insert(input).select("id").single();
  if (error) throw error;
  return booking.id;
}

async function bookingCustomerIdByPhone(supabase: SupabaseClient, customerPhone: string) {
  const { data: existingCustomer, error } = await supabase
    .from("customers")
    .select("id")
    .eq("whatsapp_number", customerPhone)
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();

  if (error) throw error;
  return existingCustomer?.id ?? null;
}

async function createBookingCustomer(supabase: SupabaseClient, input: BookingCustomerInput) {
  const { data: customer, error } = await supabase
    .from("customers")
    .insert({
      full_name: input.customerName.trim(),
      whatsapp_number: input.customerPhone.trim(),
      email: input.customerEmail?.trim() || "",
      customer_type: input.customerType,
    })
    .select("id")
    .single();

  if (error) throw error;
  return customer.id;
}

export async function getOrCreateBookingCustomer(
  supabase: SupabaseClient,
  input: BookingCustomerInput
): Promise<string> {
  return (await bookingCustomerIdByPhone(supabase, input.customerPhone.trim()))
    ?? createBookingCustomer(supabase, input);
}

export async function updateBooking(
  supabase: SupabaseClient,
  bookingId: string,
  input: UpdateBookingInput
): Promise<string> {
  const { data: booking, error } = await supabase
    .from("bookings")
    .update(input)
    .eq("id", bookingId)
    .select("id")
    .maybeSingle();
  if (error) throw error;
  if (!booking) throw new Error("Booking update returned no row.");
  return booking.id;
}

export async function fetchBookingSpaces(supabase: SupabaseClient): Promise<SpaceOption[]> {
  const { data: spaces, error } = await supabase
    .from("space_types")
    .select("id, space_key, space_name_ar, space_name_en, description, icon, features")
    .order("space_name_ar");
  if (error) throw error;
  return (spaces ?? []) as SpaceOption[];
}

export async function fetchBookingSetups(supabase: SupabaseClient): Promise<Setup[]> {
  const { data: setups, error } = await supabase
    .from("setups")
    .select("id, setup_key, setup_name_ar, setup_name_en, description, thumbnail_url, is_client_visible, display_order, session_keys")
    .order("display_order", { ascending: true })
    .order("setup_name_ar", { ascending: true });
  if (error) throw error;
  return (setups ?? []) as Setup[];
}

export async function resolveBookingCatalogKeys(
  supabase: SupabaseClient,
  spaceId: string,
  setupId: string | null
) {
  if (spaceId === "outdoor") return { spaceKey: "outdoor", setupKey: null };
  const [spaceResponse, setupResponse] = await Promise.all([
    supabase.from("space_types").select("space_key").eq("id", spaceId).maybeSingle(),
    setupId
      ? /^[0-9a-f]{8}-[0-9a-f-]{27}$/i.test(setupId)
        ? supabase.from("setups").select("setup_key").eq("id", setupId).maybeSingle()
        : supabase.from("setups").select("setup_key").eq("setup_key", setupId).maybeSingle() : Promise.resolve({ data: null, error: null }),
  ]);
  if (spaceResponse.error) throw spaceResponse.error;
  if (setupResponse.error) throw setupResponse.error;
  return {
    spaceKey: spaceResponse.data?.space_key ?? spaceId,
    setupKey: setupResponse.data?.setup_key ?? setupId,
  };
}

export async function createBookingNumber(supabase: SupabaseClient): Promise<string> {
  const today = new Date().toISOString().slice(0, 10);
  const { data: latestBooking, error } = await supabase
    .from("bookings")
    .select("booking_number")
    .gte("created_at", `${today}T00:00:00.000Z`)
    .lte("created_at", `${today}T23:59:59.999Z`)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  const lastSequence = latestBooking?.booking_number ? Number(latestBooking.booking_number.split("-").pop()) : 0;
  return `BK-${today.replace(/-/g, "")}-${String(lastSequence + 1).padStart(4, "0")}`;
}

export async function fetchDefaultBookingCreatorId(supabase: SupabaseClient): Promise<string> {
  const { data: profile, error } = await supabase
    .from("profiles")
    .select("id")
    .in("role", ["studio_manager", "account_manager"])
    .order("created_at", { ascending: true })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  if (!profile) throw new Error("No booking manager is available.");
  return profile.id;
}

export async function fetchBookingDetail(
  supabase: SupabaseClient,
  bookingId: string
): Promise<ExpandedBookingDetail> {
  return getBookingDetailById(bookingId, supabase);
}

export async function fetchTimeSlotSettings(
  supabase: SupabaseClient,
  spaceReference: string
): Promise<TimeSlotSettings> {
  return getTimeSlotSettings(supabase, spaceReference);
}
