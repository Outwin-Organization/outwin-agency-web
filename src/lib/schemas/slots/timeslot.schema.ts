import { z } from "zod";

export const TimeSlotSchema = z.object({
    space_type_id: z.uuid(),
    work_start_time: z.string().time(),
    work_end_time: z.string().time(),
    slot_duration: z.number().int().positive(),
    is_active: z.boolean().default(true),
});

export type TimeSlot = z.infer<typeof TimeSlotSchema>;