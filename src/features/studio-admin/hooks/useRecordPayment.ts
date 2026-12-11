"use client";

import { toast } from "sonner";
import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { createClient } from "@/lib/supabase/client";
import type { RecordPaymentInputType } from "@/lib/schemas/inputs/record-payment-inputs.schema";

import { recordStudioPaymentAction } from "@/features/studio-admin/actions/studio-mutations.actions";

export interface PaymentMethodOption {
  id: string;
  label: string;
}

export function usePaymentMethods() {
  const supabase = createClient();
  const query = useQuery({
    queryKey: ["studio-admin", "payment-methods"],
    queryFn: async (): Promise<PaymentMethodOption[]> => {
      const { data, error } = await supabase.from("payment_methods").select("id, method_name_ar").eq("is_active", true);
      if (error) throw error;
      return (data ?? []).map((method: { id: string; method_name_ar: string }) => ({ id: method.id, label: method.method_name_ar }));
    },
  });
  return { paymentMethods: query.data ?? [], isLoading: query.isLoading };
}


export function useRecordPayment(invoiceId: string) {
  const queryClient = useQueryClient();
  const mutation = useMutation({
    mutationFn: (input: RecordPaymentInputType) => recordStudioPaymentAction(input),
    onSuccess: (result) => {
      toast.success("تم تسجيل الدفعة بنجاح");
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoice", invoiceId] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoices"] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail", result.bookingId] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-status", result.bookingId] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "bookings"] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "calendar-data"] });
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "revenue-report"] });
    },
    onError: (error: Error) => {
      console.error("RECORD PAYMENT ERROR:", error);
      toast.error("تعذر تسجيل الدفعة الآن.");
    },
  });

  return { recordPayment: mutation.mutate, isRecording: mutation.isPending };
}
