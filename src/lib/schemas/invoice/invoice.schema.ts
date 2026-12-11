import { z } from "zod";
import { requiredStringValidator, requiredNumberValidator, optional, requiredUrlValidator } from "../validators";

export const InvoiceStatusSchema = z.enum([
    "draft", "sent", "awaiting_approval", "awaiting_payment",
    "partial", "paid", "cancelled", "voided",
]);

export const InvoiceSchema = z.object({
    id: z.string().uuid(),
    booking_id: z.string().uuid(),
    customer_id: z.string().uuid().nullable().optional(),
    invoice_number: requiredStringValidator(),
    issue_date: requiredStringValidator(),
    due_date: requiredStringValidator().nullable(),
    subtotal: requiredNumberValidator(),
    tax_amount: requiredNumberValidator(),
    discount_amount: requiredNumberValidator(),
    discount_percentage: requiredNumberValidator(),
    total_amount: requiredNumberValidator(),
    amount_paid: requiredNumberValidator(),
    balance_due: requiredNumberValidator(),
    status: InvoiceStatusSchema,
    pdf_url: optional(requiredUrlValidator()),
    version: requiredNumberValidator(),
    sent_at: z.string().datetime().nullable(),
    notes: z.string().nullable(),
    original_invoice_id: z.string().uuid().nullable(),
    is_active: z.boolean(),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
});

export type Invoice = z.infer<typeof InvoiceSchema>;
