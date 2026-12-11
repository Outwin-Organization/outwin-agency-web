import { defineField, defineType } from 'sanity'
import { seoField } from './fields'

export default defineType({
  name: 'clientsPage',
  title: 'Clients Page',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Top Hero', default: true },
    { name: 'stats', title: 'Statistics' },
    { name: 'cta', title: 'Bottom CTA' },
    { name: 'seo', title: 'SEO Settings' },
  ],
  fields: [
    defineField({
      name: 'internalTitle',
      title: 'Internal Document Name',
      type: 'string',
      initialValue: 'Clients Page Layout',
      hidden: true,
    }),
    defineField({
      name: 'title',
      title: 'Main Heading Part 1',
      type: 'localizedString',
      group: 'hero',
      initialValue: "Let's Become",
    }),
    defineField({
      name: 'subtitle',
      title: 'Main Heading Part 2 (Highlighted)',
      type: 'localizedString',
      group: 'hero',
      initialValue: "One Of Our Clients",
    }),
    defineField({
      name: 'description',
      title: 'Page Introduction',
      type: 'localizedText',
      group: 'hero',
      rows: 3,
      initialValue: "Join 70+ leading brands who trust Outwin...",
    }),
    defineField({
      name: 'stats',
      title: 'Client Success Numbers',
      type: 'array',
      group: 'stats',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'localizedString', title: 'Caption' },
            { name: 'value', type: 'string', title: 'Number/Value' },
          ],
        },
      ],
    }),
    defineField({
      name: 'cta',
      title: 'Footer Call to Action',
      type: 'object',
      group: 'cta',
      fields: [
        { name: 'title', type: 'localizedString', title: 'CTA Heading' },
        { name: 'subtitle', type: 'localizedString', title: 'CTA Subheading (Highlight)' },
        { name: 'description', type: 'localizedText', title: 'CTA Description' },
        { name: 'buttonText', type: 'localizedString', title: 'Button Text' },
        { name: 'buttonLink', type: 'string', title: 'Button URL' },
      ],
      options: { collapsible: true, collapsed: false }
    }),
    seoField({ metaDescriptionLabel: 'Search Result Snippet' }),
  ],
})
