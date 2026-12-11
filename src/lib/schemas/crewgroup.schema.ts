import { z } from "zod";
import { requiredStringValidator } from "./validators";

export const CrewGroupSchema = z.object({
    id: z.string().uuid(),
    group_name: requiredStringValidator(),
    whatsapp_group_id: requiredStringValidator(),
    is_active: z.boolean(),
});

export type CrewGroup = z.infer<typeof CrewGroupSchema>;
