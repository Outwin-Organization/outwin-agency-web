"use client";

import { useState, useEffect, useMemo } from "react";
import Image from "next/image";
import { useLocale, useTranslations } from "next-intl";
import { BarChart3, CircleAlert, CircleCheckBig } from "lucide-react";
import { motion, AnimatePresence, type Variants } from "framer-motion";
import { ProjectVideo } from "@/components/ui";
import { Link } from "@/i18n/routing";
import ServiceProjectRequestDialog from "@/features/services/components/ServiceProjectRequestDialog";
import { CallToAction } from "@/features/home";
import { Container } from "@/shared/components";

// variants للتحكم في أنيميشن القوائم والبطاقات المتتابعة
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.15,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 20 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.5, ease: "easeOut" },
  },
};

interface ProjectTag {
  id?: string;
  slug?: string;
  title?: string;
}

interface CaseStudy {
  challenge?: string | string[];
  solution?: string | string[];
  results?: string | string[];
}

interface ProjectVideoData {
  type?: string;
  url?: string;
  fileUrl?: string;
  posterUrl?: string;
}

interface ProjectService {
  id?: string;
  _id?: string;
  title?: string;
  slug?: string;
}

export interface ProjectDetail {
  _id?: string;
  id?: string;
  title: string;
  slug?: string;
  description?: string;
  excerpt?: string;
  imageUrl?: string;
  category?: string;
  service?: ProjectService;
  tags?: ProjectTag[];
  technologies?: string[];
  client?: string;
  year?: string | number;
  duration?: string;
  liveUrl?: string;
  gallery?: string[];
  video?: ProjectVideoData;
  caseStudy?: CaseStudy;
}

export interface RelatedProject {
  _id?: string;
  id?: string;
  title: string;
  slug: string;
  image?: string;
  imageUrl?: string;
  category?: string;
  excerpt?: string;
}

const normalizeCaseStudyContent = (content: unknown) => {
  if (Array.isArray(content)) {
    return content
      .map((item) => (typeof item === "string" ? item.trim() : ""))
      .filter(Boolean);
  }

  return typeof content === "string" ? content.trim() : "";
};

const ProjectDetailView = ({
  project,
  relatedProjects = [],
}: {
  project: ProjectDetail;
  relatedProjects?: RelatedProject[];
}) => {
  const t = useTranslations("ProjectsPage.detail");
  const locale = useLocale();
  const [activeGalleryIndex, setActiveGalleryIndex] = useState(0);
  const [isRequestDialogOpen, setIsRequestDialogOpen] = useState(false);

  const caseStudy = {
    challenge: normalizeCaseStudyContent(project?.caseStudy?.challenge),
    solution: normalizeCaseStudyContent(project?.caseStudy?.solution),
    results: normalizeCaseStudyContent(project?.caseStudy?.results),
  };

  const caseStudyCards = [
    { key: "challenge", Icon: CircleAlert, content: caseStudy.challenge },
    { key: "solution", Icon: CircleCheckBig, content: caseStudy.solution },
    { key: "keyResults", Icon: BarChart3, content: caseStudy.results },
  ].filter(({ content }) => (Array.isArray(content) ? content.length > 0 : Boolean(content)));

  const gallery = useMemo(() => {
    if (project?.gallery && project.gallery.length > 0) {
      return project.gallery;
    }
    return project?.imageUrl ? [project.imageUrl] : [];
  }, [project?.gallery, project?.imageUrl]);

  const getGalleryGridCols = (count: number) => {
    if (count === 1) return "grid-cols-1";
    if (count === 2) return "grid-cols-2";
    if (count === 3) return "grid-cols-2 sm:grid-cols-3";
    return "grid-cols-2 sm:grid-cols-3 md:grid-cols-4";
  };

  useEffect(() => {
    setActiveGalleryIndex(0);
    window.scrollTo({ top: 0, behavior: "smooth" });
  }, [project?.slug]);

  if (!project) {
    return (
      <div className="min-h-screen bg-black text-white flex items-center justify-center">
        <motion.div
          initial={{ opacity: 0, scale: 0.9 }}
          animate={{ opacity: 1, scale: 1 }}
          transition={{ duration: 0.4 }}
          className="text-center px-4"
        >
          <h1 className="text-2xl sm:text-4xl font-bold mb-4">{t("notFound")}</h1>
          <Link href="/projects" className="text-[#45B7BA] hover:underline">
            {t("backToProjects")}
          </Link>
        </motion.div>
      </div>
    );
  }

  return (
    <>
      {/* Hero Section */}
      <section className="relative -translate-y-30 pt-30 flex flex-col items-center">
        <div className="absolute inset-0 bg-gradient-to-b from-[#45B7BA]/10 via-[#003349]/30 to-transparent pointer-events-none" />

        <div className="max-w-7xl 2xl:px-0 px-4">
          <div className="grid grid-cols-1 lg:grid-cols-2 gap-8 lg:gap-12 items-center">
            {/* Right: Main Image */}
            <motion.div
              initial={{ opacity: 0, x: 40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="relative order-1 lg:order-2"
            >
              {Boolean(project.tags && project.tags.length > 0) && (
                <motion.div
                  initial={{ opacity: 0, y: -10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ delay: 0.2, duration: 0.5 }}
                  className="mb-3 flex flex-wrap gap-2 sm:mb-4"
                >
                  {project.tags?.map((tag) => (
                    <span
                      key={tag.id || tag.slug || tag.title}
                      className="rounded-full border border-[#45B7BA]/35 bg-[#032131]/70 px-3 py-1.5 text-xs font-medium text-[#7AD3D4] backdrop-blur-sm"
                    >
                      {tag.title}
                    </span>
                  ))}
                </motion.div>
              )}
              <motion.div
                whileHover={{ scale: 1.02 }}
                transition={{ duration: 0.3 }}
                className="relative aspect-[4/3] rounded-xl sm:rounded-2xl overflow-hidden border-2 border-[#45B7BA]/30 shadow-2xl shadow-[#45B7BA]/20"
              >
                <Image
                  src={project.imageUrl || "/hands.webp"}
                  alt={project.title}
                  fill
                  className="object-cover"
                  priority
                  sizes="(max-width: 768px) 100vw, 50vw"
                />
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 via-transparent to-transparent" />
              </motion.div>
            </motion.div>

            {/* Left: Title & Info */}
            <motion.div
              initial={{ opacity: 0, x: -40 }}
              animate={{ opacity: 1, x: 0 }}
              transition={{ duration: 0.7, ease: "easeOut" }}
              className="order-2 lg:order-1"
            >
              <h1 className="text-2xl sm:text-4xl md:text-5xl lg:text-6xl font-bold mb-4 sm:mb-6 leading-tight">
                {project.title}
              </h1>

              <p className="text-base sm:text-lg md:text-xl text-gray-300 mb-6 sm:mb-8 leading-relaxed">
                {project.description}
              </p>

              <div className="grid grid-cols-2 gap-3 sm:gap-4 mb-6 sm:mb-8">
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="bg-[#003349] border border-gray-800 rounded-lg p-3 sm:p-4 shadow-lg"
                >
                  <div className="text-xs sm:text-sm text-gray-400 mb-1">{t("client")}</div>
                  <div className="text-base sm:text-lg font-semibold">{project.client || t("client")}</div>
                </motion.div>
                <motion.div
                  whileHover={{ y: -4 }}
                  transition={{ duration: 0.2 }}
                  className="bg-[#003349] border border-gray-800 rounded-lg p-3 sm:p-4 shadow-lg"
                >
                  <div className="text-xs sm:text-sm text-gray-400 mb-1">{t("year")}</div>
                  <div className="text-base sm:text-lg font-semibold">{project.year || "2024"}</div>
                </motion.div>
              </div>

              <div className="flex justify-start mt-8 sm:mt-12 lg:mt-20">
                {project.service?.title ? (
                  <motion.button
                    whileHover={{ scale: 1.05 }}
                    whileTap={{ scale: 0.95 }}
                    type="button"
                    onClick={() => setIsRequestDialogOpen(true)}
                    className="w-full sm:w-auto text-center px-6 sm:px-8 py-3 bg-[#45B7BA] text-black font-semibold rounded-lg hover:bg-[#3da5a8] transition-colors shadow-lg shadow-[#45B7BA]/20"
                  >
                    {t("startSimilarProject")}
                  </motion.button>
                ) : (
                  <motion.div whileHover={{ scale: 1.05 }} whileTap={{ scale: 0.95 }}>
                    <Link
                      href="/contact"
                      className="w-full sm:w-auto inline-block text-center px-6 sm:px-8 py-3 bg-[#45B7BA] text-black font-semibold rounded-lg hover:bg-[#3da5a8] transition-colors shadow-lg shadow-[#45B7BA]/20"
                    >
                      {t("startSimilarProject")}
                    </Link>
                  </motion.div>
                )}
              </div>
            </motion.div>
          </div>
        </div>
      </section>

      <Container className="text-white overflow-hidden">
        {/* Video Section */}
        {project.video && (project.video.url || project.video.fileUrl) && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="py-10 sm:py-16 px-4 sm:px-6"
          >
            <div className="max-w-5xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-6 sm:mb-8">
                {t("projectVideo")}
              </h2>
              <ProjectVideo video={project.video} />
            </div>
          </motion.section>
        )}

        {/* Gallery */}
        {gallery.length > 0 && (
          <motion.section
            initial={{ opacity: 0, y: 40 }}
            whileInView={{ opacity: 1, y: 0 }}
            viewport={{ once: true, margin: "-100px" }}
            transition={{ duration: 0.6 }}
            className="py-10 sm:py-16"
          >
            <div className="max-w-7xl mx-auto">
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold mb-8 sm:mb-12">
                {t("projectGallery")}
              </h2>

              {/* Main Gallery Image with AnimatePresence for smooth switching */}
              <div className="relative aspect-[16/9] rounded-xl sm:rounded-2xl overflow-hidden mb-4 sm:mb-6 border-2 border-[#45B7BA]/30 bg-[#003349]">
                <AnimatePresence mode="wait">
                  <motion.div
                    key={activeGalleryIndex}
                    initial={{ opacity: 0, scale: 0.98 }}
                    animate={{ opacity: 1, scale: 1 }}
                    exit={{ opacity: 0, scale: 1.02 }}
                    transition={{ duration: 0.3 }}
                    className="w-full h-full relative"
                  >
                    <Image
                      src={gallery[activeGalleryIndex]}
                      alt={`${project.title} - Gallery ${activeGalleryIndex + 1}`}
                      fill
                      className="object-contain"
                      sizes="(max-width: 1280px) 100vw, 1280px"
                    />
                  </motion.div>
                </AnimatePresence>
              </div>

              {/* Thumbnails */}
              {gallery.length > 1 && (
                <div className="max-w-5xl mx-auto mt-6 sm:mt-8">
                  <div className={`grid ${getGalleryGridCols(gallery.length)} gap-2 sm:gap-4`}>
                    {gallery.map((img: string, idx: number) => (
                      <motion.button
                        key={idx}
                        whileHover={{ scale: 1.05 }}
                        whileTap={{ scale: 0.95 }}
                        type="button"
                        onClick={() => setActiveGalleryIndex(idx)}
                        className={`relative aspect-video rounded-lg overflow-hidden border-2 transition-all ${activeGalleryIndex === idx
                          ? "border-[#45B7BA] shadow-lg shadow-[#45B7BA]/30"
                          : "border-gray-800 hover:border-[#45B7BA]/50"
                          }`}
                      >
                        <Image
                          src={img}
                          alt={t("thumbnailAlt", { index: idx + 1 })}
                          fill
                          className="object-cover"
                          sizes="(max-width: 768px) 50vw, 25vw"
                        />
                      </motion.button>
                    ))}
                  </div>
                </div>
              )}
            </div>
          </motion.section>
        )}

        {/* Case Study Cards */}
        {caseStudyCards.length > 0 && (
          <section className="py-10 sm:py-16 px-4 sm:px-6">
            <div className="max-w-7xl mx-auto">
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                className="grid grid-cols-1 gap-4 sm:gap-6 lg:grid-cols-3"
              >
                {caseStudyCards.map(({ key, Icon, content }) => (
                  <motion.article
                    key={key}
                    variants={itemVariants}
                    whileHover={{ y: -6, transition: { duration: 0.2 } }}
                    className="rounded-xl border border-[#45B7BA]/20 bg-[#003349]/50 p-5 sm:rounded-2xl sm:p-8 backdrop-blur-sm shadow-xl"
                  >
                    <h2 className="mb-3 flex items-center gap-3 text-xl font-bold text-[#45B7BA] sm:mb-4 sm:text-2xl">
                      <span className="flex h-8 w-8 shrink-0 items-center justify-center rounded-full bg-[#45B7BA]/20 sm:h-10 sm:w-10">
                        <Icon className="h-4 w-4 sm:h-5 sm:w-5" aria-hidden="true" />
                      </span>
                      {t(key)}
                    </h2>
                    {Array.isArray(content) ? (
                      <ul className="space-y-3 text-base leading-relaxed text-gray-300 sm:text-lg">
                        {content.map((result, index) => (
                          <li key={`${key}-${index}`} className="flex gap-3">
                            <span className="mt-2 h-2 w-2 shrink-0 rounded-full bg-[#45B7BA]" />
                            {result}
                          </li>
                        ))}
                      </ul>
                    ) : (
                      <p className="text-base leading-relaxed text-gray-300 sm:text-lg">{content}</p>
                    )}
                  </motion.article>
                ))}
              </motion.div>
            </div>
          </section>
        )}

        {/* Related Projects */}
        <section className="py-10 sm:py-16">
          <div>
            <motion.div
              initial={{ opacity: 0, y: 20 }}
              whileInView={{ opacity: 1, y: 0 }}
              viewport={{ once: true }}
              transition={{ duration: 0.5 }}
              className="flex flex-col sm:flex-row sm:items-center justify-between gap-4 mb-8 sm:mb-12"
            >
              <h2 className="text-2xl sm:text-3xl md:text-4xl font-bold">
                {t("relatedProjects")}
              </h2>
              <Link
                href="/projects"
                className="text-[#45B7BA] font-semibold hover:underline flex items-center gap-2 group"
              >
                {t("viewAllProjects")}
                <motion.span
                  animate={{ x: [0, 4, 0] }}
                  transition={{ repeat: Infinity, duration: 1.5 }}
                >
                  →
                </motion.span>
              </Link>
            </motion.div>

            {relatedProjects && relatedProjects.length > 0 ? (
              <motion.div
                variants={containerVariants}
                initial="hidden"
                whileInView="visible"
                viewport={{ once: true, margin: "-100px" }}
                className="grid grid-cols-1 sm:grid-cols-2 md:grid-cols-3 gap-4 sm:gap-6"
              >
                {relatedProjects.map((relatedProject, idx) => (
                  <motion.div key={idx} variants={itemVariants}>
                    <Link
                      href={`/projects/${relatedProject.slug}`}
                      className="group block bg-[#003349] rounded-xl overflow-hidden border border-gray-800 hover:border-[#45B7BA]/50 transition-all shadow-lg"
                    >
                      <div className="relative aspect-video overflow-hidden">
                        <Image
                          src={relatedProject.image || "/hands.webp"}
                          alt={relatedProject.title}
                          fill
                          className="object-cover transition-transform duration-500 group-hover:scale-105"
                          sizes="(max-width: 640px) 100vw, (max-width: 768px) 50vw, 33vw"
                        />
                      </div>
                      <div className="p-4 sm:p-6">
                        <div className="text-xs text-[#45B7BA] font-semibold mb-2">
                          {relatedProject.category || t("project")}
                        </div>
                        <h3 className="text-base sm:text-lg font-bold group-hover:text-[#45B7BA] transition-colors">
                          {relatedProject.title}
                        </h3>
                      </div>
                    </Link>
                  </motion.div>
                ))}
              </motion.div>
            ) : (
              <motion.div
                initial={{ opacity: 0 }}
                whileInView={{ opacity: 1 }}
                viewport={{ once: true }}
                className="text-center text-gray-400 py-8 sm:py-12"
              >
                <p className="mb-4">{t("exploreMore")}</p>
                <Link
                  href="/projects"
                  className="inline-flex items-center gap-2 px-6 py-3 bg-[#003349] border border-[#45B7BA]/30 rounded-lg hover:bg-[#45B7BA]/10 transition-colors"
                >
                  {t("viewAllProjects")}
                </Link>
              </motion.div>
            )}
          </div>
        </section>

        {/* CTA */}
        <motion.div
          initial={{ opacity: 0, y: 30 }}
          whileInView={{ opacity: 1, y: 0 }}
          viewport={{ once: true }}
          transition={{ duration: 0.6 }}
        >
          <CallToAction title={t("ctaTitle")} description={t("ctaDescription")} primaryAction={{ label: t("letsTalk"), href: "/contact" }} />
        </motion.div>

        {project.service?.title && (
          <ServiceProjectRequestDialog
            isOpen={isRequestDialogOpen}
            onOpenChange={setIsRequestDialogOpen}
            service={project.service.title}
            locale={locale === "en" ? "en" : "ar"}
          />
        )}
      </Container>
    </>
  );
};

export default ProjectDetailView;