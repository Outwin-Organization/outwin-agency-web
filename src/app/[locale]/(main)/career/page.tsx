import Box from "@/components/common/box";
import TopHero from "@/components/common/top-hero";
import CareerList, { type CareerJob } from "@/features/career/components/CareerList";
import { getActiveJobsQuery, sanityFetch } from "@/lib/sanity";
import { Container, SectionWrapper } from "@/shared/components";
import { getTranslations } from "next-intl/server";

const howToApplyStepIds = [
  "exploreJobListings",
  "reviewJobDescription",
  "prepareApplication",
  "completeApplicationForm",
  "uploadDocuments",
  "submitApplication",
  "applicationReview",
  "interviewProcess",
] as const;

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "CareerPage" });

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
    alternates: {
      canonical: `https://outwin.com/${locale}/career`,
      languages: {
        ar: "https://outwin.com/ar/career",
        en: "https://outwin.com/en/career",
      },
    },
  };
}

export default async function CareerPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const normalizedLocale = locale === "ar" ? "ar" : "en";
  const t = await getTranslations({ locale: normalizedLocale, namespace: "CareerPage" });
  let jobs: CareerJob[] = [];

  try {
    jobs = (await sanityFetch(getActiveJobsQuery, { locale: normalizedLocale }, { revalidate: 300 })) ?? [];
  } catch (error) {
    console.error("Failed to load career jobs:", error);
  }

  return (
    <Container
      dir={normalizedLocale === "ar" ? "rtl" : "ltr"}
      className="career-page relative min-h-screen overflow-hidden text-white"
    >
      <style>{`
        .career-page { animation: career-page-in 200ms ease both; }
        @keyframes career-page-in { from { opacity: 0; } to { opacity: 1; } }
        @keyframes pulseGlow1 {
          0%,100% { opacity: .45; transform: scale(1); }
          50% { opacity: .85; transform: scale(1.12); }
        }
        @keyframes pulseGlow2 {
          0%,100% { opacity: .3; transform: scale(1.08); }
          50% { opacity: .65; transform: scale(.92); }
        }
        @media (prefers-reduced-motion: reduce) { .career-page { animation: none; } }
      `}</style>
      <div className="pointer-events-none fixed left-[-4%] top-[-8%] z-0 h-[650px] w-[650px] rounded-full bg-[radial-gradient(circle,rgba(69,183,186,.09)_0%,transparent_70%)] blur-[60px]" />
      <div className="pointer-events-none fixed bottom-[-8%] right-[-4%] z-0 h-[600px] w-[600px] rounded-full bg-[radial-gradient(circle,rgba(0,103,129,.11)_0%,transparent_70%)] blur-[70px]" />
      <div
        className="pointer-events-none fixed right-[8%] top-[15%] z-0 h-[320px] w-[320px] rounded-full bg-[radial-gradient(circle,rgba(69,183,186,.10)_0%,transparent_65%)] blur-[50px]"
        style={{ animation: "pulseGlow1 5s ease-in-out infinite" }}
      />
      <div
        className="pointer-events-none fixed left-[5%] top-[60%] z-0 h-[280px] w-[280px] rounded-full bg-[radial-gradient(circle,rgba(0,103,129,.12)_0%,transparent_65%)] blur-[50px]"
        style={{ animation: "pulseGlow2 7s ease-in-out infinite" }}
      />

      <section className="relative z-10 w-full">
        <SectionWrapper>
          <div className="mb-12 grid grid-cols-1 items-stretch gap-6 md:mb-16 md:gap-8">
            <TopHero badge={t("hero.badge")} title={t("hero.title")} description={t("hero.description")} />
          </div>

          <div className="mb-16">
            <CareerList
              jobs={jobs}
              locale={normalizedLocale}
              labels={{
                salary: t("labels.salary"),
                experience: t("labels.experience"),
                deadline: t("labels.deadline"),
                responsibilities: t("labels.responsibilities"),
                requirements: t("labels.requirements"),
                skills: t("labels.skills"),
              }}
              applyNow={t("actions.applyNow")}
              emptyMessage={t("empty")}
            />
          </div>

          <section className="mb-12">
            <div className="mb-8">
              <h2 className="text-2xl font-extrabold text-white sm:text-3xl">{t("howToApply.title")}</h2>
              <div className="mt-2 h-1 w-16 rounded-full bg-gradient-to-r from-[#45B7BA] to-transparent" />
            </div>
            <div className="grid grid-cols-1 gap-4 sm:grid-cols-2 sm:gap-6 lg:grid-cols-4">
              {howToApplyStepIds.map((stepId, index) => (
                <Box
                  key={stepId}
                  top={`${t("labels.step")} ${String(index + 1).padStart(2, "0")}`}
                  title={t(`howToApply.steps.${stepId}`)}
                  description={t("howToApply.description")}
                  initial={{ opacity: 0, y: 18 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, margin: "-80px" }}
                  transition={{ duration: 0.5, delay: index * 0.08, ease: [0.22, 1, 0.36, 1] }}
                  whileHover={{ y: -4 }}
                  className="rounded-2xl bg-[#032131]/30 p-5"
                />
              ))}
            </div>
          </section>
        </SectionWrapper>
      </section>
    </Container>
  );
}
