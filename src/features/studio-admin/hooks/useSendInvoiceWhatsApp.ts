"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import { useLocale } from "next-intl";
import { recordStudioMessageAction } from "@/features/studio-admin/actions/studio-mutations.actions";
import { buildWaMeLink } from "@/lib/studio-admin/whatsapp";

interface SendInvoiceWhatsAppInput {
  invoiceId: string;
  invoiceNumber: string;
  invoiceUrl?: string;
  paymentStatus: string;
  totalAmount: number;
  depositRequired: number;
  balanceDue: number;
  customerName: string;
  customerWhatsApp: string;
  isResend?: boolean;
}

function isValidWhatsAppPhone(customerWhatsApp: string): boolean {
  return /^\+?\d{10,15}$/.test(customerWhatsApp.trim());
}

export function useSendInvoiceWhatsApp() {
  const queryClient = useQueryClient();
  const locale = useLocale();

  const mutation = useMutation({
    mutationFn: async (input: SendInvoiceWhatsAppInput) => {
      if (!isValidWhatsAppPhone(input.customerWhatsApp)) {
        throw new Error("رقم واتساب العميل غير صحيح.");
      }

      const previewUrl =
        input.invoiceUrl ||
        (typeof window !== "undefined"
          ? `${window.location.origin}/${locale}/invoices/${input.invoiceId}/preview`
          : `/${locale}/invoices/${input.invoiceId}/preview`);

      const message = `مرحباً ${input.customerName}،
رابط الفاتورة: ${previewUrl}
رقم الفاتورة: ${input.invoiceNumber}
حالة الدفع الحالية: ${input.paymentStatus}
الإجمالي: ${input.totalAmount.toFixed(0)} جنيه
العربون المطلوب: ${input.depositRequired.toFixed(0)} جنيه
المتبقي: ${input.balanceDue.toFixed(0)} جنيه`

      const link = buildWaMeLink(input.customerWhatsApp, message);

      await recordStudioMessageAction({
        message_type: input.isResend ? "invoice_resend" : "invoice_send",
        recipient_number: input.customerWhatsApp,
        message_body: message,
        invoice_id: input.invoiceId,
        status: "sent",
        sent_at: new Date().toISOString(),
      });


      window.open(link, "_blank", "noopener,noreferrer");
    },
    onSuccess: (_data, variables) => {
      toast.success(variables.isResend ? "تمت إعادة إرسال الفاتورة عبر واتساب" : "تم إرسال الفاتورة عبر واتساب");
      queryClient.invalidateQueries({ queryKey: ["studio-admin", "invoice", variables.invoiceId] });
    },
    onError: (error: Error) => {
      console.error("SEND INVOICE WHATSAPP ERROR:", error);
      toast.error("تعذر إرسال الفاتورة عبر واتساب الآن.");
    },
  });

  return { sendInvoice: mutation.mutate, isSending: mutation.isPending };
}
