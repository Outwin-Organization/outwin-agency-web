import { z } from "zod";
import { requiredStringValidator, requiredNumberValidator, optional } from "./validators";

export const CronJobLogSchema = z.object({
    id: z.string().uuid(),
    job_name: requiredStringValidator(),
    job_type: requiredStringValidator(),
    status: requiredStringValidator(),
    started_at: z.string().datetime(),
    completed_at: z.string().datetime().nullable(),
    records_processed: requiredNumberValidator(),
    records_failed: requiredNumberValidator(),
    error_message: optional(requiredStringValidator()),
});
export type CronJobLog = z.infer<typeof CronJobLogSchema>;
