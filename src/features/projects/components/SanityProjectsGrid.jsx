"use client";

import { useMemo, useState } from "react";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import ProjectCard from "./ProjectCard";

const getProjectTagTitles = (project) => {
  if (Array.isArray(project.tags) && project.tags.length > 0) {
    return project.tags
      .map((tag) => typeof tag === "string" ? tag : tag?.title)
      .filter(Boolean);
  }

  const serviceTitle = typeof project.service === "string"
    ? project.service
    : project.service?.title;

  return serviceTitle ? [serviceTitle] : [];
};

const SanityProjectsGrid = ({ projects = [] }) => {
  const t = useTranslations("ProjectsPage");
  const [activeTag, setActiveTag] = useState("All");

  const tags = useMemo(() => {
    const values = projects.flatMap((project) => {
      const projectTags = getProjectTagTitles(project);
      if (projectTags.length > 0) return projectTags;

      const category = typeof project.category === "string" ? project.category : project.category?.title;
      return category ? [category] : [];
    });
    return ["All", ...new Set(values)];
  }, [projects]);

  const filteredProjects = useMemo(() => {
    if (activeTag === "All") return projects;
    return projects.filter((project) => {
      const projectTags = getProjectTagTitles(project);
      if (projectTags.length > 0) return projectTags.includes(activeTag);

      const category = typeof project.category === "string" ? project.category : project.category?.title;
      return category === activeTag;
    });
  }, [activeTag, projects]);

  return (
    <section className="projects-results">
      <div>
        <div className="mb-8 border-s-2 border-[#64C0C5] ps-4">
          <p className="text-sm font-medium text-[#64C0C5]">{t("filters.label")}</p>
        </div>
        <div className="projects-filters mb-6 flex flex-wrap gap-2" role="group" aria-label={t("filters.label")}>
          {tags.map((tag) => (
            <button
              key={tag}
              type="button"
              onClick={() => setActiveTag(tag)}
              className={`border px-5 py-2 text-sm font-semibold transition-colors rounded-2xl duration-200 focus-visible:outline focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-[#DAFFFF] ${activeTag === tag
                ? "border-[#64C0C5] bg-[#64C0C5] text-[#04364A]"
                : "border-[#64C0C5]/45 bg-transparent text-[#DAFFFF] hover:border-[#DAFFFF] hover:text-[#64C0C5]"
                }`}
            >
              {tag === "All" ? t("filters.all") : tag}
            </button>
          ))}
        </div>

        <p className="mb-6 text-sm text-[#DAFFFF]/70">
          {t("filters.showing", { count: filteredProjects.length })}
        </p>

        {filteredProjects.length > 0 ? (
          <div className="grid grid-cols-1 gap-6 sm:grid-cols-2 lg:grid-cols-3">
            {filteredProjects.map((project) => (
              <motion.div
                key={project._id || project.id || project.slug}
                variants={{ hidden: { opacity: 0, y: 30 }, visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } } }}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-50px" }}
                whileHover={{ y: -6 }}
                className="project-result-card h-full"
              >
                <ProjectCard
                  project={{
                    ...project,
                    imageUrl: project.imageUrl || project.mainImage?.url,
                    shortDescription: project.shortDescription || project.excerpt || project.description,
                    category: typeof project.category === "string"
                      ? project.category
                      : project.category?.title,
                  }}
                />
              </motion.div>
            ))}
          </div>
        ) : (
          <p className="border-y border-[#64C0C5]/30 py-16 text-center text-[#DAFFFF]/70">{t("filters.empty")}</p>
        )}
      </div>

      <style jsx>{`
        .projects-results {
          animation: projects-section-in 500ms ease both;
        }

        .projects-filters {
          animation: projects-filters-in 500ms ease 100ms both;
        }

        @keyframes projects-section-in {
          from { opacity: 0; transform: translateY(18px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @keyframes projects-filters-in {
          from { opacity: 0; transform: translateY(12px); }
          to { opacity: 1; transform: translateY(0); }
        }

        @media (prefers-reduced-motion: reduce) {
          .projects-results,
          .projects-filters {
            animation: none;
            transform: none;
            transition: none;
            filter: none;
          }
        }
      `}</style>
    </section>
  );
};

export default SanityProjectsGrid;
