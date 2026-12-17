"use client";

import { VideoIcon, CameraIcon } from "@/features/studio/shared/icons";
import { StepHeading, Hint, FieldError } from "./BookingShared";
import { RAW_MEDIA_DELIVERY_OPTIONS } from "@/lib/booking/raw-media-delivery";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";
import { EDITING_TYPES } from "@/lib/booking/editing-catalog";
import { CUSTOM_SETUP_ADDONS, customSetupAddonPriceLabel } from "@/lib/booking/custom-setup-addons";

export function Step9Addons({ form, setField, errors }) {
  const { priceConfigs = [], isLoading: isPricesLoading } = usePriceConfigs();
  const teleprompterAddon = CUSTOM_SETUP_ADDONS.find((addon) => addon.field === "custom_teleprompter");
  const teleprompterLabel = priceConfigs.find(
    (config) => config.key === teleprompterAddon?.priceKey && (config.is_active ?? true)
  )?.name_ar ?? teleprompterAddon?.label;
  const teleprompterPrice = teleprompterAddon
    ? customSetupAddonPriceLabel(priceConfigs, teleprompterAddon)
    : null;

  // Get price for editing type
  const getEditingPrice = (priceKey) => {
    if (isPricesLoading) return "...";
    const config = priceConfigs.find((c) => c.key === priceKey);
    return config ? `${Number(config.price).toLocaleString("ar-EG")} ج` : "";
  };
  return (
    <div>
      <StepHeading
        step={9} total={10}
        title="خدمات إضافية (Add-Ons)"
        subtitle="اختر ما يناسبك من خدمات إضافية"
      />

      {teleprompterAddon && (
        <div className="mb-6 rounded-2xl border border-white/8 bg-white/3 p-4">
          <CheckRow
            id="custom_teleprompter"
            label={teleprompterLabel}
            hint="شاشة تساعدك تقرأ السكريبت أثناء التصوير مباشرة من أمام الكاميرا"
            checked={form.custom_teleprompter}
            onChange={(value) => setField("custom_teleprompter", value)}
            meta={teleprompterPrice}
          />
        </div>
      )}

      {/* Editing question */}
      <div className="mb-6">
        <p className="text-white/70 text-sm font-medium mb-3">
          هل تحتاج خدمة مونتاج إضافية؟
        </p>

        <div id="needs_editing" tabIndex={-1} className="grid grid-cols-1 sm:grid-cols-2 gap-3 outline-none">
          {[
            { id: "yes", label: "نعم، أريد مونتاج", icon: <VideoIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
            { id: "no", label: "لا، تصوير فقط", icon: <CameraIcon className="w-6 h-6 text-[var(--color-accent)]" /> },
          ].map((opt) => (
            <button
              key={opt.id}
              type="button"
              onClick={() => {
                setField("needs_editing", opt.id);
                if (opt.id === "no") setField("editing_type", "");
                if (opt.id === "yes") setField("raw_media_delivery", null);
              }}
              className={`flex items-center gap-3 p-4 rounded-2xl border transition-all duration-200 text-right
                ${form.needs_editing === opt.id
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-[var(--color-accent)]"
                  : "border-white/10 bg-white/5 backdrop-blur-md text-white/60 hover:border-white/25"
                }`}
            >
              <span className="shrink-0">{opt.icon}</span>
              <span className="text-sm font-medium">{opt.label}</span>
            </button>
          ))}
        </div>

        <FieldError message={errors?.needs_editing?.message} />
      </div>


      {/* Editing type dropdown (shown only if "yes") */}
      {form.needs_editing === "yes" && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <p className="text-white/70 text-sm font-medium mb-3">
            نوع المونتاج
          </p>

          <div id="editing_type" tabIndex={-1} className="grid grid-cols-1 sm:grid-cols-3 gap-2 outline-none">
            {EDITING_TYPES.map((type) => {
              const price = getEditingPrice(type.priceKey);
              return (
                <button
                  key={type.id}
                  type="button"
                  onClick={() => setField("editing_type", type.id)}
                  className={`py-3 px-4 rounded-xl text-sm font-medium border transition-all duration-150
                    ${form.editing_type === type.id
                      ? "border-[var(--color-accent)] bg-[var(--color-accent)]/20 text-[var(--color-accent)]"
                      : "border-white/10 bg-white/5 backdrop-blur-md text-white/50 hover:border-white/30 hover:text-white"
                    }`}
                >
                  <div className="text-center">
                    <div>{priceConfigs.find((config) => config.key === type.priceKey && config.is_active)?.name_ar ?? type.label}</div>
                    {price && (
                      <div className="text-xs mt-1 opacity-70">
                        {price}
                      </div>
                    )}
                  </div>
                </button>
              );
            })}
          </div>

          <FieldError message={errors?.editing_type?.message} />

          <Hint>
            سيتواصل معك فريق المونتاج لتحديد التفاصيل بعد إرسال الطلب.
          </Hint>
        </div>
      )}

      {form.needs_editing === "no" && (
        <div className="animate-in fade-in slide-in-from-top-2 duration-300">
          <p className="text-white/70 text-sm font-medium mb-3">كيف تفضل استلام الملفات الخام؟</p>
          <div id="raw_media_delivery" tabIndex={-1} className="grid grid-cols-1 sm:grid-cols-3 gap-2 outline-none">
            {RAW_MEDIA_DELIVERY_OPTIONS.map((option) => (
              <button
                key={option.value}
                type="button"
                onClick={() => setField("raw_media_delivery", option.value)}
                className={`py-3 px-4 rounded-xl text-sm font-medium border transition-all duration-150
                  ${form.raw_media_delivery === option.value
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/20 text-[var(--color-accent)]"
                    : "border-white/10 bg-white/5 backdrop-blur-md text-white/50 hover:border-white/30 hover:text-white"
                  }`}
              >
                {option.label}
              </button>
            ))}
          </div>
          <FieldError message={errors?.raw_media_delivery?.message} />
          <Hint>يجب على العميل توفير الهارد الخارجي أو الفلاشة عند اختيار أحدهما.</Hint>
        </div>
      )}
    </div>
  );
}
