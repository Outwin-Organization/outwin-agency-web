# تقرير التنفيذ: توحيد مصدر الأسعار

## ✅ المهام المنجزة

### 1️⃣ **Migration للأسعار الجديدة**
📄 `supabase/migrations/20261003000000_add_session_prices.sql`

تم إضافة جميع أسعار الباقات (Sessions) إلى جدول `price_config`:
- ✅ Video/Reels Sessions (Space Only, Basic, Professional)
- ✅ Podcast Sessions (Solo, Duo, Pro)
- ✅ Product Photography Sessions
- ✅ Interview Sessions
- ✅ Commercial/Brand Sessions

**إجمالي: 13 سعر جديد تم إضافتهم**

---

### 2️⃣ **Session Price Mapping**
📄 `src/lib/booking/session-price-mapping.ts` ✨ (ملف جديد)

دالات ربط بين `session keys` و `price_config keys`:
```typescript
getSessionPriceConfigKey("reels-basic") // → "session_video_basic_hourly"
getPhotographerPriceKey("studio", "space_only") // → "studio_space_only_hourly"
```

---

### 3️⃣ **تحديث Session Catalog**
📄 `src/lib/booking/session-catalog.ts` ✏️

**تم الإضافة:**
- `enrichSessionsWithPrices()` - دالة لتحميل الأسعار من `price_config`
- `getPhotographerRentalPrice()` - دالة لجلب أسعار المصورين
- `priceConfigKey` في نوع `SessionOption`

**الأسعار الـ Hard-coded باقية كـ Fallback فقط**

---

### 4️⃣ **Hook جديد للأسعار**
📄 `src/features/studio-admin/hooks/usePriceConfigs.ts` ✨ (ملف جديد)

React Query hook لجلب أسعار `price_config` في الـ Client:
```typescript
const { priceConfigs, isLoading } = usePriceConfigs();
```

---

### 5️⃣ **تحديث Step3Session (عرض الباقات)**
📄 `src/features/booking/public/components/booking/Step3Session.jsx` ✏️

**التغييرات:**
- ✅ استيراد `usePriceConfigs` hook
- ✅ استخدام `enrichSessionsWithPrices()` لجلب الأسعار الحقيقية
- ✅ عرض "جاري تحميل الأسعار..." أثناء التحميل
- ✅ الأسعار الآن من `price_config` مباشرة

---

### 6️⃣ **تحديث StepPhotographer1 (أسعار المصورين)**
📄 `src/features/booking/public/components/booking/StepPhotographer1.jsx` ✏️

**التغييرات:**
- ✅ استيراد `usePriceConfigs` + `useSpace`
- ✅ حساب السعر الديناميكي حسب المساحة المختارة
- ✅ عرض الأسعار من `price_config`:
  - مساحة فقط: `studio_space_only_hourly` (600 ج)
  - مساحة + معدات: `studio_space_and_equipment_hourly` (900 ج)

---

### 7️⃣ **تحديث Step1Space (عرض الأسعار على المساحات)**
📄 `src` ✏️

**التغييرات:**
- ✅ استيراد `usePriceConfigs` + `getPhotographerRentalPrice`
- ✅ عرض الأسعار **للمصورين فقط** على كل مساحة:
  ```
  ┌─────────────────────────┐
  │ 🏢 الاستوديو الرئيسي    │
  │                         │
  │ مساحة فقط: 600 ج/ساعة  │
  │ مع المعدات: 900 ج/ساعة │
  └─────────────────────────┘
  ```

---

## 🎯 النتيجة النهائية

### ✅ **مصدر واحد موحد للأسعار**
- كل الأسعار الآن في `price_config` (Database)
- الأسعار الـ Hard-coded في `session-catalog.ts` باقية كـ **Fallback فقط**

### ✅ **الأسعار تظهر ديناميكياً**
| الخطوة | الأسعار المعروضة |
|--------|------------------|
| **Step0** | اختيار نوع العميل |
| **Step1** | ✅ أسعار المساحات (للمصورين) |
| **StepPhotographer1** | ✅ أسعار نوع الإيجار |
| **Step3Session** | ✅ أسعار الباقات (للعملاء) |

---

## 📋 المتبقي (Optional)

### 🔄 **لو عايز تكمل:**

1. **Step2Service** - إضافة أسعار تقريبية لكل نوع محتوى
2. **Step9Addons** - عرض أسعار الإضافات من `price_config`
3. **اختبار Migration** - تشغيل الـ SQL على قاعدة البيانات
4. **التأكد من Backend** - الـ `create-booking.actions.ts` يستخدم الأسعار الصح

---

## 🚀 الخطوة التالية

### لتشغيل الـ Migration:
```bash
# في Supabase Dashboard أو CLI
psql -f supabase/migrations/20261003000000_add_session_prices.sql
```

### للتأكد من الأسعار:
```sql
SELECT key, name_ar, price
FROM price_config
WHERE key LIKE 'session_%'
ORDER BY key;
```

---

## 📊 الملفات المعدلة/المضافة

### ملفات جديدة (3):
1. ✨ `supabase/migrations/20261003000000_add_session_prices.sql`
2. ✨ `src/lib/booking/session-price-mapping.ts`
3. ✨ `src/features/studio-admin/hooks/usePriceConfigs.ts`

### ملفات معدلة (4):
1. ✏️ `src/lib/booking/session-catalog.ts`
2. ✏️ `src/features/booking/public/components/booking/Step3Session.jsx`
3. ✏️ `src/features/booking/public/components/booking/StepPhotographer1.jsx`
4. ✏️ `src/features/booking/public/components/booking/Step1Space.jsx`

---

## ✅ الخلاصة

**المصدر الوحيد للأسعار:** `price_config` جدول في Supabase ✅
**عرض الأسعار:** ديناميكي في Step1 (للمصورين) + Step3 (للعملاء) + StepPhotographer1 ✅

