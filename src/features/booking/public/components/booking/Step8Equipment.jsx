"use client";

import { CameraIcon, VideoIcon, InterviewIcon } from "@/features/studio/shared/icons";
import { SelectCard, StepHeading, Hint, FieldError } from "./BookingShared";

const EQUIPMENT_OPTIONS = [
  {
    id: "space-only",
    label: "المساحة فقط (Studio Only)",
    desc: "بدون معدات — مثالي لو معك معداتك الخاصة",
    icon: <CameraIcon className="w-8 h-8 text-[var(--color-accent)]" />,
  },
  {
    id: "space-with-equipment",
    label: "المساحة + المعدات",
    desc: "كاميرات وإضاءة وميكروفونات مدرجة في الحجز",
    icon: <VideoIcon className="w-8 h-8 text-[var(--color-accent)]" />,
  },
];

const PHOTOGRAPHER_OPTIONS = [
  {
    id: "yes",
    label: "نعم، أحتاج مصور من عندكم",
    icon: <CameraIcon className="w-6 h-6 text-[var(--color-accent)]" />,
  },
  {
    id: "no",
    label: "لا، معي مصوري الخاص",
    icon: <InterviewIcon className="w-6 h-6 text-[var(--color-accent)]" />,
  },
];

export function Step8Equipment({ form, setField, errors }) {
  return (
    <div>

      <StepHeading
        step={8}
        total={10}
        title="هل تحتاج المساحة فقط أم المعدات أيضاً؟"
        subtitle="هذا التمييز مهم جداً لتحديد السعر النهائي"
      />

      {/* Equipment options */}

      <div
        id="equipment_option"
        tabIndex={-1}
        className="grid grid-cols-1 sm:grid-cols-2 gap-3 mb-8 outline-none"
      >

        {EQUIPMENT_OPTIONS.map((opt) => (

          <SelectCard

            key={opt.id}

            selected={form.equipment_option === opt.id}

            onClick={() =>
              setField("equipment_option", opt.id)
            }

          >

            <div className="mb-2">
              {opt.icon}
            </div>


            <h3 className="text-white font-semibold text-sm mb-1">
              {opt.label}
            </h3>


            <p className="text-white/40 text-xs">
              {opt.desc}
            </p>


          </SelectCard>

        ))}

      </div>


      <FieldError message={errors?.equipment_option?.message} />



      {/* Photographer question */}

      <div>

        <p className="text-white/70 text-sm font-medium mb-3">
          هل تحتاج مصور من عندنا؟
        </p>

        <div
          id="needs_photographer"
          tabIndex={-1}
          className="grid grid-cols-1 sm:grid-cols-2 gap-3 outline-none"
        >
          {PHOTOGRAPHER_OPTIONS.map((opt) => (

            <button

              key={opt.id}

              type="button"

              onClick={() =>
                setField("needs_photographer", opt.id)
              }

              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 text-right

                ${form.needs_photographer === opt.id

                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent)]"

                  : "border-white/10 bg-white/5 backdrop-blur-md text-white/60 hover:border-white/25"

                }

              `}

            >

              <span className="shrink-0">
                {opt.icon}
              </span>


              <span className="text-sm font-medium">
                {opt.label}
              </span>


            </button>

          ))}

        </div>

        <FieldError message={errors?.needs_photographer?.message} />

        <Hint>
          لو احتجت مصور من عندنا سنضيف تكلفته لعرض السعر الذي سنرسله لك.
        </Hint>


      </div>


    </div>
  );
}