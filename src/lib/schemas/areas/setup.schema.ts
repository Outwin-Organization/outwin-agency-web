import { z } from "zod";
import { requiredStringValidator } from "../validators";

export const SetupSchema = z.object({
    id: z.string().uuid(),
    setup_key: requiredStringValidator(),
    setup_name_ar: requiredStringValidator(),
    setup_name_en: requiredStringValidator(),
    description: z.string().nullable(),
    thumbnail_url: z.union([z.string().url(), z.string().regex(/^\/(?!\/)/)]).nullable().optional(),
    is_client_visible: z.boolean().optional(),
    display_order: z.number().int().nonnegative().optional(),
    session_keys: z.array(z.string()).nullable().optional(),
});

export type Setup = z.infer<typeof SetupSchema>;
