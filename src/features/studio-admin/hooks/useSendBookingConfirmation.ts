"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { recordStudioMessageAction } from "@/features/studio-admin/actions/studio-mutations.actions";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";
import {
  buildBookingConfirmationMessage,
  type BookingConfirmationMessageInput,
} from "@/lib/studio-admin/booking-confirmation-message";

interface SendBookingConfirmationInput extends BookingConfirmationMessageInput {
  bookingId: string;
  customerWhatsApp: string;
}

/**
 * UC-06: mirrors useSendInvoiceWhatsApp's E-16/E-38 pattern -- build a wa.me
 * deep link with a pre-filled message, open it for the manager to send
 * manually, and log the attempt to whatsapp_logs. No WhatsApp Business API
 * integration -- same manual-send deep link approach, no automatic sending.
 */
export function useSendBookingConfirmation() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (input: SendBookingConfirmationInput) => {
      const message = buildBookingConfirmationMessage(input);
      const link = buildWaMeLink(input.customerWhatsApp, message);

      await recordStudioMessageAction({
        message_type: "booking_confirmation",
        recipient_number: input.customerWhatsApp,
        message_body: message,
        booking_id: input.bookingId,
        status: "sent",
        sent_at: new Date().toISOString(),
      });

      window.open(link, "_blank", "noopener,noreferrer");
    },
    onSuccess: (_data, variables) => {
      toast.success("تم إرسال تأكيد الحجز عبر واتساب");
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail", variables.bookingId] });
    },
    onError: () => {
      toast.error("تعذر إرسال تأكيد الحجز الآن. برجاء المحاولة مرة أخرى.");
    },
  });

  return { sendConfirmation: mutation.mutate, isSending: mutation.isPending };
}
