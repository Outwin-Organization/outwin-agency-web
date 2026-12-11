import { z } from "zod";
import { requiredStringValidator } from "./validators";

export const BookingStatusSchema = z.object({
    id: z.string().uuid(),
    status_key: requiredStringValidator(),
    status_name_ar: requiredStringValidator(),
    status_name_en: requiredStringValidator(),
    is_terminal: z.boolean(),
    color_code: requiredStringValidator(),
});

export type BookingStatus = z.infer<typeof BookingStatusSchema>;