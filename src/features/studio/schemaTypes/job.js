import { defineField, defineType } from 'sanity'
import { requiredUrlValidator, requiredValidator } from './validators'

export default defineType({
  name: 'job',
  title: 'Job Opening',
  type: 'document',
  groups: [
    { name: 'general', title: 'General Info', default: true },
    { name: 'content', title: 'Job Content' },
    { name: 'status', title: 'Publishing' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Job Title',
      type: 'localizedString',
      group: 'general',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'slug',
      title: 'URL Slug',
      type: 'slug',
      group: 'general',
      options: {
        source: (document) => document.title?.en || document.title?.ar,
        maxLength: 96,
      },
      validation: requiredValidator(),
    }),
    defineField({
      name: 'department',
      title: 'Department / Category',
      type: 'localizedString',
      group: 'general',
    }),
    defineField({
      name: 'location',
      title: 'Location',
      type: 'localizedString',
      group: 'general',
    }),
    defineField({
      name: 'type',
      title: 'Employment Type',
      type: 'localizedString',
      group: 'general',
    }),
    defineField({
      name: 'experienceLevel',
      title: 'Experience Level',
      type: 'localizedString',
      group: 'general',
    }),
    defineField({
      name: 'salaryRange',
      title: 'Salary Range',
      type: 'localizedString',
      group: 'general',
    }),
    defineField({
      name: 'deadline',
      title: 'Application Deadline',
      type: 'date',
      group: 'general',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'applyLink',
      title: 'Application URL',
      type: 'url',
      group: 'general',
      validation: requiredUrlValidator(),
    }),
    defineField({
      name: 'responsibilities',
      title: 'Responsibilities',
      type: 'localizedStringArray',
      group: 'content',
    }),
    defineField({
      name: 'requirements',
      title: 'Requirements',
      type: 'localizedStringArray',
      group: 'content',
    }),
    defineField({
      name: 'skills',
      title: 'Skills',
      type: 'localizedStringArray',
      group: 'content',
    }),
    defineField({
      name: 'isActive',
      title: 'Active / Published',
      type: 'boolean',
      group: 'status',
      initialValue: true,
    }),
  ],
  preview: {
    select: {
      titleEn: 'title.en',
      titleAr: 'title.ar',
      departmentEn: 'department.en',
      deadline: 'deadline',
    },
    prepare({ titleEn, titleAr, departmentEn, deadline }) {
      return {
        title: titleEn || titleAr || 'Untitled job',
        subtitle: [departmentEn, deadline].filter(Boolean).join(' | '),
      }
    },
  },
})
