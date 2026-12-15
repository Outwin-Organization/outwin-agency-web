"use client";

import { LocationIcon, VideoIcon, BrandIcon, ClockIcon, InterviewIcon, CameraIcon, CheckIcon } from "@/features/studio/shared/icons";
import { StepHeading, Hint, FieldError } from "./BookingShared";
import { getSessionDetailLines, getSessionOptions, enrichSessionsWithPrices } from "@/lib/booking/session-catalog";
import useService from "@/features/studio-admin/hooks/use-service";
import { confirmationMethodLabel, CONFIRMATION_METHOD_OPTIONS } from "@/lib/booking/confirmation-method";
import { photographerEquipmentLabels } from "@/lib/booking/photographer-equipment-catalog";
import { CUSTOM_SETUP_ADDONS } from "@/lib/booking/custom-setup-addons";
import { getPhotographerPriceKey } from "@/lib/booking/session-price-mapping";
import { EDITING_TYPES, getEditingPriceKeys } from "@/lib/booking/editing-catalog";
import { getSetupCode } from "@/lib/booking/setup-catalog";
import { getBookingSetupLabel } from "@/lib/booking/setup-options";
import { formatSlotRange12h } from "@/lib/booking/formatters/format-time";
import useSpace from "@/features/studio-admin/hooks/use-space";
import useSetups from "@/features/studio-admin/hooks/useSetups";
import { rawMediaDeliveryLabel } from "@/lib/booking/raw-media-delivery";
import usePriceConfigs from "@/features/studio-admin/hooks/usePriceConfigs";
import { calculateBookingPrice } from "@/lib/utils/functions/booking-price-calculator";
import { useMemo } from "react";

function ReviewRow({ label, value, icon, dir }) {
  if (!value) return null;

  return (
    <div className="flex items-start justify-between gap-4 py-3 border-b border-white/8 last:border-0">
      <span className="flex items-center gap-2 text-white/40 text-sm shrink-0">
        <span className="shrink-0">{icon}</span> {label}
      </span>
      <span dir={dir} className="text-white text-sm font-medium text-left">
        {value}
      </span>
    </div>
  );
}

export function Step10Confirm({ form, setField, errors }) {
  const { spaces } = useSpace();
  const { services = [] } = useService();
  const { setups } = useSetups();
  const { priceConfigs = [] } = usePriceConfigs();

  const totalPrice = useMemo(() => {
    return calculateBookingPrice(form, priceConfigs, spaces || []);
  }, [form, priceConfigs, spaces]);

  const spaceName = form.space === "outdoor"
    ? "تصوير خارجي ((Outdoor))"
    : (spaces ?? []).find((s) => s.id === form.space)?.space_name_ar || "—";

  const isPhotographerBooking = form.customer_type === "photographer";
  const serviceName = isPhotographerBooking
    ? "تأجير للمصورين"
    : services.find((service) => service.service_key === form.service || service.id === form.service)?.service_name_ar || "—";
  const selectedSpace = (spaces ?? []).find((space) => space.id === form.space);
  const rentalPriceKey = getPhotographerPriceKey(
    selectedSpace?.space_key ?? form.space ?? "studio", form.photographer_rental_type
  );
  const rentalTypeLabel = priceConfigs.find(
    (config) => config.key === rentalPriceKey && (config.is_active ?? true)
  )?.name_ar ?? (form.photographer_rental_type === "space_and_equipment"
    ? "مساحة + معدات الاستوديو"
    : form.photographer_rental_type === "space_only"
      ? "مساحة فقط"
      : "—");
  const photographerEquipmentsLabel = (() => {
    const labels = photographerEquipmentLabels(form.photographer_equipments, priceConfigs);
    return labels.length > 0 ? labels.join(", ") : "بدون معدات إضافية";
  })();
  const powerSupplyLabels = {
    yes: "نعم",
    no: "لا",
    unsure: "غير متأكد",
  };
  const locationTypeLabel = form.is_indoor_location === true ? "داخلي" : form.is_indoor_location === false ? "خارجي" : "—";
  const isOutdoor = form.space === "outdoor";
  const distanceLabels = {
    inside_damietta: "داخل دمياط",
    neighboring_gov: "محافظة مجاورة",
    remote_gov: "محافظة بعيدة",
  };

  const setupLabel = getBookingSetupLabel(form.setup) || getSetupCode(setups, form.setup) || form.setup || "—";
  const confirmationMethodText = confirmationMethodLabel(form.confirmation_method);
  const serviceKey = services.find((service) => service.id === form.service)?.service_key ?? form.service;
  const sessionName = enrichSessionsWithPrices(
    getSessionOptions(serviceKey, selectedSpace?.space_key ?? form.space), priceConfigs
  ).find((session) => session.key === form.session)?.name || "—";
  const sessionDetailsText = getSessionDetailLines(form.session).join("، ") || "—";
  const customAddonLabels = CUSTOM_SETUP_ADDONS.filter((addon) => form[addon.field]).map(
    (addon) => priceConfigs.find(
      (config) => config.key === addon.priceKey && (config.is_active ?? true)
    )?.name_ar ?? addon.label
  );
  const editingTypeLabel = getEditingPriceKeys(form.editing_type).map((key) => priceConfigs.find(
    (config) => config.key === key && (config.is_active ?? true)
  )).find(Boolean)?.name_ar ?? EDITING_TYPES.find((type) => type.id === form.editing_type)?.label;

  const timeRangeLabel =
    form.timeStart && form.timeEnd
      ? formatSlotRange12h(form.timeStart, form.timeEnd)
      : "—";


  return (
    <div>

      <StepHeading
        step={10}
        total={10}
        title="بيانات العميل والتأكيد"
        subtitle="أدخل بياناتك ثم راجع ملخص طلبك قبل الإرسال"
      />


      {/* Contact info */}
      <div className="space-y-4 mb-8">

        <div>
          <label
            className="block text-white/60 text-xs font-medium mb-1.5 uppercase tracking-wider"
            htmlFor="customer_name"
          >
            الاسم الكامل *
          </label>

          <input
            id="customer_name"
            type="text"
            value={form.customer_name}
            onChange={(e) =>
              setField("customer_name", e.target.value)
            }
            placeholder="اسمك الكامل"
            className="w-full bg-white/5 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[var(--color-accent)]/60 focus:bg-[var(--color-accent)]/5 transition-all"
          />

          <FieldError message={errors?.customer_name?.message} />
        </div>


        <div>
          <label className="block text-white/60 text-xs font-medium mb-1.5 uppercase tracking-wider" htmlFor="confirmation_method">
            طريقة التأكيد المفضلة *
          </label>
          <p className="mb-2 text-xs leading-relaxed text-white/45">
            اختر الطريقة الأسهل لك، وسنتواصل معك بها لتأكيد كل تفاصيل الحجز.
          </p>
          <div id="confirmation_method" className="grid grid-cols-1 sm:grid-cols-2 gap-3">
            {CONFIRMATION_METHOD_OPTIONS.map((option) => {
              const active = form.confirmation_method === option.value;
              return (
                <button
                  key={option.value}
                  type="button"
                  onClick={() => setField("confirmation_method", option.value)}
                  className={`rounded-xl border px-4 py-3 text-sm transition-all ${active
                    ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 text-white"
                    : "border-white/15 bg-white/5 text-white/65 hover:border-white/30"
                    }`}
                  aria-pressed={active}
                >
                  {option.label}
                </button>
              );
            })}
          </div>
          <FieldError message={errors?.confirmation_method?.message} />
        </div>


        <div>
          <label
            className="block text-white/60 text-xs font-medium mb-1.5 uppercase tracking-wider"
            htmlFor="customer_phone"
          >
            رقم الهاتف *
          </label>

          <input
            id="customer_phone"
            type="tel"
            dir="ltr"
            value={form.customer_phone}
            onChange={(e) =>
              setField("customer_phone", e.target.value)
            }
            placeholder="+966 5X XXX XXXX"
            className="w-full bg-white/5 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[var(--color-accent)]/60 focus:bg-[var(--color-accent)]/5 transition-all"
          />

          <FieldError message={errors?.customer_phone?.message} />
        </div>


        <div>
          <label
            className="block text-white/60 text-xs font-medium mb-1.5 uppercase tracking-wider"
            htmlFor="customer_email"
          >
            البريد الإلكتروني (اختياري)
          </label>

          <input
            id="customer_email"
            type="email"
            dir="ltr"
            value={form.customer_email}
            onChange={(e) =>
              setField("customer_email", e.target.value)
            }
            placeholder="example@domain.com"
            className="w-full bg-white/5 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[var(--color-accent)]/60 focus:bg-[var(--color-accent)]/5 transition-all"
          />
        </div>
      </div>



      {/* Summary */}

      <div className="rounded-2xl border border-white/10 bg-white/3 overflow-hidden">

        <div className="px-5 py-3 bg-white/5 backdrop-blur-md border-b border-white/10">
          <p className="text-white/60 text-xs font-semibold uppercase tracking-wider">
            ملخص طلبك
          </p>
        </div>


        <div className="px-5">

          <ReviewRow
            icon={<LocationIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="المساحة"
            value={spaceName}
          />

          {form.needs_editing === "no" && (
            <ReviewRow
              icon={<CameraIcon className="w-4 h-4 text-[var(--color-accent)]" />}
              label="استلام الملفات الخام"
              value={rawMediaDeliveryLabel(form.raw_media_delivery)}
            />
          )}


          <ReviewRow
            icon={<VideoIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="الخدمة"
            value={serviceName}
          />

          {!isPhotographerBooking && !isOutdoor && (
            <>
              <ReviewRow
                icon={<CheckIcon className="w-4 h-4 text-[var(--color-accent)]" />}
                label="الباقة"
                value={sessionName}
              />

              <ReviewRow
                icon={<CheckIcon className="w-4 h-4 text-[var(--color-accent)]" />}
                label="تفاصيل الباقة"
                value={sessionDetailsText}
              />
            </>
          )}


          {isOutdoor ? (
            <>
              <ReviewRow icon={<LocationIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="عنوان الموقع" value={form.location_address || "—"} />
              <ReviewRow icon={<LocationIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="رابط Google Maps" value={form.location_maps_url || "—"} />
              <ReviewRow icon={<LocationIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="نطاق المسافة" value={distanceLabels[form.distance_category] || "—"} />
              <ReviewRow icon={<BrandIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="نوع الموقع" value={locationTypeLabel} />
              <ReviewRow icon={<BrandIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="مصدر الكهرباء" value={powerSupplyLabels[form.has_power_supply] || "—"} />
              <ReviewRow icon={<BrandIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="وصف الموقع" value={form.location_description || "—"} />
            </>
          ) : !isPhotographerBooking && (
            <ReviewRow
              icon={<BrandIcon className="w-4 h-4 text-[var(--color-accent)]" />}
              label="السيت أب"
              value={setupLabel}
            />
          )}


          {isPhotographerBooking && (
            <>
              <ReviewRow icon={<CameraIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="نوع الإيجار" value={rentalTypeLabel} />
              {form.photographer_rental_type === "space_and_equipment" && (
                <ReviewRow icon={<CameraIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="المعدات الإضافية" value={photographerEquipmentsLabel} />
              )}
            </>
          )}

          {!isPhotographerBooking && customAddonLabels.length > 0 && (
            <ReviewRow icon={<CameraIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="المعدات الإضافية" value={customAddonLabels.join("، ")} />
          )}

          <ReviewRow
            icon={<CheckIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="طريقة التأكيد"
            value={confirmationMethodText}
          />

          <ReviewRow
            icon={<CheckIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="التاريخ"
            value={form.date || "—"}
          />


          <ReviewRow
            icon={<ClockIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="الوقت"
            value={timeRangeLabel}
            dir="rtl"
          />


          <ReviewRow
            icon={<ClockIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="المدة"
            value={`${form.duration} ساعة`}
          />


          <ReviewRow
            icon={<InterviewIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="عدد الأفراد"
            value={`${form.attendees} ${form.attendees === 1 ? "شخص" : "أشخاص"}`}
          />


          <ReviewRow
            icon={<VideoIcon className="w-4 h-4 text-[var(--color-accent)]" />}
            label="مونتاج"
            value={
              form.needs_editing === "yes"
                ? "نعم"
                : form.needs_editing === "no"
                  ? "لا"
                  : "—"
            }
          />

          {form.needs_editing === "yes" && form.editing_type && editingTypeLabel && (
            <ReviewRow icon={<VideoIcon className="w-4 h-4 text-[var(--color-accent)]" />} label="نوع المونتاج" value={editingTypeLabel} />
          )}


          {form.needs_photographer && (
            <ReviewRow
              icon={<CameraIcon className="w-4 h-4 text-[var(--color-accent)]" />}
              label="مصور"
              value={
                form.needs_photographer === "yes"
                  ? "نعم، من عندكم"
                  : "لا، معي مصوري"
              }
            />
          )}

        </div>

      </div>

      {/* Total Price Section */}
      {totalPrice > 0 && (
        <div className="mb-6 p-6 border border-[var(--color-accent)]/30 bg-white/3 rounded-2xl mt-8">
          <div className="flex items-center justify-between">
            <span className="text-white/60 text-sm font-medium">الإجمالي:</span>
            <div className="text-right">
              <span className="text-3xl font-bold text-[var(--color-accent)]">{totalPrice.toLocaleString()}</span>
              <span className="text-white/40 text-sm mr-2">جنيه</span>
            </div>
          </div>
          <p className="text-white/30 text-xs mt-2">
            * السعر النهائي قد يختلف بناءً على التفاصيل النهائية للحجز
          </p>
        </div>
      )}

      <Hint>
        سيتواصل معك فريقنا لتأكيد الحجز خلال 24 ساعة.
      </Hint>


    </div>
  );
}
