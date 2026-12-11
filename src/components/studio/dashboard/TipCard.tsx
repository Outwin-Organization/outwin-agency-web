import { Card } from "@/components/ui/card";
import { Button } from "@/components/ui/button";

export function TipCard() {
  return (
    <Card className="bg-gradient-to-br from-studio-primary/10 via-studio-surface-container to-studio-surface-container-low rounded-xl border border-studio-primary/20 p-6 relative overflow-hidden">
      <div className="absolute -left-8 -top-8 w-28 h-28 bg-studio-primary/10 rounded-full blur-2xl pointer-events-none" />
      <div className="relative z-10">
        <div className="flex items-center gap-2 mb-3">
          <span className="material-symbols-outlined text-studio-primary icon-fill">lightbulb</span>
          <span className="font-studio-label-md text-studio-label-md text-studio-primary font-semibold uppercase tracking-wider">
            نصيحة اليوم
          </span>
        </div>
        <p className="font-studio-body-md text-studio-body-md text-studio-on-surface-variant leading-relaxed mb-4">
          قم بتحديث باقات التصوير قبل موسم العطلات لزيادة المبيعات بنسبة تصل إلى 20%.
        </p>
        <Button variant="link" className="font-studio-label-md text-studio-label-md text-studio-primary hover:underline flex items-center gap-1 h-auto p-0 hover:bg-transparent">
          إدارة الباقات
          <span className="material-symbols-outlined text-[16px]">arrow_back</span>
        </Button>
      </div>
    </Card>
  );
}
