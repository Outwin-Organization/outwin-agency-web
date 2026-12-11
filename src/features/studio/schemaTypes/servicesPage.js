import { defineField, defineType } from 'sanity'
import { seoField } from './fields'

export default defineType({
  name: 'servicesPage',
  title: 'Services Page',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Top Hero', default: true },
    { name: 'stats', title: 'Stats Bar' },
    { name: 'seo', title: 'SEO Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Internal Name',
      type: 'string',
      initialValue: 'Services Listing Page',
      hidden: true,
    }),
    defineField({
      name: 'pageHeading',
      title: 'Main Page Heading',
      type: 'localizedString',
      group: 'hero',
      initialValue: 'Our Integrated Marketing Services',
    }),
    defineField({
      name: 'subtitle',
      title: 'Page Subtitle/Intro',
      type: 'localizedText',
      group: 'hero',
      rows: 4,
      initialValue: 'We provide a full suite of integrated marketing services...',
    }),
    defineField({
      name: 'stats',
      title: 'Performance Highlights',
      type: 'array',
      group: 'stats',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'localizedString', title: 'Label' },
            { name: 'value', type: 'string', title: 'Value' },
          ],
        },
      ],
    }),
    seoField(),
  ],
})
