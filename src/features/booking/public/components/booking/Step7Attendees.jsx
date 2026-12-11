"use client";

import { StepHeading, NumberStepper } from "./BookingShared";

export function Step7Attendees({ form, setField }) {
  return (
    <div>
      <StepHeading
        step={7} total={10}
        title="كام شخص هيكون موجود معاك في الجلسة؟"
        subtitle="هذا يساعدنا نجهز المساحة والكراسي والإضاءة بالشكل المناسب"
      />

      <div className="flex flex-col items-center justify-center py-12">
        <NumberStepper
          value={form.attendees}
          onChange={(v) => setField("attendees", v)}
          min={1}
          max={10}
          hint="عدد الأفراد يشمل المضيف والضيوف وأي شخص سيظهر أمام الكاميرا."
        />

        {/* Visual indicator */}
        <div className="mt-10 flex items-end gap-1">
          {Array.from({ length: 10 }, (_, i) => i + 1).map((n) => (
            <div
              key={n}
              className={`w-6 h-6 rounded-full border-2 flex items-center justify-center text-[10px] transition-all duration-200
                ${n <= form.attendees ? "border-[var(--color-accent)] bg-[var(--color-accent)]/20 text-[var(--color-accent)]" : "border-white/10 text-white/20"}`}
            >
              {n <= form.attendees ? "👤" : ""}
            </div>
          ))}
        </div>
        <p className="text-white/30 text-xs mt-4">
          {form.attendees === 10 ? "10 أفراد أو أكثر" : `${form.attendees} ${form.attendees === 1 ? "شخص" : "أشخاص"}`}
        </p>
      </div>
    </div>
  );
}



