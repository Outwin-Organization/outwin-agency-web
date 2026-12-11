"use client";

import Image from "next/image";
import { Link } from "@/i18n/routing";
import { motion, type Variants } from "framer-motion";
import { Check, ArrowLeft, ArrowRight } from "lucide-react";
import { use, useEffect, useState } from "react";
import { usePathname, useRouter, useSearchParams } from "next/navigation";
import { CallToAction } from "@/features/home/components";
import { ServiceFAQ, ServiceProjectRequestDialog, ServiceProjects } from "@/features/services/components";
import { getServiceBySlug } from "@/features/services/actions/getServiceBySlug";
import { useTranslations } from "next-intl";
import TopHero from "@/components/common/top-hero";
import { Container } from "@/shared/components";

// ── Motion Variants ──────────────────────────────────────────────────────────
const fadeInUp: Variants = {
  hidden: { opacity: 0, y: 30 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] }
  },
};

const staggerContainer: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: { staggerChildren: 0.12, delayChildren: 0.1 },
  },
};

const scaleIn: Variants = {
  hidden: { opacity: 0, scale: 0.92 },
  visible: {
    opacity: 1,
    scale: 1,
    transition: { duration: 0.5, ease: "easeOut" }
  },
};

const AmbientBg = () => (
  <div className="pointer-events-none fixed inset-0 z-0 overflow-hidden">
    <motion.div
      animate={{
        scale: [1, 1.15, 1],
        opacity: [0.3, 0.6, 0.3],
      }}
      transition={{ duration: 8, repeat: Infinity, ease: "easeInOut" }}
      className="absolute -top-[10%] -left-[5%] w-[650px] h-[650px] rounded-full blur-[90px]"
      style={{
        background: "radial-gradient(circle, rgba(69,183,186,0.12) 0%, transparent 70%)",
      }}
    />
    <motion.div
      animate={{
        scale: [1, 1.2, 1],
        opacity: [0.2, 0.5, 0.2],
      }}
      transition={{ duration: 10, repeat: Infinity, ease: "easeInOut", delay: 1 }}
      className="absolute -bottom-[10%] -right-[5%] w-[600px] h-[600px] rounded-full blur-[100px]"
      style={{
        background: "radial-gradient(circle, rgba(0,103,129,0.15) 0%, transparent 70%)",
      }}
    />
  </div>
);

const SectionHeading = ({ pre, highlight }: { pre: string; highlight: string }) => (
  <motion.div
    variants={fadeInUp}
    initial="hidden"
    whileInView="visible"
    viewport={{ once: true, margin: "-80px" }}
    className="text-center mb-14"
  >
    <h2 className="text-3xl sm:text-4xl md:text-5xl font-extrabold tracking-tight">
      {pre}
      {" "}
      <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#45B7BA] via-[#2F8FA0] to-[#006781]">
        {highlight}
      </span>
    </h2>
    <div className="mt-3 mx-auto w-16 h-1 rounded-full bg-gradient-to-r from-[#45B7BA] to-transparent" />
  </motion.div>
);

interface ServiceDetailPageProps {
  service: {
    title: string;
    tagline: string;
    overview: string;
    heroImage?: string;
    mainServices: Array<{
      title: string;
      description: string;
      features: string[];
    }>;
    process: Array<{
      step: string | number;
      title: string;
      description: string;
    }>;
    benefits: string[];
    faqs: Array<{ question: string; answer: string }>;
    relatedServices?: Array<{
      slug: string;
      title: string;
      icon?: string;
    }>;
  };
}

export default function ServiceDetailPage({ params }: { params: Promise<{ locale: string; slug: string }> }) {
  const resolvedParams = use(params);
  const locale = resolvedParams.locale === "en" ? "en" : "ar";
  const [service, setService] = useState<ServiceDetailPageProps["service"]>();
  const [hasLoadError, setHasLoadError] = useState(false);

  useEffect(() => {
    let isCurrent = true;
    setService(undefined);
    setHasLoadError(false);

    getServiceBySlug(resolvedParams.slug, locale)
      .then((sanityService) => {
        if (isCurrent) {
          setService(sanityService as ServiceDetailPageProps["service"] | undefined);
        }
      })
      .catch(() => {
        if (isCurrent) {
          setHasLoadError(true);
        }
      });

    return () => {
      isCurrent = false;
    };
  }, [resolvedParams.slug, locale]);

  if (!service) {
    return (
      <main className="flex min-h-screen items-center justify-center bg-[#02090F] px-6 text-center text-gray-300">
        {hasLoadError ? "Service unavailable" : "Loading service..."}
      </main>
    );
  }

  return <ServiceDetailClient service={service} locale={locale} serviceSlug={resolvedParams.slug} />;
}

function ServiceDetailClient({ service, locale, serviceSlug }: ServiceDetailPageProps & { locale: "ar" | "en"; serviceSlug: string }) {
  const t = useTranslations("ServicesPage");
  const pathname = usePathname();
  const router = useRouter();
  const searchParams = useSearchParams();
  const isRequestDialogOpen = searchParams.get("project-request") === "1";
  const isRtl = locale === "ar";
  const titleParts = service.title.trim().split(" ");
  const lastWord = titleParts.pop();
  const mainTitle = titleParts.join(" ");

  const openProjectRequest = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("project-request", "1");
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const closeProjectRequest = () => {
    router.back();
  };

  return (
    <Container dir={isRtl ? "rtl" : "ltr"} className={`relative overflow-x-hidden space-y-20 ${isRtl ? "dir-rtl" : "dir-ltr"} selection:bg-[#45B7BA]/30 selection:text-[#45B7BA]`}>
      <AmbientBg />

      {/* HERO SECTION */}
      <section className="relative z-10">
        <div className="grid grid-cols-1 lg:grid-cols-12 gap-8 lg:gap-12 items-center">

          {/* Left Content Card */}
          <TopHero title={mainTitle} highlight={lastWord} description={service.overview} className="lg:col-span-7" >
            <div className="pt-6">
              <button
                type="button"
                onClick={openProjectRequest}
                className="inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-bold rounded-xl transition-all duration-300 hover:shadow-[0_0_32px_rgba(69,183,186,0.5)] hover:scale-[1.02] active:scale-95"
              >
                <span>{t("startProject")}</span>
                {isRtl ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
              </button>
            </div>
          </TopHero>

          {/* Right Hero Visual Card */}
          <motion.div
            initial={{ opacity: 0, x: isRtl ? -40 : 40 }}
            animate={{ opacity: 1, x: 0 }}
            transition={{ duration: 0.7, ease: [0.22, 1, 0.36, 1], delay: 0.1 }}
            className="lg:col-span-5 h-full relative overflow-hidden rounded-3xl flex items-center justify-center min-h-[360px] lg:min-h-[460px] bg-gradient-to-br from-[#032131] via-[#00445C] to-[#002838] border border-[#45B7BA]/20 shadow-[0_26px_80px_rgba(0,0,0,0.8)]"
          >
            <div className="pointer-events-none absolute inset-0 bg-[radial-gradient(ellipse_at_center,rgba(69,183,186,0.2),transparent_70%)]" />

            <div className="absolute inset-0 z-10">
              <div
                className="absolute inset-0 overflow-hidden bg-black/40 border border-[#45B7BA]/30 shadow-[0_0_50px_rgba(69,183,186,0.2)]"
              >
                {service.heroImage && (
                  <Image
                    src={service.heroImage}
                    alt={service.title}
                    fill
                    sizes="(max-width: 1024px) 100vw, 42vw"
                    className="object-cover drop-shadow-[0_0_25px_rgba(69,183,186,0.6)]"
                    priority
                  />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-[#02090F]/85 via-[#02090F]/15 to-transparent" />
              </div>
              <span className="absolute bottom-8 left-1/2 -translate-x-1/2 px-5 py-2 rounded-full text-xs font-bold tracking-widest uppercase text-[#45B7BA] bg-[#45B7BA]/20 border border-[#45B7BA]/40 backdrop-blur-md whitespace-nowrap">
                {service.title}
              </span>
            </div>
          </motion.div>

        </div>
      </section>

      {/* WHAT WE OFFER SECTION */}
      <section className="py-10">
        <SectionHeading pre={t("whatWeOffer")} highlight={service.title} />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 md:grid-cols-2 gap-6"
        >
          {service.mainServices.map((item, idx) => (
            <motion.div
              key={idx}
              variants={fadeInUp}
              whileHover={{ y: -6 }}
              className="group relative overflow-hidden rounded-2xl p-7 bg-[#032131]/50 backdrop-blur-xl border border-[#45B7BA]/15 transition-all duration-300 hover:border-[#45B7BA]/40 hover:shadow-[0_12px_40px_rgba(69,183,186,0.15)]"
            >
              <div className="flex items-start gap-4 mb-4">
                <div className="flex-shrink-0 w-10 h-10 rounded-xl flex items-center justify-center font-black text-black text-sm bg-gradient-to-br from-[#45B7BA] to-[#2F8FA0] shadow-[0_0_15px_rgba(69,183,186,0.4)]">
                  {String(idx + 1).padStart(2, "0")}
                </div>
                <h3 className="text-xl font-bold text-white group-hover:text-[#45B7BA] transition-colors duration-300 pt-1">
                  {item.title}
                </h3>
              </div>

              <p className="text-gray-300 text-sm leading-relaxed mb-6">
                {item.description}
              </p>

              <ul className="space-y-3">
                {item.features.map((feature, i) => (
                  <li key={i} className="flex items-center gap-3 text-sm text-gray-200">
                    <div className="flex-shrink-0 w-5 h-5 rounded-full flex items-center justify-center text-black bg-gradient-to-br from-[#45B7BA] to-[#2F8FA0]">
                      <Check className="w-3.5 h-3.5 stroke-[3]" />
                    </div>
                    <span>{feature}</span>
                  </li>
                ))}
              </ul>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* WORK PROCESS SECTION */}
      <section>
        <SectionHeading pre={t("process")} highlight={t("work")} />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-4 gap-6"
        >
          {service.process.map((step, idx) => (
            <motion.div key={idx} variants={fadeInUp} className="relative">
              <div className="h-full rounded-2xl p-6 bg-[#00445C]/30 backdrop-blur-xl border border-[#45B7BA]/20 flex flex-col transition-all duration-300 hover:border-[#45B7BA]/50 hover:-translate-y-1">
                <div className="w-12 h-12 rounded-xl flex items-center justify-center font-bold text-xl text-black bg-gradient-to-br from-[#45B7BA] to-[#2F8FA0] shadow-[0_0_20px_rgba(69,183,186,0.35)] mb-5">
                  {step.step}
                </div>
                <h3 className="text-lg font-bold text-white mb-2">{step.title}</h3>
                <p className="text-xs sm:text-sm text-gray-300 leading-relaxed flex-grow">
                  {step.description}
                </p>
              </div>
            </motion.div>
          ))}
        </motion.div>
      </section>

      {/* BENEFITS SECTION */}
      <section>
        <SectionHeading pre={t("highlights")} highlight={t("benefits")} />

        <motion.div
          variants={staggerContainer}
          initial="hidden"
          whileInView="visible"
          viewport={{ once: true, margin: "-50px" }}
          className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-5"
        >
          {service.benefits.map((benefit, idx) => (
            <motion.div
              key={idx}
              variants={scaleIn}
              whileHover={{ scale: 1.02 }}
              className="rounded-2xl p-5 bg-[#032131]/40 backdrop-blur-md border border-[#45B7BA]/15 flex items-center gap-4 transition-all duration-300 hover:border-[#45B7BA]/40"
            >
              <div className="flex-shrink-0 w-8 h-8 rounded-xl flex items-center justify-center text-black bg-gradient-to-br from-[#45B7BA] to-[#2F8FA0] shadow-[0_0_12px_rgba(69,183,186,0.3)]">
                <Check className="w-4 h-4 stroke-[3]" />
              </div>
              <span className="text-sm sm:text-base text-gray-200 font-medium">
                {benefit}
              </span>
            </motion.div>
          ))}
        </motion.div>
      </section>

      <ServiceProjects serviceSlug={serviceSlug} serviceTitle={service.title} />

      {/* FAQS SECTION */}
      <section>
        <SectionHeading pre={t("faq")} highlight={t("commonQuestions")} />
        <ServiceFAQ faqs={service.faqs} />
      </section>

      {/* RELATED SERVICES SECTION */}
      {service.relatedServices && service.relatedServices.length > 0 && (
        <section>
          <SectionHeading pre={t("related")} highlight={t("services")} />

          <motion.div
            variants={staggerContainer}
            initial="hidden"
            whileInView="visible"
            viewport={{ once: true }}
            className="grid grid-cols-1 md:grid-cols-2 gap-6"
          >
            {service.relatedServices.map((related, idx) => (
              <motion.div key={idx} variants={fadeInUp} whileHover={{ y: -4 }}>
                <Link
                  href={`/services/${related.slug}`}
                  className="group rounded-2xl flex items-center justify-between p-6 bg-[#032131]/60 backdrop-blur-xl border border-[#45B7BA]/15 transition-all duration-300 hover:border-[#45B7BA]/40 hover:bg-[#032131]/80"
                >
                  <div className="flex items-center gap-5">
                    <div className="w-16 h-16 rounded-xl flex items-center justify-center p-3 bg-black/40 border border-[#45B7BA]/20 group-hover:border-[#45B7BA]/50 transition-colors">
                      {related.icon && (
                        <Image
                          src={related.icon}
                          alt={related.title}
                          width={48}
                          height={48}
                          className="w-full h-full object-contain"
                        />
                      )}
                    </div>
                    <div>
                      <h3 className="text-xl font-bold text-white group-hover:text-[#45B7BA] transition-colors">
                        {related.title}
                      </h3>
                      <span className="text-xs text-gray-400 mt-1 block">
                        {t("learnMore")}
                      </span>
                    </div>
                  </div>

                  <div className="w-10 h-10 rounded-xl bg-[#45B7BA]/10 border border-[#45B7BA]/20 flex items-center justify-center text-[#45B7BA] group-hover:bg-[#45B7BA] group-hover:text-black transition-all">
                    {isRtl ? <ArrowLeft className="w-5 h-5" /> : <ArrowRight className="w-5 h-5" />}
                  </div>
                </Link>
              </motion.div>
            ))}
          </motion.div>
        </section>
      )}

      {/* CALL TO ACTION */}
      <CallToAction
        title={t("ctaTitle")}
        description={t("ctaDescription", { service: service.title })}
        primaryAction={{ label: t("ctaAction"), href: "/contact" }}
        className="relative z-10 bg-transparent py-20"
      />
      <ServiceProjectRequestDialog
        isOpen={isRequestDialogOpen}
        onOpenChange={(isOpen) => !isOpen && closeProjectRequest()}
        service={service.title}
        locale={locale}
      />
    </Container>
  );
}
