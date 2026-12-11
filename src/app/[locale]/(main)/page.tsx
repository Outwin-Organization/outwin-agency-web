import { getTranslations } from "next-intl/server";
import Hero from "@/features/home/components/Hero/Hero";
import Stats from "@/features/home/components/Stats/Stats";
import Services from "@/features/home/components/Services/Services";
import Projects from "@/features/home/components/Projects/Projects";
import Clients from "@/features/home/components/Clients/Clients";
import Reasons from "@/features/home/components/Reasons/Reasons";
import FAQ from "@/features/home/components/FAQ/FAQ";
import CTA from "@/components/common/CTA";
import { ErrorBoundary } from "@/components/ui";
import { Suspense } from "react";
import { sanityFetch, getServicesListQuery, getAllClientsQuery } from "@/lib/sanity";
import { getAllProjects } from "@/features/projects/api/projects";

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "HomeMetadata" });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://outwin.com";

  return {
    title: t("title"),
    description: t("description"),
    alternates: {
      canonical: `${siteUrl}/${locale}`,
      languages: {
        ar: `${siteUrl}/ar`,
        en: `${siteUrl}/en`,
      },
    },
    openGraph: {
      title: t("title"),
      description: t("description"),
      url: `${siteUrl}/${locale}`,
      type: "website",
      images: [
        {
          url: "/og-image.jpg",
          width: 1200,
          height: 630,
          alt: t("title"),
        },
      ],
    },
  };
}

const LoadingHero = () => (
  <div className="w-full min-h-[400px] bg-[#0b253b] animate-pulse rounded-2xl mt-32 mb-12" />
);

export default async function Home({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const [sanityServices, sanityProjects, sanityClients] = await Promise.all([
    sanityFetch(getServicesListQuery, { locale }, { revalidate: 60 }),
    getAllProjects({ locale }),
    sanityFetch(getAllClientsQuery, { locale }, { revalidate: 60 }),
  ]);

  return (
    <main className="min-h-screen sm:-translate-y-30 -translate-y-25 w-full flex flex-col justify-center">
      <ErrorBoundary>
        <Suspense fallback={<LoadingHero />}>
          <Hero />
        </Suspense>
      </ErrorBoundary>
      <Stats />
      <Services sanityServices={sanityServices} />

      <ErrorBoundary>
        <Projects projects={sanityProjects} />
      </ErrorBoundary>
      <Clients clients={sanityClients} />
      <Reasons />
      <FAQ layout="split" />
      <div className="px-4 py-0 w-full flex justify-center">
        <CTA className="max-w-7xl " />
      </div>
    </main>
  );
}
