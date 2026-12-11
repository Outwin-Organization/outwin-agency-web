"use client";

import SectionWrapper from "@/shared/components/SectionWrapper";
import { AnimatedValue } from "@/components/ui";
import { motion } from "framer-motion";
import { useTranslations } from "next-intl";
import TopHero from "@/components/common/top-hero";
import StatsGrid from "@/components/common/stats-grid";
import Box from "@/components/common/box";

export const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.1, ease: "easeOut" }
  },
} as const;

export const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.06 }
  },
};

export const stats = [
  { label: "creativeOutputs", value: "2K+" },
  { label: "projectsDelivered", value: "100+" },
  { label: "clientRetention", value: "90%" },
  { label: "onTimeDelivery", value: "95%" },
];

const featuresData = [
  { number: "01", title: "strategicPlanning", description: "strategicPlanningDescription" },
  { number: "02", title: "customizedSolutions", description: "customizedSolutionsDescription" },
  { number: "03", title: "userCentricApproach", description: "userCentricApproachDescription" },
  { number: "04", title: "timelyDelivery", description: "timelyDeliveryDescription" },
  { number: "05", title: "qualityAssurance", description: "qualityAssuranceDescription" },
  { number: "06", title: "postLaunchSupport", description: "postLaunchSupportDescription" },
];

export const BgSky = () => (
  <>
    <div className="pointer-events-none absolute left-1/2 top-0 h-[600px] w-[1200px] -translate-x-1/2 bg-[radial-gradient(circle_at_center,rgba(69,183,186,0.15)_0%,transparent_70%)] blur-3xl" />
    <div className="pointer-events-none absolute right-[-10%] top-[35%] h-[600px] w-[600px] bg-[radial-gradient(circle_at_center,rgba(47,143,160,0.12)_0%,transparent_70%)] blur-3xl" />
    <div className="pointer-events-none absolute bottom-[20%] left-[-10%] h-[600px] w-[600px] bg-[radial-gradient(circle_at_center,rgba(69,183,186,0.1)_0%,transparent_70%)] blur-3xl" />
  </>
);

const ProjectsKeyFeatures = () => {
  const t = useTranslations("ProjectsPage");

  return (
    <section className="relative overflow-hidden">
      <SectionWrapper id="key-features-section">
        <div className="mb-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)] md:gap-8">
          <TopHero
            badge={t("features.badge")}
            title={t("features.title")}
            highlight={t("features.titleHighlight")}
            description={t("features.description")}
            variant={fadeInUp}
          />

          <StatsGrid
            stats={stats}
            t={(key) => t(`stats.${key}`)}
            staggerContainer={staggerContainer}
            fadeInUp={fadeInUp}
            AnimatedValueComponent={AnimatedValue}
          />
        </div>

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, amount: 0.15, margin: "-10px" }}
          className="grid gap-4 sm:gap-6 md:grid-cols-2 lg:grid-cols-3"
        >
          {featuresData.map((feature) => (
            <Box
              key={feature.number}
              variants={fadeInUp}
              whileHover={{ y: -6, transition: { duration: 0.2 } }}
              top={feature.number}
              title={t(`items.${feature.title}`)}
              highlight=""
              description={t(`items.${feature.description}`)}
            />
          ))}
        </motion.div>
      </SectionWrapper>
    </section>
  );
};

export default ProjectsKeyFeatures;