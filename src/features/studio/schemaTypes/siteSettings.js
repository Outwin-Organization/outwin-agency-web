import { defineField, defineType } from 'sanity'
import { requiredValidator } from './validators'

export default defineType({
  name: 'siteSettings',
  title: 'Site Settings',
  type: 'document',
  groups: [
    { name: 'branding', title: 'Site Branding', default: true },
    { name: 'contact', title: 'Contact Info' },
    { name: 'assets', title: 'Global Files/Assets' },
    { name: 'social', title: 'Social Media' },
  ],
  fields: [
    defineField({
      name: 'companyName',
      title: 'Official Company Name',
      type: 'localizedString',
      group: 'branding',
    }),
    defineField({
      name: 'logo',
      title: 'Main Website Logo',
      type: 'image',
      group: 'branding',
      options: { hotspot: true },
      description: 'The logo that appears in the Navbar/Header.',
    }),
    defineField({
      name: 'favicon',
      title: 'Browser Tab Icon (Favicon)',
      type: 'image',
      group: 'branding',
      description: 'The small icon shown in browser tabs.',
    }),
    defineField({
      name: 'contactEmail',
      title: 'Commercial Email Address',
      type: 'string',
      group: 'contact',
      description: 'Used for footer and automatic contact replies.',
    }),
    defineField({
      name: 'contactPhone',
      title: 'Office Phone Number',
      type: 'string',
      group: 'contact',
    }),
    defineField({
      name: 'portfolioPdf',
      title: 'Company Profile (PDF)',
      type: 'file',
      group: 'assets',
      options: {
        accept: '.pdf'
      },
      description: 'The PDF file users can download for "Company Profile".',
      validation: requiredValidator(),
    }),
    defineField({
      name: 'socialLinks',
      title: 'Social Network Links',
      type: 'object',
      group: 'social',
      fields: [
        {
            name: 'instagram', 
            type: 'url', 
            title: 'Instagram Profile', 
        },
        {
            name: 'linkedin', 
            type: 'url', 
            title: 'LinkedIn Company Page', 
        },
        {
            name: 'facebook', 
            type: 'url', 
            title: 'Facebook Page',
        },
        {
            name: 'behance', 
            type: 'url', 
            title: 'Behance Portfolio',
        },
      ],
      options: {
        collapsible: true,
      }
    }),
  ],
})
