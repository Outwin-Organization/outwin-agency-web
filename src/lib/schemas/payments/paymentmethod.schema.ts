import { z } from "zod";
import { requiredStringValidator } from "../validators";

export const PaymentMethodSchema = z.object({
    id: z.string().uuid(),
    method_key: requiredStringValidator(),
    method_name_ar: requiredStringValidator(),
    method_name_en: requiredStringValidator(),
    is_active: z.boolean(),
});
export type PaymentMethod = z.infer<typeof PaymentMethodSchema>;
