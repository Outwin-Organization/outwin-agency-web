import { Container, SectionWrapper } from "@/shared/components";
import TopHero from "@/components/common/top-hero";
import StatsGrid from "@/components/common/stats-grid";
import { CallToAction } from "@/features/home/components";
import { ServiceWithProjects } from "@/features/services/components";
import { getTranslations } from "next-intl/server";
import { getAllProjects } from "@/features/projects/api/projects";
import { getServicesListQuery, sanityFetch } from "@/lib/sanity";

export async function generateMetadata({ params }) {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale === "ar" ? "ar" : "en";

  return {
    title: locale === "ar" ? "خدماتنا | التسويق الرقمي، الهوية والتطوير" : "Our Services | Digital Marketing, Branding & Development",
    description: locale === "ar"
      ? "حلول رقمية متكاملة تشمل تحسين محركات البحث، وسائل التواصل الاجتماعي، بناء الهوية، تطوير الويب، وإنتاج الوسائط لتنمية أعمالك."
      : "Comprehensive digital solutions including SEO, Social Media, Branding, Web Development, and Media Production to grow your business.",
    openGraph: {
      title: locale === "ar" ? "خدماتنا | التسويق الرقمي، الهوية والتطوير" : "Our Services | Digital Marketing, Branding & Development",
      description: locale === "ar"
        ? "حلول رقمية متكاملة تشمل تحسين محركات البحث، وسائل التواصل الاجتماعي، بناء الهوية، تطوير الويب، وإنتاج الوسائط لتنمية أعمالك."
        : "Comprehensive digital solutions including SEO, Social Media, Branding, Web Development, and Media Production to grow your business.",
      images: ["/services-og.jpg"],
    },
  };
}

export default async function ServicesPage({ params }) {
  const resolvedParams = await params;
  const locale = resolvedParams?.locale === "ar" ? "ar" : "en";

  const t = await getTranslations({ locale, namespace: "ServicesPageMain" });
  const [sanityServices, projects] = await Promise.all([
    sanityFetch(getServicesListQuery, { locale }, { revalidate: 3600 }),
    getAllProjects({ locale }),
  ]);

  const serviceData = sanityServices.map((service) => ({
    id: service.slug,
    slug: service.slug,
    title: service.title,
    description: service.shortDescription,
    details: service.details || [],
    image: service.heroImage || service.icon,
  }));

  const getServiceProjects = (serviceSlug) => projects
    .filter((project) => project.service?.slug === serviceSlug)
    .map((project) => ({
      id: project._id,
      title: project.title,
      imageUrl: project.imageUrl,
      slug: project.slug,
    }));

  const stats = [
    { label: t("stats.services"), value: "7+" },
    { label: t("stats.industries"), value: "15+" },
    { label: t("stats.projects"), value: "100+" },
    { label: t("stats.satisfaction"), value: "90%" },
  ];

  return (
    <Container className="services-page overflow-hidden">

      {/* ── Global ambient spotlights ── */}{/* Ambient blobs */}
      <div className="pointer-events-none fixed z-0" style={{ top: "-8%", left: "-4%", width: 650, height: 650, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.08) 0%,transparent 70%)", filter: "blur(60px)" }} />
      <div className="pointer-events-none fixed z-0" style={{ bottom: "-8%", right: "-4%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.10) 0%,transparent 70%)", filter: "blur(70px)" }} />
      <div className="pointer-events-none fixed z-0" style={{ top: "42%", left: "50%", transform: "translate(-50%,-50%)", width: 900, height: 300, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(47,143,160,.05) 0%,transparent 70%)", filter: "blur(80px)" }} />
      {/* Diagonal rays */}
      <div className="pointer-events-none fixed z-0" style={{ top: -180, right: -80, width: 3, height: "110vh", background: "linear-gradient(180deg,rgba(69,183,186,.16) 0%,rgba(69,183,186,.04) 50%,transparent 100%)", transform: "rotate(-25deg)", transformOrigin: "top right", filter: "blur(7px)" }} />
      <div className="pointer-events-none fixed z-0" style={{ bottom: -160, left: -60, width: 2, height: "80vh", background: "linear-gradient(0deg,rgba(69,183,186,.12) 0%,rgba(69,183,186,.03) 60%,transparent 100%)", transform: "rotate(20deg)", transformOrigin: "bottom left", filter: "blur(6px)" }} />
      {/* Pulsing orbs */}
      <div className="pointer-events-none fixed z-0" style={{ top: "8%", left: "36%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.09) 0%,transparent 65%)", filter: "blur(50px)", animation: "svcOrb1 5s ease-in-out infinite" }} />
      <div className="pointer-events-none fixed z-0" style={{ top: "55%", right: "6%", width: 270, height: 270, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.11) 0%,transparent 65%)", filter: "blur(50px)", animation: "svcOrb2 7s ease-in-out infinite" }} />
      <div className="pointer-events-none fixed z-0" style={{ top: "32%", left: "4%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.07) 0%,transparent 65%)", filter: "blur(45px)", animation: "svcOrb3 9s ease-in-out infinite" }} />

      {/* ── Content ── */}
      <section className="relative z-10 w-full">
        <SectionWrapper>
          {/* ── HERO GRID ── */}
          <div className="services-hero mb-14 grid grid-cols-1 items-stretch gap-6 md:mb-18 md:gap-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)]">
            <TopHero
              title={t("titlePrefix")}
              highlight={t("titleHighlight")}
              description={t("description")}
            />

            <StatsGrid stats={stats} />
          </div>
          {/* ── SERVICE ROWS ── */}
          <div className="service-list mb-12 space-y-6 md:mb-16 md:space-y-10">
            {serviceData.map((service, index) => (
              <ServiceWithProjects
                key={service.id || index}
                service={service}
                projects={getServiceProjects(service.slug)}
              />
            ))}
          </div>
        </SectionWrapper>
      </section>

      <CallToAction
        title={t("cta.title")}
        description={t("cta.description")}
        primaryAction={{ label: t("cta.button"), href: "/contact" }}
      />
      <style>{`
        .services-page {
          animation: services-page-in 350ms ease both;
        }

        @keyframes services-page-in {
          from { opacity: 0; }
          to { opacity: 1; }
        }

        @media (prefers-reduced-motion: reduce) {
          .services-page { animation: none; }
        }
      `}</style>
    </Container>
  );
}
