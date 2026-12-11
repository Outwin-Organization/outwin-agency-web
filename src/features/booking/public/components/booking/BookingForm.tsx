"use client";

/* eslint-disable @typescript-eslint/no-explicit-any */

import { useRef, useState, useEffect } from "react";
import { useForm } from "react-hook-form";
import { zodResolver } from "@hookform/resolvers/zod";
import { BookingProgress, BookingNav } from "./BookingShared";
import { CheckIcon } from "@/features/studio/shared/icons";
import { Step1Space } from "./Step1Space";
import { Step2Service } from "./Step2Service";
import { Step3Setup } from "./Step3Setup";
import { Step3Session } from "./Step3Session";
import { Step4CustomSetup } from "./Step4CustomSetup";
import { Step5Script } from "./Step5Script";
import { Step6Timing } from "./Step6Timing";
import { Step7Attendees } from "./Step7Attendees";
import { Step9Addons } from "./Step9Addons";
import { Step10Confirm } from "./Step10Confirm";
import { INITIAL_FORM, STEPS } from "@/features/booking/public/data/booking-data";
import { confirmationMethodLabel } from "@/lib/booking/confirmation-method";
import { photographerEquipmentLabels } from "@/lib/booking/photographer-equipment-catalog";
import { getSetupCode } from "@/lib/booking/setup-catalog";
import type { BookingRequirementsSummary } from "@/lib/booking/requirements-snapshot";
import { getStepFields } from "@/features/booking/public/data/booking-schema";
import { BookingFormSchema } from "@/lib/schemas";
import type { BookingFormValues } from "@/lib/schemas/inputs/booking-form-inputs.schema";
import { toast } from "sonner";
import Link from "next/link";
import useSpace from "@/features/studio-admin/hooks/use-space";
import useService from "@/features/studio-admin/hooks/use-service";
import useSetups from "@/features/studio-admin/hooks/useSetups";
import { STUDIO_WHATSAPP_NUMBER, buildWaMeLink } from "@/lib/studio-admin/whatsapp";
import { useBooking } from "@/features/booking/public/hooks/useBooking";
import { formatSlotRange12h } from "@/lib/booking/formatters/format-time";
import Step0CustomerType from "./Step0CustomerType";
import StepPhotographer2 from "./StepPhotographer2";
import StepPhotographer1 from "./StepPhotographer1";

function getActiveSteps(form, selectedSetupKey) {
  const steps = [...STEPS];

  if (form.customer_type === "photographer") {
    const photographerStepIds = [0, 1, 101,];

    if (form.photographer_rental_type === "space_and_equipment") {
      photographerStepIds.push(102);
    }

    const remainingSteps = [6, 7, 9, 10];
    photographerStepIds.push(...remainingSteps);

    return photographerStepIds
      .map((id) => steps.find((s) => s.id === id))
      .filter(Boolean);
  }

  let normalSteps = steps.filter((s) => s.id !== 101 && s.id !== 102);

  if (form.space === "outdoor") {
    normalSteps = normalSteps.filter((s) => s.id !== 3 && s.id !== 301 && s.id !== 4);
  }
  if (selectedSetupKey !== "custom") {
    normalSteps = normalSteps.filter((s) => s.id !== 4);
  }

  return normalSteps;
}

export function BookingForm({ preselectedService = null }: { preselectedService?: string | null }) {
  const defaultValues = {
    ...INITIAL_FORM,
    service: preselectedService || "",
  } as BookingFormValues;

  const {
    watch,
    setValue,
    trigger,
    formState: { errors },
  } = useForm<BookingFormValues>({
    resolver: zodResolver(BookingFormSchema),
    defaultValues,
  });

  const form = watch();
  const [stepIndex, setStepIndex] = useState(0);
  const [submitted, setSubmitted] = useState(false);
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [submittedBooking, setSubmittedBooking] = useState<{ bookingNumber?: string; summary?: BookingRequirementsSummary } | null>(null);
  const stepTopRef = useRef<HTMLDivElement>(null);
  const { createBooking, isCreatingBooking } = useBooking();

  const { setups } = useSetups();
  const selectedSetupKey = getSetupCode(setups, form.setup) || form.setup;
  const activeSteps = getActiveSteps(form, selectedSetupKey);
  const currentStep = activeSteps[stepIndex] || activeSteps[0] || { id: 0 };

  useEffect(() => {
    if (stepIndex >= activeSteps.length) {
      setStepIndex(0);
    }
  }, [activeSteps.length, stepIndex]);

  const isFirst = stepIndex === 0;
  const isLast = stepIndex === activeSteps.length - 1;

  function setField(key: string, value: any) {
    setValue(key as any, value, { shouldDirty: true });
  }

  const { spaces } = useSpace();
  const { services = [] } = useService();

  function focusFirstInvalidField(fields: string[]) {
    for (const name of fields) {
      const el = document.getElementById(name);
      if (el) {
        el.focus();
        return;
      }
    }
    stepTopRef.current?.scrollIntoView({ behavior: "smooth", block: "start" });
  }

  async function goNext() {
    const fields = getStepFields(currentStep.id, form);
    if (fields.length > 0) {
      const valid = await trigger(fields as any);
      if (!valid) {
        focusFirstInvalidField(fields);
        return;
      }
    }

    if (isLast) {
      await handleSubmit();
      return;
    }
    setStepIndex((i) => Math.min(i + 1, activeSteps.length - 1));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  function goBack() {
    setStepIndex((i) => Math.max(i - 1, 0));
    window.scrollTo({ top: 0, behavior: "smooth" });
  }

  async function handleSubmit() {
    if (isSubmitting || submitted) return;
    setIsSubmitting(true);
    try {
      const res = await createBooking(form);

      if ("error" in res && res.error) {
        toast.error(typeof res.error === "string" ? res.error : "حدث خطأ أثناء الحجز");
        return;
      }

      if ("data" in res) {
        setSubmittedBooking(res.data);
        toast.success("تم إرسال الحجز بنجاح!");
        setSubmitted(true);
      }
    } catch {
      toast.error("تعذر إرسال الحجز الآن. برجاء المحاولة مرة أخرى أو التواصل معنا عبر واتساب.");
    } finally {
      setIsSubmitting(false);
    }
  }

  const spaceName = submittedBooking?.summary?.lines.find((line) => line.key === "space")?.value || (form.space === "outdoor"
    ? "تصوير خارجي ((Outdoor))"
    : (spaces ?? []).find((s: any) => s.id === form.space)?.space_name_ar || form.space || "—");


  const isPhotographerBooking = form.customer_type === "photographer";
  const rentalTypeLabel = form.photographer_rental_type === "space_and_equipment"
    ? "مساحة + معدات الاستوديو"
    : form.photographer_rental_type === "space_only"
      ? "مساحة فقط"
      : "—";


  const photographerEquipmentsLabel = (() => {
    const labels = photographerEquipmentLabels(form.photographer_equipments);
    return labels.length > 0 ? labels.join(", ") : "—";
  })();

  const confirmationMethodText = confirmationMethodLabel(form.confirmation_method);
  const serviceName = submittedBooking?.summary?.lines.find((line) => line.key === "service")?.value || (isPhotographerBooking
    ? "تأجير للمصورين"
    : services.find((service) => service.service_key === form.service || service.id === form.service)?.service_name_ar || form.service || "—");
  const timeLabel =
    form.timeStart && form.timeEnd
      ? formatSlotRange12h(form.timeStart, form.timeEnd)
      : "—";

  const bookingNumber = submittedBooking?.bookingNumber || "—";
  const summary = submittedBooking?.summary ?? null;
  const summaryLines = summary?.lines ?? [];
  const notes = summary?.notes || form.notes || form.custom_notes || "—";
  const locationSummary = form.space === "outdoor"
    ? `\n📍 الموقع: ${form.location_address || "—"}\n🗺 رابط الموقع: ${form.location_maps_url || "—"}`
    : "";
  const summaryWhatsAppLines = summaryLines
    .map((line) => `${line.label}: ${line.value}${line.priceText ? ` - ${line.priceText}` : ""}`)
    .join("\n");

  const messageText =
    `مرحباً، أود تأكيد حجزي في Outwin Studio:\n` +
    `رقم الحجز: ${bookingNumber}\n` +
    `👤 الاسم: ${form.customer_name}\n` +
    `☎️ طريقة التأكيد: ${summary?.confirmationMethodText || confirmationMethodText}\n` +
    `📞 الهاتف: ${form.customer_phone}\n` +
    `🏠 المساحة: ${spaceName}\n` +
    locationSummary + `\n` +
    `🎬 الخدمة: ${serviceName}\n` +
    (summaryWhatsAppLines ? `${summaryWhatsAppLines}\n` : "") +
    (isPhotographerBooking ? `📷 نوع الإيجار: ${rentalTypeLabel}\n🧰 معدات المصور: ${photographerEquipmentsLabel}\n` : "") +
    `📅 التاريخ: ${form.date || "—"}\n` +
    `🕐 الوقت: ${timeLabel}\n` +
    `⏱ المدة: ${form.duration} ساعة\n` +
    `👥 عدد الأفراد: ${form.attendees}\n` +
    `ملاحظات: ${notes}\n` +
    `شكراً 🙏`;

  const waLink = buildWaMeLink(STUDIO_WHATSAPP_NUMBER, messageText);

  useEffect(() => {
    if (submitted && waLink) {
      const timer = setTimeout(() => {
        window.open(waLink, "_blank", "noopener,noreferrer");
      }, 600);
      return () => clearTimeout(timer);
    }
  }, [submitted, waLink]);

  if (submitted) {
    return (
      <div className="flex flex-col items-center justify-center text-center py-16 gap-6 animate-in fade-in duration-500 px-4">
        <div className="w-24 h-24 rounded-full flex items-center justify-center border border-[var(--color-accent)]/30 bg-[var(--color-accent)]/15">
          <CheckIcon className="w-10 h-10 text-[var(--color-accent)]" />
        </div>

        <div>
          <h2 className="text-3xl font-bold text-white mb-2">تم إرسال طلبك!</h2>
          <p className="text-white/45 text-sm max-w-sm mx-auto leading-relaxed">
            جاري فتح واتساب تلقائياً... سيتواصل معك فريقنا لتأكيد الحجز خلال 24 ساعة.
          </p>
        </div>

        <div className="w-full max-w-sm rounded-2xl border border-white/10 bg-white/5 backdrop-blur-md text-right overflow-hidden">
          <div className="px-5 py-3 bg-white/5 border-b border-white/10 flex items-center gap-2">
            <CheckIcon className="w-4 h-4 text-[var(--color-accent)]" />
            <p className="text-white/70 text-xs font-semibold uppercase tracking-wider">ملخص الطلب</p>
          </div>
          <div className="px-5 divide-y divide-white/8">
            {[
              { label: "رقم الحجز", value: bookingNumber },
              { label: "الاسم", value: form.customer_name },
              { label: "طريقة التأكيد", value: summary?.confirmationMethodText || confirmationMethodText },
              { label: "المساحة", value: spaceName },
              ...(isPhotographerBooking ? [
                { label: "نوع الإيجار", value: rentalTypeLabel },
                { label: "معدات المصور", value: photographerEquipmentsLabel },
              ] : []),
              ...(form.space === "outdoor" ? [
                { label: "عنوان الموقع", value: form.location_address },
                { label: "رابط Google Maps", value: form.location_maps_url },
                { label: "وصف الموقع", value: form.location_description },
              ] : []),
              ...summaryLines.map((line) => ({
                label: line.code ? `${line.label} (${line.code})` : line.label,
                value: line.priceText ? `${line.value} - ${line.priceText}` : line.value,
              })),
              { label: "التاريخ", value: form.date },
              { label: "الوقت", value: timeLabel },
              { label: "المدة", value: `${form.duration} ساعة` },
              { label: "عدد الأفراد", value: `${form.attendees} ${form.attendees === 1 ? "شخص" : "أشخاص"}` },
              { label: "ملاحظات", value: notes },
            ].map(({ label, value }) =>
              value ? (
                <div key={label} className="flex items-center justify-between py-3 text-sm">
                  <span className="text-white/40">{label}</span>
                  <span dir={label === "الوقت" ? "rtl" : undefined} className="text-white font-medium">{value}</span>
                </div>
              ) : null
            )}
          </div>
        </div>

        <div className="flex flex-col sm:flex-row items-center gap-3 w-full max-w-sm">
          <a
            href={waLink}
            target="_blank"
            rel="noopener noreferrer"
            className="flex-1 w-full flex items-center justify-center gap-2 px-5 py-3 rounded-xl text-sm font-bold bg-[#25D366] text-white hover:bg-[#1ebe5d] transition-colors shadow-lg shadow-[#25D366]/20"
          >
            <svg className="w-5 h-5 shrink-0" fill="currentColor" viewBox="0 0 24 24">
              <path d="M17.472 14.382c-.297-.149-1.758-.867-2.03-.967-.273-.099-.471-.148-.67.15-.197.297-.767.966-.94 1.164-.173.199-.347.223-.644.075-.297-.15-1.255-.463-2.39-1.475-.883-.788-1.48-1.761-1.653-2.059-.173-.297-.018-.458.13-.606.134-.133.298-.347.446-.52.149-.174.198-.298.298-.497.099-.198.05-.371-.025-.52-.075-.149-.669-1.612-.916-2.207-.242-.579-.487-.5-.669-.51-.173-.008-.371-.01-.57-.01-.198 0-.52.074-.792.372-.272.297-1.04 1.016-1.04 2.479 0 1.462 1.065 2.875 1.213 3.074.149.198 2.096 3.2 5.077 4.487.709.306 1.262.489 1.694.625.712.227 1.36.195 1.871.118.571-.085 1.758-.719 2.006-1.413.248-.694.248-1.289.173-1.413-.074-.124-.272-.198-.57-.347m-5.421 7.403h-.004a9.87 9.87 0 01-5.031-1.378l-.361-.214-3.741.982.998-3.648-.235-.374a9.86 9.86 0 01-1.51-5.26c.001-5.45 4.436-9.884 9.888-9.884 2.64 0 5.122 1.03 6.988 2.898a9.825 9.825 0 012.893 6.994c-.003 5.45-4.437 9.884-9.885 9.884m8.413-18.297A11.815 11.815 0 0012.05 0C5.495 0 .16 5.335.157 11.892c0 2.096.547 4.142 1.588 5.945L.057 24l6.305-1.654a11.882 11.882 0 005.683 1.448h.005c6.554 0 11.89-5.335 11.893-11.893a11.821 11.821 0 00-3.48-8.413z" />
            </svg>
            التواصل عبر الواتساب
          </a>
          <Link
            href="/studio"
            className="px-6 py-3 rounded-xl text-sm font-medium border border-white/15 text-white/50 hover:text-white hover:border-white/30 transition-colors whitespace-nowrap"
          >
            العودة للاستوديو
          </Link>
        </div>
      </div>
    );
  }

  function renderStep() {
    const props = { form, setField, errors };

    if (!currentStep) return null;

    switch (currentStep.id) {
      case 0:
        return <Step0CustomerType {...props} />;

      case 101:
        return <StepPhotographer1 {...props} />;
      case 102:
        return <StepPhotographer2 {...props} />;

      case 1: return <Step1Space {...props} />;
      case 2: return <Step2Service {...props} />;
      case 3: return <Step3Session {...props} />;
      case 301: return <Step3Setup {...props} />;
      case 4: return <Step4CustomSetup {...props} />;
      case 5: return <Step5Script {...props} />;
      case 6: return <Step6Timing {...props} />;
      case 7: return <Step7Attendees {...props} />;
      case 9: return <Step9Addons {...props} />;
      case 10: return <Step10Confirm {...props} />;

      default: return null;
    }
  }

  return (
    <div className="w-full max-w-5xl bg-[#031724] mx-auto backdrop-blur-2xl border border-white/5 rounded-3xl p-6 sm:p-10 shadow-[0_24px_64px_rgba(0,0,0,0.5),inset_0_1px_0_rgba(255,255,255,0.03)] relative overflow-hidden">
      <div className="absolute -top-24 -left-24 w-48 h-48 bg-[var(--color-accent)]/5 rounded-full blur-3xl pointer-events-none" />
      <div className="absolute -bottom-24 -right-24 w-48 h-48 bg-[var(--color-accent-dark)]/5 rounded-full blur-3xl pointer-events-none" />

      <div className="mb-8 relative z-10">
        <BookingProgress
          currentStep={currentStep.id}
          totalSteps={10}
          steps={activeSteps}
        />
      </div>

      <div
        key={currentStep.id}
        ref={stepTopRef}
        className="animate-in fade-in slide-in-from-right-4 duration-300 relative z-10"
      >
        {renderStep()}
      </div>

      <div className="relative z-10">
        <BookingNav
          onBack={goBack}
          onNext={goNext}
          isFirst={isFirst}
          isLast={isLast}
          isSubmitting={isSubmitting || isCreatingBooking}
        />
      </div>
    </div>
  );
}
