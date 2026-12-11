import StatsGrid from "@/components/common/stats-grid";
import { CARD, SectionBadge, TopEdge } from "./StudioShared";
import TopHero from "@/components/common/top-hero";

const stats = [
  { value: "6+", label: "خدمات احترافية" },
  { value: "10+", label: "إعداد تصوير مختلف" },
  { value: "24/7", label: "دعم فني" },
  { value: "100%", label: "ملكية كاملة للمحتوى" },
];

export default function OverviewSection() {
  return (
    <section className="services-hero mb-14 grid grid-cols-1 items-stretch gap-6 md:mb-18 md:gap-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)]">
      <TopHero
        title="مساحتك لإنتاج محتوى"
        highlight="يستحق المشاهدة"
        description="Outwin Studio هو استوديو إنتاج محتوى متكامل صُمِّم لصناع المحتوى، البودكاسترز، أصحاب الأعمال، والبراندات. نوفر لك البيئة والمعدات والدعم الفني اللازم لإنتاج محتوى احترافي — من أول لحظة تخطو فيها داخل الاستوديو وحتى تستلم محتواك جاهزاً للنشر.
مهمتنا أن نجعل عملية الإنتاج بسيطة واحترافية وفعّالة من حيث الوقت — لتركّز أنت على أفكارك بينما نتولى نحن كل التفاصيل التقنية."
      />

      <StatsGrid stats={stats} />
    </section>
  );
}
