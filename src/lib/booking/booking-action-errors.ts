import { z } from "zod";

export const BOOKING_SUBMISSION_ERROR_MESSAGE =
  "تعذر إرسال الحجز الآن. برجاء المحاولة مرة أخرى أو التواصل معنا عبر واتساب.";
export const BOOKING_UPDATE_ERROR_MESSAGE =
  "تعذر تحديث الحجز الآن. برجاء المحاولة مرة أخرى.";
export const BOOKING_UPLOAD_ERROR_MESSAGE =
  "تعذر رفع الملف الآن. برجاء المحاولة مرة أخرى.";
export const BOOKING_VALIDATION_ERROR_MESSAGE =
  "برجاء مراجعة بيانات الحجز والمحاولة مرة أخرى.";
export const BOOKING_SLOT_TAKEN_MESSAGE =
  "للأسف تم حجز هذا الموعد من عميل آخر للتو. برجاء الرجوع لاختيار موعد ثاني.";
export const BOOKING_MIN_ADVANCE_MESSAGE = "يجب الحجز قبل الموعد بيومين على الأقل.";

export const EXCLUSION_VIOLATION_CODE = "23P01";
export const CHECK_VIOLATION_CODE = "23514";

export type BookingActionFailure = {
  success: false;
  error: string;
  message?: string;
  code?: string;
  bookingId?: undefined;
};

export function missingEnvVars(names: string[]) {
  return names.filter((name) => !process.env[name]);
}

export function bookingFailure(error = BOOKING_SUBMISSION_ERROR_MESSAGE): BookingActionFailure {
  return { success: false as const, error, message: error };
}

export function safeBookingActionMessage(
  error: unknown,
  fallback = BOOKING_SUBMISSION_ERROR_MESSAGE
) {
  if (error && typeof error === "object" && "code" in error) {
    const code = (error as { code?: string }).code;
    if (code === EXCLUSION_VIOLATION_CODE) return BOOKING_SLOT_TAKEN_MESSAGE;
    if (code === CHECK_VIOLATION_CODE) return BOOKING_MIN_ADVANCE_MESSAGE;
  }

  if (error instanceof z.ZodError) return BOOKING_VALIDATION_ERROR_MESSAGE;

  return fallback;
}

// 👈 تم إضافة ? لجعل البارامتر اختيارياً
export function logBookingActionError(context: string, error?: unknown) {
  console.error(context, error ?? "");
}