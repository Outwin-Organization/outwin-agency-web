import type { SupabaseClient } from "@supabase/supabase-js";
import type { BookingWorkflowStatusKey } from "@/lib/studio-admin/booking-workflow";
import {
  assertBookingWorkflowTransition,
  assertCancellationReason,
  getPaymentStatusForBookingTransition,
} from "@/lib/studio-admin/booking-workflow";
import getBookingStatusId from "./get-booking-status-id.service";
import getPaymentStatusId from "./get-payment-status-id.service";

interface UpdateBookingWorkflowInput {
  bookingId: string;
  status: BookingWorkflowStatusKey;
  cancellationReason?: string | null;
}

async function currentPaymentStatusKey(bookingId: string, supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("bookings")
    .select("payment_statuses(status_key)")
    .eq("id", bookingId)
    .maybeSingle();

  if (error) throw error;
  const paymentStatus = Array.isArray(data?.payment_statuses) ? data?.payment_statuses[0] : data?.payment_statuses;
  return paymentStatus?.status_key ?? "unpaid";
}

async function currentBookingStatusKey(bookingId: string, supabase: SupabaseClient) {
  const { data, error } = await supabase
    .from("bookings")
    .select("booking_statuses(status_key)")
    .eq("id", bookingId)
    .maybeSingle();

  if (error) throw error;
  const bookingStatus = Array.isArray(data?.booking_statuses) ? data?.booking_statuses[0] : data?.booking_statuses;
  return (bookingStatus?.status_key ?? "pending") as BookingWorkflowStatusKey;
}

export default async function updateBookingWorkflow(
  input: UpdateBookingWorkflowInput,
  supabase: SupabaseClient
): Promise<void> {
  assertCancellationReason(input.status, input.cancellationReason);
  assertBookingWorkflowTransition(await currentBookingStatusKey(input.bookingId, supabase), input.status);

  const [statusId, paymentStatusId] = await Promise.all([
    getBookingStatusId(input.status, supabase),
    getPaymentStatusId(getPaymentStatusForBookingTransition(input.status, await currentPaymentStatusKey(input.bookingId, supabase)), supabase),
  ]);

  const { data, error } = await supabase
    .from("bookings")
    .update({
      status_id: statusId,
      payment_status_id: paymentStatusId,
      cancellation_reason: input.status === "cancelled" ? input.cancellationReason?.trim() : null,
    })
    .eq("id", input.bookingId)
    .select("id")
    .maybeSingle();

  if (error) throw error;
  if (!data) throw new Error("Unable to update this booking.");
}
