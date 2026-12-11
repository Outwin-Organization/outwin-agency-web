// Global Sanity schema validators (bilingual ar/en error messages).
// Import from here in every schemaType file instead of writing inline
// `Rule.required()...` checks.
export {
  requiredStringValidator,
  requiredNumberValidator,
  requiredPhoneNumber,
  requiredEmailValidator,
  requiredUrlValidator,
  requiredValidator,
  optional,
} from './validators'

export { messages, formatMessage } from './messages'
