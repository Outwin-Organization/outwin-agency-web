"use client";

import { toast } from "sonner";
import { useMutation, useQueryClient } from "@tanstack/react-query";
import type { BlockSlotInputType } from "@/lib/schemas/inputs/block-slot-inputs.schema";
import { SlotConflictError, DayAlreadyBlockedError } from "@/lib/supabase/services/booking/create-blocked-slot.service";
import { blockStudioSlotAction, unblockStudioSlotAction } from "@/features/studio-admin/actions/studio-mutations.actions";

/** blocked_slots write RLS ("blocked_slots_write_studio_manager") rejects with
 * Postgres code 42501 -- surface that as a permission message instead of the
 * raw "new row violates row-level security policy" text. */
function friendlyBlockedSlotError(error: { code?: string; message?: string }, fallback: string): string {
  if (error.code === "42501") return "هذا الإجراء مخصص لمدير الاستوديو فقط.";
  return fallback;
}

/** Block/unblock mutations for the calendar (UC-15/UC-16). Conflict handling
 * is driven by the caller: `blockSlot` resolves with `{ conflicts }` (day mode,
 * not yet blocked) or throws `SlotConflictError` (slot mode, hard block) --
 * both are read directly by BlockSlotDialog rather than toasted here. */
export function useBlockSlot() {
  const queryClient = useQueryClient();

  const invalidateCalendar = () => {
    queryClient.invalidateQueries({ queryKey: ["studio-admin", "calendar-data"] });
  };

  const blockMutation = useMutation({
    mutationFn: async (input: BlockSlotInputType) => {
      const result = await blockStudioSlotAction(input);
      if ('error' in result) {
        if (result.error === 'slot_conflict') throw new SlotConflictError(result.conflicts);
        throw new DayAlreadyBlockedError(result.block);
      }
      return result;
    },
    onSuccess: (result) => {
      if ("conflicts" in result) return;
      toast.success("تم حظر الموعد بنجاح");
      invalidateCalendar();
    },
    onError: (error: Error) => {
      if (error instanceof SlotConflictError) return;
      toast.error(friendlyBlockedSlotError(error, "تعذر حظر الموعد"));
    },
  });

  const unblockMutation = useMutation({
    mutationFn: (id: string) => unblockStudioSlotAction(id),
    onSuccess: () => {
      toast.success("تم إلغاء الحظر بنجاح");
      invalidateCalendar();
    },
    onError: (error: Error) => {
      toast.error(friendlyBlockedSlotError(error, "تعذر إلغاء الحظر"));
    },
  });

  return {
    blockSlot: blockMutation.mutateAsync,
    isBlocking: blockMutation.isPending,
    unblockSlot: unblockMutation.mutateAsync,
    isUnblocking: unblockMutation.isPending,
  };
}
