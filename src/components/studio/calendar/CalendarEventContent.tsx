"use client";

import type { EventDisplayInfo } from "@fullcalendar/react";
import { getCalendarColorConfig } from "@/lib/studio-admin/calendar-status-colors";

function LockIcon({ size = 14, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ flexShrink: 0, display: "block" }}
    >
      <path d="M18 8h-1V6c0-2.76-2.24-5-5-5S7 3.24 7 6v2H6c-1.1 0-2 .9-2 2v10c0 1.1.9 2 2 2h12c1.1 0 2-.9 2-2V10c0-1.1-.9-2-2-2zm-6 9c-1.1 0-2-.9-2-2s.9-2 2-2 2 .9 2 2-.9 2-2 2zm3.1-9H8.9V6c0-1.71 1.39-3.1 3.1-3.1 1.71 0 3.1 1.39 3.1 3.1v2z" />
    </svg>
  );
}

function CameraIcon({ size = 14, color = "currentColor" }: { size?: number; color?: string }) {
  return (
    <svg
      xmlns="http://www.w3.org/2000/svg"
      width={size}
      height={size}
      viewBox="0 0 24 24"
      fill={color}
      style={{ flexShrink: 0, display: "block" }}
    >
      <path d="M12 15.2A3.2 3.2 0 0 1 8.8 12 3.2 3.2 0 0 1 12 8.8 3.2 3.2 0 0 1 15.2 12 3.2 3.2 0 0 1 12 15.2M9 2 7.17 4H4c-1.1 0-2 .9-2 2v12c0 1.1.9 2 2 2h16c1.1 0 2-.9 2-2V6c0-1.1-.9-2-2-2h-3.17L15 2H9Z" />
    </svg>
  );
}

export function CalendarEventContent(eventInfo: EventDisplayInfo) {
  const { extendedProps } = eventInfo.event;
  const color = getCalendarColorConfig(extendedProps);
  const isBlocked = color.key === "blocked";
  const isFullDay = extendedProps.isFullDay === true;
  const isMonthView = eventInfo.view.type === "dayGridMonth";

  const label = isBlocked
    ? isFullDay
      ? "حظر يوم كامل"
      : "حظر فترة"
    : eventInfo.event.title;

  // Month view — compact single-line chip
  if (isMonthView) {
    return (
      <div
        className={`w-full h-full px-2 py-0.5 border-r-2 rounded overflow-hidden text-[11px] flex items-center gap-1.5 transition-all ${color.classes.bg
          } ${color.classes.border} ${color.classes.text} ${isBlocked ? "studio-bg-hashed border-dashed opacity-80" : ""
          }`}
      >
        {isBlocked ? <LockIcon size={12} /> : <CameraIcon size={12} />}
        <span className="font-bold truncate">{label}</span>
      </div>
    );
  }

  // Week / Day view — tall card
  return (
    <div
      className={`w-full h-full p-2 border-r-4 rounded overflow-hidden text-xs flex flex-col gap-1 transition-all ${isFullDay ? "justify-center items-center text-center" : "justify-start items-start"
        } ${color.classes.bg} ${color.classes.border} ${color.classes.text} ${isBlocked ? "studio-bg-hashed border-dashed opacity-80" : ""
        }`}
    >
      <div className="font-bold flex items-center justify-between w-full gap-1">
        <div className="flex items-center gap-1">
          {isBlocked ? <LockIcon size={14} /> : <CameraIcon size={14} />}
          <span className="font-bold text-[11px] truncate leading-tight">{label}</span>
        </div>

        {eventInfo.timeText && (
          <span className="text-[10px] font-mono dir-ltr opacity-90 tabular-nums shrink-0">
            {eventInfo.timeText}
          </span>
        )}
      </div>

      {isBlocked && eventInfo.event.title && (
        <div className="text-[10px] opacity-75 truncate max-w-full">{eventInfo.event.title}</div>
      )}
    </div>
  );
}
