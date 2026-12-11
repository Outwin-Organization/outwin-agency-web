// Bilingual (ar/en) validation messages shared across all Sanity schemas.
// Sanity Studio has no per-user locale for validation, so messages are
// rendered as "English / العربية" strings.

export const messages = {
  requiredString: { en: 'This field is required', ar: 'هذا الحقل مطلوب' },
  requiredNumber: { en: 'Please enter a number', ar: 'يرجى إدخال رقم' },
  requiredPhone: { en: 'Phone number is required', ar: 'رقم الهاتف مطلوب' },
  invalidPhone: {
    en: 'Enter a valid phone number (e.g. +201234567890)',
    ar: 'أدخل رقم هاتف صحيح (مثال: +201234567890)',
  },
  requiredEmail: { en: 'Email address is required', ar: 'البريد الإلكتروني مطلوب' },
  invalidEmail: { en: 'Enter a valid email address', ar: 'أدخل بريد إلكتروني صحيح' },
  requiredUrl: { en: 'URL is required', ar: 'الرابط مطلوب' },
  invalidUrl: { en: 'Enter a valid URL', ar: 'أدخل رابطاً صحيحاً' },
  required: { en: 'This field is required', ar: 'هذا الحقل مطلوب' },
  min: (min) => ({ en: `Must be at least ${min}`, ar: `يجب ألا يقل عن ${min}` }),
  max: (max) => ({ en: `Must be at most ${max}`, ar: `يجب ألا يزيد عن ${max}` }),
  minLength: (min) => ({
    en: `Must be at least ${min} characters`,
    ar: `يجب ألا يقل عن ${min} حرف`,
  }),
  maxLength: (max) => ({
    en: `Must be at most ${max} characters`,
    ar: `يجب ألا يزيد عن ${max} حرف`,
  }),
  integer: { en: 'Must be a whole number', ar: 'يجب أن يكون رقماً صحيحاً' },
  positive: { en: 'Must be a positive number', ar: 'يجب أن يكون رقماً موجباً' },
}

// Accepts either a { en, ar } object or a plain string and returns the
// combined "English / العربية" string Sanity will display for the field.
export function formatMessage(message) {
  if (!message) return undefined
  if (typeof message === 'string') return message
  const { en, ar } = message
  if (en && ar) return `${en} / ${ar}`
  return en || ar
}
