"use client";

import Image from "next/image";
import { useTranslations } from "next-intl";
import { ArrowUpRight } from "lucide-react";
import { Link } from "@/i18n/routing";
import { ThemedCard } from "@/shared/components";

const ProjectCard = ({ project, priority = false }) => {
  const t = useTranslations("ProjectsPage");

  return (
    <Link href={`/projects/${project.slug}`} className="group block h-full">
      <ThemedCard className="group-focus-visible:scale-[1.02] group-focus-visible:border-[#DAFFFF]/70">
        <div className="relative w-full aspect-[4/3] overflow-hidden">
          <Image
            src={project.imageUrl}
            alt={project.title}
            fill
            loading={priority ? "eager" : "lazy"}
            className="object-cover transition-transform duration-300 group-hover:scale-105"
            sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw"
          />
          <div className="absolute inset-x-0 bottom-0 h-1 bg-[#45B7BA]/65" />
          {project.tags?.length > 0 && (
            <div className="absolute start-3 top-3 flex max-w-[calc(100%-1.5rem)] flex-wrap gap-2">
              {project.tags.map((tag) => (
                <span
                  key={tag.id || tag.slug || tag.title}
                  className="rounded-xl border border-[#45B7BA]/35 bg-[#032131]/90 px-3 py-1.5 text-xs font-medium text-[#DAFFFF]/90 backdrop-blur-md"
                >
                  {tag.title}
                </span>
              ))}
            </div>
          )}
        </div>

        <div className="flex flex-grow flex-col p-5">
          <h3 className="mb-2 text-xl font-bold text-[#DAFFFF] transition-colors duration-300 group-hover:text-[#7AD3D4]">
            {project.title}
          </h3>

          <p className="mb-6 flex-grow line-clamp-2 text-sm leading-relaxed text-[#DAFFFF]/75">
            {project.shortDescription || project.description}
          </p>

          <div className="mt-auto flex items-center justify-between border-t border-[#45B7BA]/20 pt-4">
            <span className="text-sm font-semibold text-[#DAFFFF]/90">
              {t("viewCaseStudy")}
            </span>
            <span className="flex size-8 items-center justify-center rounded-full bg-[#45B7BA]/15 text-[#7AD3D4]">
              <ArrowUpRight className="size-5 transition-transform duration-300 group-hover:-translate-y-0.5 group-hover:translate-x-0.5" aria-hidden="true" />
            </span>
          </div>
        </div>
      </ThemedCard>
    </Link>
  );
};

export default ProjectCard;
