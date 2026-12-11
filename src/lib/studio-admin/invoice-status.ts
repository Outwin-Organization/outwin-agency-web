export const INVOICE_STATUSES = [
  "draft",
  "sent",
  "awaiting_approval",
  "awaiting_payment",
  "partial",
  "paid",
  "cancelled",
  "voided",
] as const;

export type InvoiceStatus = (typeof INVOICE_STATUSES)[number];
