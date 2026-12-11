import { defineField, defineType } from 'sanity'
import { seoField } from './fields'

export default defineType({
  name: 'aboutPage',
  title: 'About Page',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Top Hero', default: true },
    { name: 'stats', title: 'Counters' },
    { name: 'faqs', title: 'FAQ Section' },
    { name: 'cta', title: 'Bottom CTA' },
    { name: 'seo', title: 'SEO Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Internal Reference Name',
      type: 'string',
      initialValue: 'About Us Page',
      hidden: true,
    }),
    defineField({
      name: 'hero',
      title: 'Hero Section',
      type: 'object',
      group: 'hero',
      description: 'The main introduction at the top of the About page.',
      fields: [
        { name: 'heading', type: 'localizedString', title: 'Main Heading' },
        { name: 'highlightedText', type: 'localizedString', title: 'Highlighted (Gradient) Text' },
        { name: 'description', type: 'localizedText', title: 'Intro Paragraph' },
      ]
    }),
    defineField({
      name: 'stats',
      title: 'Success Numbers',
      type: 'array',
      group: 'stats',
      description: 'Key metrics to display.',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'localizedString', title: 'Label' },
            { name: 'value', type: 'string', title: 'Value (e.g. 10+)' },
          ]
        }
      ]
    }),
    defineField({
      name: 'faqs',
      title: 'About Page FAQs',
      type: 'array',
      group: 'faqs',
      description: 'Questions and Answers specifically for the About page.',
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
      name: 'cta',
      title: 'Bottom Call to Action',
      type: 'object',
      group: 'cta',
      fields: [
        { name: 'title', type: 'localizedString', title: 'Heading' },
        { name: 'description', type: 'localizedText', title: 'Subtext' },
        { name: 'buttonText', type: 'localizedString', title: 'Button Label' },
        { name: 'buttonLink', type: 'string', title: 'Button URL' },
      ]
    }),
    seoField({ metaDescriptionLabel: 'Google Snippet' }),
  ],
})
