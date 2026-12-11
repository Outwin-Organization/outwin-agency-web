"use client";

import { SPACE_ICONS } from "@/shared/components/space-icons";
import { SelectCard, StepHeading, FieldError } from "./BookingShared";
import useSpace from "@/features/studio-admin/hooks/use-space";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";
import { getPhotographerRentalPrice } from "@/lib/booking/session-catalog";

export function Step1Space({ form, setField, errors }) {
  const { spaces, isLoading } = useSpace();
  const { priceConfigs = [], isLoading: isPricesLoading } = usePriceConfigs();
  const isPhotographer = form.customer_type === "photographer";

  function selectSpace(spaceId) {
    if (form.space !== spaceId) {
      setField("session", "");
      setField("session_price", 0);
      setField("setup", "");
    }
    setField("space", spaceId);

    // Store space_key for price calculation
    const selectedSpace = spaces?.find(s => s.id === spaceId);
    if (selectedSpace) {
      setField("space_key", selectedSpace.space_key || selectedSpace.id);
    }

    if (spaceId !== "outdoor") {
      setField("location_address", "");
      setField("location_maps_url", "");
      setField("distance_category", null);
      setField("is_indoor_location", null);
      setField("has_power_supply", null);
      setField("location_description", "");
    }
  }

  const availableSpaces = (spaces ?? []).filter((spaceItem) => {
    const isOutdoorSpace =
      spaceItem.space_key === "outdoor" ||
      spaceItem.id === "outdoor" ||
      spaceItem.space_name_ar?.includes("خارج");

    return !isOutdoorSpace;
  });

  if (isLoading) {
    return (
      <div>
        <StepHeading
          step={1}
          total={7}
          title="أين تريد أن تصوّر؟"
          subtitle="اختر المساحة المناسبة لنوع محتواك"
        />

        <div className={`grid grid-cols-1 sm:grid-cols-2 ${isPhotographer ? "lg:grid-cols-2 max-w-4xl mx-auto" : "lg:grid-cols-3"} gap-4 items-stretch`}>
          <div className="h-64 rounded-2xl border border-white/10 bg-white/5 animate-pulse" />
          <div className="h-64 rounded-2xl border border-white/10 bg-white/5 animate-pulse" />
          {!isPhotographer && (
            <div className="h-64 rounded-2xl border border-white/10 bg-white/5 animate-pulse" />
          )}
        </div>
      </div>
    );
  }

  return (
    <div>
      <StepHeading
        step={1}
        total={7}
        title="أين تريد أن تصوّر؟"
        subtitle="اختر المساحة المناسبة لنوع محتواك"
      />

      <div
        id="space"
        tabIndex={-1}
        className={`grid grid-cols-1 sm:grid-cols-2 ${isPhotographer ? "lg:grid-cols-2 max-w-4xl mx-auto" : "lg:grid-cols-3"
          } gap-4 items-stretch outline-none`} // تم إضافة items-stretch لتوحيد الارتفاع
      >
        {availableSpaces.map((spaceItem) => {
          // Get photographer pricing for this space
          const spaceKey = spaceItem.space_key || spaceItem.id;

          // Debug: log space info
          if (isPhotographer && !isPricesLoading) {
            console.log('Space:', spaceItem.space_name_ar, 'Key:', spaceKey);
          }

          const spaceOnlyPrice = isPhotographer && !isPricesLoading
            ? getPhotographerRentalPrice(spaceKey, "space_only", priceConfigs)
            : 0;
          const spaceEquipmentPrice = isPhotographer && !isPricesLoading
            ? getPhotographerRentalPrice(spaceKey, "space_and_equipment", priceConfigs)
            : 0;

          // Debug: log prices
          if (isPhotographer && !isPricesLoading) {
            console.log('  → Space Only:', spaceOnlyPrice, 'Equipment:', spaceEquipmentPrice);
          }

          return (
            <SelectCard
              key={spaceItem.id}
              selected={form.space === spaceItem.id}
              onClick={() => selectSpace(spaceItem.id)}
              className="h-full flex flex-col justify-between" // تضمن ملء الكارت للارتفاع بالكامل
            >
              <div>
                <div className="mb-3">
                  {SPACE_ICONS[spaceItem.icon] ?? (
                    <span className="material-symbols-outlined text-[var(--color-accent)] text-3xl">
                      meeting_room
                    </span>
                  )}
                </div>

                <h3 className="text-white font-bold text-lg mb-2">
                  {spaceItem.space_name_ar}
                </h3>

                <p className="text-white/50 text-sm leading-relaxed mb-3">
                  {spaceItem.description}
                </p>

                {/* Display prices for photographers */}
                {isPhotographer && !isPricesLoading && (spaceOnlyPrice > 0 || spaceEquipmentPrice > 0) && (
                  <div className="mb-3 p-3 rounded-lg bg-white/5 border border-white/10 space-y-2">
                    {spaceOnlyPrice > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/60">مساحة فقط:</span>
                        <span className="text-[var(--color-accent)] font-bold">
                          {spaceOnlyPrice.toLocaleString("ar-EG")} ج/ساعة
                        </span>
                      </div>
                    )}
                    {spaceEquipmentPrice > 0 && (
                      <div className="flex items-center justify-between text-xs">
                        <span className="text-white/60">مع المعدات:</span>
                        <span className="text-[var(--color-accent)] font-bold">
                          {spaceEquipmentPrice.toLocaleString("ar-EG")} ج/ساعة
                        </span>
                      </div>
                    )}
                  </div>
                )}

                {isPricesLoading && isPhotographer && (
                  <div className="mb-3 p-3 rounded-lg bg-white/5 border border-white/10">
                    <span className="text-white/40 text-xs">جاري تحميل الأسعار...</span>
                  </div>
                )}

                <ul className="space-y-1 mb-4">
                  {(spaceItem.features ?? []).map((feature) => (
                    <li
                      key={feature}
                      className="flex items-center gap-2 text-xs text-white/40"
                    >
                      <span className="w-1.5 h-1.5 rounded-full bg-[var(--color-accent)]/50 shrink-0" />
                      {feature}
                    </li>
                  ))}
                </ul>
              </div>
            </SelectCard>
          );
        })}

        {!isPhotographer && (
          <SelectCard
            selected={form.space === "outdoor"}
            onClick={() => selectSpace("outdoor")}
            className="h-full flex flex-col justify-between"
          >
            <div>
              <div className="mb-3">
                <span className="material-symbols-outlined text-[var(--color-accent)] text-3xl">
                  location_on
                </span>
              </div>
              <div className="mb-2 flex flex-wrap items-center gap-2">
                <h3 className="text-white font-bold text-lg">
                  تصوير خارجي
                </h3>
              </div>
              <p className="text-white/50 text-sm leading-relaxed">
                نأتي إليك! مناسب لتصوير العقارات، الفعاليات، أو أي محتوى يحتاج
                موقعاً خارج الاستوديو.
              </p>
            </div>
          </SelectCard>
        )}
      </div>

      <FieldError message={errors?.space?.message} />

      {!isPhotographer && form.space === "outdoor" && (
        <section className="mt-6 space-y-5 rounded-2xl border border-[var(--color-accent)]/25 bg-[var(--color-accent)]/5 p-5 sm:p-6">
          <div>
            <h3 className="text-lg font-bold text-white">تفاصيل موقع التصوير</h3>
            <p className="mt-1 text-sm text-white/50">
              ساعدنا على تجهيز الفريق والمعدات المناسبة للموقع.
            </p>
          </div>
          <div className="grid gap-4 sm:grid-cols-2">
            <OutdoorInput
              id="location_address"
              label="العنوان *"
              value={form.location_address}
              onChange={(value) => setField("location_address", value)}
            />
            <OutdoorInput
              id="location_maps_url"
              label="رابط Google Maps"
              value={form.location_maps_url}
              onChange={(value) => setField("location_maps_url", value)}
              dir="ltr"
            />
          </div>
          <FieldError
            message={
              errors?.location_address?.message ||
              errors?.location_maps_url?.message
            }
          />
          <label className="block">
            <span className="mb-2 block text-xs font-medium text-white/60">
              نطاق المسافة *
            </span>
            <select
              id="distance_category"
              value={form.distance_category ?? ""}
              onChange={(event) =>
                setField("distance_category", event.target.value || null)
              }
              className="w-full rounded-xl border border-white/15 bg-[#10212b] px-4 py-3 text-sm text-white focus:border-[var(--color-accent)]/60 focus:outline-none"
            >
              <option value="">اختر نطاق المسافة</option>
              <option value="inside_damietta">داخل دمياط</option>
              <option value="neighboring_gov">محافظة مجاورة</option>
              <option value="remote_gov">محافظة بعيدة</option>
            </select>
          </label>
          <FieldError message={errors?.distance_category?.message} />
          <OutdoorRadios
            label="نوع الموقع"
            name="is_indoor_location"
            value={form.is_indoor_location}
            options={[
              { label: "داخلي", value: true },
              { label: "خارجي", value: false },
            ]}
            onChange={(value) => setField("is_indoor_location", value)}
          />
          <OutdoorRadios
            label="مصدر كهرباء متاح؟"
            name="has_power_supply"
            value={form.has_power_supply}
            options={[
              { label: "نعم", value: "yes" },
              { label: "لا", value: "no" },
              { label: "غير متأكد", value: "unsure" },
            ]}
            onChange={(value) => setField("has_power_supply", value)}
          />
          <label className="block">
            <span className="block text-base font-bold text-white">
              صف لنا المكان وما تحتاجه
            </span>
            <span className="mb-2 mt-1 block text-xs text-white/45">
              اكتب وصفاً مسطحاً للموقع وأي معدات خاصة تتوقع أنك تحتاجها.
            </span>
            <textarea
              id="location_description"
              rows={4}
              value={form.location_description ?? ""}
              onChange={(event) =>
                setField("location_description", event.target.value)
              }
              className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/25 focus:border-[var(--color-accent)]/60 focus:outline-none"
            />
          </label>
        </section>
      )}
    </div>
  );
}

function OutdoorInput({ id, label, value, onChange, dir }) {
  return (
    <label className="block" htmlFor={id}>
      <span className="mb-2 block text-xs font-medium text-white/60">
        {label}
      </span>
      <input
        id={id}
        dir={dir}
        type="text"
        value={value ?? ""}
        onChange={(event) => onChange(event.target.value)}
        className="w-full rounded-xl border border-white/15 bg-white/5 px-4 py-3 text-sm text-white placeholder-white/25 focus:border-[var(--color-accent)]/60 focus:outline-none"
      />
    </label>
  );
}

function OutdoorRadios({ label, name, value, options, onChange }) {
  return (
    <fieldset>
      <legend className="mb-2 text-xs font-medium text-white/60">
        {label}
      </legend>
      <div className="flex flex-wrap gap-3">
        {options.map((option) => (
          <label
            key={String(option.value)}
            className="flex cursor-pointer items-center gap-2 rounded-xl border border-white/10 bg-white/5 px-4 py-3 text-sm text-white"
          >
            <input
              type="radio"
              name={name}
              checked={value === option.value}
              onChange={() => onChange(option.value)}
            />
            {option.label}
          </label>
        ))}
      </div>
    </fieldset>
  );
}
