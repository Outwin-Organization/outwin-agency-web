const CLIENTS = [
  { initials: "ع.م", name: "عبدالله محمد", phone: "+966 50 123 4567", tier: "VIP", bookings: 12, lastBooking: "15 أكتوبر 2023", manager: "سارة", tierClass: "bg-[#856404]/15 text-[#ffc107]" },
  { initials: "ف.ع", name: "فاطمة علي", phone: "+966 55 987 6543", tier: "عميل متكرر", bookings: 5, lastBooking: "02 نوفمبر 2023", manager: "أحمد", tierClass: "bg-studio-tertiary-container/15 text-studio-tertiary" },
  { initials: "خ.س", name: "خالد سعد", phone: "+966 59 111 2222", tier: "عميل جديد", bookings: 1, lastBooking: "اليوم", manager: "نورة", tierClass: "bg-studio-secondary/15 text-studio-secondary" },
  { initials: "م.ح", name: "منى حسن", phone: "+966 54 333 4444", tier: "عميل متكرر", bookings: 3, lastBooking: "28 أكتوبر 2023", manager: "سارة", tierClass: "bg-studio-tertiary-container/15 text-studio-tertiary" },
  { initials: "ط.ي", name: "طارق يوسف", phone: "+966 56 555 6666", tier: "VIP", bookings: 18, lastBooking: "10 سبتمبر 2023", manager: "أحمد", tierClass: "bg-[#856404]/15 text-[#ffc107]" },
];

export default function ClientsPage() {
  return (
    <div className="p-studio_container_padding">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-8 gap-4">
        <div>
          <h2 className="font-studio-headline-lg text-studio-headline-lg font-bold text-studio-on-surface mb-2">
            قاعدة بيانات العملاء
          </h2>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">
            إدارة وتتبع تفاصيل العملاء وسجل حجوزاتهم.
          </p>
        </div>
        <div className="flex items-center gap-4 w-full md:w-auto">
          <div className="relative flex-1 md:w-64">
            <span className="material-symbols-outlined absolute right-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant">
              search
            </span>
            <input
              className="w-full bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg pl-4 pr-10 py-2.5 font-studio-body-md text-studio-body-md text-studio-on-surface placeholder:text-studio-on-surface-variant focus:outline-none focus:border-studio-primary focus:ring-1 focus:ring-studio-primary transition-colors"
              placeholder="البحث بالاسم أو الهاتف..."
              type="text"
            />
          </div>
          <div className="relative">
            <select className="appearance-none bg-studio-surface-container-highest border border-studio-outline-variant rounded-lg pl-10 pr-4 py-2.5 font-studio-body-md text-studio-body-md text-studio-on-surface focus:outline-none focus:border-studio-primary focus:ring-1 focus:ring-studio-primary transition-colors cursor-pointer min-w-[160px]">
              <option value="all">الكل</option>
              <option value="new">عميل جديد</option>
              <option value="recurring">عميل متكرر</option>
              <option value="vip">VIP</option>
            </select>
            <span className="material-symbols-outlined absolute left-3 top-1/2 -translate-y-1/2 text-studio-on-surface-variant pointer-events-none">
              expand_more
            </span>
          </div>
        </div>
      </div>

      <div className="bg-studio-surface-container-lowest border border-studio-outline-variant rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.4)] overflow-hidden">
        <div className="overflow-x-auto">
          <table className="w-full text-right border-collapse">
            <thead>
              <tr className="bg-studio-surface-container-high border-b border-studio-outline-variant font-studio-label-md text-studio-label-md text-studio-on-surface-variant uppercase tracking-wider">
                <th className="px-6 py-4 font-semibold">اسم العميل</th>
                <th className="px-6 py-4 font-semibold">رقم الهاتف</th>
                <th className="px-6 py-4 font-semibold">التصنيف</th>
                <th className="px-6 py-4 font-semibold">عدد الحجوزات</th>
                <th className="px-6 py-4 font-semibold">آخر حجز</th>
                <th className="px-6 py-4 font-semibold">مدير الحساب</th>
                <th className="px-6 py-4 font-semibold text-center">الإجراءات</th>
              </tr>
            </thead>
            <tbody className="divide-y divide-studio-outline-variant">
              {CLIENTS.map((c, i) => (
                <tr key={i} className="hover:bg-studio-surface-container transition-colors group">
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-3">
                      <div className="w-10 h-10 rounded-full bg-studio-surface-container-highest flex items-center justify-center text-studio-primary font-bold">
                        {c.initials}
                      </div>
                      <span className="font-studio-body-md text-studio-body-md text-studio-on-surface font-medium">{c.name}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 font-studio-body-md text-studio-body-md text-studio-on-surface-variant" dir="ltr">
                    {c.phone}
                  </td>
                  <td className="px-6 py-4">
                    <span className={`inline-flex items-center px-2.5 py-1 rounded-full text-xs font-medium ${c.tierClass}`}>
                      {c.tier}
                    </span>
                  </td>
                  <td className="px-6 py-4 font-studio-body-md text-studio-body-md text-studio-on-surface">{c.bookings}</td>
                  <td className="px-6 py-4 font-studio-body-md text-studio-body-md text-studio-on-surface-variant">{c.lastBooking}</td>
                  <td className="px-6 py-4">
                    <div className="flex items-center gap-2">
                      <div className="w-6 h-6 rounded-full bg-studio-surface-container-highest flex items-center justify-center text-[10px] text-studio-on-surface-variant border border-studio-outline-variant">
                        {c.manager[0]}
                      </div>
                      <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">{c.manager}</span>
                    </div>
                  </td>
                  <td className="px-6 py-4 text-center">
                    <a
                    href={`/customers/${i + 1}`}
                      className="text-studio-primary hover:text-studio-primary-container font-studio-label-md text-studio-label-md border border-studio-primary/30 hover:border-studio-primary px-3 py-1.5 rounded-lg transition-colors inline-block"
                    >
                      عرض الملف
                    </a>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>
        <div className="bg-studio-surface-container p-4 border-t border-studio-outline-variant flex justify-between items-center">
          <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">عرض 1 إلى 5 من 124 عميل</span>
          <div className="flex gap-2">
            <button
              disabled
              className="p-2 border border-studio-outline-variant rounded-lg text-studio-on-surface-variant hover:bg-studio-surface-container-highest hover:text-studio-on-surface transition-colors disabled:opacity-50"
            >
              <span className="material-symbols-outlined text-[18px]">chevron_right</span>
            </button>
            <button className="p-2 border border-studio-outline-variant rounded-lg text-studio-on-surface-variant hover:bg-studio-surface-container-highest hover:text-studio-on-surface transition-colors">
              <span className="material-symbols-outlined text-[18px]">chevron_left</span>
            </button>
          </div>
        </div>
      </div>
    </div>
  );
}
