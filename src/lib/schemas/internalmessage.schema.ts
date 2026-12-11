import { z } from "zod";
import { requiredStringValidator } from "./validators";

export const InternalMessageSchema = z.object({
    id: z.string().uuid(),
    booking_id: z.string().uuid(),
    sender_id: z.string().uuid(),
    recipient_id: z.string().uuid(),
    message: requiredStringValidator(),
    message_type: requiredStringValidator(),
    is_read: z.boolean(),
});

export type InternalMessage = z.infer<typeof InternalMessageSchema>;
