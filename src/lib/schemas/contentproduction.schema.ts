import { z } from "zod";
import { requiredStringValidator, requiredNumberValidator, requiredUrlValidator, optional } from "./validators";

export const ContentProductionSchema = z.object({
    id: z.string().uuid(),
    assignment_id: z.string().uuid(),
    current_stage: requiredStringValidator(),
    stage_history: z.array(z.record(z.string(), z.any())).nullable(),
    script_draft_url: optional(requiredUrlValidator()),
    final_script_url: optional(requiredUrlValidator()),
    raw_files_url: optional(requiredUrlValidator()),
    edited_files_url: optional(requiredUrlValidator()),
    delivery_url: optional(requiredUrlValidator()),
    revision_count: requiredNumberValidator(),
});
export type ContentProduction = z.infer<typeof ContentProductionSchema>;
