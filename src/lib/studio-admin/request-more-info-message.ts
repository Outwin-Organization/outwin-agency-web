export interface RequestMoreInfoMessageInput {
  bookingNumber: string;
  customerName: string;
}

/** UC-10: message sent manually via wa.me when a manager needs more details from the customer. */
export function buildRequestMoreInfoMessage(input: RequestMoreInfoMessageInput): string {
  return `مرحباً ${input.customerName}،

نحتاج إلى بعض المعلومات الإضافية لإتمام حجزك رقم ${input.bookingNumber}.

يرجى التواصل معنا في أقرب وقت لتزويدنا بالتفاصيل المطلوبة.

شكراً لاختيارك Outwin Studio.`;
}
