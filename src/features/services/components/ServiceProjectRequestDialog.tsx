"use client";

import { useMemo, useState } from "react";
import { AnimatePresence, motion } from "framer-motion";
import { ArrowLeft, ArrowRight, Check, ChevronLeft, ChevronRight, Send, X } from "lucide-react";
import { Dialog, DialogContent, DialogTitle } from "@/components/ui/dialog";
import { sendServiceProjectRequest } from "@/features/contact/actions";
import { ServiceProjectRequestSchema } from "@/lib/schemas/service-project-request.schema";

type ServiceProjectRequestDialogProps = {
  isOpen: boolean;
  onOpenChange: (isOpen: boolean) => void;
  service: string;
  locale: "ar" | "en";
};

type RequestData = {
  name: string;
  phone: string;
  email: string;
  scope: string;
  audience: string;
  budget: string;
  timeline: string;
  notes: string;
};

const initialRequest: RequestData = {
  name: "",
  phone: "",
  email: "",
  scope: "",
  audience: "",
  budget: "",
  timeline: "",
  notes: "",
};

export default function ServiceProjectRequestDialog({
  isOpen,
  onOpenChange,
  service,
  locale,
}: ServiceProjectRequestDialogProps) {
  const [step, setStep] = useState(1);
  const [request, setRequest] = useState<RequestData>(initialRequest);
  const [submissionError, setSubmissionError] = useState("");
  const [isSubmitting, setIsSubmitting] = useState(false);
  const [isComplete, setIsComplete] = useState(false);
  const isRtl = locale === "ar";
  const copy = useMemo(
    () => isRtl ? {
      title: "ابدأ مشروعك",
      subtitle: "أرسل التفاصيل في دقائق، وسيتابع معك فريق Outwin.",
      next: "التالي",
      back: "السابق",
      send: "تأكيد وإرسال الطلب",
      close: "إغلاق",
      fields: {
        name: "الاسم بالكامل",
        phone: "رقم الواتساب",
        email: "البريد الإلكتروني (اختياري)",
        scope: "اشرح نطاق المشروع",
        audience: "من هو الجمهور المستهدف؟",
        service: "الخدمة المختارة",
        budget: "الميزانية المتوقعة (USD)",
        timeline: "المدة المتوقعة (بالشهور)",
        notes: "ملاحظات إضافية",
      },
      complete: "تم استلام طلبك",
      completeText: "شكراً لك. سيتواصل فريق Outwin معك قريباً.",
      required: "يرجى استكمال الحقول المطلوبة.",
      invalidEmail: "يرجى إدخال بريد إلكتروني صالح.",
      invalidPhone: "يرجى إدخال رقم هاتف صالح.",
      shortScope: "اشرح نطاق المشروع في 30 حرفاً على الأقل.",
      shortAudience: "اكتب وصفاً للجمهور المستهدف في 10 أحرف على الأقل.",
      summary: "ملخص الطلب",
      steps: ["بياناتك", "مشروعك", "الخدمة", "الميزانية", "تأكيد"],
    } : {
      title: "Start your project",
      subtitle: "Share the details in a few minutes and Outwin will follow up.",
      next: "Next",
      back: "Back",
      send: "Confirm and send request",
      close: "Close",
      fields: {
        name: "Full name",
        phone: "WhatsApp number",
        email: "Email address (optional)",
        scope: "Describe the project scope",
        audience: "Who is the target audience?",
        service: "Selected service",
        budget: "Expected budget (USD)",
        timeline: "Timeline (months)",
        notes: "Additional notes",
      },
      complete: "Your request was received",
      completeText: "Thank you. The Outwin team will be in touch shortly.",
      required: "Please complete the required fields.",
      invalidEmail: "Please enter a valid email address.",
      invalidPhone: "Please enter a valid phone number.",
      shortScope: "Describe the project scope in at least 30 characters.",
      shortAudience: "Describe the target audience in at least 10 characters.",
      summary: "Request summary",
      steps: ["Your details", "Project", "Service", "Budget", "Confirm"],
    },
    [isRtl]
  );

  const updateRequest = (field: keyof RequestData, value: string) => {
    setRequest((current) => ({ ...current, [field]: value }));
    setSubmissionError("");
  };

  const stepIsValid = () => {
    const fieldsByStep = {
      1: ["name", "phone"],
      2: ["scope", "audience"],
      4: ["budget", "timeline"],
    } as const;
    const fields = fieldsByStep[step as keyof typeof fieldsByStep];
    if (!fields) return true;
    const stepData = Object.fromEntries(fields.map((field) => [field, request[field]]));
    return ServiceProjectRequestSchema.partial().safeParse(stepData).success;
  };

  const validationMessage = () => {
    if (request.email?.trim() && !ServiceProjectRequestSchema.shape.email.safeParse(request.email).success) return copy.invalidEmail;
    if (!ServiceProjectRequestSchema.shape.phone.safeParse(request.phone).success) return copy.invalidPhone;
    if (request.scope.trim().length > 0 && request.scope.trim().length < 30) return copy.shortScope;
    if (request.audience.trim().length > 0 && request.audience.trim().length < 10) return copy.shortAudience;
    return copy.required;
  };

  const moveNext = () => {
    if (!stepIsValid()) {
      setSubmissionError(validationMessage());
      return;
    }
    setStep((current) => Math.min(current + 1, 5));
  };

  const submitRequest = async () => {
    if (!stepIsValid()) {
      setSubmissionError(validationMessage());
      return;
    }

    setIsSubmitting(true);
    const result = await sendServiceProjectRequest({ ...request, service });
    setIsSubmitting(false);

    if (result.error) {
      setSubmissionError(result.error);
      return;
    }

    setIsComplete(true);
  };

  const closeDialog = () => {
    onOpenChange(false);
    setStep(1);
    setRequest(initialRequest);
    setSubmissionError("");
    setIsComplete(false);
  };

  const directionalArrow = isRtl ? <ArrowLeft className="size-4" /> : <ArrowRight className="size-4" />;
  const previousArrow = isRtl ? <ChevronRight className="size-4" /> : <ChevronLeft className="size-4" />;

  return (
    <Dialog open={isOpen} onOpenChange={(open) => !open && closeDialog()}>
      <DialogContent showCloseButton={false} className="max-h-[calc(100dvh-1rem)] w-[calc(100vw-1rem)] max-w-none overflow-y-auto rounded-2xl border border-[#4AA8AD]/45 bg-[#052633] p-0 text-[#DAFFFF] shadow-[0_24px_80px_rgba(0,0,0,0.6)] sm:max-w-5xl">
        <div className="sticky top-0 z-20 flex items-start justify-between border-b border-[#4AA8AD]/30 bg-[#052633] px-4 py-4 sm:px-8 sm:py-6 md:px-10">
          <div>
            <DialogTitle className="text-2xl font-bold text-[#DAFFFF]">{copy.title}</DialogTitle>
            <p className="mt-1 text-sm text-[#C5DDDE]/75">{copy.subtitle}</p>
          </div>
          <button type="button" onClick={closeDialog} className="rounded-full p-2 text-[#C5DDDE] transition-colors hover:bg-[#0C4454] hover:text-white" aria-label={copy.close}>
            <X className="size-5" />
          </button>
        </div>

        <div className="px-4 pt-6 sm:px-8 sm:pt-8 md:px-10" dir={isRtl ? "rtl" : "ltr"}>
          <div className="relative">
            {/* الخط الخلفي للمسار */}
            <div aria-hidden="true" className="absolute top-5 left-[10%] right-[10%] h-0.5 bg-[#4AA8AD]/30" />

            {/* شريط التقدم المتحرك مع التوافق التام مع اتجاه RTL */}
            <div aria-hidden="true" className="absolute top-5 left-[10%] right-[10%] h-0.5 overflow-hidden">
              <motion.div
                className="h-full bg-[#78C6C8]"
                initial={{ width: "0%" }}
                animate={{ width: `${((step - 1) / 4) * 100}%` }}
                transition={{ duration: 0.3, ease: "easeInOut" }}
                style={{
                  marginRight: isRtl ? "0" : "auto",
                  marginLeft: isRtl ? "auto" : "0",
                }}
              />
            </div>

            <ol className="relative grid grid-cols-5 gap-1" aria-label="Project request steps">
              {copy.steps.map((label, index) => {
                const stepNumber = index + 1;
                const isActive = stepNumber === step;
                const isDone = stepNumber < step;
                return (
                  <li key={label} className="relative z-10 min-w-0 text-center">
                    <div className={`mx-auto flex size-10 items-center justify-center rounded-full border text-sm font-bold transition-colors ${isActive || isDone ? "border-[#4AA8AD] bg-[#4AA8AD] text-[#02090D]" : "border-[#4AA8AD]/35 bg-[#052633] text-[#C5DDDE]/65"}`}>
                      {isDone ? <Check className="size-4" /> : stepNumber}
                    </div>
                    <span className={`mt-2 block truncate text-[10px] sm:text-xs ${isActive ? "text-[#DAFFFF]" : "text-[#C5DDDE]/65"}`}>{label}</span>
                  </li>
                );
              })}
            </ol>
          </div>
        </div>

        <div className="px-4 pt-7 pb-28 sm:px-8 sm:pt-9 sm:pb-32 md:px-10">
          <AnimatePresence mode="wait">
            {isComplete ? (
              <motion.div key="complete" initial={{ opacity: 0, y: 12 }} animate={{ opacity: 1, y: 0 }} className="py-10 text-center">
                <div className="mx-auto flex size-14 items-center justify-center rounded-full bg-[#4AA8AD] text-[#02090D]"><Check className="size-7" /></div>
                <h3 className="mt-5 text-xl font-bold">{copy.complete}</h3>
                <p className="mt-2 text-sm text-[#C5DDDE]/75">{copy.completeText}</p>
                <button type="button" onClick={closeDialog} className="mt-7 rounded-xl border border-[#4AA8AD] px-5 py-3 text-sm font-bold text-[#DAFFFF] transition-colors hover:bg-[#0C4454]">{copy.close}</button>
              </motion.div>
            ) : (
              <motion.div key={step} initial={{ opacity: 0, x: isRtl ? -18 : 18 }} animate={{ opacity: 1, x: 0 }} exit={{ opacity: 0, x: isRtl ? 18 : -18 }} transition={{ duration: 0.22 }}>
                {step === 1 && <div className="grid gap-5 sm:grid-cols-2 lg:grid-cols-3">
                  <Field label={copy.fields.name} value={request.name} onChange={(value) => updateRequest("name", value)} required />
                  <Field label={copy.fields.phone} value={request.phone} onChange={(value) => updateRequest("phone", value)} type="tel" required />
                  <div className="sm:col-span-2 lg:col-span-1"><Field label={copy.fields.email} value={request.email ?? ""} onChange={(value) => updateRequest("email", value)} type="email" /></div>
                </div>}
                {step === 2 && <div className="grid gap-5">
                  <Field label={copy.fields.scope} value={request.scope} onChange={(value) => updateRequest("scope", value)} multiline required />
                  <Field label={copy.fields.audience} value={request.audience} onChange={(value) => updateRequest("audience", value)} multiline required />
                </div>}
                {step === 3 && <div className="rounded-xl border border-[#4AA8AD]/35 bg-[#02090D]/65 p-5">
                  <p className="text-xs font-semibold text-[#C5DDDE]/70">{copy.fields.service}</p>
                  <p className="mt-2 text-xl font-bold text-[#DAFFFF]">{service}</p>
                  <p className="mt-3 text-sm leading-relaxed text-[#C5DDDE]/75">{isRtl ? "تم اختيار الخدمة من الصفحة التي بدأت منها. يمكنك متابعة الطلب لإرسال تفاصيلك للفريق." : "This service was selected from the page you started on. Continue to share the request with the team."}</p>
                </div>}
                {step === 4 && <div className="grid gap-5 sm:grid-cols-2">
                  <Field label={copy.fields.budget} value={request.budget} onChange={(value) => updateRequest("budget", value)} placeholder={isRtl ? "مثال: 5000 USD" : "Example: 5000 USD"} required />
                  <SelectField label={copy.fields.timeline} value={request.timeline} onChange={(value) => updateRequest("timeline", value)} placeholder={isRtl ? "اختر المدة بالشهور" : "Select duration in months"} options={isRtl ? ["1-3 شهور", "3-6 شهور", "6+ شهور"] : ["1-3 months", "3-6 months", "6+ months"]} required />
                  <div className="sm:col-span-2"><Field label={copy.fields.notes} value={request.notes} onChange={(value) => updateRequest("notes", value)} multiline /></div>
                </div>}
                {step === 5 && <div className="space-y-3 rounded-xl border border-[#4AA8AD]/35 bg-[#02090D]/65 p-5">
                  <h3 className="text-lg font-bold">{copy.summary}</h3>
                  <SummaryRow label={copy.fields.name} value={request.name} />
                  <SummaryRow label={copy.fields.phone} value={request.phone} />
                  {request.email && <SummaryRow label={copy.fields.email} value={request.email} />}
                  <SummaryRow label={copy.fields.service} value={service} />
                  <SummaryRow label={copy.fields.scope} value={request.scope} />
                  <SummaryRow label={copy.fields.audience} value={request.audience} />
                  <SummaryRow label={copy.fields.budget} value={request.budget} />
                  <SummaryRow label={copy.fields.timeline} value={request.timeline} />
                  {request.notes && <SummaryRow label={copy.fields.notes} value={request.notes} />}
                </div>}
              </motion.div>
            )}
          </AnimatePresence>

          {!isComplete && submissionError && <p className="mt-5 text-sm text-red-300" role="alert">{submissionError}</p>}
        </div>

        {!isComplete && (
          <div className="sticky bottom-0 z-20 border-t border-[#4AA8AD]/30 bg-[#052633] px-4 py-4 shadow-[0_-16px_32px_rgba(5,38,51,0.92)] sm:px-8 sm:py-5 md:px-10">
            <div className="flex items-center justify-between gap-3">
              {step > 1 ? <button type="button" onClick={() => setStep((current) => current - 1)} className="inline-flex items-center gap-2 rounded-xl px-4 py-3 text-sm font-bold text-[#C5DDDE] transition-colors hover:bg-[#0C4454]">{previousArrow}{copy.back}</button> : <span />}
              {step < 5 ? <button type="button" onClick={moveNext} className="inline-flex items-center gap-2 rounded-xl bg-[#4AA8AD] px-5 py-3 text-sm font-bold text-[#02090D] transition-colors hover:bg-[#78C6C8]">{copy.next}{directionalArrow}</button> : <button type="button" onClick={submitRequest} disabled={isSubmitting} className="inline-flex items-center gap-2 rounded-xl bg-[#4AA8AD] px-5 py-3 text-sm font-bold text-[#02090D] transition-colors hover:bg-[#78C6C8] disabled:cursor-not-allowed disabled:opacity-60">{isSubmitting ? (isRtl ? "جارٍ الإرسال..." : "Sending...") : copy.send}<Send className="size-4" /></button>}
            </div>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Field({ label, value, onChange, type = "text", required = false, multiline = false, placeholder }: { label: string; value: string; onChange: (value: string) => void; type?: string; required?: boolean; multiline?: boolean; placeholder?: string }) {
  const inputClass = "w-full rounded-xl border border-[#4AA8AD]/35 bg-[#02090D]/85 px-4 py-3 text-sm text-[#DAFFFF] outline-none placeholder:text-[#C5DDDE]/40 focus:border-[#78C6C8] focus:ring-2 focus:ring-[#4AA8AD]/20";
  return <label className="block text-sm font-semibold text-[#C5DDDE]"><span>{label}{required && <span className="text-[#4AA8AD]"> *</span>}</span>{multiline ? <textarea value={value} onChange={(event) => onChange(event.target.value)} rows={4} placeholder={placeholder} className={`${inputClass} mt-2 resize-none`} /> : <input type={type} value={value} onChange={(event) => onChange(event.target.value)} placeholder={placeholder} className={`${inputClass} mt-2`} />}</label>;
}

function SelectField({ label, value, onChange, options, placeholder, required = false }: { label: string; value: string; onChange: (value: string) => void; options: string[]; placeholder: string; required?: boolean }) {
  const inputClass = "w-full rounded-xl border border-[#4AA8AD]/35 bg-[#02090D]/85 px-4 py-3 text-sm text-[#DAFFFF] outline-none focus:border-[#78C6C8] focus:ring-2 focus:ring-[#4AA8AD]/20";
  return <label className="block text-sm font-semibold text-[#C5DDDE]"><span>{label}{required && <span className="text-[#4AA8AD]"> *</span>}</span><select value={value} onChange={(event) => onChange(event.target.value)} className={`${inputClass} mt-2`}><option value="" disabled>{placeholder}</option>{options.map((option) => <option key={option} value={option}>{option}</option>)}</select></label>;
}

function SummaryRow({ label, value }: { label: string; value: string }) {
  return <div className="flex items-center justify-between gap-4 border-b border-[#4AA8AD]/15 pb-3 text-sm last:border-0 last:pb-0"><span className="text-[#C5DDDE]/70">{label}</span><span className="text-end font-semibold text-[#DAFFFF]">{value}</span></div>;
}
