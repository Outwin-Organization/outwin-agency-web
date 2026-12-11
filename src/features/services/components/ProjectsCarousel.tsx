"use client";

import { useRef, useState, useEffect, useCallback } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { useTranslations, useLocale } from "next-intl";
import { ChevronLeft, ChevronRight } from "lucide-react";

const ProjectsCarousel = ({
  projects = [],
  categoryTitle,
  viewAllLink = "/projects",
}) => {
  const scrollContainerRef = useRef(null);
  const [canScrollLeft, setCanScrollLeft] = useState(false);
  const [canScrollRight, setCanScrollRight] = useState(true);

  const t = useTranslations("ProjectsCarousel");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const checkScrollability = useCallback(() => {
    const container = scrollContainerRef.current;
    if (!container) return;
    const { scrollLeft, scrollWidth, clientWidth } = container;

    if (isRtl) {
      setCanScrollLeft(Math.abs(scrollLeft) < scrollWidth - clientWidth - 10);
      setCanScrollRight(scrollLeft < -10);
    } else {
      setCanScrollLeft(scrollLeft > 10);
      setCanScrollRight(scrollLeft < scrollWidth - clientWidth - 10);
    }
  }, [isRtl]);

  useEffect(() => {
    checkScrollability();
    const container = scrollContainerRef.current;
    if (!container) return;

    container.addEventListener("scroll", checkScrollability);
    window.addEventListener("resize", checkScrollability);
    return () => {
      container.removeEventListener("scroll", checkScrollability);
      window.removeEventListener("resize", checkScrollability);
    };
  }, [checkScrollability, projects]);

  const scroll = (direction) => {
    if (!scrollContainerRef.current) return;
    const cardWidth = scrollContainerRef.current.clientWidth / 2;
    const scrollMultiplier = isRtl ? -1 : 1;
    const scrollValue = direction === "left" ? -(cardWidth + 24) * scrollMultiplier : (cardWidth + 24) * scrollMultiplier;

    scrollContainerRef.current.scrollBy({
      left: scrollValue,
      behavior: "smooth",
    });
  };

  /* ── Empty state ── */
  if (!projects || projects.length === 0) {
    return (
      <div
        className="relative w-full h-full min-h-[220px] rounded-2xl bg-[#032131]/50 backdrop-blur-md border border-[#45B7BA]/10 flex flex-col items-center justify-center gap-3 p-8 text-center overflow-hidden"
        style={{ boxShadow: "0 18px 55px rgba(0,0,0,.55),inset 0 1px 0 rgba(69,183,186,.06)" }}
      >
        <div className="absolute pointer-events-none" style={{ top: -40, right: -30, width: 200, height: 200, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.08) 0%,transparent 65%)", filter: "blur(40px)" }} />
        <svg className="w-10 h-10 text-[#45B7BA]/30" fill="none" stroke="currentColor" viewBox="0 0 24 24">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
        </svg>
        <p className="text-gray-500 text-sm">{t("noProjects")}</p>
        <Link href={viewAllLink} className="text-[#45B7BA] text-xs font-semibold hover:underline">
          {t("viewAll")} →
        </Link>
      </div>
    );
  }

  /* ── Main carousel ── */
  return (
    <div className="w-full h-full flex flex-col min-h-[300px]">
      <div
        className="relative w-full h-full flex flex-col bg-[#032131]/55 backdrop-blur-md rounded-2xl border border-[#45B7BA]/15 px-4 sm:px-5 md:px-6 py-5 sm:py-6 overflow-hidden"
        style={{ boxShadow: "0 18px 60px rgba(0,0,0,.65),inset 0 1px 0 rgba(69,183,186,.09)" }}
      >
        {/* Corner spotlights */}
        <div className="absolute pointer-events-none" style={{ top: -40, right: -30, width: 220, height: 220, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.09) 0%,transparent 65%)", filter: "blur(40px)" }} />
        <div className="absolute pointer-events-none" style={{ bottom: -30, left: -20, width: 180, height: 180, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.09) 0%,transparent 65%)", filter: "blur(40px)" }} />
        {/* Top edge glow */}
        <div className="absolute top-0 left-[10%] right-[10%] h-px pointer-events-none" style={{ background: "linear-gradient(90deg,transparent,rgba(69,183,186,.35),transparent)" }} />

        {/* Header */}
        <div className="relative z-10 flex items-center justify-between mb-5">
          <h3 className="text-base md:text-lg font-bold text-white uppercase tracking-widest">
            {categoryTitle ? t("categoryTitle", { category: categoryTitle }) : t("defaultTitle")}
          </h3>
          <Link
            href={viewAllLink}
            className="inline-flex items-center gap-1.5 text-[#45B7BA] hover:text-white text-xs font-semibold tracking-wider transition-colors group"
          >
            {t("viewAll")}
            <span className="group-hover:translate-x-0.5 group-hover:-translate-y-0.5 transition-transform inline-block">
              {isRtl ? "↙" : "↗"}
            </span>
          </Link>
        </div>

        {/* Scroll container */}
        <div className="relative z-10 flex-grow">
          {/* Left arrow */}
          {canScrollLeft && (
            <button
              type="button"
              onClick={() => scroll("left")}
              className="absolute -left-1 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#032131]/80 backdrop-blur-sm border border-[#45B7BA]/25 hover:border-[#45B7BA]/60 text-white flex items-center justify-center hover:bg-[#45B7BA]/15 transition-all hover:cursor-pointer shadow-lg"
              aria-label="Scroll left"
            >
              {isRtl ? <ChevronRight className="w-4 h-4" /> : <ChevronLeft className="w-4 h-4" />}
            </button>
          )}

          {/* Projects */}
          <div
            ref={scrollContainerRef}
            onScroll={checkScrollability}
            className="flex gap-4 overflow-x-auto scroll-smooth pb-2"
            style={{ scrollbarWidth: "none", msOverflowStyle: "none" }}
          >
            {projects.map((project, index) => (
              <Link
                key={project.id || index}
                href={project.link || `/projects/${project.slug || index}`}
                className="group/card flex-shrink-0 w-[88vw] sm:w-[72vw] md:w-[calc(50%-0.5rem)] lg:w-[calc(50%-0.75rem)]"
              >
                <div
                  className="relative aspect-[4/3] rounded-xl overflow-hidden border border-[#45B7BA]/15 hover:border-[#45B7BA]/50 transition-all duration-300"
                  style={{ boxShadow: "0 8px 30px rgba(0,0,0,.5)" }}
                >
                  {project.imageUrl ? (
                    <Image
                      src={project.imageUrl}
                      alt={project.title || `Project ${index + 1}`}
                      fill
                      className="object-cover transition-transform duration-500 group-hover/card:scale-105"
                    />
                  ) : (
                    <div className="w-full h-full bg-gradient-to-br from-[#032131] to-[#011520] flex items-center justify-center">
                      <svg className="w-10 h-10 text-[#45B7BA]/25" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14" />
                      </svg>
                    </div>
                  )}

                  {/* Gradient overlay */}
                  <div className="absolute inset-0 bg-gradient-to-t from-black/80 via-black/15 to-transparent" />

                  {/* Bottom label */}
                  <div className="absolute bottom-0 left-0 right-0 p-3 flex items-center justify-between">
                    {project.title && (
                      <span className="text-white text-xs font-semibold truncate pr-4 opacity-0 group-hover/card:opacity-100 transition-opacity duration-300 transform translate-y-1 group-hover/card:translate-y-0">
                        {project.title}
                      </span>
                    )}
                    <div className="inline-flex items-center gap-1 text-[#45B7BA] text-xs font-semibold ml-auto group-hover/card:text-white transition-colors">
                      <span className="group-hover/card:translate-x-0.5 group-hover/card:-translate-y-0.5 transition-transform inline-block">
                        {isRtl ? "↙" : "↗"}
                      </span>
                      {t("open")}
                    </div>
                  </div>
                </div>
              </Link>
            ))}
          </div>

          {/* Right arrow */}
          {canScrollRight && (
            <button
              type="button"
              onClick={() => scroll("right")}
              className="absolute -right-1 top-1/2 -translate-y-1/2 z-20 w-9 h-9 rounded-full bg-[#032131]/80 backdrop-blur-sm border border-[#45B7BA]/25 hover:border-[#45B7BA]/60 text-white flex items-center justify-center hover:bg-[#45B7BA]/15 transition-all hover:cursor-pointer shadow-lg"
              aria-label="Scroll right"
            >
              {isRtl ? <ChevronLeft className="w-4 h-4" /> : <ChevronRight className="w-4 h-4" />}
            </button>
          )}
        </div>

        {/* Project count indicator */}
        <div className="relative z-10 mt-4 flex items-center gap-1.5 justify-center">
          {projects.map((_, i) => (
            <div
              key={i}
              className="h-1 rounded-full bg-[#45B7BA]/20 transition-all"
              style={{ width: i === 0 ? 20 : 6 }}
            />
          ))}
        </div>

        <style>{`div::-webkit-scrollbar{display:none}`}</style>
      </div>
    </div>
  );
};

export default ProjectsCarousel; // <--- تم إضافة export default هنا لمنع الخطأ