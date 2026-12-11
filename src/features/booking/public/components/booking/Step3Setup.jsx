"use client";

import { SelectCard, StepHeading, FieldError } from "./BookingShared";
import useSetups from "@/features/studio-admin/hooks/useSetups";
import {
  findSetupByReference,
  getSetupCode,
  setupMatchesSession,
} from "@/lib/booking/setup-catalog";

export function Step3Setup({ form, setField, errors }) {
  const { setups = [], isLoading, isError } = useSetups();
  const selectedSession = form?.session || "";
  const options = setups
    .filter((setup) => setup.is_client_visible !== false)
    .filter((setup) => setupMatchesSession(setup, selectedSession));

  const selectedOption = findSetupByReference(options, form.setup);

  return (
    <div>
      <StepHeading
        step={4}
        total={11}
        title="اختار شكل السيت أب اللي يعجبك"
        subtitle="اختار الكود والاسم المناسبين لجلسة التصوير"
      />
      <div id="setup" tabIndex={-1} className="grid grid-cols-1 sm:grid-cols-2 gap-4 outline-none">
        {isLoading && [0, 1].map((item) => (
          <div key={item} className="h-56 rounded-2xl border border-white/10 bg-white/5 animate-pulse" />
        ))}
        {isError && !isLoading && (
          <p role="alert" className="col-span-full rounded-2xl border border-red-400/30 bg-red-400/10 p-6 text-center text-sm text-red-200">
            تعذر تحميل بيانات السيت أب حالياً. حاول مرة أخرى بعد قليل.
          </p>
        )}
        {!isLoading && options.map((setup) => {
          const setupCode = getSetupCode(options, setup.id) || setup.setup_key;

          return (
            <SelectCard
              key={setup.id}
              selected={selectedOption?.id === setup.id}
              onClick={() => setField("setup", setup.id)}
              className="h-full"
              aria-pressed={selectedOption?.id === setup.id}
            >
              <div className="space-y-3">
                <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#10212b]">
                  {setup.thumbnail_url ? (
                    <img
                      src={setup.thumbnail_url}
                      alt={setup.setup_name_ar}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#12313b,#1d5660)]">
                      <span className="text-2xl font-black tracking-widest text-white/70">{setupCode}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-white">{setup.setup_name_ar}</h3>
                  <span className="shrink-0 rounded bg-white/10 px-2 py-1 font-mono text-xs text-[var(--color-accent)]">{setupCode}</span>
                </div>
                {setup.description && <p className="text-xs leading-relaxed text-white/50">{setup.description}</p>}
              </div>
            </SelectCard>
          );
        })}
      </div>
      {!isLoading && options.length === 0 && (
        <p className="mt-4 rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-white/55">
          لا توجد سيت أب متوافقة، اختر Custom لتجهيز سيت أب مخصص.
        </p>
      )}
      <FieldError message={errors?.setup?.message} />
    </div>
  );
}
