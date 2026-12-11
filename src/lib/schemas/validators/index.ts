// Global Zod validators (bilingual ar/en error messages).
// Import from here in every lib/schemas file instead of writing bare
// `z.string()` / `z.number()` checks with no user-facing message.
export {
  requiredStringValidator,
  requiredNumberValidator,
  requiredPhoneNumber,
  requiredEmailValidator,
  requiredUrlValidator,
  optional,
} from "./validators"

export { messages, formatMessage } from "./messages"
export type { Message } from "./messages"