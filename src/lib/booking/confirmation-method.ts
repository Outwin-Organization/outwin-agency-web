export const CONFIRMATION_METHOD_OPTIONS = [
  { value: "whatsapp", label: "واتساب" },
  { value: "phone_call", label: "مكالمة هاتفية" },
] as const;

export type ConfirmationMethod = (typeof CONFIRMATION_METHOD_OPTIONS)[number]["value"];

const CONFIRMATION_METHOD_LABELS: Record<ConfirmationMethod, string> = {
  whatsapp: "واتساب",
  phone_call: "مكالمة هاتفية",
};

export function confirmationMethodLabel(value: string | null | undefined): string {
  if (!value) return "-";
  return CONFIRMATION_METHOD_LABELS[value as ConfirmationMethod] ?? value;
}
