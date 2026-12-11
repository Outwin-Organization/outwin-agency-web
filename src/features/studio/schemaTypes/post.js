import { defineField, defineType } from 'sanity'
import { requiredValidator, optional } from './validators'
import { seoField } from './fields'

export default defineType({
  name: 'post',
  title: 'Blog Post',
  type: 'document',
  groups: [
    { name: 'content', title: 'Main Content', default: true },
    { name: 'seo', title: 'SEO & Meta' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Post Title',
      type: 'localizedString',
      group: 'content',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'content',
      description: 'Used for the link: outwin.com/blogs/your-slug',
      options: {
        source: (document) => document.title?.en || document.title?.ar || document.title,
        maxLength: 96,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'author',
      title: 'Author',
      type: 'reference',
      group: 'content',
      to: {type: 'author'},
    }),
    defineField({
      name: 'mainImage',
      title: 'Cover Image',
      type: 'image',
      group: 'content',
      options: {
        hotspot: true,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'categories',
      title: 'Blog Categories',
      type: 'array',
      group: 'content',
      of: [{type: 'reference', to: {type: 'category'}}],
    }),
    defineField({
      name: 'tags',
      title: 'Post Tags',
      type: 'array',
      group: 'content',
      of: [{type: 'reference', to: {type: 'tag'}}],
    }),
    defineField({
      name: 'publishedAt',
      title: 'Publishing Date',
      type: 'datetime',
      group: 'content',
      initialValue: () => new Date().toISOString(),
    }),
    defineField({
      name: 'featured',
      title: 'Featured Post',
      type: 'boolean',
      group: 'content',
      initialValue: false,
    }),
    defineField({
      name: 'readingTime',
      title: 'Reading Time (Minutes)',
      type: 'number',
      group: 'content',
      validation: (Rule) => Rule.min(1).integer(),
    }),
    defineField({
      name: 'excerpt',
      title: 'Brief Excerpt',
      type: 'localizedText',
      group: 'content',
      description: 'Shown in the blog listing page. (Short summary)',
      rows: 3,
      validation: optional(requiredValidator)(),
    }),
    defineField({
      name: 'body',
      title: 'Article Content',
      type: 'localizedBlockContent',
      group: 'content',
      description: 'Write your actual blog post here. You can add images and formatted text.',
    }),
    seoField({
        title: 'Search Engine Settings',
        metaDescriptionLabel: 'Google Description',
        includeOgImage: true,
    }),
  ],
  preview: {
    select: {
      titleEn: 'title.en',
      titleAr: 'title.ar',
      legacyTitle: 'title',
      authorEn: 'author.name.en',
      authorAr: 'author.name.ar',
      legacyAuthor: 'author.name',
      media: 'mainImage',
    },
    prepare(selection) {
      const {titleEn, titleAr, legacyTitle, authorEn, authorAr, legacyAuthor, media} = selection
      return {
        title: titleEn || titleAr || legacyTitle || 'Untitled post',
        subtitle: authorEn || authorAr || legacyAuthor
          ? `by ${authorEn || authorAr || legacyAuthor}`
          : '',
        media: media,
      }
    },
  },
})
