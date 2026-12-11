"use client";

import { useState } from "react";
import { Link } from "@/i18n/routing";
import { useRevenueReport } from "@/features/studio-admin/hooks/useRevenueReport";
import { useOccupancyReport } from "@/features/studio-admin/hooks/useOccupancyReport";
import { useCustomerAnalytics } from "@/features/studio-admin/hooks/useCustomerAnalytics";
import { SPACE_DOT_CLASS, spaceNamesByIdentifier } from "@/lib/studio-admin/space-labels";
import useSpace from "@/features/studio-admin/hooks/use-space";

const TABS = [
  { id: "revenues", label: "الإيرادات" },
  { id: "occupancy", label: "الإشغال" },
  { id: "customers", label: "تحليلات العملاء" },
  { id: "invoices", label: "الفواتير والمدفوعات" },
] as const;

type TabId = (typeof TABS)[number]["id"];

const RECENT_INVOICES = [
  { id: "#INV-2023-089", client: "شركة الأفق للإنتاج", date: "12 أكتوبر 2023", amount: "4,500 جنيه", status: "مدفوع", cls: "bg-studio-primary/10 text-studio-primary border border-studio-primary/20" },
  { id: "#INV-2023-090", client: "أحمد محمد", date: "14 أكتوبر 2023", amount: "1,200 جنيه", status: "قيد الانتظار", cls: "bg-studio-tertiary-container/20 text-studio-tertiary border border-studio-tertiary/20" },
  { id: "#INV-2023-091", client: "وكالة الإبداع", date: "15 أكتوبر 2023", amount: "8,900 جنيه", status: "مسترد", cls: "bg-studio-error/10 text-studio-error border border-studio-error/20" },
];

export default function ReportsPage() {
  const [tab, setTab] = useState<TabId>("revenues");
  const { data: revenue } = useRevenueReport();
  const { data: occupancy } = useOccupancyReport();
  const { data: customers } = useCustomerAnalytics();
  const { spaces } = useSpace();
  const spaceNames = spaceNamesByIdentifier(spaces);

  const maxBar = Math.max(1, ...(revenue?.weeklyBars.map((b) => b.amount) ?? [1]));

  return (
    <div className="p-studio_container_padding max-w-7xl mx-auto">
      <div className="flex flex-col md:flex-row justify-between items-start md:items-center mb-studio_stack_lg gap-4">
        <div>
          <h2 className="font-studio-headline-lg text-studio-headline-lg text-studio-primary mb-1">التقارير</h2>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">نظرة عامة على الأداء والتحليلات</p>
        </div>
        <div className="flex flex-wrap items-center gap-4">
          <div className="flex bg-studio-surface-container rounded-lg border border-studio-outline-variant p-1">
            <button className="px-4 py-2 font-studio-body-md text-studio-body-md rounded-md hover:bg-studio-surface-container-high text-studio-on-surface-variant transition-colors">اليوم</button>
            <button className="px-4 py-2 font-studio-body-md text-studio-body-md rounded-md hover:bg-studio-surface-container-high text-studio-on-surface-variant transition-colors">أسبوع</button>
            <button className="px-4 py-2 font-studio-body-md text-studio-body-md rounded-md bg-studio-surface-container-highest text-studio-primary font-semibold shadow-sm">شهر</button>
            <button className="px-4 py-2 font-studio-body-md text-studio-body-md rounded-md hover:bg-studio-surface-container-high text-studio-on-surface-variant transition-colors flex items-center gap-2">
              <span className="material-symbols-outlined text-sm">calendar_month</span>
              مخصص
            </button>
          </div>
          <Link
              href="/reports/executive"
            className="flex items-center gap-2 bg-studio-surface-container hover:bg-studio-surface-container-high border border-studio-outline-variant text-studio-on-surface font-studio-body-md text-studio-body-md py-2 px-4 rounded-lg transition-colors"
          >
            <span className="material-symbols-outlined text-studio-primary">dashboard</span>
            لوحة الإدارة التنفيذية
          </Link>
          <button className="flex items-center gap-2 bg-studio-surface-container hover:bg-studio-surface-container-high border border-studio-outline-variant text-studio-on-surface font-studio-body-md text-studio-body-md py-2 px-4 rounded-lg transition-colors">
            <span className="material-symbols-outlined text-studio-primary">download</span>
            تصدير
            <span className="material-symbols-outlined text-sm">arrow_drop_down</span>
          </button>
        </div>
      </div>

      <div className="border-b border-studio-outline-variant mb-studio_stack_lg">
        <nav className="flex gap-8">
          {TABS.map((t) => (
            <button
              key={t.id}
              onClick={() => setTab(t.id)}
              className={`pb-4 font-studio-title-lg text-studio-title-lg transition-colors border-b-2 ${
                tab === t.id ? "text-studio-primary border-studio-primary" : "text-studio-on-surface-variant border-transparent hover:text-studio-on-surface"
              }`}
            >
              {t.label}
            </button>
          ))}
        </nav>
      </div>

      {tab === "revenues" && (
        <div className="space-y-6">
          <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">إجمالي الإيرادات</h3>
              <div className="flex items-center gap-2">
                <span className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">تصفية:</span>
                <select className="bg-studio-surface-container-highest border border-studio-outline-variant text-studio-on-surface rounded-md py-1 px-3 font-studio-body-md focus:ring-1 focus:ring-studio-primary outline-none">
                  <option>حسب الخدمة</option>
                  <option>حسب المساحة</option>
                  <option>حسب نوع العميل</option>
                </select>
              </div>
            </div>
            <div className="h-64 flex items-end gap-2 mt-4 relative pr-14">
              <div className="absolute right-0 top-0 bottom-0 flex flex-col justify-between text-studio-on-surface-variant font-studio-label-md text-studio-label-md text-left pr-2 w-12 z-10 border-r border-studio-outline-variant">
                <span>{Math.round(maxBar / 1000)}k</span>
                <span>{Math.round((maxBar * 0.75) / 1000)}k</span>
                <span>{Math.round((maxBar * 0.5) / 1000)}k</span>
                <span>{Math.round((maxBar * 0.25) / 1000)}k</span>
                <span>0</span>
              </div>
              <div className="flex-1 flex items-end justify-around h-full pt-4 border-b border-studio-outline-variant pb-2">
                {(revenue?.weeklyBars ?? []).map((bar, i) => (
                  <div
                    key={i}
                    className="w-[10%] bg-studio-primary/50 hover:bg-studio-primary rounded-t-sm transition-all relative group"
                    style={{ height: `${Math.max(2, (bar.amount / maxBar) * 100)}%` }}
                  >
                    <div className="absolute -top-8 left-1/2 -translate-x-1/2 bg-studio-surface-container-highest text-studio-on-surface px-2 py-1 rounded text-xs opacity-0 group-hover:opacity-100 transition-opacity whitespace-nowrap">
                      {bar.amount.toLocaleString()} جنيه
                    </div>
                  </div>
                ))}
              </div>
            </div>
            <div className="flex justify-around pr-14 mt-3 text-studio-on-surface-variant font-studio-label-md text-studio-label-md">
              {(revenue?.weeklyBars ?? []).map((bar, i) => (
                <span key={i}>{bar.label}</span>
              ))}
            </div>
          </div>

          <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="p-4 border-b border-studio-outline-variant bg-studio-surface-container-low">
              <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">ملخص الإيرادات التفصيلي</h4>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-studio-surface-container-lowest font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
                  <tr>
                    <th className="p-4 border-b border-studio-outline-variant">الخدمة / المساحة</th>
                    <th className="p-4 border-b border-studio-outline-variant">إجمالي الحجوزات</th>
                    <th className="p-4 border-b border-studio-outline-variant">الإيرادات (جنيه)</th>
                    <th className="p-4 border-b border-studio-outline-variant">النسبة من الإجمالي</th>
                    <th className="p-4 border-b border-studio-outline-variant">النمو (شهري)</th>
                  </tr>
                </thead>
                <tbody className="font-studio-body-md text-studio-body-md divide-y divide-studio-outline-variant/50">
                  {(revenue?.bySpace ?? []).map((r, i) => {
                    const dot = SPACE_DOT_CLASS[i % SPACE_DOT_CLASS.length];
                    const trendUp = r.trendPct >= 0;
                    return (
                      <tr key={r.space_type} className="hover:bg-studio-surface-container-high transition-colors">
                        <td className="p-4 text-studio-on-surface font-medium flex items-center gap-2">
                          <div className={`w-3 h-3 rounded-full ${dot}`} />
                          {spaceNames.get(r.space_type) ?? r.space_type}
                        </td>
                        <td className="p-4 text-studio-on-surface-variant">{r.bookings}</td>
                        <td className="p-4 text-studio-on-surface">{r.revenue.toLocaleString()}</td>
                        <td className="p-4">
                          <div className="flex items-center gap-2">
                            <span className="text-studio-on-surface-variant w-8">{r.pct}%</span>
                            <div className="flex-1 h-2 bg-studio-surface-container-highest rounded-full overflow-hidden">
                              <div className={`h-full ${dot}`} style={{ width: `${r.pct}%` }} />
                            </div>
                          </div>
                        </td>
                        <td className={`p-4 flex items-center gap-1 ${trendUp ? "text-studio-tertiary" : "text-studio-error"}`}>
                          <span className="material-symbols-outlined text-sm">{trendUp ? "trending_up" : "trending_down"}</span>
                          {trendUp ? "+" : ""}
                          {r.trendPct}%
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}

      {tab === "occupancy" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex items-center justify-between">
              <div>
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mb-1">متوسط نسبة الإشغال</p>
                <h3 className="font-studio-display-lg text-studio-display-lg text-studio-primary">
                  {occupancy?.averageOccupancyPct ?? 0}<span className="text-3xl text-studio-primary/70">%</span>
                </h3>
              </div>
              <div className="w-16 h-16 rounded-full bg-studio-primary/10 flex items-center justify-center border border-studio-primary/30">
                <span className="material-symbols-outlined text-studio-primary text-3xl icon-fill">pie_chart</span>
              </div>
            </div>
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex items-center justify-between">
              <div>
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mb-1">إجمالي عدد الحجوزات</p>
                <h3 className="font-studio-display-lg text-studio-display-lg text-studio-on-surface">{occupancy?.totalBookings ?? 0}</h3>
              </div>
              <div className="w-16 h-16 rounded-full bg-studio-secondary-container/30 flex items-center justify-center border border-studio-outline-variant">
                <span className="material-symbols-outlined text-studio-on-surface text-3xl icon-fill">book_online</span>
              </div>
            </div>
          </div>
          <div className="bg-studio-surface-container rounded-xl border border-dashed border-studio-outline-variant p-6 h-96 flex flex-col items-center justify-center text-studio-on-surface-variant">
            <span className="material-symbols-outlined text-4xl mb-2 opacity-50">grid_on</span>
            <p className="font-studio-body-lg text-studio-body-lg">رسم بياني للإشغال (Studio vs Cyclorama)</p>
            <p className="font-studio-label-md text-studio-label-md opacity-70 mt-2">سيتم إدراج المخطط الحراري هنا</p>
          </div>
        </div>
      )}

      {tab === "customers" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] h-80 flex flex-col items-center">
              <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface w-full text-right mb-auto">عملاء جدد مقابل متكررين</h4>
              <div className="w-40 h-40 rounded-full border-8 border-studio-primary border-t-studio-tertiary-container border-l-studio-tertiary-container relative flex items-center justify-center mb-auto">
                <div className="absolute inset-2 bg-studio-surface-container rounded-full" />
                <span className="relative z-10 font-studio-headline-md text-studio-headline-md text-studio-primary font-bold">
                  {customers?.returningPct ?? 0}%
                </span>
              </div>
            </div>
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] h-80 flex flex-col items-center">
              <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface w-full text-right mb-auto">توزيع العملاء حسب التصنيف</h4>
              <div className="w-40 h-40 rounded-full border-8 border-studio-secondary-container border-t-studio-primary border-r-studio-primary relative flex items-center justify-center mb-auto">
                <div className="absolute inset-2 bg-studio-surface-container rounded-full" />
              </div>
            </div>
          </div>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] text-center">
              <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mb-2">معدل الإلغاء</p>
              <h3 className="font-studio-display-lg text-studio-display-lg text-studio-error">{customers?.cancellationRatePct ?? 0}%</h3>
            </div>
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] text-center">
              <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mb-2">معدل التغيب (No-show)</p>
              <h3 className="font-studio-display-lg text-studio-display-lg text-studio-surface-variant opacity-80">{customers?.noShowRatePct ?? 0}%</h3>
            </div>
          </div>
        </div>
      )}

      {tab === "invoices" && (
        <div className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-3 gap-4">
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-5 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
              <div className="flex justify-between items-start mb-2">
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">إجمالي المدفوع</p>
                <span className="material-symbols-outlined text-studio-primary text-sm bg-studio-primary/10 p-1 rounded">check_circle</span>
              </div>
              <h3 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface">
                142,500 <span className="text-sm text-studio-on-surface-variant font-normal">جنيه</span>
              </h3>
            </div>
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-5 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
              <div className="flex justify-between items-start mb-2">
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">إجمالي المستحق</p>
                <span className="material-symbols-outlined text-studio-tertiary text-sm bg-studio-tertiary/10 p-1 rounded">schedule</span>
              </div>
              <h3 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface">
                18,200 <span className="text-sm text-studio-on-surface-variant font-normal">جنيه</span>
              </h3>
            </div>
            <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant border-l-4 border-l-studio-error p-5 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
              <div className="flex justify-between items-start mb-2">
                <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant">إجمالي المسترد</p>
                <span className="material-symbols-outlined text-studio-error text-sm bg-studio-error/10 p-1 rounded">currency_exchange</span>
              </div>
              <h3 className="font-studio-headline-lg text-studio-headline-lg text-studio-error">
                3,450 <span className="text-sm text-studio-on-surface-variant font-normal">جنيه</span>
              </h3>
            </div>
          </div>
          <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant overflow-hidden shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="p-4 border-b border-studio-outline-variant bg-studio-surface-container-low flex justify-between items-center">
              <h4 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">أحدث الفواتير</h4>
            <Link href="/invoices" className="text-studio-primary text-sm hover:underline">عرض الكل</Link>
            </div>
            <div className="overflow-x-auto">
              <table className="w-full text-right">
                <thead className="bg-studio-surface-container-lowest font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
                  <tr>
                    <th className="p-4 border-b border-studio-outline-variant">رقم الفاتورة</th>
                    <th className="p-4 border-b border-studio-outline-variant">العميل</th>
                    <th className="p-4 border-b border-studio-outline-variant">التاريخ</th>
                    <th className="p-4 border-b border-studio-outline-variant">المبلغ</th>
                    <th className="p-4 border-b border-studio-outline-variant">الحالة</th>
                  </tr>
                </thead>
                <tbody className="font-studio-body-md text-studio-body-md divide-y divide-studio-outline-variant/50">
                  {RECENT_INVOICES.map((inv) => (
                    <tr key={inv.id} className="hover:bg-studio-surface-container-high transition-colors">
                      <td className="p-4 text-studio-on-surface-variant font-mono">{inv.id}</td>
                      <td className="p-4 text-studio-on-surface font-medium">{inv.client}</td>
                      <td className="p-4 text-studio-on-surface-variant">{inv.date}</td>
                      <td className="p-4 text-studio-on-surface">{inv.amount}</td>
                      <td className="p-4">
                        <span className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${inv.cls}`}>{inv.status}</span>
                      </td>
                    </tr>
                  ))}
                </tbody>
              </table>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
