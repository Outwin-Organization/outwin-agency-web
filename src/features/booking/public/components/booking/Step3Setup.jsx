"use client";

import { SelectCard, StepHeading, FieldError } from "./BookingShared";
import { SETUPS } from "@/features/studio/data";
import useSetups from "@/features/studio-admin/hooks/useSetups";

export function Step3Setup({ form, setField, errors }) {
  const { setups = [] } = useSetups();
  const catalogOptions = SETUPS.map((setup) => {
    const catalogSetup = setups.find((item) => item.setup_key === setup.code);
    return {
      ...setup,
      id: setup.code,
      value: setup.code,
      description: catalogSetup?.description,
      thumbnail_url: catalogSetup?.thumbnail_url,
    };
  });
  const customSetup = setups.find((setup) => setup.setup_key === "custom");
  const options = [...catalogOptions, {
    id: "custom",
    code: "custom",
    name: customSetup?.setup_name_ar || "سيت أب مخصص",
    value: "custom",
    icon: SETUPS[0].icon,
    description: customSetup?.description,
    thumbnail_url: customSetup?.thumbnail_url,
  }];
  const selectedOption = options.find((setup) => setup.value === form.setup) || null;

  return (
    <div>
      <StepHeading
        step={4}
        total={11}
        title="اختار شكل السيت أب اللي يعجبك"
        subtitle="اختار الكود والاسم المناسبين لجلسة التصوير"
      />
      <div id="setup" tabIndex={-1} className="grid grid-cols-1 sm:grid-cols-2 gap-4 outline-none">
        {options.map((setup) => {
          return (
            <SelectCard
              key={setup.id}
              selected={selectedOption?.id === setup.id}
              onClick={() => setField("setup", setup.value)}
              className="h-full"
              aria-pressed={selectedOption?.id === setup.id}
            >
              <div className="space-y-3">
                <div className="aspect-[16/9] overflow-hidden rounded-xl border border-white/10 bg-[#10212b]">
                  {setup.thumbnail_url ? (
                    <img
                      src={setup.thumbnail_url}
                      alt={setup.name}
                      className="h-full w-full object-cover"
                      loading="lazy"
                    />
                  ) : (
                    <div className="flex h-full items-center justify-center bg-[linear-gradient(135deg,#12313b,#1d5660)]">
                      <span className="text-2xl font-black tracking-widest text-white/70">{setup.code}</span>
                    </div>
                  )}
                </div>
                <div className="flex items-center justify-between gap-3">
                  <h3 className="text-sm font-bold text-white">{setup.name}</h3>
                  <span className="shrink-0 rounded bg-white/10 px-2 py-1 font-mono text-xs text-[var(--color-accent)]">{setup.code}</span>
                </div>
                {setup.description && <p className="text-xs leading-relaxed text-white/50">{setup.description}</p>}
              </div>
            </SelectCard>
          );
        })}
      </div>
      <FieldError message={errors?.setup?.message} />
    </div>
  );
}
