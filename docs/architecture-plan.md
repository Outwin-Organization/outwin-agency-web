# Architecture Standardization Plan
# خطة توحيد معمارية النظام

## Goal / الهدف
**Unify the data fetching and architectural patterns across Projects, Blogs, and Services modules.**
**توحيد أنماط جلب البيانات والمعمارية عبر وحدات المشاريع، المدونات، والخدمات.**

## Context / السياق
Currently, the **Projects** module uses a centralized data file, while **Blogs** and **Services** duplicate hardcoded data within their view components. This inconsistency leads to code duplication and maintenance challenges.
حالياً، تستخدم وحدة **المشاريع** ملف بيانات مركزي، بينما تقوم وحدتا **المدونات** و **الخدمات** بتكرار البيانات المبرمجة داخلياً في ملفات العرض. هذا التباين يؤدي إلى تكرار الكود وصعوبات في الصيانة.

## Importance / الأهمية
This standardization is critical for several reasons:
يعد هذا التوحيد أمراً جوهرياً لعدة أسباب:

1.  **Maintainability (سهولة الصيانة)**: Centralizing data in `lib/data/` ensures that content updates are made in one place, reducing the risk of errors.
    تجميع البيانات في مسار موحد يضمن أن التحديثات تتم في مكان واحد، مما يقلل من مخاطر الأخطاء.

2.  **Future CMS Integration (التكامل المستقبلي مع CMS)**: structured data layers make it significantly easier to swap hardcoded data with Sanity.io or API calls later without rewriting UI components.
    طبقات البيانات المنظمة تجعل من السهل استبدال البيانات الثابتة ببيانات ديناميكية من Sanity.io أو واجهات برمجة التطبيقات (API) مستقبلاً دون إعادة كتابة واجهات المستخدم.

3.  **Code Quality (جودة الكود)**: Adhering to DRY (Don't Repeat Yourself) principles improves readability and developer efficiency.
    الالتزام بمبادئ عدم تكرار الكود يحسن من قابلية القراءة وكفاءة المطورين.

## detailed Plan / الخطة التفصيلية
For the detailed technical execution steps, please refer to the active Implementation Plan artifact or the task tracking system. The summary of changes involves:
للاطلاع على خطوات التنفيذ التقنية التفصيلية، يرجى الرجوع إلى خطة التنفيذ أو نظام تتبع المهام. ملخص التغييرات يشمل:

- Creating `src/lib/data/` directory.
- Extracting static data from `src/app/(marketing)/blogs` and `src/app/(marketing)/services`.
- Standardizing data access functions (`getAll`, `getBySlug`).
- Refactoring components to consume the unified data layer.
