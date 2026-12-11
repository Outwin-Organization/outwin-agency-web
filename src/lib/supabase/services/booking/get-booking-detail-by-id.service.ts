import { hydrateBookingCatalogRow } from "@/lib/supabase/services/booking/booking-catalog.service";
﻿import type { SupabaseClient } from "@supabase/supabase-js";
import type { Booking } from "@/lib/schemas/booking.schema";

export interface BookingDetailDisplayMetadata {
  customerLabel: string;
  spaceLabel: string;
  serviceLabel: string;
  setupLabel: string;
  statusKey: string;
  paymentStatusKey: string;
  bookingInvoiceId: string | null;
  bookingInvoiceNumber: string | null;
}

export type ExpandedBookingDetail = Booking & {
  displayMetadata: BookingDetailDisplayMetadata;
  booking_invoice: {
    id: string;
    invoice_number: string;
  } | null;
};

type BookingDetailRow = Booking & {
  customers?: { full_name?: string | null; whatsapp_number?: string | null; email?: string | null } | null;
  booking_statuses?: { status_key?: string | null } | null;
};

type InvoiceSummary = {
  id: string;
  invoice_number: string;
};

async function paymentStatusKeyForBooking(row: BookingDetailRow, supabase: SupabaseClient) {
  if (!row.payment_status_id) return "unpaid";

  const { data, error } = await supabase
    .from("payment_statuses")
    .select("status_key")
    .eq("id", row.payment_status_id)
    .maybeSingle();

  if (error) throw error;
  return data?.status_key ?? "unpaid";
}

async function bookingInvoiceForBooking(bookingId: string, supabase: SupabaseClient): Promise<InvoiceSummary | null> {
  const { data: invoices, error } = await supabase
    .from("invoices")
    .select("id, invoice_number, created_at")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) throw error;
  return invoices?.[0] ? { id: invoices[0].id, invoice_number: invoices[0].invoice_number } : null;
}

function displayMetadataForRow(
  row: BookingDetailRow,
  paymentStatusKey: string,
  bookingInvoice: InvoiceSummary | null
): BookingDetailDisplayMetadata {
  return {
    customerLabel: row.customer_name || row.customers?.full_name || row.customer_id,
    spaceLabel: row.space_name ?? row.space_type,
    serviceLabel: row.service_name ?? row.service_type,
    setupLabel: row.setup_name ?? row.setup_type,
    statusKey: row.booking_statuses?.status_key ?? "pending",
    paymentStatusKey,
    bookingInvoiceId: bookingInvoice?.id ?? null,
    bookingInvoiceNumber: bookingInvoice?.invoice_number ?? null,
  };
}

export default async function getBookingDetailById(
  id: string,
  supabase: SupabaseClient
): Promise<ExpandedBookingDetail> {
  const { data, error } = await supabase
    .from("bookings")
    .select(`
      *,
      customers(full_name, whatsapp_number, email),
      booking_statuses(status_key)
    `)
    .eq("id", id)
    .single();

  if (error) throw error;

  const row = await hydrateBookingCatalogRow(supabase, data as BookingDetailRow);
  const [paymentStatusKey, bookingInvoice] = await Promise.all([
    paymentStatusKeyForBooking(row, supabase),
    bookingInvoiceForBooking(id, supabase),
  ]);

  return {
    ...row,
    displayMetadata: displayMetadataForRow(row, paymentStatusKey, bookingInvoice),
    booking_invoice: bookingInvoice,
  };
}
