import { z } from "zod";
import { requiredStringValidator, optional } from "./validators";

export const AuditLogSchema = z.object({
    id: z.string().uuid(),
    table_name: requiredStringValidator(),
    record_id: z.string().uuid(),
    action_type: requiredStringValidator(),
    old_data: z.record(z.string(), z.any()).nullable(),
    new_data: z.record(z.string(), z.any()).nullable(),
    performed_by: z.string().uuid(),
    ip_address: optional(requiredStringValidator()),
});
export type AuditLog = z.infer<typeof AuditLogSchema>;
