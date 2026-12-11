import { Link } from "@/i18n/routing";
const BOOKINGS = [
  {
    date: "15 أكتوبر 2023 - 10:00 صباحاً",
    title: "جلسة تصوير بودكاست",
    status: "مكتمل",
    paid: true,
    duration: "ساعتان",
    space: "استوديو A",
    price: "1,500 جنيه",
    dot: "bg-studio-primary",
  },
  {
    date: "28 سبتمبر 2023 - 02:00 مساءً",
    title: "تصوير سيكلو راما (Cyclorama)",
    status: "مكتمل",
    paid: true,
    duration: "4 ساعات",
    space: "استوديو B",
    price: "3,200 جنيه",
    dot: "bg-studio-surface-container-highest",
  },
  {
    date: "10 نوفمبر 2023 - 04:00 مساءً (قادم)",
    title: "تسجيل صوتي (Voice Over)",
    status: "مؤكد",
    paid: false,
    duration: "ساعة واحدة",
    space: "كابينة الصوت",
    price: "800 جنيه",
    dot: "bg-studio-secondary",
    upcoming: true,
  },
];

export default function ClientProfilePage() {
  return (
    <div className="p-studio_container_padding flex flex-col gap-studio_stack_lg max-w-7xl mx-auto w-full">
      <div className="flex items-center gap-2 text-studio-on-surface-variant font-studio-body-md text-studio-body-md">
        <Link href="/customers" className="hover:text-studio-primary transition-colors flex items-center gap-1">
          <span className="material-symbols-outlined text-[18px]">arrow_forward</span>
          العودة لقائمة العملاء
        </Link>
      </div>

      <section className="bg-studio-surface-container-lowest rounded-xl border border-studio-outline-variant shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-6 relative overflow-hidden">
        <div className="absolute top-0 left-0 w-full h-1 bg-gradient-to-r from-studio-primary via-studio-tertiary to-transparent opacity-50" />
        <div className="flex flex-col md:flex-row gap-6 items-start md:items-center justify-between">
          <div className="flex items-center gap-5">
            <div className="relative">
              <div className="w-20 h-20 rounded-full bg-studio-surface-container-highest flex items-center justify-center text-studio-on-surface font-studio-headline-md text-studio-headline-md border-2 border-studio-outline-variant shadow-inner">
                أ.ع
              </div>
              <div className="absolute -bottom-1 -right-1 bg-studio-surface-container-low p-1 rounded-full border border-studio-outline-variant">
                <span className="material-symbols-outlined text-studio-primary text-[16px] block">verified</span>
              </div>
            </div>
            <div>
              <div className="flex items-center gap-3 mb-2">
                <h2 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface">أحمد عبدالله</h2>
                <span className="inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium bg-studio-tertiary-container/20 text-studio-tertiary-container border border-studio-tertiary-container/30">
                  VIP
                </span>
              </div>
              <div className="flex flex-col sm:flex-row sm:items-center gap-3 sm:gap-6 text-studio-on-surface-variant font-studio-body-md text-studio-body-md">
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] opacity-70">call</span>
                  <span dir="ltr">+966 50 123 4567</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] opacity-70">mail</span>
                  <span>ahmed.abdullah@example.com</span>
                </div>
                <div className="flex items-center gap-2">
                  <span className="material-symbols-outlined text-[18px] opacity-70">location_on</span>
                  <span>الرياض، العليا</span>
                </div>
              </div>
            </div>
          </div>
          <div className="w-full md:w-auto flex flex-col sm:flex-row gap-4 items-center">
            <div className="w-full sm:w-auto">
              <label
                htmlFor="account-manager-select"
                className="block font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-1.5"
              >
                مدير الحساب
              </label>
              <div className="relative">
                <select
                  id="account-manager-select"
                  className="appearance-none w-full sm:w-[200px] bg-studio-surface-container-high border border-studio-outline-variant text-studio-on-surface text-sm rounded-lg px-4 py-2.5 outline-none pr-10"
                >
                  <option value="1">سارة الخالد</option>
                  <option value="2">محمد فهد</option>
                  <option value="3" defaultChecked>لم يتم التعيين</option>
                </select>
                <div className="pointer-events-none absolute inset-y-0 right-0 flex items-center px-3 text-studio-on-surface-variant">
                  <span className="material-symbols-outlined text-[20px]">keyboard_arrow_down</span>
                </div>
              </div>
            </div>
            <div className="w-full sm:w-auto pt-0 sm:pt-6">
              <button className="w-full sm:w-auto bg-studio-outline-variant/30 hover:bg-studio-outline-variant/50 text-studio-on-surface transition-colors px-4 py-2.5 rounded-lg border border-studio-outline-variant flex items-center justify-center gap-2 font-studio-label-md text-studio-label-md">
                <span className="material-symbols-outlined text-[18px]">edit</span>
                <span>تعديل الملف</span>
              </button>
            </div>
          </div>
        </div>
      </section>

      <section className="grid grid-cols-1 md:grid-cols-3 gap-6">
        <div className="bg-studio-surface-container-lowest rounded-xl border border-studio-outline-variant shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant uppercase tracking-wider mb-1">
                إجمالي الحجوزات
              </p>
              <h3 className="font-studio-display-lg text-studio-display-lg text-studio-on-surface">24</h3>
            </div>
            <div className="w-12 h-12 rounded-lg bg-studio-surface-container flex items-center justify-center border border-studio-outline-variant/50">
              <span className="material-symbols-outlined text-studio-tertiary-container text-[24px]">confirmation_number</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-studio-tertiary flex items-center">
              <span className="material-symbols-outlined text-[16px] leading-none">trending_up</span> +12%
            </span>
            <span className="text-studio-on-surface-variant opacity-60">مقارنة بالعام الماضي</span>
          </div>
        </div>
        <div className="bg-studio-surface-container-lowest rounded-xl border border-studio-outline-variant shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant uppercase tracking-wider mb-1">
                إجمالي الإنفاق
              </p>
              <h3 className="font-studio-display-lg text-studio-display-lg text-studio-on-surface flex items-baseline gap-1">
                45,200 <span className="text-lg text-studio-on-surface-variant font-studio-body-md">جنيه</span>
              </h3>
            </div>
            <div className="w-12 h-12 rounded-lg bg-studio-surface-container flex items-center justify-center border border-studio-outline-variant/50">
              <span className="material-symbols-outlined text-studio-secondary text-[24px]">payments</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-studio-tertiary flex items-center">
              <span className="material-symbols-outlined text-[16px] leading-none">trending_up</span> +8%
            </span>
            <span className="text-studio-on-surface-variant opacity-60">مقارنة بالعام الماضي</span>
          </div>
        </div>
        <div className="bg-studio-surface-container-lowest rounded-xl border border-studio-outline-variant shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-6">
          <div className="flex justify-between items-start mb-4">
            <div>
              <p className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant uppercase tracking-wider mb-1">
                إلغاء / تغيب
              </p>
              <h3 className="font-studio-display-lg text-studio-display-lg text-studio-on-surface">2</h3>
            </div>
            <div className="w-12 h-12 rounded-lg bg-studio-surface-container flex items-center justify-center border border-studio-outline-variant/50">
              <span className="material-symbols-outlined text-studio-error text-[24px]">event_busy</span>
            </div>
          </div>
          <div className="flex items-center gap-2 text-sm">
            <span className="text-studio-on-surface-variant opacity-60">
              معدل التزام <span className="text-studio-on-surface font-medium">92%</span>
            </span>
          </div>
        </div>
      </section>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-8">
        <div className="lg:col-span-2 flex flex-col gap-6">
          <div className="flex items-center justify-between">
            <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">سجل الحجوزات</h3>
            <button className="text-studio-primary hover:text-studio-primary-fixed transition-colors font-studio-label-md text-studio-label-md flex items-center gap-1">
              عرض الكل
              <span className="material-symbols-outlined text-[16px]">arrow_back</span>
            </button>
          </div>
          <div className="bg-studio-surface-container-lowest rounded-xl border border-studio-outline-variant shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-6">
            <div className="relative border-r-2 border-studio-surface-container-highest pr-6 space-y-8">
              {BOOKINGS.map((b, i) => (
                <div key={i} className="relative">
                  <div className={`absolute -right-[31px] top-1 w-4 h-4 rounded-full ${b.dot} border-4 border-studio-surface-container-lowest`} />
                  <div className="bg-studio-surface-container/50 border border-studio-outline-variant/30 rounded-lg p-5 hover:bg-studio-surface-container transition-colors relative overflow-hidden">
                    {b.upcoming && <div className="absolute left-0 top-0 bottom-0 w-1 bg-studio-secondary opacity-50" />}
                    <div className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-4">
                      <div>
                        <div className="flex items-center gap-2 text-studio-on-surface-variant text-sm mb-1">
                          <span className="material-symbols-outlined text-[16px]">event</span>
                          <span className={b.upcoming ? "text-studio-secondary font-medium" : ""}>{b.date}</span>
                        </div>
                        <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">{b.title}</h4>
                      </div>
                      <div className="flex flex-wrap gap-2">
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${b.status === "مؤكد"
                            ? "bg-studio-secondary/10 text-studio-secondary border border-studio-secondary/20"
                            : "bg-studio-tertiary/10 text-studio-tertiary border border-studio-tertiary/20"
                            }`}
                        >
                          {b.status}
                        </span>
                        <span
                          className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${b.paid
                            ? "bg-studio-primary/10 text-studio-primary border border-studio-primary/20"
                            : "bg-studio-error/10 text-studio-error border border-studio-error/20"
                            }`}
                        >
                          {b.paid ? "مدفوع" : "غير مدفوع"}
                        </span>
                      </div>
                    </div>
                    <div className="flex items-center gap-4 text-sm text-studio-on-surface-variant border-t border-studio-outline-variant/30 pt-3">
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">schedule</span>
                        <span>{b.duration}</span>
                      </div>
                      <div className="flex items-center gap-1">
                        <span className="material-symbols-outlined text-[16px]">meeting_room</span>
                        <span>{b.space}</span>
                      </div>
                      <div className="flex items-center gap-1 mr-auto font-medium text-studio-on-surface">{b.price}</div>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        </div>

        <div className="flex flex-col gap-6">
          <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">تفضيلات العميل</h3>
          <div className="bg-studio-surface-container-lowest rounded-xl border border-studio-outline-variant shadow-[0_10px_30px_rgba(0,0,0,0.4)] p-6 space-y-6">
            <div>
              <h4 className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-3 uppercase tracking-wider">
                معدات مفضلة
              </h4>
              <div className="flex flex-wrap gap-2">
                <span className="px-3 py-1 bg-studio-surface-container rounded-md border border-studio-outline-variant/30 text-sm">
                  كاميرا RED Komodo
                </span>
                <span className="px-3 py-1 bg-studio-surface-container rounded-md border border-studio-outline-variant/30 text-sm">
                  إضاءة Aputure 300d
                </span>
                <span className="px-3 py-1 bg-studio-surface-container rounded-md border border-studio-outline-variant/30 text-sm">
                  مايكروفون Shure SM7B
                </span>
              </div>
            </div>
            <hr className="border-studio-outline-variant/30" />
            <div>
              <h4 className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant mb-3 uppercase tracking-wider">
                ملاحظات الفريق
              </h4>
              <div className="bg-studio-surface-container/50 rounded-lg p-4 border border-studio-outline-variant/20 text-sm leading-relaxed text-studio-on-surface-variant">
                العميل دقيق جداً في المواعيد، يفضل تجهيز الاستوديو وتبريده قبل نصف ساعة من موعد الحجز. يفضل قهوة سوداء.
              </div>
            </div>
            <button className="w-full bg-transparent hover:bg-studio-surface-container text-studio-primary transition-colors px-4 py-2.5 rounded-lg border border-studio-primary border-dashed flex items-center justify-center gap-2 font-studio-label-md text-studio-label-md">
              <span className="material-symbols-outlined text-[18px]">add</span>
              <span>إضافة ملاحظة</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
