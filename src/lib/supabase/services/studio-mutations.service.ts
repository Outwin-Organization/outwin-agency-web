import 'server-only';

import type { SupabaseClient } from '@supabase/supabase-js';
import type { BlockSlotInputType } from '@/lib/schemas/inputs/block-slot-inputs.schema';
import createBlockedSlot from '@/lib/supabase/services/booking/create-blocked-slot.service';
import unblockSlot from '@/lib/supabase/services/booking/unblock-slot.service';
import updateBooking from '@/lib/supabase/services/booking/update-booking.service';
import getBookingStatusId from '@/lib/supabase/services/booking/get-booking-status-id.service';
import getPaymentStatusId from '@/lib/supabase/services/booking/get-payment-status-id.service';
import {
  assertBookingWorkflowTransition,
  assertCancellationReason,
  getPaymentStatusForBookingTransition,
  type BookingWorkflowStatusKey,
} from '@/lib/studio-admin/booking-workflow';
import type { InvoicePaymentStatusKey } from '@/lib/studio-admin/payment-status';

type StudioClient = SupabaseClient;

export async function deleteStudioBooking(client: StudioClient, id: string) {
  const { data, error } = await client.from('bookings').delete().eq('id', id).select('id').maybeSingle();
  if (error) throw error;
  if (!data) throw new Error('لم يتم العثور على الحجز أو ليست لديك صلاحية حذفه.');
}

export async function blockStudioSlot(client: StudioClient, input: BlockSlotInputType) {
  return createBlockedSlot(input, client);
}

export async function unblockStudioSlot(client: StudioClient, id: string) {
  return unblockSlot(id, client);
}

export async function changeStudioBookingStatus(
  client: StudioClient,
  input: { bookingId: string; status: BookingWorkflowStatusKey; reason?: string },
) {
  assertCancellationReason(input.status, input.reason);
  const { data: booking, error } = await client.from('bookings')
    .select('payment_status_id, booking_statuses(status_key)').eq('id', input.bookingId).single();
  if (error) throw error;
  const bookingStatus = Array.isArray(booking.booking_statuses)
    ? booking.booking_statuses[0] : booking.booking_statuses;
  assertBookingWorkflowTransition(bookingStatus?.status_key as BookingWorkflowStatusKey, input.status);
  const { data: payment, error: paymentError } = await client.from('payment_statuses')
    .select('status_key').eq('id', booking.payment_status_id).maybeSingle();
  if (paymentError) throw paymentError;
  const derivedStatus = getPaymentStatusForBookingTransition(
    input.status, (payment?.status_key ?? 'unpaid') as Exclude<InvoicePaymentStatusKey, 'draft'>,
  );
  const [statusId, paymentStatusId] = await Promise.all([
    getBookingStatusId(input.status, client), getPaymentStatusId(derivedStatus, client),
  ]);
  await updateBooking(input.bookingId, {
    status_id: statusId,
    payment_status_id: paymentStatusId,
    cancellation_reason: input.status === 'cancelled' ? input.reason ?? null : null,
  }, client);
}

export async function recordStudioMessage(client: StudioClient, input: {
  message_type: string;
  recipient_number: string;
  message_body: string;
  invoice_id?: string;
  booking_id?: string;
}) {
  const sentAt = new Date().toISOString();
  const { error } = await client.from('whatsapp_logs').insert({
    ...input, status: 'sent', sent_at: sentAt,
  });
  if (error) throw error;
  if (input.message_type === 'invoice_send' && input.invoice_id) {
    const { data, error: invoiceError } = await client.from('invoices')
      .update({ sent_at: sentAt }).eq('id', input.invoice_id).select('id').maybeSingle();
    if (invoiceError) throw invoiceError;
    if (!data) throw new Error('تعذر تحديث إرسال الفاتورة.');
  }
}
