import { defineConfig } from 'sanity'
import { structureTool } from 'sanity/structure'
import { visionTool } from '@sanity/vision'
import { schemaTypes } from './schemaTypes'

export default defineConfig({
  name: 'outwin-digital',
  title: 'Outwin Digital Solutions',

  projectId: '26620ltj',
  dataset: 'production',

  plugins: [
    structureTool({
      structure: (S) =>
        S.list()
          .title('Outwin Content Manager')
          .items([
            S.listItem()
              .title('المشاريع')
              .icon(() => '🚀')
              .child(
                S.documentTypeList('project').title('جميع المشاريع')
              ),

            S.listItem()
              .title('العملاء')
              .icon(() => '🤝')
              .child(
                S.documentTypeList('client').title('جميع العملاء')
              ),

            S.listItem()
              .title('الخدمات')
              .icon(() => '⚡')
              .child(
                S.documentTypeList('service').title('جميع الخدمات')
              ),

            S.listItem()
              .title('المدونة')
              .icon(() => '📝')
              .child(
                S.documentTypeList('post').title('مقالات المدونة')
              ),

            S.listItem()
              .title('البورتفوليو')
              .icon(() => '📂')
              .child(
                S.list()
                  .title('إدارة البورتفوليو')
                  .items([
                    S.listItem()
                      .title('أقسام البورتفوليو')
                      .icon(() => '🏷️')
                      .child(
                        S.documentTypeList('category').title('الأقسام')
                      ),
                    S.listItem()
                      .title('تاجات المشاريع')
                      .icon(() => '#️⃣')
                      .child(
                        S.documentTypeList('tag').title('التاجات')
                      ),
                    S.listItem()
                      .title('ملف البورتفوليو PDF')
                      .icon(() => '📄')
                      .child(
                        S.document()
                          .schemaType('siteSettings')
                          .documentId('siteSettings')
                      ),
                  ])
              ),
            S.listItem()
              .title('الوظائف')
              .icon(() => '💼')
              .child(
                S.documentTypeList('job').title('جميع الوظائف')
              ),
          ]),
    }),
    visionTool(),
  ],

  schema: {
    types: schemaTypes,
  },
})
