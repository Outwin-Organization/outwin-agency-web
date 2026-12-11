import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'author',
  title: 'Author',
  type: 'document',
  fields: [
    defineField({
      name: 'name',
      title: 'Full Name',
      type: 'localizedString',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'slug',
      title: 'Author ID (Slug)',
      type: 'slug',
      options: {
        source: (document) => document.name?.en || document.name?.ar || document.name,
        maxLength: 96,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'image',
      title: 'Avatar / Profile Picture',
      type: 'image',
      options: {
        hotspot: true,
      },
    }),
    defineField({
      name: 'bio',
      title: 'Author Biography',
      type: 'localizedBlockContent',
    }),
  ],
  preview: {
    select: {
      titleEn: 'name.en',
      titleAr: 'name.ar',
      legacyTitle: 'name',
      media: 'image',
    },
    prepare({ titleEn, titleAr, legacyTitle, media }) {
      return { title: titleEn || titleAr || legacyTitle || 'Untitled author', media }
    },
  },
})
