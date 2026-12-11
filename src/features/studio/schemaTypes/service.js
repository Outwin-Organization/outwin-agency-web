import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'service',
  title: 'Service',
  type: 'document',
  groups: [
    { name: 'general', title: 'General Info', default: true },
    { name: 'details', title: 'Detailed Content' },
    { name: 'config', title: 'Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Service Title',
      type: 'localizedString',
      group: 'general',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'general',
      description: 'Used for the unique link of this service.',
      options: {
        source: (document) => document.title?.en || document.title?.ar || document.title,
        maxLength: 96,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'tagline',
      title: 'Service Tagline',
      type: 'localizedString',
      group: 'general',
      description: 'A catchy one-liner (e.g. "Amplify Your Brands Digital Presence").',
    }),
    defineField({
      name: 'shortDescription',
      title: 'Short Summary',
      type: 'localizedText',
      group: 'general',
      rows: 3,
      description: 'Brief summary for cards on the homepage/listing (1-2 sentences).',
    }),
    defineField({
      name: 'icon',
      title: 'Service Icon',
      type: 'image',
      group: 'general',
      options: { hotspot: true },
    }),
    defineField({
      name: 'heroImage',
      title: 'Hero Vertical Image',
      type: 'image',
      group: 'general',
      description: 'The large image shown in the service detail hero section.',
      options: { hotspot: true },
    }),
    defineField({
      name: 'price',
      title: 'Starting Price (Optional)',
      type: 'localizedString',
      group: 'general',
    }),
    defineField({
      name: 'duration',
      title: 'Typical Duration',
      type: 'localizedString',
      group: 'general',
      description: 'e.g. "2-3 months" or "Ongoing".',
    }),
    defineField({
      name: 'overview',
      title: 'Service Overview Paragraph',
      type: 'localizedText',
      group: 'details',
      rows: 4,
    }),
    defineField({
      name: 'content',
      title: 'Detailed Content (Rich Text)',
      type: 'localizedBlockContent',
      group: 'details',
    }),
    defineField({
      name: 'details',
      title: 'Core Deliverables (Legacy/List)',
      type: 'localizedStringArray',
      group: 'details',
      description: 'Quick bullet points. Note: Use "Main Services" for more detailed sections.',
    }),
    defineField({
      name: 'mainServices',
      title: 'What\'s Included (Main Services)',
      type: 'array',
      group: 'details',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', type: 'localizedString', title: 'Service Name' },
            { name: 'description', type: 'localizedText', title: 'Short Description' },
            { 
              name: 'features', 
              type: 'localizedStringArray',
              title: 'Key Features/Bullet Points',
            },
          ]
        }
      ]
    }),
    defineField({
      name: 'process',
      title: 'The Process (Steps)',
      type: 'array',
      group: 'details',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'step', type: 'string', title: 'Step Number (e.g. 01)' },
            { name: 'title', type: 'localizedString', title: 'Step Title' },
            { name: 'description', type: 'localizedText', title: 'Step Explanation' },
          ]
        }
      ]
    }),
    defineField({
      name: 'benefits',
      title: 'Key Benefits',
      type: 'localizedStringArray',
      group: 'details',
    }),
    defineField({
      name: 'faqs',
      title: 'Service Specific FAQs',
      type: 'array',
      group: 'details',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'question', type: 'localizedString', title: 'Question' },
            { name: 'answer', type: 'localizedText', title: 'Answer' },
          ]
        }
      ]
    }),
    defineField({
      name: 'relatedServices',
      title: 'Related Services',
      type: 'array',
      group: 'config',
      of: [{type: 'reference', to: [{type: 'service'}]}],
    }),
    defineField({
        name: 'order',
        title: 'Sorting Order',
        type: 'number',
        group: 'config',
        initialValue: 10,
    })
  ],
  preview: {
    select: {
      titleEn: 'title.en',
      titleAr: 'title.ar',
      legacyTitle: 'title',
      priceEn: 'price.en',
      priceAr: 'price.ar',
      legacyPrice: 'price',
      media: 'icon',
    },
    prepare(selection) {
      const {titleEn, titleAr, legacyTitle, priceEn, priceAr, legacyPrice, media} = selection
      return {
        title: titleEn || titleAr || legacyTitle || 'Untitled service',
        subtitle: priceEn || priceAr || legacyPrice || 'No price set',
        media: media,
      }
    },
  },
})
