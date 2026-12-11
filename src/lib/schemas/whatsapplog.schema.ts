import { z } from "zod";
import { requiredStringValidator, requiredPhoneNumber, requiredNumberValidator, optional } from "./validators";

export const WhatsappLogSchema = z.object({
    id: z.string().uuid(),
    message_type: requiredStringValidator(),
    recipient_number: requiredPhoneNumber(),
    message_body: requiredStringValidator(),
    booking_id: z.string().uuid().nullable(),
    invoice_id: z.string().uuid().nullable(),
    status: requiredStringValidator(),
    api_response: z.record(z.string(), z.any()).nullable(),
    retry_count: requiredNumberValidator(),
    sent_at: z.string().datetime().nullable(),
    delivered_at: z.string().datetime().nullable(),
    error_message: optional(requiredStringValidator()),
});
export type WhatsappLog = z.infer<typeof WhatsappLogSchema>;
