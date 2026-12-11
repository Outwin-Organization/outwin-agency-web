"use client";

import { useState, useEffect, useMemo } from "react";
import {
  Dialog,
  DialogContent,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Tabs, TabsList, TabsTrigger, TabsContent } from "@/components/ui/tabs";
import { useBlockSlot } from "@/features/studio-admin/hooks/useBlockSlot";

import {
  SlotConflictError,
  DayAlreadyBlockedError,
} from "@/lib/supabase/services/booking/create-blocked-slot.service";

import type { SlotConflict } from "@/lib/supabase/services/booking/check-slot-conflicts.service";
import {
  BLOCK_REASON_KEYS,
  BLOCK_REASON_LABELS,
  BlockSlotInputsSchema,
} from "@/lib/schemas/inputs/block-slot-inputs.schema";
import useSlotAvailability from "@/features/studio-admin/hooks/use-slot-availability";

type AvailabilitySlot = {
  state: string;
  start: string;
  end: string;
};

interface BlockSlotDialogProps {
  open: boolean;
  onClose: () => void;
  initialDate?: Date | null;
  initialTimeFrom?: string | null;
  initialTimeTo?: string | null;
  initialMode?: "slot" | "day";
  spaces?: { id: string; space_name_ar: string }[];
  onSubmit?: (payload: {
    mode: "slot" | "day";
    space: string;
    date: string;
    timeFrom?: string;
    timeTo?: string;
    reason: string;
  }) => void;
  onDayAlreadyBlocked?: (date: string) => void;
}

export function BlockSlotDialog({
  open,
  onClose,
  initialDate,
  initialTimeFrom,
  initialTimeTo,
  initialMode = "slot",
  spaces = [],
  onSubmit,
  onDayAlreadyBlocked,
}: BlockSlotDialogProps) {
  const { blockSlot, isBlocking } = useBlockSlot();
  const [mode, setMode] = useState<"slot" | "day">(initialMode);
  const [conflicts, setConflicts] = useState<SlotConflict[] | null>(null);
  const [pendingPayload, setPendingPayload] = useState<FormData | null>(null);
  const [fieldErrors, setFieldErrors] = useState<Record<string, string>>({});
  const [alreadyBlockedDate, setAlreadyBlockedDate] = useState<string | null>(null);

  const [selectedSpace, setSelectedSpace] = useState<string>("");
  const [selectedDate, setSelectedDate] = useState<string>("");
  const [selectedTimeFrom, setSelectedTimeFrom] = useState<string>("");
  const [selectedTimeTo, setSelectedTimeTo] = useState<string>("");

  const { slots } = useSlotAvailability(selectedSpace, selectedDate);

  useEffect(() => {
    if (open) {
      setMode(initialMode);
      const defaultSpace = spaces[0]?.id || "";
      setSelectedSpace(defaultSpace);

      let formattedDate = new Date().toISOString().split("T")[0];
      if (initialDate) {
        const year = initialDate.getFullYear();
        const month = String(initialDate.getMonth() + 1).padStart(2, "0");
        const day = String(initialDate.getDate()).padStart(2, "0");
        formattedDate = `${year}-${month}-${day}`;
      }
      setSelectedDate(formattedDate);
      setSelectedTimeFrom(initialTimeFrom || "");
      setSelectedTimeTo(initialTimeTo || "");
      resetConflictState();
    }
  }, [open, initialDate, initialTimeFrom, initialTimeTo, initialMode, spaces]);

  const resetConflictState = () => {
    setConflicts(null);
    setPendingPayload(null);
    setFieldErrors({});
    setAlreadyBlockedDate(null);
  };

  const handleModeChange = (value: string) => {
    setMode(value as "slot" | "day");
    resetConflictState();
  };

  const timeValidationError = useMemo(() => {
    if (mode !== "slot" || !selectedTimeFrom || !selectedTimeTo) return null;
    if (selectedTimeFrom >= selectedTimeTo) {
      return "وقت النهاية يجب أن يكون بعد وقت البداية";
    }

    if (slots && slots.length > 0) {
      const overlappingSlot = slots.find((slot: AvailabilitySlot) => {
        if (slot.state === "available") return false;

        const slotStart = slot.start;
        const slotEnd = slot.end;

        return (
          (selectedTimeFrom >= slotStart && selectedTimeFrom < slotEnd) ||
          (selectedTimeTo > slotStart && selectedTimeTo <= slotEnd) ||
          (selectedTimeFrom <= slotStart && selectedTimeTo >= slotEnd)
        );
      });

      if (overlappingSlot) {
        const sStart = overlappingSlot.start;
        const sEnd = overlappingSlot.end;
        return `هذا الوقت يتقاطع مع فترة ${overlappingSlot.state === "reserved" ? "محجوزة" : "محظورة"} (${sStart} - ${sEnd})`;
      }
    }

    return null;
  }, [mode, selectedTimeFrom, selectedTimeTo, slots]);

  const submitBlock = async (form: FormData, force: boolean) => {
    const rawPayload = {
      mode,
      space: String(form.get("space") ?? ""),
      date: String(form.get("date") ?? ""),
      timeFrom: mode === "slot" ? String(form.get("time-from") ?? "") : undefined,
      timeTo: mode === "slot" ? String(form.get("time-to") ?? "") : undefined,
      reason: String(form.get("reason") ?? ""),
      force,
    };

    const parsed = BlockSlotInputsSchema.safeParse(rawPayload);
    if (!parsed.success) {
      const errors: Record<string, string> = {};
      for (const issue of parsed.error.issues) {
        errors[String(issue.path[0])] = issue.message;
      }
      setFieldErrors(errors);
      return;
    }

    if (mode === "slot" && timeValidationError) {
      setFieldErrors((prev) => ({ ...prev, timeFrom: timeValidationError }));
      return;
    }

    setFieldErrors({});
    const payload = parsed.data;

    try {
      const result = await blockSlot(payload);
      if (result && "conflicts" in result) {
        setConflicts(result.conflicts);
        setPendingPayload(form);
        return;
      }
      onSubmit?.(payload);
      resetConflictState();
      onClose();
    } catch (error: unknown) {
      if (error instanceof SlotConflictError) {
        setConflicts(error.conflicts);
        setPendingPayload(null);
      } else if (error instanceof DayAlreadyBlockedError) {
        setAlreadyBlockedDate(payload.date);
      }
    }
  };

  const handleSubmit = (e: React.FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    submitBlock(new FormData(e.currentTarget), false);
  };

  const handleIgnoreAndBlock = () => {
    if (pendingPayload) submitBlock(pendingPayload, true);
  };

  const isHardBlocked = (mode === "slot" && conflicts !== null) || alreadyBlockedDate !== null;

  return (
    <Dialog
      open={open}
      onOpenChange={(next) => {
        if (!next) {
          resetConflictState();
          onClose();
        }
      }}
    >
      <DialogContent className="max-w-[480px] w-full bg-[#0F222E] border border-[#183243] rounded-2xl p-0 overflow-hidden text-white shadow-2xl dir-rtl">
        <DialogHeader className="flex-row items-center justify-between px-6 py-4 border-b border-white/10 bg-[#0F222E]">
          <DialogTitle className="flex items-center gap-2.5 text-base font-bold text-white">
            <span className="material-symbols-outlined text-rose-400 text-xl">
              block
            </span>
            حظر موعد
          </DialogTitle>
        </DialogHeader>

        <form onSubmit={handleSubmit} noValidate className="p-6 space-y-4">
          <Tabs value={mode} onValueChange={handleModeChange} className="w-full">
            <TabsList variant="line" className="w-full border-b border-white/10 bg-transparent p-0 h-auto justify-start gap-6">
              <TabsTrigger
                value="slot"
                className="py-2.5 px-1 font-semibold text-sm rounded-none border-b-2 border-transparent data-[state=active]:border-[#00D2B4] data-[state=active]:text-[#00D2B4] text-slate-400 transition-all shadow-none"
              >
                حظر فترة زمنية
              </TabsTrigger>
              <TabsTrigger
                value="day"
                className="py-2.5 px-1 font-semibold text-sm rounded-none border-b-2 border-transparent data-[state=active]:border-[#00D2B4] data-[state=active]:text-[#00D2B4] text-slate-400 transition-all shadow-none"
              >
                حظر اليوم بالكامل
              </TabsTrigger>
            </TabsList>

            <div className="space-y-4 pt-4">
              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300" htmlFor="space-select">
                  المساحة
                </label>
                <div className="relative">
                  <select
                    id="space-select"
                    name="space"
                    value={selectedSpace}
                    onChange={(e) => {
                      setSelectedSpace(e.target.value);
                      resetConflictState();
                    }}
                    className="w-full appearance-none bg-[#182C38] border border-[#274457] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00D2B4] transition-colors pr-4 pl-10"
                  >
                    <option disabled value="">
                      ...اختر المساحة
                    </option>
                    {spaces.map((s) => (
                      <option key={s.id} value={s.id}>
                        {s.space_name_ar}
                      </option>
                    ))}
                  </select>
                  <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 pointer-events-none text-lg">
                    meeting_room
                  </span>
                </div>
                {fieldErrors.space && (
                  <p className="text-xs text-rose-400 mt-1">{fieldErrors.space}</p>
                )}
              </div>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300" htmlFor="date-select">
                  التاريخ
                </label>
                <input
                  id="date-select"
                  name="date"
                  type="date"
                  value={selectedDate}
                  onChange={(e) => {
                    setSelectedDate(e.target.value);
                    resetConflictState();
                  }}
                  style={{ colorScheme: "dark" }}
                  className="w-full bg-[#182C38] border border-[#274457] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00D2B4] transition-colors text-right"
                />
                {fieldErrors.date && (
                  <p className="text-xs text-rose-400 mt-1">{fieldErrors.date}</p>
                )}
              </div>

              <TabsContent value="slot" className="m-0 focus-visible:outline-none">
                <div className="bg-[#081822] border border-[#162D3B] rounded-xl p-3 space-y-2">
                  <div className="grid grid-cols-2 gap-3">
                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-300" htmlFor="time-to">
                        إلى
                      </label>
                      <input
                        id="time-to"
                        name="time-to"
                        type="time"
                        value={selectedTimeTo}
                        onChange={(e) => {
                          setSelectedTimeTo(e.target.value);
                          resetConflictState();
                        }}
                        required={mode === "slot"}
                        style={{ colorScheme: "dark" }}
                        className="w-full bg-[#182C38] border border-[#274457] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D2B4]"
                      />
                    </div>

                    <div className="space-y-1.5">
                      <label className="block text-xs font-semibold text-slate-300" htmlFor="time-from">
                        من
                      </label>
                      <input
                        id="time-from"
                        name="time-from"
                        type="time"
                        value={selectedTimeFrom}
                        onChange={(e) => {
                          setSelectedTimeFrom(e.target.value);
                          resetConflictState();
                        }}
                        required={mode === "slot"}
                        style={{ colorScheme: "dark" }}
                        className="w-full bg-[#182C38] border border-[#274457] rounded-lg px-3 py-2 text-sm text-white focus:outline-none focus:border-[#00D2B4]"
                      />
                    </div>
                  </div>
                  {timeValidationError && (
                    <p className="text-xs text-rose-400 mt-1">{timeValidationError}</p>
                  )}
                  {fieldErrors.timeFrom && (
                    <p className="text-xs text-rose-400 mt-1">{fieldErrors.timeFrom}</p>
                  )}
                </div>
              </TabsContent>

              <TabsContent value="day" className="m-0 space-y-2 focus-visible:outline-none">
                <div className="bg-[#081822] border border-[#162D3B] rounded-xl p-3 flex items-center gap-2.5 text-slate-300">
                  <span className="material-symbols-outlined text-[#00D2B4] text-lg">info</span>
                  <p className="text-xs">سيتم حظر اليوم بالكامل لجميع الحجوزات الجديدة.</p>
                </div>
              </TabsContent>

              <div className="space-y-1.5">
                <label className="block text-xs font-semibold text-slate-300" htmlFor="reason-select">
                  سبب الحظر <span className="text-rose-400">*</span>
                </label>
                <select
                  id="reason-select"
                  name="reason"
                  defaultValue=""
                  required
                  onChange={resetConflictState}
                  className="w-full bg-[#182C38] border border-[#274457] rounded-xl px-4 py-2.5 text-sm text-white focus:outline-none focus:border-[#00D2B4] transition-colors"
                >
                  <option disabled value="">
                    ...اختر سبب الحظر
                  </option>
                  {BLOCK_REASON_KEYS.map((key) => (
                    <option key={key} value={key}>
                      {BLOCK_REASON_LABELS[key]}
                    </option>
                  ))}
                </select>
                {fieldErrors.reason && (
                  <p className="text-xs text-rose-400 mt-1">{fieldErrors.reason}</p>
                )}
              </div>

              {alreadyBlockedDate && (
                <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-lg">warning</span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-rose-300">هذا اليوم محظور بالكامل بالفعل</p>
                      <p className="text-[11px] text-slate-300">
                        لا يمكن إضافة حظر جديد داخل يوم محظور بالكامل.
                      </p>
                    </div>
                  </div>
                  <button
                    type="button"
                    onClick={() => {
                      onDayAlreadyBlocked?.(alreadyBlockedDate);
                      resetConflictState();
                      onClose();
                    }}
                    className="w-full py-1.5 rounded-lg border border-white/10 bg-white/5 hover:bg-white/10 text-xs text-white transition-colors"
                  >
                    عرض تفاصيل الحظر الحالي
                  </button>
                </div>
              )}

              {conflicts && conflicts.length > 0 && (
                <div className="bg-rose-950/40 border border-rose-500/30 rounded-xl p-3 space-y-2">
                  <div className="flex items-start gap-2">
                    <span className="material-symbols-outlined text-rose-400 text-lg">warning</span>
                    <div className="flex-1">
                      <p className="text-xs font-bold text-rose-300">
                        {isHardBlocked ? "لا يمكن حظر هذه الفترة" : "توجد حجوزات في هذا اليوم"}
                      </p>
                      <p className="text-[11px] text-slate-300">
                        {isHardBlocked
                          ? "هذه الفترة مرتبطة بحجز نشط. يجب إلغاء الحجز أولاً."
                          : "سيتم حظر الفترات المتاحة فقط، وستبقى الحجوزات القائمة كما هي."}
                      </p>
                    </div>
                  </div>
                  <ul className="space-y-1">
                    {conflicts.map((c) => (
                      <li
                        key={c.id}
                        className="flex items-center justify-between text-xs bg-[#081822] border border-[#162D3B] rounded-lg px-2.5 py-1.5"
                      >
                        <span className="text-white">{c.customerName}</span>
                        <span className="text-slate-400">
                          {c.timeFrom} - {c.timeTo} · {c.statusLabel}
                        </span>
                      </li>
                    ))}
                  </ul>
                  {!isHardBlocked && (
                    <button
                      type="button"
                      onClick={handleIgnoreAndBlock}
                      disabled={isBlocking}
                      className="w-full py-2 rounded-lg bg-rose-500 hover:bg-rose-600 text-white font-semibold text-xs transition-colors disabled:opacity-50"
                    >
                      تجاهل الحجوزات وحظر الفترات المتاحة فقط
                    </button>
                  )}
                </div>
              )}
            </div>
          </Tabs>

          <div className="flex items-center justify-end gap-3 pt-4 border-t border-white/10">
            <button
              type="button"
              onClick={onClose}
              className="px-5 py-2.5 rounded-xl border border-white/10 bg-transparent text-slate-300 hover:text-white hover:bg-white/5 transition-colors font-semibold text-sm"
            >
              إلغاء
            </button>
            <button
              type="submit"
              disabled={isBlocking || isHardBlocked || !!timeValidationError}
              className="px-5 py-2.5 rounded-xl bg-[#FFB4AB] text-[#690005] font-bold text-sm hover:bg-rose-300 transition-all flex items-center gap-2 disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-lg">block</span>
              {isBlocking ? "جارِ الحظر..." : mode === "day" ? "تأكيد حظر اليوم" : "تأكيد الحظر"}
            </button>
          </div>
        </form>
      </DialogContent>
    </Dialog>
  );
}
