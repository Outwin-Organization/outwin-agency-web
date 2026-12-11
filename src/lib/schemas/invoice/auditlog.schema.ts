import { z } from "zod";

export const InvoiceAuditLogSchema = z.object({
    id: z.string().uuid(),
    table_name: z.literal("invoices"),
    record_id: z.string().uuid(),
    action_type: z.enum(["status_change", "void_reissue"]),
    old_data: z.record(z.string(), z.unknown()).nullable(),
    new_data: z.record(z.string(), z.unknown()).nullable(),
    performed_by: z.string().uuid().nullable(),
    ip_address: z.string().nullable(),
    created_at: z.string().datetime(),
});

export type InvoiceAuditLog = z.infer<typeof InvoiceAuditLogSchema>;
