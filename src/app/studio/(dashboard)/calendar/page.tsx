"use client";

import { useMemo, useState, useCallback } from "react";
import type { DateClickArg } from "@fullcalendar/interaction";
import type { EventClickArg, DatesSetArg, DateSelectArg } from "@fullcalendar/core";
import { CalendarView } from "@/components/studio/calendar/CalendarView";
import { BlockSlotDialog } from "@/components/studio/calendar/BlockSlotDialog";
import { UnblockSlotDialog, type BlockedSlotInfo } from "@/components/studio/calendar/UnblockSlotDialog";
import { DailyAvailabilityCard } from "@/components/studio/calendar/DailyAvailabilityCard";
import { CALENDAR_COLOR_CONFIG } from "@/lib/studio-admin/calendar-status-colors";
import { spaceNamesByIdentifier } from "@/lib/studio-admin/space-labels";
import { useCurrentProfile } from "@/features/auth/hooks/useCurrentProfile";
import { useCalendarData, type CalendarBlockedSlot } from "@/features/studio-admin/hooks/useCalendarData";
import useSpace from "@/features/studio-admin/hooks/use-space";

const toISODate = (d: Date) => {
  const year = d.getFullYear();
  const month = String(d.getMonth() + 1).padStart(2, "0");
  const day = String(d.getDate()).padStart(2, "0");
  return `${year}-${month}-${day}`;
};

function toBlockedSlotInfo(block: CalendarBlockedSlot, spaceNames: Map<string, string>): BlockedSlotInfo {
  return {
    id: block.id,
    reason: block.reason,
    spaceLabel: spaceNames.get(block.space_type) ?? block.space_type,
    slotDate: block.slot_date,
    startTime: block.start_time,
    endTime: block.end_time,
    isFullDay: block.end_time === null,
  };
}

export default function CalendarPage() {
  const { events, blockedSlots, getAvailability, isLoading } = useCalendarData();
  const { isStudioManager } = useCurrentProfile();
  const { spaces } = useSpace();
  const spaceNames = useMemo(() => spaceNamesByIdentifier(spaces), [spaces]);

  const [currentDate, setCurrentDate] = useState<string>(() => toISODate(new Date()));
  const selectedStudio = "all";

  const [blockDialog, setBlockDialog] = useState<{
    open: boolean;
    date: Date | null;
    timeFrom: string | null;
    timeTo: string | null;
    mode: "slot" | "day";
  }>({ open: false, date: null, timeFrom: null, timeTo: null, mode: "slot" });

  const [unblockSlot, setUnblockSlot] = useState<BlockedSlotInfo | null>(null);

  const dynamicAvailability = useMemo(() => {
    return getAvailability(currentDate, selectedStudio);
  }, [getAvailability, currentDate, selectedStudio]);

  const fullDayBlockByDate = useMemo(() => {
    const map = new Map<string, CalendarBlockedSlot>();
    for (const block of blockedSlots) {
      if (block.end_time === null) map.set(block.slot_date, block);
    }
    return map;
  }, [blockedSlots]);

  const openBlockedDayDetails = useCallback(
    (date: string) => {
      const block = fullDayBlockByDate.get(date);
      if (block) setUnblockSlot(toBlockedSlotInfo(block, spaceNames));
    },
    [fullDayBlockByDate, spaceNames]
  );

  const handleDateClick = useCallback(
    (info: DateClickArg) => {
      if (!isStudioManager) return;

      const clickedDate = toISODate(info.date);
      if (fullDayBlockByDate.has(clickedDate)) {
        openBlockedDayDetails(clickedDate);
        return;
      }

      setBlockDialog({
        open: true,
        date: info.date,
        timeFrom: null,
        timeTo: null,
        mode: info.allDay ? "day" : "slot",
      });
    },
    [isStudioManager, fullDayBlockByDate, openBlockedDayDetails]
  );

  const handleSelect = useCallback(
    (info: DateSelectArg) => {
      if (!isStudioManager) return;

      const clickedDate = toISODate(info.start);
      if (fullDayBlockByDate.has(clickedDate)) {
        openBlockedDayDetails(clickedDate);
        return;
      }

      const timeFrom = info.allDay ? null : info.start.toTimeString().slice(0, 5);
      const timeTo = info.allDay ? null : info.end.toTimeString().slice(0, 5);

      setBlockDialog({
        open: true,
        date: info.start,
        timeFrom,
        timeTo,
        mode: info.allDay ? "day" : "slot",
      });
    },
    [isStudioManager, fullDayBlockByDate, openBlockedDayDetails]
  );

  const handleEventClick = useCallback(
    (info: EventClickArg) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const eventEndDate = info.event.end ? new Date(info.event.end) : info.event.start ? new Date(info.event.start) : null;

      if (eventEndDate && eventEndDate < today) {
        info.jsEvent.preventDefault();
        return;
      }

      const eventId = info.event.id;
      const blockedSlot = blockedSlots.find((b) => b.id === eventId);

      if (blockedSlot) {
        setUnblockSlot(toBlockedSlotInfo(blockedSlot, spaceNames));
      }
    },
    [blockedSlots, spaceNames]
  );

  const handleDatesSet = useCallback((dateInfo: DatesSetArg) => {
    const viewDate = dateInfo.view.calendar.getDate();
    setCurrentDate(toISODate(viewDate));
  }, []);

  return (
    <div className="p-studio_container_padding flex flex-col gap-studio_stack_md h-full w-full">
      <div className="flex flex-col md:flex-row items-center justify-between gap-4">
        <div>
          <h1 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface m-0">
            الجدول الزمني
          </h1>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant m-0">
            إدارة الحجوزات والمواعيد
          </p>
        </div>

        <button
          onClick={() => setBlockDialog({ open: true, date: null, timeFrom: null, timeTo: null, mode: "slot" })}
          disabled={!isStudioManager}
          className="flex items-center gap-2 bg-studio-surface-variant hover:bg-studio-surface-container-high border border-studio-outline-variant text-studio-on-surface px-4 py-2.5 rounded-lg transition-colors font-studio-label-md text-studio-label-md disabled:opacity-50 disabled:cursor-not-allowed"
        >
          <span className="material-symbols-outlined text-[18px]">block</span>
          حظر فترة / يوم
        </button>
      </div>

      <div className="flex flex-wrap items-center gap-4 rounded-lg border border-studio-outline-variant bg-studio-surface-container px-3 py-2 w-fit">
        {Object.values(CALENDAR_COLOR_CONFIG).map((color) => (
          <div key={color.key} className="flex items-center gap-1.5">
            <span className={`w-2.5 h-2.5 rounded-full ${color.classes.bg} border ${color.classes.border}`} />
            <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
              {color.label}
            </span>
          </div>
        ))}
      </div>

      <DailyAvailabilityCard availability={dynamicAvailability} />

      {isLoading ? (
        <div className="flex-1 bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 flex items-center justify-center min-h-[500px] animate-pulse">
          <span className="text-studio-on-surface-variant text-sm">جاري تحميل التقويم...</span>
        </div>
      ) : (
        <CalendarView
          events={events}
          onDateClick={handleDateClick}
          onSelect={handleSelect}
          onEventClick={handleEventClick}
          onDatesSet={handleDatesSet}
        />
      )}

      <BlockSlotDialog
        open={blockDialog.open}
        onClose={() => setBlockDialog((s) => ({ ...s, open: false }))}
        initialDate={blockDialog.date}
        initialTimeFrom={blockDialog.timeFrom}
        initialTimeTo={blockDialog.timeTo}
        initialMode={blockDialog.mode}
        spaces={spaces}
        onDayAlreadyBlocked={openBlockedDayDetails}
      />

      <UnblockSlotDialog slot={unblockSlot} onClose={() => setUnblockSlot(null)} canUnblock={isStudioManager} />
    </div>
  );
}
