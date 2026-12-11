"use client";

import { motion } from "framer-motion";
import type { Variants } from "framer-motion";
import ServiceCardNew from "@/features/services/components/ServiceCardNew";
import ProjectsCarousel from "@/features/services/components/ProjectsCarousel";
import type { ServiceData, ServiceProject } from "@/features/services/types";

const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.2,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: {
      duration: 0.6,
      ease: [0.22, 1, 0.36, 1],
    },
  },
};

interface ServiceWithProjectsProps {
  service: ServiceData;
  projects?: ServiceProject[];
}

const ServiceWithProjects = ({
  service,
  projects = [],
}: ServiceWithProjectsProps) => {
  return (
    <motion.div
      variants={containerVariants}
      initial="hidden"
      whileInView="visible"
      viewport={{ once: true, margin: "-80px" }}
      className="grid grid-cols-1 items-stretch gap-6 mb-12 h-full md:mb-16 md:gap-8 lg:grid-cols-2 lg:gap-10"
    >
      <motion.div variants={itemVariants} className="flex h-full w-full">
        <ServiceCardNew data={service} />
      </motion.div>

      <motion.div variants={itemVariants} className="flex h-full w-full">
        <ProjectsCarousel
          projects={projects}
          categoryTitle={`${service.title}`}
          viewAllLink={`/projects?category=${encodeURIComponent(service.title)}`}
        />
      </motion.div>
    </motion.div>
  );
};

export default ServiceWithProjects;