"use client";

import { SelectCard, StepHeading, FieldError } from "./BookingShared";
import { getSessionOptions, enrichSessionsWithPrices } from "@/lib/booking/session-catalog";
import useSpace from "@/features/studio-admin/hooks/use-space";
import useService from "@/features/studio-admin/hooks/use-service";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";

export function Step3Session({ form, setField, errors }) {
  const { spaces = [] } = useSpace();
  const { services = [] } = useService();
  const { priceConfigs = [], isLoading: isPricesLoading } = usePriceConfigs();

  const selectedSpace = spaces.find((space) => space.id === form?.space);
  const spaceKey = selectedSpace?.space_key || form?.space || "";
  const serviceKey = services.find((service) => service.id === form?.service)?.service_key ?? form?.service;
  const baseSessions = getSessionOptions(serviceKey || "", spaceKey);

  // Enrich sessions with real-time prices from price_config
  const sessions = enrichSessionsWithPrices(baseSessions, priceConfigs);

  return (
    <div>
      <StepHeading
        step={3}
        total={11}
        title="اختار الباقة المناسبة لك"
        subtitle="اختار الجلسة التي تناسب المكان ونوع المحتوى"
      />

      <div id="session" tabIndex={-1} className="grid grid-cols-1 md:grid-cols-2 gap-4 outline-none">
        {isPricesLoading && (
          <p className="col-span-full text-center text-sm text-white/55">جاري تحميل الأسعار...</p>
        )}

        {!isPricesLoading && sessions.map((session) => (
          <SelectCard
            key={session.key}
            selected={form.session === session.key}
            onClick={() => {
              setField("session", session.key);
              setField("session_price", session.pricePerHour);
              if (form.session !== session.key) setField("setup", "");
            }}
            className="h-full"
            aria-pressed={form.session === session.key}
          >
            <div className="flex h-full flex-col gap-4">
              <div className="flex items-start justify-between gap-3">
                <div>
                  <h3 className="text-base font-bold text-white">{session.name}</h3>
                  <p className="mt-1 text-xs text-white/45">{session.description}</p>
                </div>
                <div className="shrink-0 text-left">
                  <span className="block text-xl font-extrabold text-[var(--color-accent)]">
                    {session.priceLabel ?? `${session.pricePerHour.toLocaleString("ar-EG")} ج`}
                  </span>
                  <span className="text-[10px] text-white/40">{session.priceUnitLabel ?? "/ساعة"}</span>
                </div>
              </div>
              <ul className="mt-auto space-y-2 border-t border-white/10 pt-3">
                {session.features.map((feature) => (
                  <li key={feature} className="flex items-start gap-2 text-xs leading-relaxed text-white/60">
                    <span className="mt-1.5 h-1.5 w-1.5 shrink-0 rounded-full bg-[var(--color-accent)]" />
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </div>
          </SelectCard>
        ))}
        {!isPricesLoading && sessions.length === 0 && (
          <p className="col-span-full rounded-2xl border border-white/10 bg-white/5 p-6 text-center text-sm text-white/55">
            لا توجد باقات متاحة لهذا المكان ونوع المحتوى حالياً.
          </p>
        )}
      </div>
      <FieldError message={errors?.session?.message} />
    </div>
  );
}
