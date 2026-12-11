"use client";

import dynamic from "next/dynamic";

const ProjectsShowcase = dynamic(
  () => import("@/features/projects/components/ProjectsShowcase"),
  {
    ssr: false,
    loading: () => <div className="h-64 bg-black" />,
  }
);

export default function Projects({ projects }) {
  return <ProjectsShowcase projects={projects} />;
}
