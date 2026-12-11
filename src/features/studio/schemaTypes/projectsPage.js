import { defineField, defineType } from 'sanity'
import { seoField } from './fields'

export default defineType({
  name: 'projectsPage',
  title: 'Projects Page',
  type: 'document',
  groups: [
    { name: 'hero', title: 'Top Hero', default: true },
    { name: 'stats', title: 'Stats Bar' },
    { name: 'features', title: 'Key Highlights' },
    { name: 'seo', title: 'SEO Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Internal Name',
      type: 'string',
      initialValue: 'Projects Listing Page',
      hidden: true,
    }),
    defineField({
      name: 'pageHeading',
      title: 'Main Page Heading',
      type: 'localizedString',
      group: 'hero',
      initialValue: 'Key Features Of Our Projects',
    }),
    defineField({
      name: 'subtitle',
      title: 'Page Subtitle/Intro',
      type: 'localizedText',
      group: 'hero',
      rows: 4,
      initialValue: 'A clear, strategic flow that connects every project milestone...',
    }),
    defineField({
      name: 'stats',
      title: 'Performance Statistics',
      type: 'array',
      group: 'stats',
      description: 'Numeric highlights shown on this page.',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'localizedString', title: 'Metric Label' },
            { name: 'value', type: 'string', title: 'Metric Value' },
          ],
        },
      ],
    }),
    defineField({
      name: 'features',
      title: 'Project Methodology Features',
      type: 'array',
      group: 'features',
      description: 'Explain "Why Outwin Projects?" (Cards with icons).',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'title', type: 'localizedString', title: 'Feature Title' },
            { name: 'description', type: 'localizedText', title: 'Explanation' },
            { name: 'icon', type: 'string', title: 'Icon (Lucide name)', description: 'e.g. Check, Star, Zap' },
          ],
        },
      ],
    }),
    seoField(),
  ],
})
