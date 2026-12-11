"use client";

import { useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import type { EventClickArg, EventInput, DatesSetArg, EventContentArg, DateSelectArg } from "@fullcalendar/core";
import dayGridPlugin from "@fullcalendar/daygrid";
import timeGridPlugin from "@fullcalendar/timegrid";
import interactionPlugin from "@fullcalendar/interaction";
import type { DateClickArg } from "@fullcalendar/interaction";
import arLocale from "@fullcalendar/core/locales/ar";
import { CalendarEventContent } from "./CalendarEventContent";

interface CalendarViewProps {
  events: EventInput[];
  onDateClick?: (info: DateClickArg) => void;
  onSelect?: (info: DateSelectArg) => void;
  onEventClick?: (info: EventClickArg) => void;
  onDatesSet?: (dateInfo: DatesSetArg) => void;
}

function renderMonthEventContent(eventInfo: EventContentArg) {
  const { title, extendedProps } = eventInfo.event;
  const status = extendedProps?.status ?? "confirmed";
  const kind = extendedProps?.kind;

  const isBlocked = status === "blocked" || kind === "blocked";

  let containerClasses = "bg-[#00D2B4]/20 border-[#00D2B4]/60 text-[#00D2B4]";
  let dotClass = "bg-[#00D2B4]";

  if (isBlocked) {
    containerClasses = "bg-rose-950/80 border-rose-500/60 text-rose-300";
    dotClass = "bg-rose-400";
  }

  return (
    <div
      className={`w-full px-2 py-1 my-0.5 rounded-md text-xs font-semibold border flex items-center justify-between gap-1.5 shadow-sm overflow-hidden transition-all hover:scale-[1.02] ${containerClasses}`}
      title={title}
    >
      <span className="truncate flex-1 text-right">{title || "حجز"}</span>
      <span className={`w-1.5 h-1.5 rounded-full shrink-0 ${dotClass}`} />
    </div>
  );
}

export function CalendarView({
  events,
  onDateClick,
  onSelect,
  onEventClick,
  onDatesSet,
}: CalendarViewProps) {

  const handleDateClick = useCallback(
    (info: DateClickArg) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const clickedDate = new Date(info.date);
      if (clickedDate < today) return;

      onDateClick?.(info);
    },
    [onDateClick]
  );

  const handleSelect = useCallback(
    (info: DateSelectArg) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const selectedStart = new Date(info.start);
      if (selectedStart < today) return;

      onSelect?.(info);
    },
    [onSelect]
  );

  const handleSelectAllow = useCallback((selectInfo: { start: Date }) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectInfo.start >= today;
  }, []);

  return (
    <div className="flex-1 bg-studio-surface-container rounded-xl border border-studio-outline-variant overflow-hidden p-4 shadow-sm flex flex-col min-h-[500px] h-full calendar-override gap-4">
      {/* Calendar */}
      <div className="flex-1 min-h-0">
        <FullCalendar
          plugins={[dayGridPlugin, timeGridPlugin, interactionPlugin]}
          initialView="timeGridWeek"
          headerToolbar={{
            right: "prev,next today",
            center: "title",
            left: "dayGridMonth,timeGridWeek,timeGridDay",
          }}
          locale={arLocale}
          direction="rtl"
          slotMinTime="08:00:00"
          slotMaxTime="22:00:00"
          allDaySlot={false}
          slotEventOverlap={false}
          events={events}
          height="100%"
          expandRows={true}
          stickyHeaderDates={true}
          nowIndicator={true}
          selectable={true}
          selectMirror={true}
          selectAllow={handleSelectAllow}
          dateClick={handleDateClick}
          select={handleSelect}
          eventClick={onEventClick}
          datesSet={onDatesSet}
          views={{
            dayGridMonth: {
              eventContent: renderMonthEventContent,
              eventClassNames: "!bg-transparent !border-0 !p-0 shadow-none",
              dayMaxEvents: 3,
            },
            timeGridWeek: {
              eventContent: CalendarEventContent,
              eventClassNames: "!bg-transparent !border-0 !p-0.5 !shadow-none",
            },
            timeGridDay: {
              eventContent: CalendarEventContent,
              eventClassNames: "!bg-transparent !border-0 !p-0.5 !shadow-none",
            },
          }}
        />
      </div>
    </div>
  );
}