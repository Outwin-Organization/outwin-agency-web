"use client";

import { useMemo } from "react";
import { usePriceConfigs } from "@/features/studio-admin/hooks/use-price-configs";
import { CUSTOM_SETUP_ADDONS, customSetupAddonPriceLabel } from "@/lib/booking/custom-setup-addons";
import { StepHeading, Hint, CheckRow } from "./BookingShared";

export function Step4CustomSetup({ form, setField }) {
  const { priceConfigs } = usePriceConfigs();
  const addonLabels = Object.fromEntries(CUSTOM_SETUP_ADDONS.map((addon) => [
    addon.field,
    priceConfigs.find((config) => config.key === addon.priceKey && config.is_active)?.name_ar ?? addon.label,
  ]));
  const addonPrices = useMemo(
    () =>
      Object.fromEntries(
        CUSTOM_SETUP_ADDONS.map((addon) => [addon.field, customSetupAddonPriceLabel(priceConfigs, addon)])
      ),
    [priceConfigs]
  );

  return (
    <div>
      <StepHeading
        step={5}
        total={11}
        title="خلّينا نفهم احتياجك بالتفصيل"
        subtitle="أخبرنا بالمعدات التي تحتاجها لجلستك المخصصة"
      />

      <div className="mb-6">
        <label className="block text-white/70 text-sm font-medium mb-2">
          عدد الكاميرات المطلوب
        </label>

        <div className="flex gap-2 flex-wrap">
          {["1", "2", "3", "4+"].map((cameraCount) => (
            <button
              key={cameraCount}
              type="button"
              onClick={() => setField("custom_cameras", cameraCount)}
              className={`w-14 h-12 rounded-xl border text-sm font-bold transition-all duration-200
                ${form.custom_cameras === cameraCount
                  ? "border-[var(--color-accent)] bg-[var(--color-accent)]/20 text-[var(--color-accent)]"
                  : "border-white/15 bg-white/5 backdrop-blur-md text-white/60 hover:border-white/30"
                }`}
            >
              {cameraCount}
            </button>
          ))}
        </div>

        <Hint>
          حدد عدد الكاميرات اللي تتخيل إنها مناسبة لمحتواك — لو غير متأكد، فريقنا يقدر يساعدك بعد ما تبعت الطلب.
        </Hint>
      </div>

      <div className="space-y-5 mb-6 p-4 rounded-2xl border border-white/8 bg-white/3">
        <CheckRow
          id="custom_podcast_mic"
          label={addonLabels.custom_podcast_mic}
          hint="ميكروفونات إضافية لتسجيل أكثر من ضيف بجودة نقية"
          checked={form.custom_podcast_mic}
          onChange={(value) => setField("custom_podcast_mic", value)}
          meta={addonPrices.custom_podcast_mic}
        />

        <div className="border-t border-white/8" />

        <CheckRow
          id="custom_extra_lighting"
          label={addonLabels.custom_extra_lighting}
          hint="لو محتاج إضاءة خاصة بخلاف الإعداد الأساسي (مثلاً إضاءة درامية أو Softbox أو RGB)"
          checked={form.custom_extra_lighting}
          onChange={(value) => setField("custom_extra_lighting", value)}
          meta={addonPrices.custom_extra_lighting}
        />

        <div className="border-t border-white/8" />

        <CheckRow
          id="custom_teleprompter"
          label={addonLabels.custom_teleprompter}
          hint="شاشة تساعدك تقرأ السكريبت أثناء التصوير مباشرة من أمام الكاميرا"
          checked={form.custom_teleprompter}
          onChange={(value) => setField("custom_teleprompter", value)}
          meta={addonPrices.custom_teleprompter}
        />

        <div className="border-t border-white/8" />

        <CheckRow
          id="custom_gimbal"
          label={addonLabels.custom_gimbal}
          hint="لو عايز لقطات بها حركة كاميرا سلسة بدل اللقطات الثابتة"
          checked={form.custom_gimbal}
          onChange={(value) => setField("custom_gimbal", value)}
          meta={addonPrices.custom_gimbal}
        />

        <div className="border-t border-white/8" />

        <CheckRow
          id="custom_decoration"
          label={addonLabels.custom_decoration}
          hint="تجهيز ديكور خاص أو عناصر بصرية مخصصة لمحتواك"
          checked={form.custom_decoration}
          onChange={(value) => setField("custom_decoration", value)}
          meta={addonPrices.custom_decoration}
        />

      </div>

      <div>
        <label
          className="block text-white/70 text-sm font-medium mb-2"
          htmlFor="custom_notes"
        >
          ملاحظات إضافية
        </label>

        <textarea
          id="custom_notes"
          value={form.custom_notes}
          onChange={(e) => setField("custom_notes", e.target.value)}
          rows={4}
          placeholder="اكتب أي تفصيلة تانية تحس إنها مهمة لجلستك ومش موجودة في الخيارات..."
          className="w-full bg-white/5 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[var(--color-accent)]/50 focus:bg-[var(--color-accent)]/5 transition-all duration-200 resize-none"
        />
      </div>
    </div>
  );
}
