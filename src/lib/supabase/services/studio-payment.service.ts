import 'server-only';
import type { SupabaseClient } from '@supabase/supabase-js';
import type { RecordPaymentInputType } from '@/lib/schemas/inputs/record-payment-inputs.schema';
import { computeInvoiceStatus } from '@/lib/studio-admin/payment-status';
import getBookingStatusId from '@/lib/supabase/services/booking/get-booking-status-id.service';
import getPaymentStatusId from '@/lib/supabase/services/booking/get-payment-status-id.service';
import updateBooking from '@/lib/supabase/services/booking/update-booking.service';

const STATUSES_UPDATED_BY_PAYMENT = new Set(['pending', 'under_review', 'confirmed']);
const TERMINAL_STATUSES = new Set(['cancelled', 'expired']);

export async function recordStudioPayment(supabase: SupabaseClient, input: RecordPaymentInputType, recordedBy: string) {
  const { data: invoice, error } = await supabase.from('invoices').select('booking_id').eq('id', input.invoice_id).single();
  if (error) throw error;
  if (invoice.booking_id !== input.booking_id) throw new Error('الحجز لا يطابق الفاتورة.');
  const { data: booking, error: bookingError } = await supabase
    .from("bookings")
    .select("id, total_amount, amount_paid, balance_due")
    .eq("id", input.booking_id)
    .single();
  if (bookingError) throw bookingError;

  const { error: paymentError } = await supabase.from("payments").insert({
    invoice_id: input.invoice_id,
    booking_id: input.booking_id,
    amount: input.amount,
    payment_method_id: input.payment_method_id,
    reference_number: input.reference_number || null,
    payment_date: input.payment_date,
    recorded_by: recordedBy,
  });
  if (paymentError) throw paymentError;

  const totalAmount = Number(booking.total_amount ?? 0);
  const newAmountPaid = Number(booking.amount_paid ?? 0) + input.amount;
  const newBalanceDue = Math.max(0, totalAmount - newAmountPaid);
  const newStatus = computeInvoiceStatus(totalAmount, newAmountPaid);

  const { data: updatedTotals, error: bookingTotalsError } = await supabase
    .from("bookings")
    .update({ amount_paid: newAmountPaid, balance_due: newBalanceDue })
    .eq("id", input.booking_id)
    .select('id')
    .maybeSingle();
  if (bookingTotalsError) throw bookingTotalsError;
  if (!updatedTotals) throw new Error('تعذر تحديث إجمالي الحجز.');

  const { error: invoicePaymentError } = await supabase.rpc("apply_invoice_payment", {
    p_invoice_id: input.invoice_id,
    p_amount_paid: newAmountPaid,
  });
  if (invoicePaymentError) throw invoicePaymentError;

  const { data: bookingData, error: loadError } = await supabase
    .from("bookings")
    .select("status_id, cancellation_reason, booking_statuses(status_key)")
    .eq("id", input.booking_id)
    .single();
  if (loadError) throw loadError;

  const currentBookingStatus = (bookingData as unknown as { booking_statuses: { status_key: string } | null }).booking_statuses?.status_key ?? "pending";
  const paymentStatusId = await getPaymentStatusId(newStatus, supabase);

  let statusId = (bookingData as unknown as { status_id: string }).status_id;
  let cancellationReason = (bookingData as unknown as { cancellation_reason: string | null }).cancellation_reason;

  if (!TERMINAL_STATUSES.has(currentBookingStatus) && STATUSES_UPDATED_BY_PAYMENT.has(currentBookingStatus)) {
    const nextBookingStatus = newStatus === "paid" ? "completed" : "confirmed";
    statusId = await getBookingStatusId(nextBookingStatus, supabase);
    cancellationReason = null;
  }

  await updateBooking(input.booking_id, {
    status_id: statusId,
    payment_status_id: paymentStatusId,
    cancellation_reason: cancellationReason,
  }, supabase);

  return { newStatus, bookingId: input.booking_id };
}
