import type { DailyAvailability } from "@/features/studio-admin/hooks/useCalendarData";

interface DailyAvailabilityCardProps {
  availability: DailyAvailability;
}

export function DailyAvailabilityCard({ availability }: DailyAvailabilityCardProps) {
  const { totalHours, bookedHours, blockedHours, remainingHours, isFullyBlocked } = availability;

  // حماية ضد القسمة على صفر في حالة totalHours = 0
  const safeTotalHours = totalHours > 0 ? totalHours : 1;
  const remainingPct = Math.max(0, Math.round((remainingHours / safeTotalHours) * 100));

  return (
    <div className="bg-studio-surface-container rounded-xl border border-studio-outline-variant p-4 shadow-sm flex flex-col gap-3">
      <div className="flex items-center justify-between">
        <h3 className="font-studio-title-lg text-studio-title-lg text-studio-on-surface flex items-center gap-2">
          <span className="material-symbols-outlined text-[#00D2B4] text-[20px]">schedule</span>
          الإتاحة المتبقية اليوم
        </h3>
        <span className="font-studio-headline-md text-studio-headline-md text-[#00D2B4]">
          {isFullyBlocked ? "0" : remainingHours.toFixed(1)}
          <span className="text-studio-label-md text-[#8A99AD]"> ساعة</span>
        </span>
      </div>

      {/* شريط الإتاحة بالألوان الجديدة */}
      <div className="w-full h-2 rounded-full bg-[#00D2B4]/20 overflow-hidden flex">
        {/* محجوز - أحمر */}
        <div
          className="h-full bg-[#E03638] transition-all duration-300"
          style={{ width: `${(bookedHours / safeTotalHours) * 100}%` }}
        />
        {/* محظور - رمادي */}
        <div
          className="h-full bg-[#8A99AD] studio-bg-hashed transition-all duration-300"
          style={{ width: `${(blockedHours / safeTotalHours) * 100}%` }}
        />
      </div>

      {/* المؤشر والنسب */}
      <div className="flex flex-wrap items-center gap-4 text-xs font-medium text-[#8A99AD]">
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#E03638]" />
          محجوز {bookedHours.toFixed(1)} س
        </span>
        <span className="flex items-center gap-1.5">
          <span className="w-2.5 h-2.5 rounded-full bg-[#8A99AD] border border-white/10" />
          محظور {blockedHours.toFixed(1)} س
        </span>
        <span className="flex items-center gap-1.5 mr-auto text-[#00D2B4]">
          <span className="w-2.5 h-2.5 rounded-full bg-[#00D2B4]" />
          {isFullyBlocked ? "اليوم محظور بالكامل" : `${remainingPct}% متاح`}
        </span>
      </div>
    </div>
  );
}