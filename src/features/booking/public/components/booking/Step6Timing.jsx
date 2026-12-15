"use client";

import { useState } from "react";
import { StepHeading, Hint, FieldError } from "./BookingShared";
import useSlotAvailability from "@/features/studio-admin/hooks/use-slot-availability";
import { formatSlotRange12h } from "@/lib/booking/formatters/format-time";

const MONTH_NAMES_AR = [
  "يناير", "فبراير", "مارس", "أبريل", "مايو", "يونيو",
  "يوليو", "أغسطس", "سبتمبر", "أكتوبر", "نوفمبر", "ديسمبر",
];

const SLOT_STATE_LABEL = {
  available: "",
  reserved: "محجوز",
  blocked: "غير متاح",
};

function isClosedWeekday(date) {
  return date.getDay() === 5;
}


function buildCalendar(year, month) {
  const firstDay = new Date(year, month, 1).getDay();
  const daysInMonth = new Date(year, month + 1, 0).getDate();

  const cells = [];
  for (let i = 0; i < firstDay; i++) {
    cells.push(null);
  }
  for (let d = 1; d <= daysInMonth; d++) {
    cells.push(d);
  }
  return cells;
}

export function Step6Timing({ form, setField, errors }) {
  const today = new Date();
  today.setHours(0, 0, 0, 0);

  const minAllowedDate = new Date(today);
  minAllowedDate.setDate(today.getDate() + 2);

  const [viewYear, setViewYear] = useState(today.getFullYear());
  const [viewMonth, setViewMonth] = useState(today.getMonth());

  const { slots = [], summary, isLoading, error, refetch } = useSlotAvailability(
    form.space || "",
    form.date || ""
  );

  const availableSlots = slots.filter((s) => s.state === "available");
  const cells = buildCalendar(viewYear, viewMonth);
  const blockedDates = [];
  const isDayFullyUnavailable = Boolean(
    summary?.isFullyBlocked || summary?.dailyHourLimitReached
  );
  const dayAvailabilityMessage = summary?.isFullyBlocked
    ? "هذا اليوم غير متاح بالكامل حالياً. اختر يوماً آخر من فضلك."
    : summary?.dailyHourLimitReached
      ? "هذا اليوم مكتمل للحجوزات حالياً بعد الوصول للحد الأقصى لساعات الحجز. اختر يوماً آخر من فضلك."
      : slots.length === 0
        ? "لا توجد مواعيد متاحة لهذا اليوم حالياً."
        : null;

  function handleDateClick(day) {
    if (!day) return;

    const cellDate = new Date(viewYear, viewMonth, day);
    cellDate.setHours(0, 0, 0, 0);

    if (cellDate < minAllowedDate || isClosedWeekday(cellDate)) return;

    const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
    setField("date", dateStr);
    setField("timeStart", "");
    setField("timeEnd", "");
    setField("duration", 1);
  }

  function prevMonth() {
    if (viewMonth === 0) {
      setViewYear((y) => y - 1);
      setViewMonth(11);
    } else {
      setViewMonth((m) => m - 1);
    }
  }

  function nextMonth() {
    if (viewMonth === 11) {
      setViewYear((y) => y + 1);
      setViewMonth(0);
    } else {
      setViewMonth((m) => m + 1);
    }
  }

  function handleSelectAllSlots() {
    if (!availableSlots || availableSlots.length === 0) return;
    const firstSlot = availableSlots[0];
    const lastSlot = availableSlots[availableSlots.length - 1];

    setField("timeStart", firstSlot.start);
    setField("timeEnd", lastSlot.end);
    setField("duration", availableSlots.length);
  }

  function handleTimeSelect(slotObj) {
    if (slotObj.state !== "available") return;

    const clickedIndex = availableSlots.findIndex(s => s.start === slotObj.start);
    const startIndex = availableSlots.findIndex(s => s.start === form.timeStart);
    const endIndex = availableSlots.findIndex(s => s.end === form.timeEnd);

    if (!form.timeStart) {
      setField("timeStart", slotObj.start);
      setField("timeEnd", slotObj.end);
      setField("duration", 1);
      return;
    }

    if (form.timeStart && !form.timeEnd) {
      if (clickedIndex < startIndex) {
        setField("timeStart", slotObj.start);
        setField("timeEnd", "");
        setField("duration", 1);
      } else {
        setField("timeEnd", slotObj.end);
        setField("duration", clickedIndex - startIndex + 1);
      }
      return;
    }

    if (form.timeStart && form.timeEnd) {
      if (clickedIndex < startIndex) {
        setField("timeStart", slotObj.start);
        setField("duration", endIndex - clickedIndex + 1);
      } else {
        setField("timeEnd", slotObj.end);
        setField("duration", clickedIndex - startIndex + 1);
      }
      return;
    }
  }

  return (
    <div>
      <StepHeading
        step={6}
        total={10}
        title="إمتى عايز تيجي؟"
        subtitle="اختر التوقيت المناسب لك"
      />

      <div id="date" tabIndex={-1} className="mb-6 outline-none">
        <div className="flex items-center justify-between mb-4">

          <button
            type="button"
            onClick={prevMonth}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-white/15 text-white/60 hover:border-white/40 hover:text-white transition-colors"
          >
            ›
          </button>
          <p className="text-white font-semibold text-sm">
            {MONTH_NAMES_AR[viewMonth]} {viewYear}
          </p>
          <button
            type="button"
            onClick={nextMonth}
            className="w-8 h-8 flex items-center justify-center rounded-full border border-white/15 text-white/60 hover:border-white/40 hover:text-white transition-colors"
          >
            ‹
          </button>
        </div>

        <div className="grid grid-cols-7 gap-1 mb-2">
          {["ح", "ن", "ث", "ر", "خ", "ج", "س"].map((d) => (
            <div key={d} className="text-center text-xs text-white/30 py-1">
              {d}
            </div>
          ))}
        </div>

        <div className="grid grid-cols-7 gap-1">
          {cells.map((day, i) => {
            if (!day) return <div key={`pad-${i}`} />;

            const cellDate = new Date(viewYear, viewMonth, day);
            cellDate.setHours(0, 0, 0, 0);

            const dateStr = `${viewYear}-${String(viewMonth + 1).padStart(2, "0")}-${String(day).padStart(2, "0")}`;
            const isBeforeMin = cellDate < minAllowedDate;
            const isBlocked = blockedDates?.includes(dateStr);
            const isClosed = isClosedWeekday(cellDate);
            const disabled = isBeforeMin || isBlocked || isClosed;
            const isSelected = form.date === dateStr;
            const isToday = cellDate.getTime() === today.getTime();

            return (
              <button
                key={day}
                type="button"
                disabled={disabled}
                onClick={() => handleDateClick(day)}
                className={`w-9 h-9 mx-auto flex items-center justify-center rounded-lg text-xs font-medium transition-all
                  ${isSelected ? "bg-[var(--color-accent)] text-black font-bold" : ""}
                  ${isToday && !isSelected ? "border border-[var(--color-accent)]/50 text-[var(--color-accent)]" : ""}
                  ${disabled ? "text-white/20 cursor-not-allowed line-through opacity-50" : ""}
                  ${!isSelected && !isToday && !disabled ? "text-white/70 hover:bg-white/10 hover:text-white" : ""}
                `}
              >
                {day}
              </button>
            );
          })}
        </div>

        <Hint>الأيام الباهتة غير متاحة أو محجوزة.</Hint>
        <FieldError message={errors?.date?.message} />
      </div>

      {form.date && (
        <div id="timeStart" tabIndex={-1} className="animate-in fade-in slide-in-from-top-2 duration-300 outline-none">
          <div className="flex items-center justify-between mb-3">
            <p className="text-white/70 text-sm font-medium">
              اختر الفترة المناسبة — {form.date}
            </p>
            {availableSlots.length > 0 && !isDayFullyUnavailable && (
              <button
                type="button"
                onClick={handleSelectAllSlots}
                className="text-xs text-[var(--color-accent)] hover:underline font-medium"
              >
                تحديد كل المواعيد ({availableSlots.length})
              </button>
            )}
          </div>

          {isLoading ? (
            <p className="text-white/50 text-xs">جاري تحميل المواعيد المتاحة...</p>
          ) : !form.space ? (
            <p role="alert" className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-right text-sm text-amber-100">
              اختر المساحة أولاً لعرض المواعيد المتاحة.
            </p>
          ) : error ? (
            <div role="alert" className="flex items-center justify-between gap-3 rounded-2xl border border-red-400/25 bg-red-400/10 px-4 py-3 text-right">
              <p className="text-sm text-red-100">تعذر تحميل المواعيد المتاحة. حاول تحديثها.</p>
              <button
                type="button"
                onClick={() => void refetch()}
                className="shrink-0 rounded-lg border border-red-200/30 px-3 py-1.5 text-xs font-medium text-red-100 hover:bg-red-200/10"
              >
                إعادة المحاولة
              </button>
            </div>
          ) : dayAvailabilityMessage ? (
            <div className="rounded-2xl border border-amber-400/25 bg-amber-400/10 px-4 py-3 text-right">
              <p className="text-amber-100 text-sm font-medium">{dayAvailabilityMessage}</p>
              {summary?.dailyHourLimitReached ? (
                <p className="mt-1 text-amber-100/70 text-xs">
                  تم حجز {summary.bookedHours} ساعات من أصل الحد اليومي المسموح وهو 8 ساعات.
                </p>
              ) : null}
            </div>
          ) : (
            <div className="grid grid-cols-3 sm:grid-cols-4 gap-2">
              {slots.map((slot) => {
                const isDisabled = slot.state !== "available";

                const currentIndex = availableSlots.findIndex(s => s.start === slot.start);
                const startIndex = availableSlots.findIndex(s => s.start === form.timeStart);
                const endIndex = availableSlots.findIndex(s => s.end === form.timeEnd);

                const isStart = form.timeStart === slot.start;
                const isEnd = form.timeEnd === slot.end;
                const isInBetween = !isDisabled && startIndex !== -1 && endIndex !== -1 && currentIndex > startIndex && currentIndex < endIndex;
                const isSelected = !isDisabled && (isStart || isEnd || isInBetween);

                return (
                  <button
                    key={slot.start}
                    type="button"
                    disabled={isDisabled}
                    onClick={() => handleTimeSelect(slot)}
                    title={isDisabled ? SLOT_STATE_LABEL[slot.state] : undefined}
                    className={`py-2 px-3 rounded-xl text-xs font-medium border transition-all
                      ${isSelected
                        ? "border-[var(--color-accent)] bg-[var(--color-accent)]/20 text-[var(--color-accent)] font-bold shadow-sm"
                        : isDisabled
                          ? "border-white/5 bg-white/[0.02] text-white/25 cursor-not-allowed line-through"
                          : "border-white/10 bg-white/5 backdrop-blur-md text-white/50 hover:border-white/30 hover:text-white"
                      }
                    `}
                  >
                    <span className="block" dir="rtl">{formatSlotRange12h(slot.start, slot.end)}</span>
                    {isDisabled && (
                      <span className="block text-[10px] text-white/30 mt-0.5">
                        {SLOT_STATE_LABEL[slot.state]}
                      </span>
                    )}
                  </button>
                );
              })}
            </div>
          )}

          <Hint>يمكنك النقر على موعد البداية ثم موعد النهاية لتحديد عدة ساعات متتالية، أو استخدام زر "تحديد كل المواعيد". المواعيد المشطوبة محجوزة أو غير متاحة.</Hint>
          <FieldError message={errors?.timeStart?.message} />
        </div>
      )}
    </div>
  );
}
