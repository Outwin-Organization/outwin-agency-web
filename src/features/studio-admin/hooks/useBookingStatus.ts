"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { InvoicePaymentStatusKey } from "@/lib/studio-admin/payment-status";
import { changeStudioBookingStatusAction } from "@/features/studio-admin/actions/studio-mutations.actions";
import type { BookingWorkflowStatusKey } from "@/lib/studio-admin/booking-workflow";

export interface BookingStatusDetail {
  id: string;
  status: BookingWorkflowStatusKey;
  paymentStatus: Exclude<InvoicePaymentStatusKey, "draft">;
  cancellationReason: string | null;
}

type BookingStatusRow = {
  id: string;
  payment_status_id: string | null;
  cancellation_reason: string | null;
  booking_statuses: { status_key: string } | { status_key: string }[] | null;
};

async function paymentStatusKey(paymentStatusId: string | null, supabase: ReturnType<typeof createClient>) {
  if (!paymentStatusId) return "unpaid";

  const { data, error } = await supabase
    .from("payment_statuses")
    .select("status_key")
    .eq("id", paymentStatusId)
    .maybeSingle();

  if (error) throw error;
  return (data?.status_key as BookingStatusDetail["paymentStatus"]) ?? "unpaid";
}

async function bookingStatusDetail(bookingId: string, supabase: ReturnType<typeof createClient>) {
  const { data, error } = await supabase
    .from("bookings")
    .select("id, payment_status_id, cancellation_reason, booking_statuses(status_key)")
    .eq("id", bookingId)
    .single();

  if (error) throw error;

  const row = data as unknown as BookingStatusRow;
  const bookingStatus = Array.isArray(row.booking_statuses) ? row.booking_statuses[0] : row.booking_statuses;
  const status = (bookingStatus?.status_key as BookingWorkflowStatusKey) ?? "pending";

  return {
    id: row.id,
    status,
    paymentStatus: await paymentStatusKey(row.payment_status_id, supabase),
    cancellationReason: row.cancellation_reason,
  };
}

export function useBookingStatus(bookingId: string | null) {
  const supabase = createClient();
  const queryClient = useQueryClient();

  const query = useQuery({
    queryKey: ["studio-admin", "booking-status", bookingId],
    enabled: Boolean(bookingId),
    queryFn: async (): Promise<BookingStatusDetail> => {
      if (!bookingId) throw new Error("لم يتم تحديد حجز.");
      return bookingStatusDetail(bookingId, supabase);
    },
  });

  const mutation = useMutation({
    mutationFn: async (input: {
      status: BookingWorkflowStatusKey;
      reason?: string;
    }) => {
      if (!bookingId) throw new Error("لم يتم تحديد حجز.");

      await changeStudioBookingStatusAction({ bookingId, ...input });
    },
    onSuccess: () => {
      toast.success("تم تحديث سير عمل الحجز.");
      [
        ["studio-admin", "booking-status", bookingId],
        ["studio-admin", "booking-detail", bookingId],
        ["studio-admin", "bookings"],
        ["studio-admin", "calendar-data"],
        ["studio-admin", "invoices"],
        ["studio-admin", "invoice"],
        ["studio-admin", "booking-search"],
        ["studio-admin", "revenue-report"],
      ].forEach((queryKey) => queryClient.invalidateQueries({ queryKey }));
    },
    onError: (error: Error) => {
      console.error("UPDATE BOOKING STATUS ERROR:", error);
      toast.error(error.message || "تعذر تحديث سير عمل الحجز.");
    },
  });

  return {
    detail: query.data,
    isLoading: query.isLoading || mutation.isPending,
    updateStatus: mutation.mutate,
  };
}
