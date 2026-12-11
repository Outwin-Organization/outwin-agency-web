"use client";

import { useCallback } from "react";
import FullCalendar from "@fullcalendar/react";
import type {
  ButtonInfo,
  DateClickInfo,
  DateSelectInfo,
  DateSpanApi,
  DatesSetInfo,
  DayCellInfo,
  DayLaneInfo,
  EventClickInfo,
  EventDisplayInfo,
  EventInput,
} from "@fullcalendar/react";

import dayGridPlugin from "@fullcalendar/react/daygrid";
import timeGridPlugin from "@fullcalendar/react/timegrid";
import interactionPlugin from "@fullcalendar/react/interaction";
import classicThemePlugin from "@fullcalendar/react/themes/classic";
import arLocale from "@fullcalendar/react/locales/ar";

import { CalendarEventContent } from "./CalendarEventContent";

interface CalendarViewProps {
  events: EventInput[];
  onDateClick?: (info: DateClickInfo) => void;
  onSelect?: (info: DateSelectInfo) => void;
  onEventClick?: (info: EventClickInfo) => void;
  onDatesSet?: (dateInfo: DatesSetInfo) => void;
}

function renderMonthEventContent(eventInfo: EventDisplayInfo) {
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
    (info: DateClickInfo) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const clickedDate = new Date(info.date);
      if (clickedDate < today) return;

      onDateClick?.(info);
    },
    [onDateClick]
  );

  const handleSelect = useCallback(
    (info: DateSelectInfo) => {
      const today = new Date();
      today.setHours(0, 0, 0, 0);

      const selectedStart = new Date(info.start);
      if (selectedStart < today) return;

      onSelect?.(info);
    },
    [onSelect]
  );

  const handleSelectAllow = useCallback((selectInfo: DateSpanApi) => {
    const today = new Date();
    today.setHours(0, 0, 0, 0);
    return selectInfo.start >= today;
  }, []);

  const handleButtonClass = useCallback(
    (info: ButtonInfo) =>
      info.isSelected
        ? "studio-calendar-button studio-calendar-button-active"
        : "studio-calendar-button",
    []
  );

  const handleDayCellClass = useCallback((info: DayCellInfo) => {
    const classes = ["studio-calendar-day-cell"];

    if (info.view.type === "dayGridMonth") classes.push("studio-calendar-month-cell");
    if (info.isPast) classes.push("studio-calendar-day-past");
    if (info.isToday) classes.push("studio-calendar-day-today");
    if (info.isOther) classes.push("studio-calendar-day-other");

    return classes.join(" ");
  }, []);

  const handleDayLaneClass = useCallback((info: DayLaneInfo) => {
    const classes = ["studio-calendar-day-lane"];

    if (info.isPast) classes.push("studio-calendar-day-past");
    if (info.isToday) classes.push("studio-calendar-day-today");

    return classes.join(" ");
  }, []);

  const handleEventClass = useCallback((info: EventDisplayInfo) => {
    const classes = ["studio-calendar-event"];

    if (info.view.type.startsWith("timeGrid")) classes.push("studio-calendar-timed-event");
    if (info.view.type === "dayGridMonth") classes.push("studio-calendar-month-event");
    if (info.isPast) classes.push("studio-calendar-event-past");
    if (info.isToday) classes.push("studio-calendar-event-today");

    return classes.join(" ");
  }, []);

  return (
    <div
      data-color-scheme="dark"
      className="flex-1 bg-studio-surface-container rounded-xl border border-studio-outline-variant overflow-hidden p-4 shadow-sm flex flex-col min-h-[500px] h-full calendar-override gap-4"
    >
      {/* Calendar */}
      <div className="flex-1 min-h-0">
        <FullCalendar
          plugins={[classicThemePlugin, dayGridPlugin, timeGridPlugin, interactionPlugin]}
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
          nowIndicator={true}
          selectable={true}
          selectMirror={true}
          selectAllow={handleSelectAllow}
          dateClick={handleDateClick}
          select={handleSelect}
          eventClick={onEventClick}
          datesSet={onDatesSet}
          toolbarClass="studio-calendar-toolbar"
          toolbarTitleClass="studio-calendar-toolbar-title"
          buttonClass={handleButtonClass}
          dayHeaderClass="studio-calendar-day-header"
          dayHeaderInnerClass="studio-calendar-day-header-inner"
          slotHeaderInnerClass="studio-calendar-slot-header"
          dayCellClass={handleDayCellClass}
          dayLaneClass={handleDayLaneClass}
          dayCellTopInnerClass="studio-calendar-day-number"
          eventClass={handleEventClass}
          eventInnerClass="studio-calendar-event-inner"
          nowIndicatorLineClass="studio-calendar-now-line"
          nowIndicatorDotClass="studio-calendar-now-dot"
          moreLinkClass="studio-calendar-more-link"
          moreLinkInnerClass="studio-calendar-more-link-inner"
          views={{
            dayGridMonth: {
              eventContent: renderMonthEventContent,
              dayMaxEvents: 3,
              rowMoreLinkClass: "studio-calendar-more-link",
              rowMoreLinkInnerClass: "studio-calendar-more-link-inner",
              listItemEventBeforeClass: "studio-calendar-event-dot-hidden",
            },
            timeGridWeek: {
              eventContent: CalendarEventContent,
            },
            timeGridDay: {
              eventContent: CalendarEventContent,
            },
          }}
        />
      </div>
    </div>
  );
}
