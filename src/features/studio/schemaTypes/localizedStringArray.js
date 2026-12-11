import { defineType } from 'sanity'

export default defineType({
  name: 'localizedStringArray',
  title: 'Localized List',
  type: 'object',
  fields: [
    { name: 'ar', title: 'Arabic', type: 'array', of: [{ type: 'string' }] },
    { name: 'en', title: 'English', type: 'array', of: [{ type: 'string' }] },
  ],
})
