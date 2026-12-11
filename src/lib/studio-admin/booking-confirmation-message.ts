export interface BookingConfirmationMessageInput {
  bookingNumber: string;
  customerName: string;
  space: string;
  service: string;
  /** Omitted from the message entirely when not set (e.g. bookings without a selected setup). */
  setup?: string;
  date: string;
  time: string;
  duration: string;
}

/** UC-06: message sent manually via wa.me when a manager confirms a booking. */
export function buildBookingConfirmationMessage(input: BookingConfirmationMessageInput): string {
  const setupLine = input.setup ? `التجهيز: ${input.setup}\n` : "";

  return `تم استلام وتأكيد حجزك بنجاح ✅

رقم الحجز: ${input.bookingNumber}

المساحة: ${input.space}
الخدمة: ${input.service}
${setupLine}التاريخ: ${input.date}
الوقت: ${input.time}
المدة: ${input.duration}

سيتواصل فريق Outwin Studio معك إذا احتجنا أي تفاصيل إضافية.

شكراً لاختيارك Outwin Studio.`;
}
