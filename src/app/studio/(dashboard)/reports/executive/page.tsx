"use client";

import { useMemo } from "react";
import { useRevenueReport } from "@/features/studio-admin/hooks/useRevenueReport";
import { useOccupancyReport } from "@/features/studio-admin/hooks/useOccupancyReport";
import { useCustomerAnalytics } from "@/features/studio-admin/hooks/useCustomerAnalytics";
import { SPACE_DOT_HEX, SPACE_DOT_CLASS, spaceNamesByIdentifier } from "@/lib/studio-admin/space-labels";
import useSpace from "@/features/studio-admin/hooks/use-space";

const toISODate = (d: Date) => d.toISOString().split("T")[0];
function monthRange(offsetMonths: number) {
  const now = new Date();
  const from = new Date(now.getFullYear(), now.getMonth() + offsetMonths, 1);
  const to = new Date(now.getFullYear(), now.getMonth() + offsetMonths + 1, 0);
  return { from: toISODate(from), to: toISODate(to) };
}

const TIER_CLASS: Record<string, string> = {
  VIP: "bg-[#f59e0b]/10 text-[#f59e0b] border border-[#f59e0b]/20",
  شركة: "bg-studio-primary/10 text-studio-primary border border-studio-primary/20",
  فرد: "bg-studio-outline/10 text-studio-outline border border-studio-outline/20",
};

export default function ExecutiveDashboardPage() {
  const { data: revenue } = useRevenueReport();
  const { data: customers } = useCustomerAnalytics();
  const { spaces } = useSpace();
  const spaceNames = spaceNamesByIdentifier(spaces);

  const currentRange = useMemo(() => monthRange(0), []);
  const previousRange = useMemo(() => monthRange(-1), []);
  const { data: occupancyCurrent } = useOccupancyReport(currentRange);
  const { data: occupancyPrevious } = useOccupancyReport(previousRange);

  const trend = revenue?.monthlyTrend ?? [];
  const currentMonthRevenue = trend.at(-1)?.value ?? 0;
  const previousMonthRevenue = trend.at(-2)?.value ?? 0;
  const revenueTrendPct =
    previousMonthRevenue > 0 ? Math.round(((currentMonthRevenue - previousMonthRevenue) / previousMonthRevenue) * 100) : 0;

  const occupancyPct = occupancyCurrent?.averageOccupancyPct ?? 0;
  const occupancyPrevPct = occupancyPrevious?.averageOccupancyPct ?? 0;
  const occupancyTrendPct = occupancyPct - occupancyPrevPct;

  const confirmedBookings = occupancyCurrent?.totalBookings ?? 0;

  const cancellationPct = customers?.cancellationRatePct ?? 0;

  const KPIS = [
    {
      label: "إجمالي الإيرادات هذا الشهر",
      value: currentMonthRevenue.toLocaleString(),
      unit: "جنيه",
      icon: "account_balance_wallet",
      iconClass: "text-studio-primary",
      trend: `${revenueTrendPct >= 0 ? "+" : ""}${revenueTrendPct}%`,
      trendUp: revenueTrendPct >= 0,
    },
    {
      label: "نسبة الإشغال",
      value: String(occupancyPct),
      unit: "%",
      icon: "domain",
      iconClass: "text-studio-tertiary",
      trend: `${occupancyTrendPct >= 0 ? "+" : ""}${occupancyTrendPct}%`,
      trendUp: occupancyTrendPct >= 0,
    },
    {
      label: "عدد الحجوزات هذا الشهر",
      value: String(confirmedBookings),
      unit: "",
      icon: "event_available",
      iconClass: "text-studio-secondary",
      trend: "—",
      trendUp: true,
    },
    {
      label: "معدل الإلغاء",
      value: String(cancellationPct),
      unit: "%",
      icon: "cancel",
      iconClass: "text-studio-primary",
      trend: "—",
      trendUp: true,
    },
  ];

  const monthlyTrend = revenue?.monthlyTrend ?? [];
  const maxRevenue = Math.max(1, ...monthlyTrend.map((r) => r.value));

  const bySpace = (revenue?.bySpace ?? []).slice(0, 4);
  const spaceTotal = bySpace.reduce((sum, s) => sum + s.revenue, 0);
  let cumulativePct = 0;
  const gradientStops = bySpace
    .map((s, i) => {
      const pct = spaceTotal > 0 ? (s.revenue / spaceTotal) * 100 : 0;
      const start = cumulativePct;
      cumulativePct += pct;
      return `${SPACE_DOT_HEX[i % SPACE_DOT_HEX.length]} ${start}% ${cumulativePct}%`;
    })
    .join(", ");

  const topCustomers = customers?.topCustomers ?? [];

  return (
    <div className="p-studio_container_padding relative">
      <div className="absolute top-0 right-0 w-full h-[400px] bg-gradient-to-bl from-studio-primary/5 to-transparent pointer-events-none -z-10" />
      <div className="max-w-[1600px] mx-auto space-y-studio_stack_lg">
        <div className="flex items-center justify-between flex-wrap gap-4">
          <div>
            <h2 className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface">لوحة بيانات الإدارة</h2>
            <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mt-1">Executive KPI Dashboard</p>
          </div>
          <button className="bg-studio-primary text-studio-on-primary font-studio-label-md text-studio-label-md px-6 py-2 rounded-lg hover:bg-studio-primary-container transition-colors shadow-[0_10px_30px_rgba(0,0,0,0.4)] border border-studio-primary-container">
            تصدير تقرير PDF
          </button>
        </div>

        <section className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-4 gap-studio_gutter">
          {KPIS.map((kpi) => (
            <div
              key={kpi.label}
              className="bg-studio-surface-container-lowest border border-studio-outline-variant rounded-xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex flex-col justify-between relative overflow-hidden group"
            >
              <div className="absolute -right-8 -top-8 w-24 h-24 bg-studio-primary/10 rounded-full blur-2xl group-hover:bg-studio-primary/20 transition-all duration-500" />
              <div className="flex justify-between items-start mb-4 relative z-10">
                <div className={`p-2 bg-studio-surface-container-high rounded-lg ${kpi.iconClass}`}>
                  <span className="material-symbols-outlined">{kpi.icon}</span>
                </div>
                <span className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant text-right">{kpi.label}</span>
              </div>
              <div className="flex items-end justify-between relative z-10">
                <span className="font-studio-display-lg text-studio-display-lg text-studio-on-surface">
                  {kpi.value}
                  {kpi.unit && <span className="text-studio-title-lg text-studio-on-surface-variant ml-1">{kpi.unit}</span>}
                </span>
                <div
                  className={`flex items-center gap-1 px-2 py-1 rounded-full ${
                    kpi.trendUp ? "text-[#4ade80] bg-[#4ade80]/10" : "text-studio-error bg-studio-error/10"
                  }`}
                >
                  {kpi.trend !== "—" && (
                    <span className="material-symbols-outlined text-sm">{kpi.trendUp ? "trending_up" : "trending_down"}</span>
                  )}
                  <span className="font-studio-label-md text-studio-label-md">{kpi.trend}</span>
                </div>
              </div>
            </div>
          ))}
        </section>

        <section className="grid grid-cols-1 lg:grid-cols-12 gap-studio_gutter">
          <div className="lg:col-span-8 bg-studio-surface-container-lowest border border-studio-outline-variant rounded-xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)]">
            <div className="flex justify-between items-center mb-6">
              <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">اتجاه الإيرادات (6 أشهر)</h3>
              <div className="flex items-center gap-2">
                <span className="w-3 h-3 rounded-full bg-studio-primary shadow-[0_0_8px_rgba(105,215,218,0.6)]" />
                <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">الإيرادات الفعلية</span>
              </div>
            </div>
            <div className="w-full h-[260px] flex items-end gap-3">
              {monthlyTrend.map((r) => (
                <div key={r.label} className="flex-1 flex flex-col items-center gap-2 group">
                  <span className="text-[11px] text-studio-on-surface-variant opacity-0 group-hover:opacity-100 transition-opacity">
                    {(r.value / 1000).toFixed(0)}k
                  </span>
                  <div
                    className="w-full bg-gradient-to-t from-studio-primary/60 to-studio-primary rounded-t-md transition-all"
                    style={{ height: `${Math.max(2, (r.value / maxRevenue) * 100)}%` }}
                  />
                  <span className="text-studio-label-md text-studio-on-surface-variant">{r.label}</span>
                </div>
              ))}
            </div>
          </div>

          <div className="lg:col-span-4 bg-studio-surface-container-lowest border border-studio-outline-variant rounded-xl p-6 shadow-[0_10px_30px_rgba(0,0,0,0.4)] flex flex-col">
            <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface mb-6 text-right w-full">توزيع الإيرادات حسب المساحة</h3>
            <div className="flex-1 relative w-full h-[180px] flex justify-center items-center">
              <div
                className="w-40 h-40 rounded-full"
                style={{ background: bySpace.length > 0 ? `conic-gradient(${gradientStops})` : "#1d3848" }}
              >
                <div className="w-full h-full rounded-full bg-studio-surface-container-lowest scale-75 flex flex-col items-center justify-center">
                  <span className="font-studio-headline-md text-studio-headline-md text-studio-on-surface">100%</span>
                  <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">إجمالي الخدمات</span>
                </div>
              </div>
            </div>
            <div className="mt-6 grid grid-cols-2 gap-4">
              {bySpace.map((s, i) => (
                <div key={s.space_type} className="flex items-center gap-2 justify-end">
                  <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
                    {spaceNames.get(s.space_type) ?? s.space_type}
                  </span>
                  <span className={`w-3 h-3 rounded-full ${SPACE_DOT_CLASS[i % SPACE_DOT_CLASS.length]}`} />
                </div>
              ))}
            </div>
          </div>
        </section>

        <section className="bg-studio-surface-container-lowest border border-studio-outline-variant rounded-xl shadow-[0_10px_30px_rgba(0,0,0,0.4)] overflow-hidden">
          <div className="p-6 border-b border-studio-outline-variant flex justify-between items-center bg-studio-surface-container-low">
            <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface">أفضل 5 عملاء</h3>
            <div className="p-2 bg-studio-surface-container-high rounded-lg text-studio-on-surface-variant">
              <span className="material-symbols-outlined">star</span>
            </div>
          </div>
          <div className="overflow-x-auto">
            <table className="w-full text-right border-collapse">
              <thead>
                <tr className="bg-studio-surface-container border-b border-studio-outline-variant font-studio-label-md text-studio-label-md text-studio-on-surface-variant">
                  <th className="py-4 px-6 font-medium">التصنيف</th>
                  <th className="py-4 px-6 font-medium">عدد الحجوزات</th>
                  <th className="py-4 px-6 font-medium">إجمالي الإنفاق (جنيه)</th>
                  <th className="py-4 px-6 font-medium">اسم العميل</th>
                </tr>
              </thead>
              <tbody className="font-studio-body-md text-studio-body-md text-studio-on-surface divide-y divide-studio-outline-variant">
                {topCustomers.length === 0 && (
                  <tr>
                    <td colSpan={4} className="py-8 px-6 text-center text-studio-on-surface-variant">
                      لا يوجد عملاء بعد
                    </td>
                  </tr>
                )}
                {topCustomers.map((c) => (
                  <tr key={c.id} className="hover:bg-studio-surface-container-high/50 transition-colors">
                    <td className="py-4 px-6">
                      <span
                        className={`inline-flex items-center px-2.5 py-0.5 rounded-full text-xs font-medium ${
                          TIER_CLASS[c.tier] ?? "bg-studio-surface-variant text-studio-on-surface-variant border border-studio-outline-variant"
                        }`}
                      >
                        {c.tier}
                      </span>
                    </td>
                    <td className="py-4 px-6">{c.bookings}</td>
                    <td className="py-4 px-6 font-medium">{c.spend.toLocaleString()}</td>
                    <td className="py-4 px-6 flex items-center gap-3">
                      <div className="w-8 h-8 rounded-full flex items-center justify-center font-bold text-sm bg-studio-tertiary-container text-studio-on-tertiary-container">
                        {c.initial}
                      </div>
                      <span>{c.name}</span>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        </section>
      </div>
    </div>
  );
}
