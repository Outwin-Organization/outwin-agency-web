import { createClient } from '@sanity/client'

const client = createClient({
    projectId: '26620ltj',
    dataset: 'production',
    apiVersion: '2022-06-01',
    useCdn: false,
    token: 'skK3Q46d0U96D1uNMqcISZl9JW37JH7Y4Wr2pydvZjZBJ89dcjrfe0mUv04y8o71745WrCSFJeuAAUJARETw5p64rRgUS6EEjRqJjEwQ4JqXD1k9ZaQGCenW1IAT4T8vHqtHbabnNQa13iYKq3vq0jedcQNtLaNOF5cahwbXC7upBj0VLUId',
})

async function migrateMaxiCola() {
    // البحث عن مستند maxi-cola بواسطة الـ slug أو الـ ID
    const docs = await client.fetch(
        `*[_type == "project" && (slug.current == "maxi-cola" || _id in ["project-maxi-cola", "drafts.project-maxi-cola"])]`
    )

    if (!docs || docs.length === 0) {
        console.error('❌ المستند غير موجود: maxi-cola')
        return
    }

    for (const doc of docs) {
        console.log(`🔄 جاري تعديل المستند: ${doc._id}...`)

        await client
            .patch(doc._id)
            .set({
                title: {
                    _type: 'localizedString',
                    en: 'MAXI COLA',
                    ar: 'MAXI COLA',
                },
                client: {
                    _type: 'localizedString',
                    en: 'MAXI COLA',
                    ar: 'MAXI COLA',
                },
                excerpt: {
                    _type: 'localizedText',
                    en: 'Bold brand identity for Maxi Cola beverages.',
                    ar: 'Bold brand identity for Maxi Cola beverages.',
                },
                description: {
                    _type: 'localizedText',
                    en: 'Bold and refreshing brand identity for Maxi Cola, designed to compete in the competitive beverage market.',
                    ar: 'هوية بصرية جريئة ومنعشة لـ MAXI COLA، تم تصميمها للمنافسة بقوة في سوق المشروبات.',
                },
                year: '2024',
                duration: {
                    _type: 'localizedString',
                    en: '2 months',
                    ar: 'شهرين',
                },
                technologies: ['Adobe Illustrator', 'Adobe Photoshop', '3D Rendering'],
                caseStudy: {
                    challenge: {
                        _type: 'localizedText',
                        en: 'Standing out in the highly competitive beverage industry dominated by major brands.',
                        ar: 'البروز والتميز في صناعة المشروبات ذات المنافسة العالية الشدة.',
                    },
                    solution: {
                        _type: 'localizedText',
                        en: 'Developed a bold, eye-catching brand identity with distinctive packaging design.',
                        ar: 'تطوير هوية بصرية ملفتة مع تصميم عبوات ومنتجات فريدة وجذابة.',
                    },
                    results: [
                        {
                            _type: 'localizedString',
                            en: 'Distinctive brand presence created',
                            ar: 'خلق حضور قوي ومميز للعلامة التجارية',
                        },
                        {
                            _type: 'localizedString',
                            en: 'Product packaging designed',
                            ar: 'تصميم غلاف العبوات بأسلوب عصري',
                        },
                        {
                            _type: 'localizedString',
                            en: 'Market differentiation achieved',
                            ar: 'تحقيق تميز واضحة عن المنافسين في السوق',
                        },
                    ],
                },
                featured: false,
            })
            .commit()

        console.log(`✅ تم تعديل المستند (${doc._id}) بنجاح!`)
    }
}

migrateMaxiCola().catch(console.error)