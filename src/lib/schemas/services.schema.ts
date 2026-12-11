import { z } from "zod";
import { requiredStringValidator } from "./validators";

export const ServiceSchema = z.object({
    id: z.string().uuid(),
    service_key: z.string().nullable().optional(),
    service_name_ar: requiredStringValidator(),
    service_name_en: requiredStringValidator(),
    description: z.string().max(255).optional(),
});

export type Service = z.infer<typeof ServiceSchema>;
