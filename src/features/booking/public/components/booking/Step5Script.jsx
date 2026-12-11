"use client";

import { useState } from "react";
import { StepHeading, Hint, FieldError } from "./BookingShared";
import { CheckIcon, InterviewIcon, MicIcon, BrandIcon } from "@/features/studio/shared/icons";
import { uploadBookingScript } from "../../actions/create-booking.actions";

const MAX_FILE_SIZE = 10 * 1024 * 1024; // 10 Megabytes
const ALLOWED_EXTENSIONS = ["pdf", "doc", "docx", "txt"];

const SCRIPT_OPTIONS = [
  {
    id: "has-script",
    label: "عندي سكريبت جاهز",
    hint: "سأرفعه في الخطوة التالية",
    icon: <CheckIcon className="w-6 h-6 text-[var(--color-accent)]" />,
  },
  {
    id: "need-help",
    label: "محتاج مساعدة في الفكرة",
    hint: "فريق Outwin سيتواصل معك لمساعدتك في تطويرها",
    icon: <InterviewIcon className="w-6 h-6 text-[var(--color-accent)]" />,
  },
  {
    id: "no-script",
    label: "لا أحتاج سكريبت",
    hint: "محتواك تلقائي بدون نص محدد",
    icon: <MicIcon className="w-6 h-6 text-[var(--color-accent)]" />,
  },
];

export function Step5Script({ form, setField, errors }) {
  const [isDragging, setIsDragging] = useState(false);
  const [isUploading, setIsUploading] = useState(false);
  const [uploadError, setUploadError] = useState("");


  const handleFileUpload = async (file, inputEventTarget = null) => {
    if (!file) return;

    // 1. فحص الحجم في Client-side فوراً قبل إرسال أي Fetch Request
    if (file.size > MAX_FILE_SIZE) {
      const errorMsg = "حجم الملف كبير جداً! الحد الأقصى المسموح به هو 10 ميجابايت.";
      setUploadError(errorMsg);

      if (inputEventTarget) inputEventTarget.value = "";
      return;
    }

    // 2. فحص الامتداد في Client-side
    const ext = file.name.split(".").pop()?.toLowerCase();
    if (!ext || !ALLOWED_EXTENSIONS.includes(ext)) {
      const errorMsg = "نوع الملف غير مدعوم. يرجى اختيار ملف PDF أو Word أو TXT.";
      setUploadError(errorMsg);
      if (inputEventTarget) inputEventTarget.value = "";
      return;
    }

    // إذا كان الملف سليماً، أعد تعيين الأخطاء وابدأ الرفع
    setIsUploading(true);
    setUploadError("");
    setField("script_file_name", file.name);

    try {
      const formData = new FormData();
      formData.append("file", file);

      const result = await uploadBookingScript(formData);

      if (result?.success) {
        // قراءة مرنة سواء البيانات راجعة جوة data أو مباشرة
        const payload = result.data || result;

        const fileUrl = payload.fileUrl || payload.url || null;
        const filePath = payload.filePath || payload.path || null;
        const fileName = payload.fileName || file.name;

        setField("script_file_url", fileUrl);
        setField("script_file_path", filePath);
        setField("script_file_name", fileName);
      } else {
        setUploadError(result?.error || "حدث خطأ غير متوقع أثناء الرفع.");
        resetScriptFields();
      }
    } catch {
      setUploadError("تعذر رفع الملف الآن. برجاء المحاولة مرة أخرى.");
      resetScriptFields();
    } finally {
      setIsUploading(false);
      if (inputEventTarget) inputEventTarget.value = "";
    }
  };

  const resetScriptFields = () => {
    setField("script_file_name", null);
    setField("script_file_url", null);
    setField("script_file_path", null);
  };

  const handleStatusChange = (statusId) => {
    setField("script_status", statusId);

    if (statusId !== "has-script") {
      setField("script_file_url", "");
      setField("script_file_path", "");
      setField("script_file_name", "");
      setUploadError("");
    }
    if (statusId !== "need-help") {
      setField("script_idea", "");
    }
  };

  const handleDragOver = (e) => {
    e.preventDefault();
    setIsDragging(true);
  };

  const handleDragLeave = () => {
    setIsDragging(false);
  };

  const handleDrop = (e) => {
    e.preventDefault();
    setIsDragging(false);
    const file = e.dataTransfer.files?.[0];
    if (file) {
      handleFileUpload(file);
    }
  };

  const handleRemoveFile = (e) => {
    e.stopPropagation();
    e.preventDefault();
    setField("script_file_url", "");
    setField("script_file_path", "");
    setField("script_file_name", "");
    setUploadError("");
  };

  return (
    <div>
      <StepHeading
        step={6}
        total={11}
        title="عندك سكريبت أو فكرة جاهزة؟"
        subtitle="اختر الأقرب لحالتك"
      />

      <div
        id="script_status"
        tabIndex={-1}
        className="space-y-3 mb-6 outline-none"
      >
        {SCRIPT_OPTIONS.map((option) => (
          <button
            key={option.id}
            type="button"
            onClick={() => handleStatusChange(option.id)}
            className={`w-full text-right rounded-2xl border p-4 transition-all duration-200 flex items-start gap-4 ${form.script_status === option.id
              ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10 shadow-[0_0_20px_rgba(69,183,186,.1)]"
              : "border-white/10 bg-white/5 backdrop-blur-md hover:border-white/25"
              }`}
          >
            <div
              className={`mt-0.5 w-5 h-5 rounded-full border-2 flex items-center justify-center shrink-0 transition-all ${form.script_status === option.id
                ? "border-[var(--color-accent)] bg-[var(--color-accent)]"
                : "border-white/25"
                }`}
            >
              {form.script_status === option.id && (
                <div className="w-2 h-2 rounded-full bg-black" />
              )}
            </div>

            <span className="shrink-0">{option.icon}</span>

            <div>
              <p className="text-white font-medium text-sm">
                {option.label}
              </p>
              <p className="text-white/40 text-xs mt-0.5">
                {option.hint}
              </p>
            </div>
          </button>
        ))}
      </div>

      <FieldError message={errors?.script_status?.message} />

      {form.script_status === "has-script" && (
        <div className="p-4 rounded-2xl border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <label className="block text-white/70 text-sm font-medium">
            رفع ملف السكريبت
          </label>

          <label
            htmlFor="script_file_input"
            onDragOver={handleDragOver}
            onDragLeave={handleDragLeave}
            onDrop={handleDrop}
            className={`block border-2 border-dashed rounded-xl p-6 text-center transition-all cursor-pointer ${isDragging
              ? "border-[var(--color-accent)] bg-[var(--color-accent)]/10"
              : "border-white/20 hover:border-[var(--color-accent)]/40"
              } ${isUploading ? "pointer-events-none opacity-60" : ""}`}
          >
            <input
              id="script_file_input"
              type="file"
              accept=".pdf,.doc,.docx,.txt"
              className="hidden"
              disabled={isUploading}
              onChange={(e) => {
                const file = e.target.files?.[0];
                if (file) handleFileUpload(file, e.target);
              }}
            />

            <div className="mb-2 flex justify-center">
              {isUploading ? (
                <div className="w-10 h-10 border-2 border-[var(--color-accent)] border-t-transparent rounded-full animate-spin" />
              ) : (
                <BrandIcon className="w-10 h-10 text-[var(--color-accent)] opacity-80" />
              )}
            </div>

            <p className="text-white/50 text-sm">
              {isUploading
                ? "جاري رفع الملف إلى الخادم..."
                : "اسحب الملف هنا أو اضغط للاختيار"}
            </p>

            <p className="text-white/25 text-xs mt-1">
              PDF, Word, أو ملف نصي (بحد أقصى 10 ميجابايت)
            </p>

            {form.script_file_name && !isUploading && (
              <div className="mt-3 inline-flex items-center gap-2 bg-[var(--color-accent)]/10 border border-[var(--color-accent)]/30 rounded-lg px-3 py-1.5 text-[var(--color-accent)] text-xs font-medium">
                <span>✓ {form.script_file_name}</span>
                <button
                  type="button"
                  onClick={handleRemoveFile}
                  className="hover:text-red-400 transition-colors mr-1 font-bold"
                  title="إزالة الملف"
                >
                  ✕
                </button>
              </div>
            )}
          </label>

          {/* عرض أخطاء الرفع الحجم/النوع أو أخطاء التحقق من الصحة */}
          <FieldError
            message={uploadError || errors?.script_file_name?.message}
          />

          <Hint>
            رفع ملف السكريبت يساعد فريقنا يجهز كل شيء قبل ما توصل.
          </Hint>
        </div>
      )}

      {form.script_status === "need-help" && (
        <div className="p-4 rounded-2xl border border-[var(--color-accent)]/20 bg-[var(--color-accent)]/5 space-y-3 animate-in fade-in slide-in-from-top-2 duration-300">
          <label
            className="block text-white/70 text-sm font-medium"
            htmlFor="script_idea"
          >
            وصف الفكرة العامة
          </label>

          <textarea
            id="script_idea"
            value={form.script_idea || ""}
            onChange={(e) => setField("script_idea", e.target.value)}
            rows={4}
            placeholder="اكتب لنا فكرتك العامة بشكل مبسط — سيتواصل معك فريق الكتابة لمساعدتك في تطويرها قبل الجلسة..."
            className="w-full bg-white/5 backdrop-blur-md border border-white/15 rounded-xl px-4 py-3 text-white text-sm placeholder-white/25 focus:outline-none focus:border-[var(--color-accent)]/50 transition-all resize-none"
          />

          <FieldError message={errors?.script_idea?.message} />

          <Hint>
            سيتم إضافة تاسك تلقائي لفريق الكتابة بعد إرسال الطلب.
          </Hint>
        </div>
      )}
    </div>
  );
}