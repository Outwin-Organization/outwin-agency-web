import { z } from "zod";

export const RecordPaymentInputsSchema = z.object({
  invoice_id: z.string().uuid(),
  booking_id: z.string().uuid(),
  amount: z.coerce.number().positive("Payment amount must be greater than zero"),
  amount_paid: z.coerce.number().min(0, "Amount paid must be zero or greater").optional(),
  balance_due: z.coerce.number().min(0, "Balance due must be zero or greater").optional(),
  payment_method_id: z.string().uuid("Please choose a payment method"),
  reference_number: z.string().optional(),
  payment_date: z.string().min(1, "Please choose a payment date"),
});

export type RecordPaymentInputType = z.infer<typeof RecordPaymentInputsSchema>;