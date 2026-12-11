import { Card } from "@/components/ui/card";

interface StatItem {
  label: string;
  value: string;
  unit?: string;
  icon: string;
  trend: string;
  trendUp: boolean | null;
  accentClass: string;
  iconBg: string;
  trendClass: string;
}

interface StatsGridProps {
  stats: StatItem[];
}

export function StatsGrid({ stats }: StatsGridProps) {
  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 xl:grid-cols-3 gap-studio_gutter">
      {stats.map((s) => (
        <Card
          key={s.label}
          className={`bg-studio-surface-container rounded border border-studio-outline-variant p-5 shadow-sm hover:shadow-md transition-shadow relative overflow-hidden group`}
        >
          <div className="flex items-start justify-between mb-4">
            <div className={`p-2.5 rounded-lg ${s.iconBg} transition-colors`}>
              <span className="material-symbols-outlined text-[22px]">{s.icon}</span>
            </div>
            <span className={`font-studio-label-md text-studio-label-md ${s.trendClass} flex items-center gap-1`}>
              {s.trendUp === true && <span className="material-symbols-outlined text-[14px]">trending_up</span>}
              {s.trendUp === false && <span className="material-symbols-outlined text-[14px]">warning</span>}
              {s.trend}
            </span>
          </div>
          <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant mb-1">{s.label}</p>
          <div className="flex items-baseline gap-2">
            <span className="font-studio-headline-lg text-studio-headline-lg text-studio-on-surface font-bold">
              {s.value}
            </span>
            {s.unit && (
              <span className="font-studio-label-md text-studio-label-md text-studio-on-surface-variant">{s.unit}</span>
            )}
          </div>
        </Card>
      ))}
    </div>
  );
}
