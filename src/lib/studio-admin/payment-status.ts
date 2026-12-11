export type InvoicePaymentStatusKey = "draft" | "sent" | "awaiting_approval" | "awaiting_payment" | "unpaid" | "partial" | "paid" | "cancelled" | "voided" | "refunded" | "standalone";

export interface PaymentStatusConfig {
  key: InvoicePaymentStatusKey;
  label: string;
  icon: string;
  classes: {
    text: string;
    bg: string;
    border: string;
  };
}

export const PAYMENT_STATUS_CONFIG: Record<InvoicePaymentStatusKey, PaymentStatusConfig> = {
  draft: {
    key: "draft",
    label: "مسودة",
    icon: "draft",
    classes: {
      text: "text-studio-on-surface-variant",
      bg: "bg-studio-surface-variant",
      border: "border-studio-outline-variant",
    },
  },
  sent: {
    key: "sent", label: "تم الإرسال", icon: "send",
    classes: { text: "text-blue-300", bg: "bg-blue-500/10", border: "border-blue-500/20" },
  },
  awaiting_approval: {
    key: "awaiting_approval", label: "بانتظار الموافقة", icon: "approval",
    classes: { text: "text-amber-300", bg: "bg-amber-500/10", border: "border-amber-500/20" },
  },
  awaiting_payment: {
    key: "awaiting_payment", label: "بانتظار الدفع", icon: "payments",
    classes: { text: "text-studio-secondary", bg: "bg-studio-secondary/10", border: "border-studio-secondary/20" },
  },
  unpaid: {
    key: "unpaid",
    label: "غير مدفوع",
    icon: "error",
    classes: {
      text: "text-studio-on-error",
      bg: "bg-studio-error",
      border: "border-studio-error",
    },
  },
  partial: {
    key: "partial",
    label: "مدفوع جزئياً",
    icon: "pending_actions",
    classes: {
      text: "text-studio-secondary",
      bg: "bg-studio-secondary/10",
      border: "border-studio-secondary/20",
    },
  },
  paid: {
    key: "paid",
    label: "مدفوع",
    icon: "check_circle",
    classes: {
      text: "text-studio-primary",
      bg: "bg-studio-primary/10",
      border: "border-studio-primary/20",
    },
  },
  cancelled: {
    key: "cancelled", label: "ملغاة", icon: "cancel",
    classes: { text: "text-red-300", bg: "bg-red-500/10", border: "border-red-500/20" },
  },
  voided: {
    key: "voided", label: "مبطلة ومستبدلة", icon: "block",
    classes: { text: "text-red-300", bg: "bg-red-500/10", border: "border-red-500/20" },
  },
  refunded: {
    key: "refunded",
    label: "مسترد",
    icon: "currency_exchange",
    classes: {
      text: "text-studio-on-surface-variant",
      bg: "bg-studio-surface-variant",
      border: "border-studio-outline-variant",
    },
  },
  standalone: {
    key: "standalone",
    label: "مستقل",
    icon: "timer_off",
    classes: {
      text: "text-studio-on-surface-variant",
      bg: "bg-studio-surface-variant",
      border: "border-studio-outline-variant",
    },
  },
};

export function getPaymentStatusConfig(status: string): PaymentStatusConfig {
  return PAYMENT_STATUS_CONFIG[status as InvoicePaymentStatusKey] ?? PAYMENT_STATUS_CONFIG.draft;
}

export function computeInvoiceStatus(totalAmount: number, amountPaid: number): InvoicePaymentStatusKey {
  if (amountPaid <= 0) return "unpaid";
  if (amountPaid >= totalAmount) return "paid";
  return "partial";
}
