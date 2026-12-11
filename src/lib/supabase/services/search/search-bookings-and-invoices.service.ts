import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingStatusKey } from "@/lib/studio-admin/booking-status";
import type { InvoicePaymentStatusKey } from "@/lib/studio-admin/payment-status";
import { invoiceCustomerName } from "@/lib/studio-admin/invoice-customer";
import { hydrateBookingCatalogRows } from "@/lib/supabase/services/booking/booking-catalog.service";

export interface SearchBookingItem {
  id: string;
  number: string;
  customerName: string;
  spaceName: string;
  date: string;
  status: BookingStatusKey;
}

export interface SearchInvoiceItem {
  id: string;
  number: string;
  customerName: string;
  amount: string;
  date: string;
  status: InvoicePaymentStatusKey;
}

export interface SearchResults {
  bookings: SearchBookingItem[];
  invoices: SearchInvoiceItem[];
}

type RawBookingRow = {
  id: string;
  booking_number: string | null;
  customer_name: string;
  space_type: string;
  space_type_id: string | null;
  space_name?: string | null;
  booking_date: string;
  booking_statuses: { status_key: string } | null;
};

type RawInvoiceRow = {
  id: string;
  invoice_number: string;
  total_amount: number;
  status: string;
  issue_date: string;
  customers: { full_name: string } | null;
  bookings: { customer_name: string | null } | null;
};

const SEARCH_LIMIT = 10;
const FALLBACK_BOOKING_STATUS: BookingStatusKey = "pending";
const FALLBACK_INVOICE_STATUS: InvoicePaymentStatusKey = "unpaid";

function buildBookingSearchQuery(supabase: SupabaseClient, searchPattern: string | null) {
  const base = supabase
    .from("bookings")
    .select(`
      id,
      booking_number,
      customer_name,
      space_type,
      space_type_id,
      booking_date,
      booking_statuses ( status_key )
    `)
    .eq("is_archived", false)
    .order("created_at", { ascending: false })
    .limit(SEARCH_LIMIT);

  if (!searchPattern) return base;

  return base.or(
    `booking_number.ilike.${searchPattern},customer_name.ilike.${searchPattern}`
  );
}

function buildInvoiceSearchQuery(supabase: SupabaseClient, searchPattern: string | null) {
  const base = supabase
    .from("invoices")
    .select(`
      id,
      invoice_number,
      total_amount,
      status,
      issue_date,
      customers ( full_name ),
      bookings ( customer_name )
    `)
    .order("created_at", { ascending: false })
    .limit(SEARCH_LIMIT);

  if (!searchPattern) return base;

  return base.or(`invoice_number.ilike.${searchPattern}`);
}

function normalizeBooking(row: RawBookingRow): SearchBookingItem {
  return {
    id: row.id,
    number: row.booking_number ?? `#BK-${row.id.slice(0, 8)}`,
    customerName: row.customer_name || "عميل غير مسمى",
    spaceName: row.space_name || "أستوديو",
    date: row.booking_date || "—",
    status: (row.booking_statuses?.status_key as BookingStatusKey) ?? FALLBACK_BOOKING_STATUS,
  };
}

function normalizeInvoice(row: RawInvoiceRow): SearchInvoiceItem {
  return {
    id: row.id,
    number: row.invoice_number,
    customerName: invoiceCustomerName(row.bookings?.customer_name, row.customers?.full_name, "عميل غير مسمى"),
    amount: `${(row.total_amount ?? 0).toLocaleString()} جنيه`,
    date: row.issue_date || "—",
    status: (row.status as InvoicePaymentStatusKey) ?? FALLBACK_INVOICE_STATUS,
  };
}

export async function searchBookingsAndInvoices(
  supabase: SupabaseClient,
  query: string
): Promise<SearchResults> {
  const term = query.trim();
  const searchPattern = term ? `%${term}%` : null;

  const [bookingsRes, invoicesRes] = await Promise.all([
    buildBookingSearchQuery(supabase, searchPattern),
    buildInvoiceSearchQuery(supabase, searchPattern),
  ]);

  // Surface Supabase errors so React Query can handle them upstream
  if (bookingsRes.error) throw bookingsRes.error;
  if (invoicesRes.error) throw invoicesRes.error;

  const bookings = await hydrateBookingCatalogRows(
    supabase,
    (bookingsRes.data ?? []) as unknown as RawBookingRow[]
  );

  return {
    bookings: bookings.map(normalizeBooking),
    invoices: ((invoicesRes.data ?? []) as unknown as RawInvoiceRow[]).map(normalizeInvoice),
  };
}
