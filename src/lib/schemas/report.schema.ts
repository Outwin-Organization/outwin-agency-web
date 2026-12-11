import { z } from "zod";
import { requiredStringValidator, requiredUrlValidator } from "./validators";

export const ReportSchema = z.object({
    id: z.string().uuid(),
    report_type: requiredStringValidator(),
    report_name: requiredStringValidator(),
    parameters: z.record(z.string(), z.any()),
    file_url: requiredUrlValidator(),
    file_format: requiredStringValidator(),
    created_by: z.string().uuid(),
    sent_to_admin: z.boolean(),
    viewed_by_admin: z.boolean(),
});
export type Report = z.infer<typeof ReportSchema>;
