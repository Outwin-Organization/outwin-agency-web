"use client";

import { SelectCard, StepHeading, FieldError } from "./BookingShared";
import { SERVICES_LIST } from "@/features/booking/public/data/booking-data";
import useService from "@/features/studio-admin/hooks/use-service";

export function Step2Service({ form, setField, errors }) {
  const { services = [], isLoading } = useService();
  const availableServices = SERVICES_LIST.flatMap((definition) => {
    const service = services.find((item) => item.service_key === definition.id);
    return service ? [{ ...definition, label: service.service_name_ar }] : [];
  });
  return (
    <div>
      <StepHeading
        step={2}
        total={10}
        title="إيه نوع المحتوى اللي عايز تصوّره؟"
        subtitle="اختر الخدمة الأقرب لاحتياجك"
      />
<div
        id="service"
        tabIndex={-1}
        className="mt-4 grid grid-cols-1 sm:grid-cols-2 gap-3 outline-none"
      >
        {isLoading && <p className="col-span-full text-sm text-white/55">جاري تحميل الخدمات...</p>}
        {availableServices.map((serviceItem) => (
          <SelectCard
            key={serviceItem.id}
            selected={form.service === serviceItem.id}
            onClick={() => {
              setField("service", serviceItem.id);
              setField("session", "");
              setField("session_price", 0);
              setField("setup", "");
            }}
          >
            <div className="flex flex-col items-center relative">
              <span className="mb-2 shrink-0">
                {serviceItem.icon}
              </span>

              <span className="text-white font-medium text-xs text-center">
                {serviceItem.label}
              </span>

              {form.service === serviceItem.id && (
                <svg
                  className="w-4 h-4 text-[var(--color-accent)] absolute top-2 right-2"
                  fill="currentColor"
                  viewBox="0 0 20 20"
                >
                  <path
                    fillRule="evenodd"
                    d="M16.707 5.293a1 1 0 010 1.414l-8 8a1 1 0 01-1.414 0l-4-4a1 1 0 011.414-1.414L8 12.586l7.293-7.293a1 1 0 011.414 0z"
                    clipRule="evenodd"
                  />
                </svg>
              )}
            </div>
          </SelectCard>
        ))}
      </div>

      <FieldError message={errors?.service?.message} />
    </div>
  );
}
