import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'tag',
  title: 'Tag',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Tag Name',
      type: 'localizedString',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'slug',
      title: 'Unique Key (Slug)',
      type: 'slug',
      options: {
        source: (document) => document.title?.en || document.title?.ar || document.title,
        maxLength: 96,
      },
      validation: requiredValidator(),
    }),
  ],
})
