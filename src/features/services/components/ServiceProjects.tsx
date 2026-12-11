"use client";

import { useLocale } from "next-intl";
import { useProjectsByService } from "@/features/projects/hooks/useProjects";
import ProjectsCarousel from "./ProjectsCarousel";

interface ServiceProjectsProps {
  serviceSlug: string;
  serviceTitle: string;
}

export default function ServiceProjects({ serviceSlug, serviceTitle }: ServiceProjectsProps) {
  const locale = useLocale();
  const { data: projects = [] } = useProjectsByService(serviceSlug, locale);

  if (projects.length === 0) {
    return null;
  }

  return (
    <section className="py-10">
      <div className="max-w-7xl mx-auto">
        <ProjectsCarousel
          projects={projects}
          categoryTitle={serviceTitle}
        />
      </div>
    </section>
  );
}
