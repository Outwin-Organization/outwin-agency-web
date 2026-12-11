import { z } from "zod";
import { requiredStringValidator } from "../validators";

export const BlockedSlotSchema = z.object({
    id: z.string().uuid(),
    slot_date: requiredStringValidator(),
    start_time: requiredStringValidator(),
    end_time: requiredStringValidator(),
    space_type: requiredStringValidator(),
    reason: requiredStringValidator(),
    blocked_by: z.string().uuid(),
    blocked_at: z.string().datetime(),
    unblocked_at: z.string().datetime().nullable(),
});
export type BlockedSlot = z.infer<typeof BlockedSlotSchema>;
