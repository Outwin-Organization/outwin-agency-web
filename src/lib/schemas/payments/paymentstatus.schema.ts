import { z } from "zod";
import { requiredStringValidator } from "../validators";

export const PaymentStatusSchema = z.object({
    id: z.string().uuid(),
    status_key: requiredStringValidator(),
    status_name_ar: requiredStringValidator(),
    status_name_en: requiredStringValidator(),
    is_terminal: z.boolean(),
    color_code: requiredStringValidator(),
});
export type PaymentStatus = z.infer<typeof PaymentStatusSchema>;
