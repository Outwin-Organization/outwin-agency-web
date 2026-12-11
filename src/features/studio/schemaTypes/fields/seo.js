import { defineField } from 'sanity'

// Shared "SEO & Meta" object field, reused across every page/document schema
// instead of copy-pasting the same metaTitle/metaDescription/ogImage block.
export function seoField({
  group = 'seo',
  title = 'Search Engine Optimization',
  metaTitleLabel = 'Browser Tab Title',
  metaTitleDescription,
  metaDescriptionLabel = 'Search Meta Description',
  metaDescriptionRows = 3,
  metaDescriptionDescription,
  includeOgImage = false,
  ogImageLabel = 'Social Share Image',
  ogImageDescription,
  collapsed = false,
} = {}) {
  const fields = [
    {
      name: 'metaTitle',
      type: 'localizedString',
      title: metaTitleLabel,
      ...(metaTitleDescription ? { description: metaTitleDescription } : {}),
    },
    {
      name: 'metaDescription',
      type: 'localizedText',
      title: metaDescriptionLabel,
      ...(metaDescriptionRows != null ? { rows: metaDescriptionRows } : {}),
      ...(metaDescriptionDescription ? { description: metaDescriptionDescription } : {}),
    },
  ]

  if (includeOgImage) {
    fields.push({
      name: 'ogImage',
      type: 'image',
      title: ogImageLabel,
      ...(ogImageDescription ? { description: ogImageDescription } : {}),
    })
  }

  return defineField({
    name: 'seo',
    title,
    type: 'object',
    group,
    fields,
    options: { collapsible: true, collapsed },
  })
}
