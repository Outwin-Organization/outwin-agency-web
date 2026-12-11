"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { recordStudioMessageAction } from "@/features/studio-admin/actions/studio-mutations.actions";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";
import {
  buildRequestMoreInfoMessage,
  type RequestMoreInfoMessageInput,
} from "@/lib/studio-admin/request-more-info-message";

interface RequestMoreInfoInput extends RequestMoreInfoMessageInput {
  bookingId: string;
  customerWhatsApp: string;
}

/**
 * UC-10: mirrors useSendBookingConfirmation's manual wa.me pattern -- build a
 * deep link with a pre-filled message, open it for the manager to send
 * manually, and log the attempt to whatsapp_logs. Manual action only, no
 * automation -- nothing triggers this except the studio manager's click.
 */
export function useRequestMoreInfo() {
  const queryClient = useQueryClient();

  const mutation = useMutation({
    mutationFn: async (input: RequestMoreInfoInput) => {
      const message = buildRequestMoreInfoMessage(input);
      const link = buildWaMeLink(input.customerWhatsApp, message);

      await recordStudioMessageAction({
        message_type: "request_more_info",
        recipient_number: input.customerWhatsApp,
        message_body: message,
        booking_id: input.bookingId,
        status: "sent",
        sent_at: new Date().toISOString(),
      });

      window.open(link, "_blank", "noopener,noreferrer");
    },
    onSuccess: (_data, variables) => {
      toast.success("تم إرسال طلب المعلومات الإضافية عبر واتساب");
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "booking-detail", variables.bookingId] });
    },
    onError: () => {
      toast.error("تعذر إرسال طلب المعلومات الآن. برجاء المحاولة مرة أخرى.");
    },
  });

  return { requestMoreInfo: mutation.mutate, isRequesting: mutation.isPending };
}
