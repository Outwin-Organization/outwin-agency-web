import { z } from "zod";
import { requiredNumberValidator, requiredStringValidator, optional } from "../validators";

export const PaymentSchema = z.object({
    id: z.string().uuid(),
    invoice_id: z.string().uuid(),
    booking_id: z.string().uuid(),
    amount: requiredNumberValidator(),
    payment_method_id: z.string().uuid(),
    reference_number: optional(requiredStringValidator()),
    payment_date: z.string().datetime(),
    recorded_by: z.string().uuid(),
});
export type Payment = z.infer<typeof PaymentSchema>;
