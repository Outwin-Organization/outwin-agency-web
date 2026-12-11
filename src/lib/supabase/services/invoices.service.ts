import { hydrateBookingCatalogRow, hydrateBookingCatalogRows, resolveBookingCatalog } from "@/lib/supabase/services/booking/booking-catalog.service";
import type { SupabaseClient } from "@supabase/supabase-js";
import type { OpenBookingInvoiceInputType } from "@/lib/schemas/inputs/open-booking-invoice-inputs.schema";
import type { PriceConfig } from "@/lib/schemas/price-config.schema";
import { invoiceCustomerName } from "@/lib/studio-admin/invoice-customer";
import { createSupabaseServerClient } from "@/lib/supabase/server";
import updateBookingPricing from "@/lib/supabase/services/booking/update-booking-pricing.service";
import fetchAllPriceConfigs from "@/lib/supabase/services/prices/fetch-all-price-configs.service";
import {
  generateInvoiceItemsWithMetadataFromBooking,
  type BookingData,
  type InvoiceGenerationResult,
} from "@/lib/utils/functions/generate-invoice-items";

export const INVOICE_STATUSES = [
  "draft",
  "sent",
  "awaiting_approval",
  "awaiting_payment",
  "partial",
  "paid",
  "cancelled",
  "voided",
] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];

export interface InvoiceItemInput {
  item_key?: string | null;
  price_config_id?: string | null;
  item_name: string;
  item_description?: string | null;
  quantity: number;
  unit?: string | null;
  unit_price: number;
  total_price: number;
  sort_order?: number;
}

export type CreateInvoiceInput = OpenBookingInvoiceInputType;

export interface InvoiceListRow {
  id: string;
  invoice_number: string;
  total_amount: number;
  payment_status_key: string;
  payment_status_label: string;
  issue_date: string;
  customer_name: string;
  booking_label: string;
  booking_number?: string;
}

export interface InvoiceMutationResult {
  id: string;
  invoice_number: string;
  issue_date: string;
  status: string;
  total_amount: number;
  customers?: { full_name: string; whatsapp_number: string } | null;
  bookings?: { booking_number?: string | null; space_name?: string | null; service_name?: string | null; id?: string | null; space_type: string | null; service_type: string | null } | null;
}

interface BookingInvoiceItemsResult {
  items: InvoiceItemInput[];
  pricingReviewRequired: InvoiceGenerationResult["pricingReviewRequired"];
  pricingReviewReason: InvoiceGenerationResult["pricingReviewReason"];
}

type BookingRow = BookingData & {
  id: string;
  customer_id?: string | null;
  customer_name?: string | null;
  customer_phone?: string | null;
  customer_email?: string | null;
  booking_customer_type?: string | null;
  photographer_rental_type?: string | null;
  location_address?: string | null;
  location_description?: string | null;
  base_price?: number | null;
  booking_number?: string | null;
  space_name?: string | null;
  service_name?: string | null;
};

type DraftAmounts = {
  subtotal: number;
  discountPercentage: number;
  discountAmount: number;
  total: number;
};
type InvoiceRelationRow = {
  id: string;
  booking_id: string | null;
  invoice_number: string;
  issue_date: string;
  total_amount: number | null;
  status: string | null;
  customers: { full_name: string } | null;
  bookings: {
    id: string | null;
    customer_name: string | null;
    space_type: string | null;
    service_type: string | null;
    booking_number: string | null;
  } | null;
};

const UNIQUE_VIOLATION_CODE = "23505";

async function client(): Promise<SupabaseClient> {
  return createSupabaseServerClient();
}

function dateOnly(): string {
  return new Date().toISOString().slice(0, 10);
}


async function bookingById(supabase: SupabaseClient, bookingId: string): Promise<BookingRow> {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      id, booking_number, space_type_id, service_id, setup_id, session_price_config_id, customer_id, customer_name, customer_phone, customer_email,
      booking_customer_type, photographer_rental_type, photographer_equipments,
      space_type, setup_type, service_type, session_key, session_price,
      requirements_snapshot, requirements_version, pricing_review_required, pricing_review_reason,
      equipment_option, needs_photographer, booking_date, time_slot_start,
      time_slot_end, hours_count, custom_cameras, custom_extra_lighting, custom_teleprompter,
      custom_gimbal, script_status, needs_editing, editing_type, editing_count,
      overtime_hours, no_portfolio_fee, base_price, total_amount,
      location_address, distance_category, is_indoor_location,
      has_power_supply, location_description
    `)
    .eq("id", bookingId)
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Unable to find the booking for this invoice.");
  return hydrateBookingCatalogRow(supabase, data as unknown as BookingRow);
}

async function customerIdForBooking(supabase: SupabaseClient, booking: BookingRow): Promise<string> {
  if (booking.customer_id) {
    const { data, error } = await supabase.from("customers").select("id").eq("id", booking.customer_id).maybeSingle();
    if (error) throw error;
    if (data) return data.id;
  }

  if (booking.customer_phone) {
    const { data, error } = await supabase
      .from("customers")
      .select("id")
      .eq("whatsapp_number", booking.customer_phone)
      .maybeSingle();
    if (error) throw error;
    if (data) return data.id;
  }

  const { data: customer, error } = await supabase
    .from("customers")
    .insert({
      full_name: booking.customer_name || "عميل الاستوديو",
      whatsapp_number: booking.customer_phone || "",
      email: booking.customer_email || null,
    })
    .select("id")
    .single();
  if (error) throw error;

  const { error: bookingError } = await supabase
    .from("bookings")
    .update({ customer_id: customer.id })
    .eq("id", booking.id);
  if (bookingError) throw bookingError;
  return customer.id;
}

async function nextInvoiceNumber(supabase: SupabaseClient): Promise<string> {
  const { data, error } = await supabase.from("invoices").select("invoice_number");
  if (error) throw error;
  const sequence = (data ?? []).reduce((highest, row) => {
    const match = String(row.invoice_number).match(/^INV-(\d{4,})$/);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0) + 1;
  return `INV-${String(sequence).padStart(4, "0")}`;
}

async function draftForBooking(supabase: SupabaseClient, bookingId: string) {
  const { data, error } = await supabase
    .from("invoices")
    .select("id, invoice_number, issue_date, status, total_amount")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false })
    .limit(1)
    .maybeSingle();
  if (error) throw error;
  return data;
}

async function persistInvoiceHeader(
  supabase: SupabaseClient,
  existingId: string | undefined,
  values: Record<string, unknown>
) {
  if (existingId) {
    const { data, error } = await supabase.from("invoices").update(values).eq("id", existingId).select("*").single();
    if (error) throw error;
    return data;
  }

  try {
    const { data, error } = await supabase.from("invoices").insert(values).select("*").single();
    if (error) throw error;
    return data;
  } catch (error) {
    if ((error as { code?: string }).code !== UNIQUE_VIOLATION_CODE) throw error;
    const latest = await draftForBooking(supabase, String(values.booking_id));
    if (!latest || latest.status !== "draft") throw error;
    const { data, error: updateError } = await supabase.from("invoices").update(values).eq("id", latest.id).select("*").single();
    if (updateError) throw updateError;
    return data;
  }
}

function mapInvoiceGenerationResult(result: InvoiceGenerationResult): BookingInvoiceItemsResult {
  return {
    ...result,
    items: result.items.map((invoiceItem, sortOrder) => ({
      item_key: invoiceItem.price_config_key,
      price_config_id: invoiceItem.price_config_id ?? null,
      item_name: invoiceItem.description,
      item_description: invoiceItem.itemDescription ?? null,
      quantity: invoiceItem.quantity,
      unit: invoiceItem.unit,
      unit_price: invoiceItem.unit_price_at_time,
      total_price: invoiceItem.total_price,
      sort_order: sortOrder,
    })),
  };
}

async function photographerInvoiceItems(supabase: SupabaseClient, booking: BookingRow): Promise<BookingInvoiceItemsResult> {
  const priceConfigs = await fetchAllPriceConfigs(supabase) as PriceConfig[];
  const { space } = await resolveBookingCatalog(supabase, { space: booking.space_type });

  return mapInvoiceGenerationResult(generateInvoiceItemsWithMetadataFromBooking({
    ...booking,
    booking_customer_type: "photographer",
    service_type: "تأجير للمصورين",
    setup_type: booking.photographer_rental_type ?? booking.setup_type,
    space_type: space?.key ?? booking.space_type,
    space_name: booking.space_name ?? space?.label,
    setup_name: booking.photographer_rental_type === "space_and_equipment" ? "مساحة + معدات الاستوديو" : "مساحة فقط",
  }, priceConfigs));
}
async function invoiceItemsForBooking(supabase: SupabaseClient, booking: BookingRow): Promise<BookingInvoiceItemsResult> {
  if (booking.booking_customer_type === "photographer" || booking.service_type === "photographer_rental") {
    return photographerInvoiceItems(supabase, booking);
  }

  if (booking.space_type === "outdoor") {
    const quantity = Math.max(Number(booking.hours_count ?? 1), 1);
    const totalPrice = Math.max(Number(booking.base_price ?? booking.total_amount ?? 0), 0);
    return {
      items: [{
        item_key: "outdoor_photography",
        item_name: `تصوير خارجي${booking.location_address ? ` — ${booking.location_address}` : ""}`,
        item_description: booking.location_description ?? null,
        quantity,
        unit: "ساعة",
        unit_price: totalPrice / quantity,
        total_price: totalPrice,
        sort_order: 0,
      }],
      pricingReviewRequired: false,
      pricingReviewReason: null,
    };
  }
  const priceConfigs = await fetchAllPriceConfigs(supabase) as PriceConfig[];
  const { space, setup, service } = await resolveBookingCatalog(supabase, {
    space: booking.space_type,
    setup: booking.setup_type,
    service: booking.service_type,
  });
  return mapInvoiceGenerationResult(generateInvoiceItemsWithMetadataFromBooking({
    ...booking,
    space_type: space?.key ?? booking.space_type,
    setup_type: setup?.key ?? booking.setup_type,
    service_name: service?.label ?? booking.service_name,
    space_name: booking.space_name ?? space?.label,
    setup_name: booking.setup_name ?? setup?.label,
  }, priceConfigs));
}

function draftAmounts(items: InvoiceItemInput[], requestedDiscount: number | undefined): DraftAmounts {
  const subtotal = items.reduce((sum, invoiceItem) => sum + invoiceItem.total_price, 0);
  const discountPercentage = Math.min(Math.max(Number(requestedDiscount) || 0, 0), 100);
  const discountAmount = Math.round(subtotal * discountPercentage) / 100;
  return { subtotal, discountPercentage, discountAmount, total: Math.max(subtotal - discountAmount, 0) };
}

function existingInvoiceResult(existing: Awaited<ReturnType<typeof draftForBooking>>, booking: BookingRow) {
  if (!existing || existing.status === "draft") return null;
  return {
    id: existing.id,
    invoice_number: existing.invoice_number,
    issue_date: existing.issue_date,
    status: existing.status,
    total_amount: Number(existing.total_amount ?? 0),
    customers: { full_name: booking.customer_name ?? "عميل الاستوديو", whatsapp_number: booking.customer_phone ?? "" },
    bookings: { booking_number: booking.booking_number, space_name: booking.space_name, service_name: booking.service_name, id: booking.id, space_type: booking.space_type ?? null, service_type: booking.service_type ?? null },
  } satisfies InvoiceMutationResult;
}

export async function fetchInvoices(): Promise<InvoiceListRow[]> {
  const supabase = await client();
  const { data, error } = await supabase
    .from("invoices")
    .select(`
      id, booking_id, invoice_number, issue_date, total_amount, status,
      customers(full_name),
      bookings(id, customer_name, space_type_id, service_id, setup_id, session_price_config_id, space_type, service_type, booking_number)
    `)
    .eq("is_active", true)
    .order("created_at", { ascending: false });
  if (error) throw error;

  const rows = (data ?? []) as unknown as InvoiceRelationRow[];
  const bookings = await hydrateBookingCatalogRows(supabase, rows.flatMap((row) => row.bookings ? [row.bookings] : []));
  const names = new Map(bookings.map((booking) => [booking.id, booking]));
  return rows.map((row) => ({
    id: row.id,
    invoice_number: row.invoice_number,
    total_amount: Number(row.total_amount ?? 0),
    payment_status_key: row.status ?? "draft",
    payment_status_label: row.status ?? "draft",
    issue_date: row.issue_date,
    customer_name: invoiceCustomerName(row.bookings?.customer_name, row.customers?.full_name, "-"),
    booking_label: `${row.bookings?.booking_number ?? "-"} - ${names.get(row.bookings?.id ?? "")?.space_name ?? row.bookings?.space_type ?? "-"} (${names.get(row.bookings?.id ?? "")?.service_name ?? row.bookings?.service_type ?? "-"})`,
    booking_number: row.bookings?.booking_number ?? "-",
  }));
}

export async function fetchInvoiceById(id: string) {
  const supabase = await client();
  const { data, error } = await supabase
    .from("invoices")
    .select("*, invoice_items(*)")
    .eq("id", id)
    .eq("is_active", true)
    .order("sort_order", { referencedTable: "invoice_items", ascending: true })
    .maybeSingle();
  if (error) throw error;
  if (!data) throw new Error("Invoice not found.");
  return data;
}

export async function createInvoiceDraft(input: CreateInvoiceInput): Promise<InvoiceMutationResult> {
  const supabase = await client();
  const booking = await bookingById(supabase, input.booking_id);
  const existing = await draftForBooking(supabase, booking.id);
  const preservedInvoice = existingInvoiceResult(existing, booking);
  if (preservedInvoice) return preservedInvoice;
  const invoiceResult = await invoiceItemsForBooking(supabase, booking);
  if (invoiceResult.items.length === 0) throw new Error("An invoice must contain at least one item.");
  const amounts = draftAmounts(invoiceResult.items, input.discount);
  const customerId = await customerIdForBooking(supabase, booking);
  const pricing = await updateBookingPricing({
    bookingId: booking.id,
    basePrice: amounts.subtotal,
    discountAmount: amounts.discountAmount,
    depositRequired: input.deposit_required || 0,
    amountPaid: input.amount_paid || 0,
  }, supabase);
  const today = dateOnly();
  const { error: bookingReviewError } = await supabase
    .from("bookings")
    .update({
      pricing_review_required: invoiceResult.pricingReviewRequired,
      pricing_review_reason: invoiceResult.pricingReviewReason,
    })
    .eq("id", booking.id);
  if (bookingReviewError) throw bookingReviewError;

  const invoice = await persistInvoiceHeader(supabase, existing?.id, {
    booking_id: booking.id,
    customer_id: customerId,
    invoice_number: existing?.invoice_number ?? await nextInvoiceNumber(supabase),
    issue_date: existing?.issue_date ?? today,
    due_date: today,
    subtotal: amounts.subtotal,
    tax_amount: 0,
    discount_amount: amounts.discountAmount,
    discount_percentage: amounts.discountPercentage,
    total_amount: amounts.total,
    amount_paid: pricing.amount_paid,
    balance_due: Math.max(0, amounts.total - Number(pricing.amount_paid ?? 0)),
    status: "draft",
    notes: input.notes?.trim() || null,
    source_requirements_version: booking.requirements_version ?? null,
    is_active: true,
  });

  await upsertInvoiceItems(invoice.id, invoiceResult.items, supabase);

  return {
    id: invoice.id,
    invoice_number: invoice.invoice_number,
    issue_date: invoice.issue_date,
    status: "draft",
    total_amount: amounts.total,
    customers: { full_name: booking.customer_name ?? "عميل الاستوديو", whatsapp_number: booking.customer_phone ?? "" },
    bookings: { booking_number: booking.booking_number, space_name: booking.space_name, service_name: booking.service_name, id: booking.id, space_type: booking.space_type ?? null, service_type: booking.service_type ?? null },
  };
}

export async function updateInvoiceStatus(id: string, newStatus: string, reason?: string) {
  if (!INVOICE_STATUSES.includes(newStatus as InvoiceStatus) || newStatus === "draft" || newStatus === "voided") {
    throw new Error("Unsupported invoice status.");
  }
  const supabase = await client();
  const { data, error } = await supabase.rpc("update_invoice_status", {
    p_invoice_id: id,
    p_new_status: newStatus,
    p_reason: reason?.trim() || null,
  });
  if (error) throw error;
  return data;
}

export async function upsertInvoiceItems(
  invoiceId: string,
  items: InvoiceItemInput[],
  existingClient?: SupabaseClient
): Promise<void> {
  if (items.length === 0) throw new Error("An invoice must contain at least one item.");
  const supabase = existingClient ?? await client();
  const { error: deleteError } = await supabase.from("invoice_items").delete().eq("invoice_id", invoiceId);
  if (deleteError) throw deleteError;

  const { error } = await supabase.from("invoice_items").insert(items.map((invoiceItem, index) => ({
    invoice_id: invoiceId,
    item_key: invoiceItem.item_key ?? null,
    price_config_id: invoiceItem.price_config_id ?? null,
    item_name: invoiceItem.item_name,
    item_description: invoiceItem.item_description ?? null,
    quantity: invoiceItem.quantity,
    unit: invoiceItem.unit ?? null,
    unit_price: invoiceItem.unit_price,
    total_price: invoiceItem.total_price,
    sort_order: invoiceItem.sort_order ?? index,
  })));
  if (error) throw error;
}

