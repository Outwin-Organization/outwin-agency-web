import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'faq',
  title: 'FAQ',
  type: 'document',
  fields: [
    defineField({
      name: 'question',
      title: 'Question (Arabic or English)',
      type: 'localizedString',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'answer',
      title: 'Answer (Text)',
      type: 'localizedText',
      rows: 4,
      validation: requiredValidator(),
    }),
    defineField({
      name: 'richAnswer',
      title: 'Answer (Rich Text)',
      type: 'localizedBlockContent',
    }),
  ],
})
