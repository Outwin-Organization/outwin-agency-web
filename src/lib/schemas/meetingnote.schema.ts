import { z } from "zod";
import { requiredStringValidator, optional, requiredUrlValidator } from "./validators";

export const MeetingNoteSchema = z.object({
    id: z.string().uuid(),
    assignment_id: z.string().uuid(),
    meeting_date: z.string().datetime(),
    meeting_type: requiredStringValidator(),
    summary: requiredStringValidator(),
    content_ideas: optional(requiredStringValidator()),
    script_requirements: optional(requiredStringValidator()),
    client_preferences: optional(requiredStringValidator()),
    action_items: z.array(z.string()).nullable(),
    attached_draft_url: optional(requiredUrlValidator()),
    created_by: z.string().uuid(),
});

export type MeetingNote = z.infer<typeof MeetingNoteSchema>;
