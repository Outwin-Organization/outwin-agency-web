import { z } from "zod";

export const BLOCK_REASON_KEYS = ["maintenance", "holidays", "external_bookings"] as const;
export type BlockReasonKey = (typeof BLOCK_REASON_KEYS)[number];

/** Single source of truth for the block-reason label -- reused by the block
 * dialog's <select>, the calendar event title, and the unblock dialog. */
export const BLOCK_REASON_LABELS: Record<BlockReasonKey, string> = {
  maintenance: "صيانة",
  holidays: "عطلات",
  external_bookings: "حجوزات خارج النظام",
};

export function getBlockReasonLabel(reason: string): string {
  return BLOCK_REASON_LABELS[reason as BlockReasonKey] ?? reason;
}

export const BlockSlotInputsSchema = z
  .object({
    mode: z.enum(["slot", "day"]),
    space: z.string().trim().min(1, { message: "يرجى اختيار المساحة" }),
    date: z.string().trim().min(1, { message: "يرجى تحديد التاريخ" }),
    timeFrom: z.string().trim().optional(),
    timeTo: z.string().trim().optional(),
    reason: z.enum(BLOCK_REASON_KEYS, { message: "يرجى اختيار سبب الحظر" }),
    force: z.boolean().optional(),
  })
  .refine((v) => v.mode !== "slot" || Boolean(v.timeFrom), {
    message: "يرجى تحديد وقت البداية",
    path: ["timeFrom"],
  })
  .refine((v) => v.mode !== "slot" || Boolean(v.timeTo), {
    message: "يرجى تحديد وقت النهاية",
    path: ["timeTo"],
  });

export type BlockSlotInputType = z.infer<typeof BlockSlotInputsSchema>;
