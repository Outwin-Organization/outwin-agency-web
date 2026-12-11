"use client";

import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { useBlockSlot } from "@/features/studio-admin/hooks/useBlockSlot";
import { getBlockReasonLabel } from "@/lib/schemas/inputs/block-slot-inputs.schema";

export interface BlockedSlotInfo {
  id: string;
  reason: string;
  spaceLabel: string;
  slotDate: string;
  startTime: string;
  endTime: string | null;
  isFullDay: boolean;
}

interface UnblockSlotDialogProps {
  slot: BlockedSlotInfo | null;
  onClose: () => void;
  /** Only studio_manager can write to blocked_slots (RLS) -- hides the
   * unblock action for other roles instead of letting them hit a raw RLS error. */
  canUnblock: boolean;
}

/** UC-15/UC-16: lets a studio manager remove a block they previously set,
 * reusing the same Dialog primitives as BlockSlotDialog. */
export function UnblockSlotDialog({ slot, onClose, canUnblock }: UnblockSlotDialogProps) {
  const { unblockSlot, isUnblocking } = useBlockSlot();

  const handleUnblock = async () => {
    if (!slot) return;
    await unblockSlot(slot.id);
    onClose();
  };

  return (
    <Dialog open={Boolean(slot)} onOpenChange={(next) => !next && onClose()}>
      <DialogContent className="max-w-md w-full bg-studio-surface-container border border-studio-outline-variant rounded-xl p-0 overflow-hidden text-studio-on-surface">
        <DialogHeader className="flex-row items-center justify-between px-6 py-4 border-b border-studio-outline-variant bg-studio-surface-container-high gap-3">
          <DialogTitle className="flex items-center gap-3 font-studio-title-lg text-studio-title-lg text-studio-on-surface">
            <span className="material-symbols-outlined text-studio-on-surface-variant">block</span>
            تفاصيل الحظر
          </DialogTitle>
        </DialogHeader>

        {slot && (
          <div className="p-6 space-y-4">
            <div className="grid grid-cols-2 gap-4">
              <div>
                <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-1">
                  المساحة
                </p>
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface">{slot.spaceLabel}</p>
              </div>
              <div>
                <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-1">
                  التاريخ
                </p>
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface">{slot.slotDate}</p>
              </div>
              <div>
                <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-1">
                  الوقت
                </p>
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface">
                  {slot.isFullDay ? "اليوم بالكامل" : `${slot.startTime} - ${slot.endTime}`}
                </p>
              </div>
              <div>
                <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-1">
                  سبب الحظر
                </p>
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface">
                  {getBlockReasonLabel(slot.reason)}
                </p>
              </div>
            </div>
          </div>
        )}

        <div className="flex items-center justify-end gap-3 px-6 py-4 border-t border-studio-outline-variant bg-studio-surface-container-high">
          <button
            type="button"
            onClick={onClose}
            className="px-6 py-2.5 rounded-lg border border-studio-outline-variant bg-transparent text-studio-on-surface hover:bg-studio-surface-variant hover:text-studio-on-surface transition-colors font-studio-body-md text-studio-body-md"
          >
            إغلاق
          </button>
          {canUnblock && (
            <button
              type="button"
              onClick={handleUnblock}
              disabled={isUnblocking}
              className="px-6 py-2.5 rounded-lg bg-studio-primary text-studio-on-primary font-studio-body-md text-studio-body-md font-medium hover:bg-studio-primary-fixed transition-colors flex items-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-sm">lock_open</span>
              {isUnblocking ? "جارِ إلغاء الحظر..." : "إلغاء الحظر"}
            </button>
          )}
        </div>
      </DialogContent>
    </Dialog>
  );
}
