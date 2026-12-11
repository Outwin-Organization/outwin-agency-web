"use client";

import { motion } from "framer-motion";
import { useTranslations, useLocale } from "next-intl";
import { Container, SectionWrapper } from "@/shared/components";
import { FAQSection, CallToAction } from "@/features/home/components";
import { statsData } from "@/features/home/components/Stats/Stats";
import StatsGrid from "@/components/common/stats-grid";
import TopHero from "@/components/common/top-hero";
import { AnimatedValue } from "@/components/ui";
const fadeInUp = {
  hidden: { opacity: 0, y: 16 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.4, ease: "easeOut" },
  },
} as const;

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.08 },
  },
};

const AboutPage = () => {
  const t = useTranslations("AboutPage");
  const tStats = useTranslations("Stats");
  const locale = useLocale();
  const isRtl = locale === "ar";

  // Dynamic values pulled from i18n JSON
  const valuesKeys = ["transparency", "innovation", "responsibility", "results"] as const;
  const values = valuesKeys.map((key) => ({
    id: key,
    label: t(`values.${key}.label`),
    description: t(`values.${key}.description`),
  }));

  const faqsKeys = ["whoWeAre", "whatWeDo", "ourApproach", "whyOutwin", "ourVision", "ourMission", "letsBuild"] as const;
  const aboutFaqs = faqsKeys.map((key) => ({
    id: key,
    question: t(`faqs.${key}.question`),
    answer: t(`faqs.${key}.answer`),
  }));

  const formattedStats = statsData
    .filter((statItem) => statItem.key !== "creativeAssets")
    .map((statItem) => ({
      label: statItem.key,
      value: `${statItem.numericValue}${statItem.suffix}`,
    }));

  return (
    <Container className="relative overflow-hidden">
      <div className="relative z-10">
        <SectionWrapper>
          {/* ================= HERO SECTION (BENTO GRID 1) ================= */}
          <motion.div
            className="mb-16 grid grid-cols-1 gap-6 md:gap-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)] md:mb-20"
            variants={staggerContainer}
            initial="hidden"
            animate="visible"
          >
            <TopHero
              title={t("hero.title")}
              highlight={t("hero.subtitle")}
              description={t("hero.description")}
              variant={fadeInUp}
            />

            <StatsGrid
              stats={formattedStats}
              t={tStats}
              staggerContainer={staggerContainer}
              fadeInUp={fadeInUp}
              AnimatedValueComponent={AnimatedValue}
            />
          </motion.div>

          {/* ================= STORY SECTION ================= */}
          <motion.div
            variants={fadeInUp}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            whileHover={{ y: -4, transition: { duration: 0.3 } }}
            className="relative group bg-[#032131]/30 hover:bg-[#032131]/50 backdrop-blur-xl rounded-3xl border border-[#45B7BA]/25 p-8 sm:p-10 md:p-12 mb-12 transition-colors duration-500 hover:border-[#45B7BA]/50 shadow-[0_15px_40px_rgba(0,0,0,0.6)] overflow-hidden"
          >
            <div className={`absolute top-0 ${isRtl ? "right-0" : "left-0"} w-2 h-full bg-gradient-to-b from-[#45B7BA] to-transparent`} />
            <div className="flex flex-col md:flex-row md:items-center gap-6 md:gap-10">
              <div className="md:w-1/4">
                <h2 className="text-4xl font-extrabold sm:text-4xl text-white">{t("story.title")}</h2>
              </div>
              <div className="md:w-3/4">
                <p className="text-gray-300 text-base sm:text-lg leading-relaxed">
                  {t.rich("story.description", {
                    highlight: (chunks) => (
                      <span className="text-white underline decoration-[#45B7BA]/50 underline-offset-4">
                        {chunks}
                      </span>
                    ),
                  })}
                </p>
              </div>
            </div>
          </motion.div>

          {/* ================= VISION & MISSION ================= */}
          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6 md:gap-8 mb-12"
          >
            {["vision", "mission"].map((type) => (
              <motion.div
                key={type}
                variants={fadeInUp}
                whileHover={{ y: -4, transition: { duration: 0.3 } }}
                className="relative group bg-[#032131]/30 hover:bg-[#032131]/60 backdrop-blur-xl rounded-3xl border border-[#45B7BA]/25 p-8 sm:p-10 transition-colors duration-500 hover:border-[#45B7BA]/50 flex flex-col justify-between overflow-hidden shadow-lg"
              >
                <div className={`absolute -top-12 ${isRtl ? "-left-12" : "-right-12"} w-36 h-36 bg-[#45B7BA]/10 rounded-full blur-2xl group-hover:bg-[#45B7BA]/20 transition-all duration-500`} />
                <div>
                  <h3 className="text-2xl sm:text-3xl font-extrabold text-white mb-4">{t(`${type}.title`)}</h3>
                  <p className="text-gray-300 text-base leading-relaxed">
                    {t(`${type}.description`)}
                  </p>
                </div>
              </motion.div>
            ))}
          </motion.div>

          {/* ================= VALUES SECTION ================= */}
          <motion.div
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true, margin: "-100px" }}
            variants={staggerContainer}
            className="mb-20"
          >
            <motion.div variants={fadeInUp} className="text-center mb-10">
              <h2 className="text-3xl sm:text-4xl text-white mt-1">{t("valuesTitle")}</h2>
            </motion.div>

            <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-4 sm:gap-6">
              {values.map((val) => (
                <motion.div
                  key={val.id}
                  variants={fadeInUp}
                  whileHover={{ y: -6, transition: { duration: 0.25 } }}
                  className="group relative bg-[#032131]/30 hover:bg-[#032131]/70 backdrop-blur-xl rounded-2xl border border-[#45B7BA]/20 hover:border-[#45B7BA]/60 p-6 transition-colors duration-500 shadow-md flex flex-col justify-between overflow-hidden"
                >
                  <div className={`absolute top-0 ${isRtl ? "right-0" : "left-0"} w-full h-[2px] bg-gradient-to-l from-[#45B7BA] to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-500`} />
                  <div>
                    <h3 className="text-xl font-bold text-white mb-2 group-hover:text-[#5AE9FD] transition-colors duration-300">
                      {val.label}
                    </h3>
                    <p className="text-gray-400 text-sm leading-relaxed">
                      {val.description}
                    </p>
                  </div>
                </motion.div>
              ))}
            </div>
          </motion.div>
        </SectionWrapper>

        {/* FAQ Section */}
        <motion.div
          initial={{ opacity: 0 }}
          whileInView={{ opacity: 1 }}
          transition={{ duration: 0.8 }}
          viewport={{ once: true }}
          className="w-full relative border-t border-[#45B7BA]/15 bg-black/40 backdrop-blur-sm"
        >
          <FAQSection
            faqs={aboutFaqs}
            layout="list-only"
            bgColor="bg-transparent"
            borderColor="border-[#45B7BA]/30"
          />
        </motion.div>

        {/* Bottom CTA */}
        <CallToAction
          variant="strip"
          title={t("cta.title")}
          description={t("cta.description")}
          primaryAction={{ label: t("cta.button"), href: "/contact" }}
        />
      </div>
    </Container>
  );
};

export default AboutPage;
