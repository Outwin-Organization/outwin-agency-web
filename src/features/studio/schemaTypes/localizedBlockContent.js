import { defineType } from 'sanity'

const blocks = [{ type: 'block' }, { type: 'image', options: { hotspot: true } }]

export default defineType({
  name: 'localizedBlockContent',
  title: 'Localized Rich Text',
  type: 'object',
  fields: [
    { name: 'ar', title: 'Arabic', type: 'array', of: blocks },
    { name: 'en', title: 'English', type: 'array', of: blocks },
  ],
})
