import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'client',
  title: 'Client',
  type: 'document',
  groups: [
    { name: 'general', title: 'General Info', default: true },
  ],
  fields: [
    defineField({
      name: 'name',
      title: 'Company Name',
      type: 'localizedString',
      group: 'general',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'logo',
      title: 'Company Logo',
      type: 'image',
      group: 'general',
      options: {
        hotspot: true,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'categories',
      title: 'Industry / Project Types',
      type: 'array',
      group: 'general',
      of: [{type: 'reference', to: {type: 'category'}}],
    }),
    
    defineField({
      name: 'country',
      title: 'Country',
      type: 'string',
      options: {
        list: [
          { title: 'Egypt', value: 'EG' },
          { title: 'Saudi Arabia', value: 'SA' },
          { title: 'United Arab Emirates', value: 'AE' },
          { title: 'Qatar', value: 'QA' },
          { title: 'Kuwait', value: 'KW' },
          { title: 'Oman', value: 'OM' },
          { title: 'Bahrain', value: 'BH' },
          { title: 'Jordan', value: 'JO' },
          { title: 'Lebanon', value: 'LB' },
          { title: 'Morocco', value: 'MA' },
          { title: 'Algeria', value: 'DZ' },
          { title: 'Tunisia', value: 'TN' },
          { title: 'Global', value: 'GLOBAL' },
        ],
        layout: 'dropdown' // أو 'radio' أو 'dropdown'
      },
      initialValue: 'EG',
      description: 'Country code for the client',
    }),
    
    // (اختياري) يمكن إضافة المزيد من الحقول
    defineField({
      name: 'description',
      title: 'Client Description',
      type: 'localizedText',
      rows: 3,
    }),
  ],
  preview: {
    select: {
      titleEn: 'name.en',
      titleAr: 'name.ar',
      legacyTitle: 'name',
      media: 'logo',
      subtitle: 'country',
    },
    prepare(selection) {
      const { titleEn, titleAr, legacyTitle, media, subtitle } = selection
      return {
        title: titleEn || titleAr || legacyTitle || 'Untitled client',
        media,
        subtitle: `Country: ${subtitle || 'Not specified'}`,
      }
    },
  },
})
