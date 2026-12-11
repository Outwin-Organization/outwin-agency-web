import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { Json } from '@/lib/supabase/database.types';
import type { UpdateInvoiceInputType } from '@/lib/schemas/inputs/open-booking-invoice-inputs.schema';
import updateBookingPricing from '@/lib/supabase/services/booking/update-booking-pricing.service';

type StudioClient = SupabaseClient;

export async function editStudioInvoice(client: StudioClient, input: UpdateInvoiceInputType) {
  const { data: invoice, error: loadError } = await client.from('invoices')
    .select('booking_id').eq('id', input.invoice_id).single();
  if (loadError) throw loadError;
  if (invoice.booking_id !== input.booking_id) throw new Error('الحجز لا يطابق الفاتورة.');
  await updateBookingPricing({
    bookingId: input.booking_id,
    basePrice: input.base_price,
    discountAmount: input.discount_amount,
    depositRequired: input.deposit_required,
    amountPaid: input.amount_paid,
  }, client);
  const { data, error } = await client.from('invoices').update({
    subtotal: input.base_price,
    discount_amount: input.discount_amount,
    total_amount: input.total_amount,
    amount_paid: input.amount_paid,
    balance_due: input.balance_due,
    due_date: input.due_date ?? null,
    updated_at: new Date().toISOString(),
  }).eq('id', input.invoice_id).select('id').maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('تعذر تعديل الفاتورة.');
}

export async function saveStudioInvoiceDraft(
  client: StudioClient, id: string, input: { items: Json; discountPercentage: number; notes: string },
) {
  const { error } = await client.rpc('save_draft_invoice', {
    p_invoice_id: id, p_items: input.items,
    p_discount_percentage: input.discountPercentage, p_notes: input.notes,
  });
  if (error) throw error;
}

export async function issueStudioInvoice(client: StudioClient, id: string) {
  const { error } = await client.rpc('issue_invoice', { p_invoice_id: id });
  if (error) throw error;
}

export async function reissueStudioInvoice(client: StudioClient, id: string, reason: string) {
  const { data, error } = await client.rpc('void_and_reissue_invoice', {
    p_invoice_id: id, p_reason: reason || null,
  });
  if (error) throw error;
  if (!data) throw new Error('تعذر إعادة إصدار الفاتورة.');
  return String(data);
}
