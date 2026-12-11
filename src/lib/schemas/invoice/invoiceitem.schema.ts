import { z } from "zod";
import { requiredStringValidator, requiredNumberValidator, optional } from "../validators";

export const InvoiceItemSchema = z.object({
    id: z.string().uuid(),
    invoice_id: z.string().uuid(),
    item_key: optional(requiredStringValidator()),
    item_name: requiredStringValidator(),
    item_description: optional(requiredStringValidator()),
    unit: optional(requiredStringValidator()),
    quantity: requiredNumberValidator(),
    unit_price: requiredNumberValidator(),
    total_price: requiredNumberValidator(),
    sort_order: requiredNumberValidator(),
    created_at: z.string().datetime(),
    updated_at: z.string().datetime(),
});
export type InvoiceItem = z.infer<typeof InvoiceItemSchema>;
