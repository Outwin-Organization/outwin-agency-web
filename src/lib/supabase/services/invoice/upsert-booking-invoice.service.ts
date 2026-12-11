import type { SupabaseClient } from "@supabase/supabase-js";

interface UpsertBookingInvoiceInput {
  bookingId: string;
  customerId: string;
  dueDate?: string | null;
}

interface BookingInvoiceSummary {
  id: string;
  invoice_number: string;
}

const UNIQUE_VIOLATION_CODE = "23505";

function invoiceDate(): string {
  return new Date().toISOString().slice(0, 10);
}

async function createInvoiceNumber(supabase: SupabaseClient): Promise<string> {
  const { data: invoiceNumbers, error: listError } = await supabase
    .from("invoices")
    .select("invoice_number");

  if (listError) throw listError;

  const highestInvoiceNumber = (invoiceNumbers ?? []).reduce((highest, invoice) => {
    const match = String(invoice.invoice_number).match(/^INV-(\d{4,})$/);
    return match ? Math.max(highest, Number(match[1])) : highest;
  }, 0);

  if (highestInvoiceNumber > 0) {
    return `INV-${String(highestInvoiceNumber + 1).padStart(4, "0")}`;
  }

  const { count, error } = await supabase
    .from("invoices")
    .select("id", { count: "exact", head: true });

  if (error) throw error;
  return `INV-${String((count ?? 0) + 1).padStart(4, "0")}`;
}

async function invoiceForBooking(
  bookingId: string,
  supabase: SupabaseClient
): Promise<BookingInvoiceSummary | null> {
  const { data: invoices, error } = await supabase
    .from("invoices")
    .select("id, invoice_number, created_at")
    .eq("booking_id", bookingId)
    .order("created_at", { ascending: false })
    .limit(1);

  if (error) throw error;
  return invoices?.[0] ? { id: invoices[0].id, invoice_number: invoices[0].invoice_number } : null;
}

async function updateBookingInvoice(
  invoiceId: string,
  input: UpsertBookingInvoiceInput,
  supabase: SupabaseClient
) {
  const { data: invoice, error } = await supabase
    .from("invoices")
    .update({
      customer_id: input.customerId,
      due_date: input.dueDate ?? invoiceDate(),
      updated_at: new Date().toISOString(),
    })
    .eq("id", invoiceId)
    .select("*")
    .single();

  if (error) throw error;
  return invoice;
}

async function createBookingInvoice(input: UpsertBookingInvoiceInput, supabase: SupabaseClient) {
  const today = invoiceDate();
  const { data: invoice, error } = await supabase
    .from("invoices")
    .insert({
      booking_id: input.bookingId,
      customer_id: input.customerId,
      invoice_number: await createInvoiceNumber(supabase),
      issue_date: today,
      due_date: input.dueDate ?? today,
    })
    .select("*")
    .single();

  if (error) throw error;
  return invoice;
}

export default async function upsertBookingInvoice(
  input: UpsertBookingInvoiceInput,
  supabase: SupabaseClient
) {
  const bookingInvoice = await invoiceForBooking(input.bookingId, supabase);

  if (bookingInvoice) {
    return updateBookingInvoice(bookingInvoice.id, input, supabase);
  }

  try {
    return await createBookingInvoice(input, supabase);
  } catch (error) {
    if ((error as { code?: string })?.code !== UNIQUE_VIOLATION_CODE) {
      throw error;
    }

    const existingInvoice = await invoiceForBooking(input.bookingId, supabase);
    if (!existingInvoice) throw error;
    return updateBookingInvoice(existingInvoice.id, input, supabase);
  }
}
