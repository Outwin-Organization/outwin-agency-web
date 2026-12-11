import { z } from "zod";

const BookingOwnedPricingInputsSchema = z.object({
  base_price: z.coerce.number().min(0, "Price must be zero or greater"),
  discount_amount: z.coerce.number().min(0, "Discount must be zero or greater").default(0),
  total_amount: z.coerce.number().min(0, "Total must be zero or greater"),
  deposit_required: z.coerce.number().min(0, "Deposit must be zero or greater"),
  amount_paid: z.coerce.number().min(0, "Amount paid must be zero or greater").default(0),
  balance_due: z.coerce.number().min(0, "Balance due must be zero or greater"),
  discount: z.coerce.number().min(0).max(100).optional(),
  amount: z.coerce.number().min(0).optional(),
});

export const OpenBookingInvoiceInputsSchema = z
  .object({
    booking_id: z.string().uuid("Please choose a booking"),
    notes: z.string().optional(),
  })
  .merge(BookingOwnedPricingInputsSchema);

export type OpenBookingInvoiceInputType = z.infer<typeof OpenBookingInvoiceInputsSchema>;

export const UpdateInvoiceInputsSchema = z
  .object({
    invoice_id: z.string().uuid(),
    booking_id: z.string().uuid("Please choose a booking"),
    due_date: z.string().min(1, "Please choose a due date").optional(),
    notes: z.string().optional(),
    reason: z.string().min(1, "Please provide a reason for the update").optional(),
  })
  .merge(BookingOwnedPricingInputsSchema);

export type UpdateInvoiceInputType = z.infer<typeof UpdateInvoiceInputsSchema>;
