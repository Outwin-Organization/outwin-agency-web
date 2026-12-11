import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'category',
  title: 'Category',
  type: 'document',
  fields: [
    defineField({
      name: 'title',
      title: 'Category Title',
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
    defineField({
      name: 'description',
      title: 'Brief Definition',
      type: 'localizedText',
      rows: 2,
    }),
    defineField({
      name: 'icon',
      title: 'Icon / Visual',
      type: 'image',
      options: { hotspot: true },
    }),
  ],
})
