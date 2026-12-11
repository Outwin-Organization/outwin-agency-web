import { defineField, defineType } from 'sanity'
import { requiredValidator, optional } from './validators'
import { seoField } from './fields'

export default defineType({
  name: 'project',
  title: 'Project',
  type: 'document',
  groups: [
    { name: 'content', title: '1. Basic Content', default: true },
    { name: 'media', title: '2. Project Visuals' },
    { name: 'details', title: '3. Strategic Details' },
    { name: 'seo', title: '4. SEO & Meta' },
  ],
  fields: [
    // === CONTENT GROUP ===
    defineField({
      name: 'title',
      title: 'Project Name',
      type: 'localizedString',
      group: 'content',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'slug',
      title: 'Project URL Slug',
      type: 'slug',
      group: 'content',
      description: 'The unique URL for this project (click Generate to auto-build).',
      options: {
        source: (document) => document.title?.en || document.title?.ar || document.title,
        maxLength: 96,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Short Teaser',
      type: 'localizedText',
      group: 'content',
      rows: 2,
      description: 'The short hook text shown on the projects list page.',
      validation: optional(requiredValidator)(),
    }),
    defineField({
      name: 'description',
      title: 'Detailed Case Study (Text)',
      type: 'localizedText',
      group: 'content',
      rows: 5,
      description: 'The core story of the project. (Use this for simple text descriptions).',
    }),
    defineField({
      name: 'content',
      title: 'Project Story (Rich Text)',
      type: 'localizedBlockContent',
      group: 'content',
      description: 'Optional formatted project story with text, links, and emphasis.',
    }),
    defineField({
      name: 'categories',
      title: 'Portfolio Categories',
      type: 'array',
      group: 'content',
      description: 'Link this work to one or more category types.',
      of: [{ type: 'reference', to: { type: 'category' } }],
    }),

    // === MEDIA GROUP ===
    defineField({
      name: 'mainImage',
      title: 'Cover Image (Hero)',
      type: 'image',
      group: 'media',
      description: 'The primary high-resolution visual for this project.',
      options: {
        hotspot: true,
      },
      fields: [
        { name: 'alt', type: 'string', title: 'Alt Text', description: 'Describe the image for search engines.' },
      ],
      validation: requiredValidator(),
    }),
    defineField({
      name: 'gallery',
      title: 'Project Photo Gallery',
      type: 'array',
      group: 'media',
      description: 'Additional images to show in the project showcase.',
      of: [
        {
          type: 'image',
          options: { hotspot: true },
          fields: [{ name: 'alt', type: 'string', title: 'Alt Text' }],
        },
      ],
    }),
    defineField({
      name: 'video',
      title: 'Showcase Video',
      type: 'object',
      group: 'media',
      description: 'Video presentation of the project results.',
      fields: [
        {
          name: 'type',
          title: 'Source Type',
          type: 'string',
          options: {
            list: [
              { title: 'Link (YouTube/Vimeo)', value: 'embed' },
              { title: 'Upload Original File', value: 'upload' },
            ],
            layout: 'radio',
          },
          initialValue: 'embed',
        },
        {
          name: 'url',
          title: 'Direct Video Link',
          type: 'url',
          hidden: ({ parent }) => parent?.type !== 'embed',
        },
        {
          name: 'file',
          title: 'Video File Asset',
          type: 'file',
          options: { accept: 'video/*' },
          hidden: ({ parent }) => parent?.type !== 'upload',
        },
        {
          name: 'poster',
          title: 'Video Cover Photo',
          type: 'image',
          options: { hotspot: true },
          description: 'Image shown while the video is loading.',
        },
      ],
      options: { collapsible: true, collapsed: false },
    }),

    // === DETAILS GROUP ===
    defineField({
      name: 'client',
      title: 'Client Name',
      type: 'localizedString',
      group: 'details',
    }),
    defineField({
      name: 'service',
      title: 'Related Service',
      type: 'reference',
      group: 'details',
      description: 'Select the primary service this project belongs to.',
      to: [{ type: 'service' }],
    }),
    defineField({
      name: 'year',
      title: 'Development Year',
      type: 'string',
      group: 'details',
      initialValue: () => new Date().getFullYear().toString(),
    }),
    defineField({
      name: 'duration',
      title: 'Project Duration',
      type: 'localizedString',
      group: 'details',
      description: 'e.g., 3 Months',
    }),
    defineField({
      name: 'technologies',
      title: 'Tech Stack / Tools',
      type: 'array',
      group: 'details',
      of: [{ type: 'string' }],
      options: { layout: 'tags' },
    }),
    defineField({
      name: 'liveUrl',
      title: 'External Project Link',
      type: 'url',
      group: 'details',
      description: 'Link to the live website or result.',
    }),
    defineField({
      name: 'caseStudy',
      title: 'Case Study',
      type: 'object',
      group: 'details',
      description: 'The challenge, solution, and measurable outcomes shown on the project page.',
      options: { collapsible: true, collapsed: false },
      fields: [
        {
          name: 'challenge',
          title: 'Challenge',
          type: 'localizedText',
          rows: 4,
          validation: requiredValidator(),
        },
        {
          name: 'solution',
          title: 'Solution',
          type: 'localizedText',
          rows: 4,
          validation: requiredValidator(),
        },
        {
          name: 'results',
          title: 'Results',
          type: 'localizedStringArray',
          description: 'Add each measurable outcome or deliverable as a separate item.',
          validation: requiredValidator(),
        },
      ],
    }),
    defineField({
      name: 'featured',
      title: 'Feature on Homepage?',
      type: 'boolean',
      group: 'details',
      initialValue: false,
    }),
    defineField({
      name: 'publishedAt',
      title: 'Creation Date',
      type: 'datetime',
      group: 'details',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'relatedProjects',
      title: 'Related Projects',
      type: 'array',
      group: 'details',
      of: [{ type: 'reference', to: [{ type: 'project' }] }],
      description: 'Select similar projects to show as recommendations.',
    }),
    defineField({
      name: 'tags',
      title: 'Related Services / Tags',
      type: 'array',
      group: 'details',
      description: 'Select services to use as localized project tags.',
      of: [{ type: 'reference', to: [{ type: 'service' }] }],
    }),

    // === SEO GROUP ===
    seoField({
      title: 'Social & Search Meta',
      metaTitleLabel: 'SEO Page Title',
      metaDescriptionLabel: 'SEO Description',
      includeOgImage: true,
    }),
  ],
  preview: {
    select: {
      titleEn: 'title.en',
      titleAr: 'title.ar',
      legacyTitle: 'title',
      media: 'mainImage',
      clientEn: 'client.en',
      clientAr: 'client.ar',
      legacyClient: 'client',
    },
    prepare(selection) {
      const { titleEn, titleAr, legacyTitle, media, clientEn, clientAr, legacyClient } = selection
      return {
        title: titleEn || titleAr || legacyTitle || 'Untitled project',
        subtitle: clientEn || clientAr || legacyClient
          ? `Client: ${clientEn || clientAr || legacyClient}`
          : 'Personal Project',
        media: media,
      }
    },
  },
  orderings: [
    {
      title: 'Publish Date, New',
      name: 'publishedAtDesc',
      by: [{ field: 'publishedAt', direction: 'desc' }],
    },
    {
      title: 'Title A-Z',
      name: 'titleAsc',
      by: [{ field: 'title', direction: 'asc' }],
    },
  ],
})
