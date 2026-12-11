"use client";

import { CheckIcon, LightIcon } from "@/features/studio/shared/icons";

/** Progress bar + step label strip */
export function BookingProgress({ currentStep, totalSteps, steps }) {
  const activeIndex = steps.findIndex((step) => step.id === currentStep);
  const activeStepNumber = activeIndex !== -1 ? activeIndex + 1 : 1;
  const visibleStepCount = steps.length || totalSteps || 1;
  const pct = Math.round((activeStepNumber / visibleStepCount) * 100);

  return (
    <div className="w-full space-y-4">
      {/* Bar */}
      <div className="flex items-center justify-between gap-4">
        <div className="flex items-center gap-2">
          <span className="px-2 py-0.5 rounded bg-[var(--color-accent)]/15 text-[11px] text-[var(--color-accent)] font-bold tracking-wider">
            الخطوة {activeStepNumber} من {visibleStepCount}
          </span>
        </div>
        <span className="text-[11px] text-white/50 font-bold tracking-widest">{pct}%</span>
      </div>

      <div className="relative w-full h-1.5 bg-white/5 rounded-full overflow-hidden border border-white/5">
        <div
          className="h-full rounded-full transition-all duration-700 ease-out shadow-[0_0_12px_var(--color-accent)]"
          style={{
            width: `${pct}%`,
            background: "linear-gradient(90deg, var(--color-accent), var(--color-accent-dark))",
          }}
        />
      </div>

      {/* Scrollable step pills */}
      <div className="flex gap-2 overflow-x-auto pb-2 pt-1 scrollbar-none mask-image">
        {steps.map((s, index) => {
          const done = index < activeIndex;
          const active = s.id === currentStep;
          return (
            <div
              key={s.id}
              className={`shrink-0 flex items-center gap-1.5 px-3 py-1.5 rounded-xl text-[10px] font-bold tracking-wide border transition-all duration-300
                ${active
                  ? "bg-[var(--color-accent)]/15 border-[var(--color-accent)]/40 text-[var(--color-accent)] shadow-[0_0_15px_rgba(69,183,186,0.15)]"
                  : ""
                }
                ${done
                  ? "bg-white/[0.03] backdrop-blur-md border-white/5 text-[var(--color-accent)] opacity-85"
                  : ""
                }
                ${!active && !done
                  ? "bg-transparent border-transparent text-white/20"
                  : ""
                }
              `}
            >
              {done && <span className="text-[9px] scale-110">✓</span>}
              {s.title || s.label}
            </div>
          );
        })}
      </div>
    </div>
  );
}

/** Navigation buttons (Back / Next) */
export function BookingNav({ onBack, onNext, isFirst, isLast, isSubmitting }) {
  return (
    <div className="flex items-center justify-between gap-4 pt-6 border-t border-white/5 mt-8">
      <button
        type="button"
        onClick={onBack}
        disabled={isFirst}
        className="flex items-center gap-2 px-6 py-3 rounded-xl border border-white/10 text-white/50 bg-white/[0.02] backdrop-blur-md hover:text-white hover:border-white/20 transition-all duration-300 disabled:opacity-0 disabled:pointer-events-none text-xs font-semibold"
      >
        ← رجوع
      </button>

      <button
        type="button"
        onClick={onNext}
        disabled={isSubmitting}
        className="flex items-center gap-2 px-8 py-3 rounded-xl text-xs font-bold transition-all duration-300 disabled:opacity-60 hover:shadow-[0_0_25px_var(--color-accent)] hover:scale-[1.02] active:scale-[0.98]"
        style={{
          background: "linear-gradient(135deg, var(--color-accent), var(--color-accent-dark))",
          color: "#000",
        }}
      >
        {isSubmitting ? (
          <span className="flex items-center gap-2">
            <svg className="animate-spin w-4 h-4" viewBox="0 0 24 24" fill="none">
              <circle className="opacity-25" cx="12" cy="12" r="10" stroke="currentColor" strokeWidth="4" />
              <path className="opacity-75" fill="currentColor" d="M4 12a8 8 0 018-8v8z" />
            </svg>
            جاري الإرسال...
          </span>
        ) : isLast ? (
          "إرسال الطلب ✓"
        ) : (
          "التالي →"
        )}
      </button>
    </div>
  );
}

/** Reusable card-style selection item */
export function SelectCard({ selected, onClick, children, className = "", ...rest }) {
  return (
    <button
      type="button"
      onClick={onClick}
      className={`w-full text-right rounded-2xl border p-5 transition-all duration-300 cursor-pointer group relative overflow-hidden backdrop-blur-xl
        ${selected
          ? "border-[var(--color-accent)]/50 bg-[var(--color-accent)]/[0.08] shadow-[0_0_30px_rgba(69,183,186,0.12),inset_0_1px_0_rgba(255,255,255,0.05)]"
          : "border-white/5 bg-white/[0.02] hover:border-white/15 hover:bg-white/[0.05] hover:shadow-[0_8px_32px_rgba(0,0,0,0.4)]"
        } ${className}`}
      {...rest}
    >
      {/* Highlight glow on card corner for selected items */}
      {selected && (
        <div className="absolute top-0 right-0 w-16 h-16 bg-[var(--color-accent)]/10 rounded-full blur-xl pointer-events-none" />
      )}
      {children}
    </button>
  );
}

/** Inline validation error text -- shown under a field once its step has been validated. */
export function FieldError({ message }) {
  if (!message) return null;
  return (
    <p role="alert" className="mt-2 text-[11px] text-red-400 font-medium flex items-center gap-1.5">
      <span className="material-symbols-outlined text-[13px]">error</span>
      {message}
    </p>
  );
}

/** Step heading */
export function StepHeading({ step, total, title, subtitle }) {
  return (
    <div className="mb-8 space-y-1">
      <div className="flex items-center gap-2">
        <span className="hidden text-[9px] font-bold text-[var(--color-accent)] tracking-widest uppercase bg-[var(--color-accent)]/10 px-2 py-0.5 rounded border border-[var(--color-accent)]/25">
          الخطوة {step} / {total}
        </span>
      </div>
      <h2 className="text-xl sm:text-2xl font-bold text-white tracking-wide pt-1">{title}</h2>
      {subtitle && <p className="text-white/45 text-xs sm:text-sm leading-relaxed">{subtitle}</p>}
    </div>
  );
}

/** Small hint / tip block */
export function Hint({ children }) {
  return (
    <div className="flex items-start gap-2.5 mt-4 text-[11px] text-white/40 leading-relaxed bg-white/[0.01] border border-white/5 backdrop-blur-md rounded-xl p-3">
      <span className="shrink-0 mt-0.5">
        <LightIcon className="w-3.5 h-3.5 text-[var(--color-accent)] opacity-70 animate-pulse" />
      </span>
      <span>{children}</span>
    </div>
  );
}

/** Checkbox row */
export function CheckRow({ id, label, hint, checked, onChange, meta = null }) {
  return (
    <label htmlFor={id} className="flex items-start gap-3.5 cursor-pointer group p-3 rounded-xl hover:bg-white/[0.02] transition-colors">
      <div className="mt-0.5 shrink-0">
        <input
          id={id}
          type="checkbox"
          checked={checked}
          onChange={(e) => onChange(e.target.checked)}
          className="sr-only"
        />
        <div
          className={`w-5 h-5 rounded-lg border-2 flex items-center justify-center transition-all duration-300
            ${checked
              ? "border-[var(--color-accent)] bg-[var(--color-accent)] shadow-[0_0_10px_rgba(69,183,186,0.4)]"
              : "border-white/10 bg-white/[0.01] group-hover:border-white/30"
            }`}
        >
          {checked && (
            <svg className="w-3 h-3 text-black" fill="currentColor" viewBox="0 0 12 12">
              <path d="M10 3L5 8.5 2 5.5" stroke="currentColor" strokeWidth="2.5" strokeLinecap="round" strokeLinejoin="round" fill="none" />
            </svg>
          )}
        </div>
      </div>
      <div className="min-w-0 flex-1">
        <div className="flex items-start justify-between gap-3">
          <p className="text-white/80 text-xs font-semibold group-hover:text-white transition-colors">{label}</p>
          {meta ? (
            <span className="shrink-0 rounded-full border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/10 px-2 py-0.5 text-[10px] font-bold text-[var(--color-accent)]">
              {meta}
            </span>
          ) : null}
        </div>
        {hint && <p className="text-white/30 text-[10px] mt-0.5 leading-relaxed">{hint}</p>}
      </div>
    </label>
  );
}

/** Stepper number control */
export function NumberStepper({ value, onChange, min = 1, max = 10, label, hint }) {
  return (
    <div className="space-y-4">
      {label && <p className="text-white/70 text-xs font-semibold tracking-wider uppercase">{label}</p>}
      <div className="flex items-center justify-center">
        <div className="flex justify-center items-center gap-5">
          <button
            type="button"
            onClick={() => onChange(Math.max(min, value - 1))}
            disabled={value <= min}
            className="w-10 h-10 rounded-xl border border-white/10 text-white/50 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] bg-white/[0.01] hover:bg-[var(--color-accent)]/5 hover:scale-105 active:scale-95 transition-all disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center text-lg font-bold"
          >
            −
          </button>
          <span className="text-3xl font-extrabold text-white w-12 text-center tabular-nums tracking-tighter">
            {value}{value >= max ? "+" : ""}
          </span>
          <button
            type="button"
            onClick={() => onChange(Math.min(max, value + 1))}
            disabled={value >= max}
            className="w-10 h-10 rounded-xl border border-white/10 text-white/50 hover:border-[var(--color-accent)] hover:text-[var(--color-accent)] bg-white/[0.01] hover:bg-[var(--color-accent)]/5 hover:scale-105 active:scale-95 transition-all disabled:opacity-20 disabled:cursor-not-allowed flex items-center justify-center text-lg font-bold"
          >
            +
          </button>
        </div>
      </div>
      {hint && <p className="text-white/30 text-[10px] leading-relaxed">{hint}</p>}
    </div>
  );
}
