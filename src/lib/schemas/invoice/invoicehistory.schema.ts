import { z } from "zod";
import { requiredStringValidator, optional } from "../validators";

export const InvoiceHistorySchema = z.object({
    id: z.string().uuid(),
    invoice_id: z.string().uuid(),
    action_type: requiredStringValidator(),
    action_by: z.string().uuid(),
    old_values: z.record(z.string(), z.any()).nullable(),
    new_values: z.record(z.string(), z.any()).nullable(),
    reason: optional(requiredStringValidator()),
});
export type InvoiceHistory = z.infer<typeof InvoiceHistorySchema>;
