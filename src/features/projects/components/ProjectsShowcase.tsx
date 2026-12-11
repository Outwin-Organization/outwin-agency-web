"use client";

import { useState, useRef, useEffect, useMemo } from "react";
import { useTranslations, useLocale } from "next-intl";
import SectionWrapper from "@/shared/components/SectionWrapper";
import SectionHeader from "@/shared/components/SectionHeader";
import ProjectCard from "./ProjectCard";

type Project = {
  _id?: string;
  slug?: string;
  title?: string;
  excerpt?: string;
  description?: string;
  imageUrl?: string;
  category?: { title?: string } | string | null;
};

const ProjectsShowcase = ({ projects = [] }: { projects?: Project[] }) => {
  const t = useTranslations("ProjectsShowcase");
  const locale = useLocale();
  const isRtl = locale === "ar";

  const selectedCategory = "All";
  const [autoScroll] = useState(true);
  const [isVisible, setIsVisible] = useState(false);

  const scrollContainerRef1 = useRef<HTMLDivElement>(null);
  const scrollContainerRef2 = useRef<HTMLDivElement>(null);
  const projectsContainerRef = useRef<HTMLElement>(null);

  const filteredProjects = useMemo(() => {
    const normalizedProjects = projects.map((project) => ({
      ...project,
      category: typeof project.category === "string" ? project.category : project.category?.title,
      imageUrl: project.imageUrl || "/hands.webp",
      shortDescription: project.excerpt || project.description,
    }));

    if (selectedCategory === "All") return normalizedProjects;
    return normalizedProjects.filter((project) => project.category === selectedCategory);
  }, [projects, selectedCategory]);

  const scrollProjectsRow1 = useMemo(() => {
    return [...filteredProjects, ...filteredProjects, ...filteredProjects, ...filteredProjects];
  }, [filteredProjects]);

  const scrollProjectsRow2 = useMemo(() => {
    const base = [...filteredProjects].reverse();
    return [...base, ...base, ...base, ...base];
  }, [filteredProjects]);

  useEffect(() => {
    const container = projectsContainerRef.current;
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) setIsVisible(true);
      },
      { threshold: 0.1 }
    );

    if (container) observer.observe(container);

    return () => {
      observer.disconnect();
    };
  }, []);

  const scrollRowLeft = (rowRef: React.RefObject<HTMLDivElement | null>) => {
    if (rowRef.current) {
      // مراعاة عكس اتجاه التمرير في وضع RTL
      const scrollAmount = isRtl ? 400 : -400;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  const scrollRowRight = (rowRef: React.RefObject<HTMLDivElement | null>) => {
    if (rowRef.current) {
      // مراعاة عكس اتجاه التمرير في وضع RTL
      const scrollAmount = isRtl ? -400 : 400;
      rowRef.current.scrollBy({ left: scrollAmount, behavior: "smooth" });
    }
  };

  return (
    <SectionWrapper
      id="projects-showcase-section"
      className="py-20 overflow-hidden"
      dir={isRtl ? "rtl" : "ltr"}
    >
      <div ref={projectsContainerRef as React.RefObject<HTMLDivElement>}>
        <SectionHeader
          title={t("title")}
          highlight={t("highlight")}
          className="mb-0"
        />

        <div className="relative space-y-12">

          {/* Row 1 */}
          <div className="relative group/row1">
            {/* Left Button */}
            <div className="absolute top-1/2 -translate-y-1/2 start-4 z-20 opacity-0 group-hover/row1:opacity-100 transition-opacity duration-500 hidden md:block">
              <button
                type="button"
                onClick={() => scrollRowLeft(scrollContainerRef1)}
                className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-[#45B7BA]/30 hover:border-[#45B7BA] text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-[#45B7BA] hover:text-black shadow-lg shadow-teal-900/20"
                aria-label={t("scrollLeft")}
              >
                <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            </div>

            {/* Right Button */}
            <div className="absolute top-1/2 -translate-y-1/2 end-4 z-20 opacity-0 group-hover/row1:opacity-100 transition-opacity duration-500 hidden md:block">
              <button
                type="button"
                onClick={() => scrollRowRight(scrollContainerRef1)}
                className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-[#45B7BA]/30 hover:border-[#45B7BA] text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-[#45B7BA] hover:text-black shadow-lg shadow-teal-900/20"
                aria-label={t("scrollRight")}
              >
                <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div
              ref={scrollContainerRef1}
              className="projects-row-marquee overflow-x-hidden relative py-4 no-scrollbar"
            >
              <div className="projects-row-track flex gap-8 w-max">
                {scrollProjectsRow1.map((project, idx) => (
                  <div
                    key={`row1-${project._id || project.slug}-${idx}`}
                    className="project-card w-[320px] sm:w-[380px] md:w-[420px] flex-shrink-0 transform transition-transform duration-300 hover:scale-[1.02]"
                  >
                    <ProjectCard project={project} priority={idx < 4} />
                  </div>
                ))}
              </div>
            </div>
          </div>

          {/* Row 2 */}
          <div className="relative group/row2">
            {/* Left Button */}
            <div className="absolute top-1/2 -translate-y-1/2 start-4 z-20 opacity-0 group-hover/row2:opacity-100 transition-opacity duration-500 hidden md:block">
              <button
                type="button"
                onClick={() => scrollRowLeft(scrollContainerRef2)}
                className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-[#45B7BA]/30 hover:border-[#45B7BA] text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-[#45B7BA] hover:text-black shadow-lg shadow-teal-900/20"
                aria-label={t("scrollLeft")}
              >
                <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 19l-7-7 7-7" />
                </svg>
              </button>
            </div>

            {/* Right Button */}
            <div className="absolute top-1/2 -translate-y-1/2 end-4 z-20 opacity-0 group-hover/row2:opacity-100 transition-opacity duration-500 hidden md:block">
              <button
                type="button"
                onClick={() => scrollRowRight(scrollContainerRef2)}
                className="w-12 h-12 rounded-full bg-black/60 backdrop-blur-md border border-[#45B7BA]/30 hover:border-[#45B7BA] text-white flex items-center justify-center transition-all duration-300 hover:scale-110 hover:bg-[#45B7BA] hover:text-black shadow-lg shadow-teal-900/20"
                aria-label={t("scrollRight")}
              >
                <svg className="w-6 h-6 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                  <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                </svg>
              </button>
            </div>

            <div
              ref={scrollContainerRef2}
              className="projects-row-marquee projects-row-marquee--reverse overflow-x-hidden relative py-4 no-scrollbar"
            >
              <div className="projects-row-track flex gap-8 w-max">
                {scrollProjectsRow2.map((project, idx) => (
                  <div
                    key={`row2-${project._id || project.slug}-${idx}`}
                    className="project-card w-[320px] sm:w-[380px] md:w-[420px] flex-shrink-0 transform transition-transform duration-300 hover:scale-[1.02]"
                  >
                    <ProjectCard project={project} priority={idx < 4} />
                  </div>
                ))}
              </div>
            </div>
          </div>
        </div>
      </div>

      <style jsx>{`
        .no-scrollbar::-webkit-scrollbar {
          display: none;
        }
        .no-scrollbar {
          -ms-overflow-style: none;
          scrollbar-width: none;
        }

        .projects-row-track {
          animation: ${autoScroll && isVisible ? "projects-marquee 40s linear infinite" : "none"};
          will-change: transform;
          transition: animation-play-state 0.3s ease; 
        }

        .projects-row-marquee--reverse .projects-row-track {
          animation-direction: reverse;
        }

        .projects-row-marquee:hover .projects-row-track {
          animation-play-state: paused;
        }

        @keyframes projects-marquee {
          0% { transform: translateX(0); }
          100% { transform: translateX(${isRtl ? "25%" : "-25%"}); } 
        }
        
        .project-card {
          opacity: ${isVisible ? "1" : "0"};
          transform: ${isVisible ? "translateY(0)" : "translateY(30px)"};
          transition: opacity 0.8s cubic-bezier(0.16, 1, 0.3, 1), transform 0.8s cubic-bezier(0.16, 1, 0.3, 1);
        }
      `}</style>
    </SectionWrapper>
  );
};

export default ProjectsShowcase;