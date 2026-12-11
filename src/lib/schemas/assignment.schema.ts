import { z } from "zod";

export const AssignmentSchema = z.object({
    id: z.string().uuid(),
    booking_id: z.string().uuid(),
    crew_group_id: z.string().uuid().nullable(),
    assigned_to: z.string().uuid().nullable(),
    assignment_type: z.string(),
    status: z.enum(["pending", "in_progress", "completed", "cancelled"]),
    assigned_at: z.string().datetime(),
    assigned_by: z.string().uuid(),
    notes: z.string().nullable(),
});

export type Assignment = z.infer<typeof AssignmentSchema>;
