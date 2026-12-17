"use client";

import { CARD, SectionBadge, SectionTitle, TopEdge } from "./StudioShared";
import useSpace from "@/features/studio-admin/hooks/use-space";
import { SPACE_ICONS } from "@/shared/components/space-icons";
import Image from "next/image";

const getSpaceIdentity = (space) =>
  `${space.space_key} ${space.space_name_en} ${space.space_name_ar}`.toLowerCase();

const isOutdoorSpace = (space) =>
  getSpaceIdentity(space).includes("outdoor") || getSpaceIdentity(space).includes("خارجي");

export default function SpacesSection() {
  const { spaces = [] } = useSpace();

  const sortedSpaces = [...spaces].sort((a, b) => {
    return Number(isOutdoorSpace(a)) - Number(isOutdoorSpace(b));
  });

  return (
    <section id="spaces" className="mb-16">
      <div className="text-center mb-10">
        <SectionTitle white="الاستوديو" teal="والسايكلوراما" />
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
        {sortedSpaces.map((space, i) => {
          const spaceIdentity = getSpaceIdentity(space);
          const isOutdoor = isOutdoorSpace(space);
          const isCyclorama = ["cyclorama", "sycolorama", "سيكلوراما", "سايكلوراما"].some((key) =>
            spaceIdentity.includes(key.toLowerCase()),
          );
          const isMainStudio = /main[\s_-]*studio/.test(spaceIdentity)
            || (spaceIdentity.includes("استوديو") && spaceIdentity.includes("رئيسي"));
          const imageSrc = isOutdoor
            ? "/assets/studio-spaces/outdoor.webp"
            : isCyclorama
              ? "/assets/studio-spaces/cyclorama.webp"
              : isMainStudio
                ? "/assets/studio-spaces/main-studio.webp"
                : null;
          const icon = SPACE_ICONS[space.icon] ?? (
            <span className="material-symbols-outlined text-[var(--color-accent)] text-4xl">meeting_room</span>
          );

          const isFullWidth = isOutdoor || i === 2;

          return (
            <div
              key={space.id}
              className={`relative overflow-hidden rounded-2xl p-8 group hover:-translate-y-1 transition-all duration-300 ${isFullWidth ? "md:col-span-2" : ""
                }`}
              style={CARD}
            >
              <TopEdge />
              <div className={`relative mb-6 flex w-full items-center justify-center overflow-hidden rounded-xl border border-[#45B7BA]/15 bg-black/20 transition-all duration-300 group-hover:border-[#45B7BA]/30 ${imageSrc ? "h-56 sm:h-60" : "h-48"}`}>
                {imageSrc ? (
                  <>
                    <Image
                      src={imageSrc}
                      alt=""
                      fill
                      sizes="(min-width: 1280px) 540px, (min-width: 768px) 45vw, 100vw"
                      className="scale-110 object-cover opacity-45 blur-2xl"
                      aria-hidden="true"
                    />
                    <div className="absolute inset-0 bg-gradient-to-br from-black/25 via-[#03131a]/35 to-black/55" />
                    <Image
                      src={imageSrc}
                      alt={`صورة ${space.space_name_ar}`}
                      fill
                      sizes="(min-width: 1280px) 540px, (min-width: 768px) 45vw, 100vw"
                      className="object-contain p-2 drop-shadow-[0_8px_24px_rgba(0,0,0,0.5)] transition-transform duration-500 group-hover:scale-[1.03]"
                    />
                  </>
                ) : (
                  <div className="relative z-10 text-center text-gray-600">
                    <div className="mb-2 flex justify-center opacity-50">{icon}</div>
                    <span className="text-xs tracking-wider uppercase">{space.space_name_en}</span>
                  </div>
                )}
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