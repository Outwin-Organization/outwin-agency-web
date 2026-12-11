import { z } from "zod";
import { requiredStringValidator } from "../validators";

export const SpaceTypeSchema = z.object({
    id: z.string().uuid(),
    space_key: requiredStringValidator(),
    space_name_ar: requiredStringValidator(),
    space_name_en: requiredStringValidator(),
    description: z.string().nullable(),
    icon: z.string().nullable(),
    features: z.array(requiredStringValidator()).nullable(),
});

export type SpaceType = z.infer<typeof SpaceTypeSchema>;
