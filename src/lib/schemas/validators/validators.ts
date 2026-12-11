import { z } from "zod"
import { messages, formatMessage, type Message } from "./messages"

const PHONE_REGEX = /^\+?[0-9]{7,15}$/

type StringOptions = { min?: number; max?: number; message?: Message | string }
type NumberOptions = {
  min?: number
  max?: number
  integer?: boolean
  positive?: boolean
  message?: Message | string
}
type MessageOption = { message?: Message | string }

// Plain required string (non-empty)
export function requiredStringValidator({ min, max, message }: StringOptions = {}) {
  let schema = z
    .string({
      error: formatMessage(message || messages.requiredString),
    })
    .min(1, formatMessage(message || messages.requiredString))
  if (min != null) schema = schema.min(min, formatMessage(messages.minLength(min)))
  if (max != null) schema = schema.max(max, formatMessage(messages.maxLength(max)))
  return schema
}

// Required number, optionally integer/positive/min/max
export function requiredNumberValidator({ min, max, integer, positive, message }: NumberOptions = {}) {
  let schema = z.number({
    error: formatMessage(message || messages.requiredNumber),
  })
  if (integer) schema = schema.int(formatMessage(messages.integer))
  if (positive) schema = schema.positive(formatMessage(messages.positive))
  if (min != null) schema = schema.min(min, formatMessage(messages.min(min)))
  if (max != null) schema = schema.max(max, formatMessage(messages.max(max)))
  return schema
}

// Required phone number: optional leading +, 7-15 digits
export function requiredPhoneNumber({ message }: MessageOption = {}) {
  return z
    .string({
      error: formatMessage(message || messages.requiredPhone),
    })
    .min(1, formatMessage(message || messages.requiredPhone))
    .refine((value) => PHONE_REGEX.test(value.replace(/[\s-]/g, "")), {
      message: formatMessage(messages.invalidPhone),
    })
}

// Required email address
export function requiredEmailValidator({ message }: MessageOption = {}) {
  return z
    .string({
      error: formatMessage(message || messages.requiredEmail),
    })
    .min(1, formatMessage(message || messages.requiredEmail))
    .email(formatMessage(messages.invalidEmail))
}

// Required URL
export function requiredUrlValidator({ message }: MessageOption = {}) {
  return z
    .string({
      error: formatMessage(message || messages.requiredUrl),
    })
    .min(1, formatMessage(message || messages.requiredUrl))
    .url(formatMessage(messages.invalidUrl))
}

// Wraps any of the validators above (or any Zod schema) and allows it to be
// omitted (undefined) or explicitly null — matching nullable columns coming
// back from the database — while keeping format checks active whenever a
// value is present.
// Usage: optional(requiredStringValidator())
export function optional<T extends z.ZodTypeAny>(schema: T) {
  return schema.nullable().optional()
}
