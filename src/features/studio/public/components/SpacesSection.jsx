"use client";

import { CARD, SectionBadge, SectionTitle, TopEdge } from "./StudioShared";
import useSpace from "@/features/studio-admin/hooks/use-space";
import { SPACE_ICONS } from "@/shared/components/space-icons";

export default function SpacesSection() {
  const { spaces = [] } = useSpace();

  const sortedSpaces = [...spaces].sort((a, b) => {
    if (a.slug === "outdoor" || a.space_name_en?.toLowerCase().includes("outdoor")) return 1;
    if (b.slug === "outdoor" || b.space_name_en?.toLowerCase().includes("outdoor")) return -1;
    return 0;
  });

  return (
    <section id="spaces" className="mb-16">
      <div className="text-center mb-10">
        <SectionTitle white="الاستوديو" teal="والسايكلوراما" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sortedSpaces.map((space, i) => {
          const icon = SPACE_ICONS[space.icon] ?? (
            <span className="material-symbols-outlined text-[var(--color-accent)] text-4xl">meeting_room</span>
          );

          const isFullWidth = space.slug === "outdoor" || i === 2;

          return (
            <div
              key={space.id}
              className={`relative overflow-hidden rounded-2xl p-8 group hover:-translate-y-1 transition-all duration-300 ${isFullWidth ? "md:col-span-2" : ""
                }`}
              style={CARD}
            >
              <TopEdge />
              {/* Image placeholder */}
              <div className="w-full h-48 rounded-xl mb-6 flex items-center justify-center border border-[#45B7BA]/15 bg-black/20 group-hover:border-[#45B7BA]/30 transition-all duration-300">
                <div className="text-center text-gray-600">
                  <div className="flex justify-center mb-2 opacity-50">{icon}</div>
                  <span className="text-xs tracking-wider uppercase">{space.space_name_en}</span>
                </div>
              </div>
              <div className="inline-flex items-center gap-2 px-3 py-1 rounded-full bg-[#45B7BA]/10 border border-[#45B7BA]/20 text-[#45B7BA] text-xs font-bold tracking-wider mb-3">
                {`المساحة ${i + 1}`}
              </div>
              <h3 className="text-xl font-bold text-white mb-3 text-right">{space.space_name_ar}</h3>
              <p className="text-gray-400 text-sm leading-relaxed text-right">{space.description}</p>
            </div>
          );
        })}
      </div>
    </section>
  );
}