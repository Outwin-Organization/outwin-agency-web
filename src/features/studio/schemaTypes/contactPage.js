import { defineField, defineType } from 'sanity'
import { seoField } from './fields'

export default defineType({
  name: 'contactPage',
  title: 'Contact Page',
  type: 'document',
  groups: [
    { name: 'general', title: 'Top Content', default: true },
    { name: 'channels', title: 'Contact methods' },
    { name: 'locations', title: 'Offices' },
    { name: 'seo', title: 'SEO Settings' },
  ],
  fields: [
    defineField({
      name: 'title',
      title: 'Page Reference Name',
      type: 'string',
      initialValue: 'Contact Us Page',
      hidden: true,
    }),
    defineField({
      name: 'pageHeading',
      title: 'Main Page Heading',
      type: 'localizedString',
      group: 'general',
      initialValue: 'Get In Touch With Us Today!',
    }),
    defineField({
      name: 'subtitle',
      title: 'Page Subtitle/Intro',
      type: 'localizedText',
      group: 'general',
      rows: 4,
      initialValue: 'At Outwin, every great project starts with a conversation...',
    }),
    defineField({
      name: 'emailChannels',
      title: 'Email Addresses',
      type: 'array',
      group: 'channels',
      description: 'Department emails (e.g. Sales, Support).',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'localizedString', title: 'Department Name' },
            { name: 'email', type: 'string', title: 'Email Address' },
            { name: 'description', type: 'localizedText', title: 'Brief Note' },
          ],
        },
      ],
    }),
    defineField({
      name: 'phoneChannels',
      title: 'Phone Numbers',
      type: 'array',
      group: 'channels',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'label', type: 'localizedString', title: 'Label' },
            { name: 'number', type: 'string', title: 'Phone Number' },
            { name: 'hours', type: 'localizedString', title: 'Available Hours' },
          ],
        },
      ],
    }),
    defineField({
      name: 'locations',
      title: 'Company Office Locations',
      type: 'array',
      group: 'locations',
      of: [
        {
          type: 'object',
          fields: [
            { name: 'city', type: 'localizedString', title: 'City Name' },
            { name: 'address', type: 'localizedString', title: 'Full Street Address' },
            { name: 'workingHours', type: 'localizedString', title: 'Office Hours' },
            {
              name: 'coordinates',
              type: 'object',
              title: 'Map Plot Coordinates',
              fields: [
                { name: 'lat', type: 'number', title: 'Latitude' },
                { name: 'lng', type: 'number', title: 'Longitude' },
              ],
            },
          ],
        },
      ],
    }),
    seoField({
      title: 'Search Engine Settings',
      metaDescriptionLabel: 'Search Result Description',
    }),
  ],
})
