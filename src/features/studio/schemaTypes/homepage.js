import { defineField, defineType } from 'sanity'
import { seoField } from './fields'

export default defineType({
  name: 'homepage',
  title: 'Homepage',
  type: 'document',
  groups: [
    { name: 'content', title: 'Page Content', default: true },
    { name: 'seo', title: 'SEO & Meta' },
    { name: 'config', title: 'Technical Config' },
  ],
  fields: [
    defineField({
        name: 'title',
        title: 'Page Reference Name',
        type: 'string',
        group: 'config',
        description: 'Internal name for this document (e.g. "Main Homepage").',
    }),
    defineField({
      name: 'hero',
      title: 'Hero Section (Top of Page)',
      type: 'object',
      group: 'content',
      description: 'The first section users see when they land on the site.',
      fields: [
          {name: 'heading', type: 'localizedString', title: 'Main Heading'},
          {name: 'subheading', type: 'localizedText', title: 'Subheading/Description'},
          {
              name: 'heroButtons', 
              title: 'Call to Action Buttons', 
              type: 'array',
              of: [
                {
                  type: 'object',
                  fields: [
                    {name: 'text', type: 'localizedString', title: 'Button Label'},
                    {
                      name: 'actionType',
                      title: 'Button Logic',
                      type: 'string',
                      options: {
                        list: [
                          {title: 'Open Link (Internal/External)', value: 'url'},
                          {title: 'Download PDF File', value: 'file'}
                        ],
                        layout: 'radio'
                      },
                      initialValue: 'url'
                    },
                    {name: 'link', type: 'string', title: 'Link URL (e.g. /services or https://...)', hidden: ({parent}) => parent?.actionType === 'file'},
                    {name: 'file', type: 'file', title: 'PDF File to Download', hidden: ({parent}) => parent?.actionType !== 'file'},
                    {name: 'isPrimary', type: 'boolean', title: 'High Contrast (Primary)?', initialValue: true},
                  ]
                }
              ]
          },
          {name: 'backgroundImage', type: 'image', title: 'Hero Background Image', options: {hotspot: true}},
      ]
    }),
    defineField({
        name: 'stats',
        title: 'Achievement Counters',
        type: 'array',
        group: 'content',
        description: 'Numbers that count up as the user scrolls (e.g. 70+ Clients).',
        of: [
            {
                type: 'object',
                fields: [
                    {name: 'label', type: 'localizedString', title: 'Title (e.g. HAPPY CLIENTS)'},
                    {name: 'value', type: 'string', title: 'Manual Value (ignored if dynamic source is selected)'},
                    {
                        name: 'dynamicSource',
                        title: 'Auto-Calculate From:',
                        type: 'string',
                        description: 'Automatically count entries from the database.',
                        options: {
                            list: [
                                {title: 'None (Use Manual Value)', value: 'none'},
                                {title: 'Count All Projects', value: 'projects'},
                                {title: 'Count All Clients', value: 'clients'},
                                {title: 'Count All Services', value: 'services'},
                            ]
                        }
                    },
                    {name: 'suffix', type: 'localizedString', title: 'Suffix (e.g. % or +)'},
                    {name: 'icon', type: 'image', title: 'Icon (Optional)'},
                ]
            }
        ]
    }),
    defineField({
        name: 'featuredProjects',
        title: 'Featured Works (Marquee)',
        description: 'Specific projects to highlight in the scrolling showcase.',
        type: 'array',
        group: 'content',
        of: [{type: 'reference', to: {type: 'project'}}],
    }),
    defineField({
      name: 'about',
      title: 'About Summary Section',
      type: 'object',
      group: 'content',
      fields: [
        { name: 'heading', type: 'localizedString', title: 'Main Heading' },
        { name: 'highlightedHeading', type: 'localizedString', title: 'Gradient Heading Part' },
        { name: 'paragraph', type: 'localizedText', title: 'Introduction Text' },
        { name: 'buttonText', type: 'localizedString', title: 'Button Label' },
        { name: 'buttonLink', type: 'string', title: 'Button Link' },
        { name: 'image', type: 'image', title: 'Side Visual', options: {hotspot: true}},
      ],
      options: { collapsible: true, collapsed: false }
    }),
    defineField({
      name: 'clients',
      title: 'Trust Logos (Marquee)',
      description: 'Logos of clients displayed in the trust reel.',
      type: 'array',
      group: 'content',
      of: [{type: 'reference', to: [{type: 'client'}]}],
      options: { layout: 'grid' }
    }),
    defineField({
      name: 'servicesSection',
      title: 'Services Grid',
      type: 'object',
      group: 'content',
      fields: [
        {name: 'heading', type: 'localizedString', title: 'Section Title'},
        {name: 'subheading', type: 'localizedText', title: 'Section Subtitle'},
        {
          name: 'selectedServices',
          title: 'Select Services to Show on Home',
          type: 'array',
          of: [{type: 'reference', to: [{type: 'service'}]}],
        },
      ],
      options: {collapsible: true}
    }),
    defineField({
      name: 'reasons',
      title: 'Competitive Advantages (Cards)',
      type: 'array',
      group: 'content',
      of: [
        {
          type: 'object',
          fields: [
            {name: 'title', type: 'localizedString', title: 'Reason Title'},
            {name: 'description', type: 'localizedText', title: 'Detailed Explanation'},
            {name: 'icon', type: 'string', title: 'Icon Identifier', description: 'Technical icon name or key.'},
          ]
        }
      ]
    }),
    defineField({
      name: 'faqs',
      title: 'Frequently Asked Questions',
      description: 'QA items displayed at the bottom.',
      type: 'array',
      group: 'content',
      of: [{type: 'reference', to: [{type: 'faq'}]}]
    }),
    defineField({
      name: 'bottomCta',
      title: 'Footer Call to Action',
      type: 'object',
      group: 'content',
      fields: [
        {name: 'heading', type: 'localizedString', title: 'Big CTA Heading'},
        {name: 'subheading', type: 'localizedText', title: 'CTA Description'},
        {name: 'buttonText', type: 'localizedString', title: 'Button Label'},
        {name: 'buttonLink', type: 'string', title: 'Link'},
      ],
      options: { collapsible: true }
    }),
    seoField({
      title: 'SEO & Social Sharing',
      metaTitleLabel: 'Search Engine Title',
      metaTitleDescription: 'Recommended: 50-60 characters.',
      metaDescriptionLabel: 'Search Engine Description',
      metaDescriptionRows: null,
      metaDescriptionDescription: 'Recommended: 150-160 characters.',
      includeOgImage: true,
      ogImageDescription: 'Image shown when sharing the link on WhatsApp/Facebook.',
    }),
    defineField({
      name: 'portfolioPdf',
      title: 'Legacy Portfolio PDF',
      type: 'file',
      group: 'config',
      description: 'Existing PDF file. Note: New uploads should be done in Global Settings.',
    }),
  ],
})
