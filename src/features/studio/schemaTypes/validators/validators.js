import { messages, formatMessage } from './messages'

const PHONE_REGEX = /^\+?[0-9]{7,15}$/
const EMAIL_REGEX = /^[^\s@]+@[^\s@]+\.[^\s@]+$/

function applyRequired(Rule, required, message) {
  return required ? Rule.required().error(formatMessage(message)) : Rule
}

// type: 'string'
export function requiredStringValidator({ min, max, required = true, message } = {}) {
  return (Rule) => {
    let rule = applyRequired(Rule, required, message || messages.requiredString)
    if (min != null) rule = rule.min(min).error(formatMessage(messages.minLength(min)))
    if (max != null) rule = rule.max(max).error(formatMessage(messages.maxLength(max)))
    return rule
  }
}

// type: 'number'
export function requiredNumberValidator({
  min,
  max,
  integer,
  positive,
  required = true,
  message,
} = {}) {
  return (Rule) => {
    let rule = applyRequired(Rule, required, message || messages.requiredNumber)
    if (integer) rule = rule.integer().error(formatMessage(messages.integer))
    if (positive) rule = rule.positive().error(formatMessage(messages.positive))
    if (min != null) rule = rule.min(min).error(formatMessage(messages.min(min)))
    if (max != null) rule = rule.max(max).error(formatMessage(messages.max(max)))
    return rule
  }
}

// type: 'string' — phone number (digits, optional leading +, 7-15 digits)
export function requiredPhoneNumber({ required = true, message } = {}) {
  return (Rule) => {
    const rule = applyRequired(Rule, required, message || messages.requiredPhone)
    return rule.custom((value) => {
      if (!value) return true
      return PHONE_REGEX.test(String(value).replace(/[\s-]/g, ''))
        || formatMessage(messages.invalidPhone)
    })
  }
}

// type: 'string' — email address
export function requiredEmailValidator({ required = true, message } = {}) {
  return (Rule) => {
    const rule = applyRequired(Rule, required, message || messages.requiredEmail)
    return rule.custom((value) => {
      if (!value) return true
      return EMAIL_REGEX.test(value) || formatMessage(messages.invalidEmail)
    })
  }
}

// type: 'url'
export function requiredUrlValidator({ required = true, message } = {}) {
  return (Rule) => applyRequired(Rule, required, message || messages.requiredUrl)
    .uri({ scheme: ['http', 'https'] })
    .error(formatMessage(messages.invalidUrl))
}

// Generic presence check for any other field type (image, slug, file, array, reference, boolean...)
export function requiredValidator({ required = true, message } = {}) {
  return (Rule) => applyRequired(Rule, required, message || messages.required)
}

// Wraps any of the validators above and forces `required: false`, keeping
// their other rules (min/max/format checks) active only when a value is present.
// Usage: validation: optional(requiredStringValidator)({ max: 160 })
export function optional(validatorFactory) {
  return (options = {}) => validatorFactory({ ...options, required: false })
}
