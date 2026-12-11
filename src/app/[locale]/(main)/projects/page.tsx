import { CallToAction } from "@/features/home/components";
import { ProjectsKeyFeatures, SanityProjectsGrid } from "@/features/projects/components";
import { getTranslations } from "next-intl/server";
import { getAllProjects } from "@/features/projects/api/projects";
import { Container } from "@/shared/components";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const isAr = locale === "ar";
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://outwin.com";

  const title = isAr
    ? "مشاريعنا وأعمالنا | قصص نجاح Outwin"
    : "Our Projects | Outwin Digital Success Stories";
  const description = isAr
    ? "استكشف معرض مشاريع Outwin في التسويق الرقمي، الهويات البصرية، تطوير المواقع، والإنتاج المرئي للعلامات التجارية الرائدة."
    : "Explore our portfolio of successful digital marketing campaigns, branding projects, web development, and media production work for leading brands.";

  return {
    title,
    description,
    alternates: {
      canonical: `${siteUrl}/${locale}/projects`,
      languages: {
        ar: `${siteUrl}/ar/projects`,
        en: `${siteUrl}/en/projects`,
      },
    },
    openGraph: {
      title,
      description,
      url: `${siteUrl}/${locale}/projects`,
      type: "website",
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: title,
        },
      ],
    },
  };
}

export default async function ProjectsPage({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "ProjectsPage" });
  let projects = [];
  try {
    projects = await getAllProjects({ locale });
  } catch (error) {
    console.error("Failed to load Sanity projects:", error);
  }

  return (
    <Container>
      <ProjectsKeyFeatures />
      <SanityProjectsGrid projects={projects} />
      <CallToAction
        variant="card"
        title={t("cta.title")}
        description={t("cta.description")}
        primaryAction={{ label: t("cta.action"), href: "/contact" }}
      />
      <style>{`
        .projects-page { animation: projects-page-in 200ms ease both; }
        @keyframes projects-page-in { from { opacity: 0; } to { opacity: 1; } }
        @media (prefers-reduced-motion: reduce) {
          .projects-page { animation: none; }
        }
      `}</style>
    </Container>
  );
}
