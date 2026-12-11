import { sanityFetch, getPortfolioPdfQuery } from "@/lib/sanity";
import { Link } from "@/i18n/navigation";
import { getTranslations } from "next-intl/server";
import { Container, SectionWrapper } from "@/shared/components";
import StatsGrid from "@/components/common/stats-grid";
import TopHero from "@/components/common/top-hero";
import { fadeInUp } from "@/features/projects/components/ProjectsKeyFeatures";

export const revalidate = 60;

const highlights = [
  { label: "projectsDelivered", value: "100+" },
  { label: "satisfiedClients", value: "70+" },
  { label: "industriesCovered", value: "15+" },
];

export async function generateMetadata({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PortfolioPage" });

  return {
    title: t("metadata.title"),
    description: t("metadata.description"),
  };
}

export default async function PortfolioPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const t = await getTranslations({ locale, namespace: "PortfolioPage" });

  const formattedStats = highlights.map((h) => ({
    label: t(`highlights.${h.label}`),
    value: h.value,
    icon: null,
    trend: "",
    trendUp: true,
    accentClass: "",
  }));

  let pdfUrl: string | null = null;
  let error: string | null = null;

  try {
    const data = await sanityFetch(getPortfolioPdfQuery, {}, { revalidate: 60 });
    pdfUrl = data?.pdfUrl ?? null;
  } catch (err) {
    console.error("Error fetching portfolio PDF:", err);
    error = t("errors.loadFailed");
  }

  return (
    <Container className="portfolio-page text-white overflow-hidden">

      {/* Top-left teal blob */}
      <div className="pointer-events-none fixed z-0" style={{ top: "-8%", left: "-4%", width: 650, height: 650, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.09) 0%,transparent 70%)", filter: "blur(60px)" }} />
      {/* Bottom-right ocean blob */}
      <div className="pointer-events-none fixed z-0" style={{ bottom: "-8%", right: "-4%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.11) 0%,transparent 70%)", filter: "blur(70px)" }} />
      {/* Center sweep */}
      <div className="pointer-events-none fixed z-0" style={{ top: "40%", left: "50%", transform: "translate(-50%,-50%)", width: 900, height: 320, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(47,143,160,.05) 0%,transparent 70%)", filter: "blur(80px)" }} />
      {/* Diagonal ray TR */}
      <div className="pointer-events-none fixed z-0" style={{ top: -180, right: -80, width: 3, height: "110vh", background: "linear-gradient(180deg,rgba(69,183,186,.18) 0%,rgba(69,183,186,.04) 50%,transparent 100%)", transform: "rotate(-25deg)", transformOrigin: "top right", filter: "blur(7px)" }} />
      {/* Pulsing orb – top-center */}
      <div className="pointer-events-none fixed z-0" style={{ top: "10%", left: "38%", width: 320, height: 320, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.10) 0%,transparent 65%)", filter: "blur(50px)", animation: "pulseGlow1 5s ease-in-out infinite" }} />
      {/* Pulsing orb – mid-right */}
      <div className="pointer-events-none fixed z-0" style={{ top: "55%", right: "6%", width: 280, height: 280, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.12) 0%,transparent 65%)", filter: "blur(50px)", animation: "pulseGlow2 7s ease-in-out infinite" }} />
      {/* Pulsing orb – mid-left */}
      <div className="pointer-events-none fixed z-0" style={{ top: "35%", left: "4%", width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.08) 0%,transparent 65%)", filter: "blur(45px)", animation: "pulseGlow3 9s ease-in-out infinite" }} />

      <div className="relative z-10">
        <SectionWrapper>

          <div className="mb-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)] md:gap-8">
            <TopHero
              badge={t("hero.badge")}
              title={t("hero.title")}
              highlight={t("hero.highlight")}
              description={t("hero.description")}
              variant={fadeInUp}
            >
              {pdfUrl && (
                <a
                  href={pdfUrl}
                  download="Outwin-Digital-Portfolio.pdf"
                  className="group inline-flex items-center gap-3 px-8 py-4 bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-bold rounded-full hover:shadow-[0_0_40px_rgba(69,183,186,.5)] hover:scale-105 transition-all duration-300"
                >
                  <svg className="w-5 h-5" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M4 16v1a3 3 0 003 3h10a3 3 0 003-3v-1m-4-4l-4 4m0 0l-4-4m4 4V4" />
                  </svg>
                  {t("hero.download")}
                  <svg className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </a>
              )}
            </TopHero>
            <StatsGrid stats={formattedStats} />
          </div>

          {/* ── PDF Viewer / Empty State ── */}
          <div className="relative rounded-3xl overflow-hidden border border-[#45B7BA]/15 bg-[#032131]/50 backdrop-blur-md min-h-[70vh] flex items-center justify-center"
            style={{ boxShadow: "0 24px 70px rgba(0,0,0,.65),inset 0 1px 0 rgba(69,183,186,.1)" }}>

            {/* Viewer card corner spotlights */}
            <div className="absolute pointer-events-none" style={{ top: -40, right: -30, width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.10) 0%,transparent 65%)", filter: "blur(50px)" }} />
            <div className="absolute pointer-events-none" style={{ bottom: -40, left: -30, width: 260, height: 260, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.10) 0%,transparent 65%)", filter: "blur(50px)" }} />
            <div className="absolute top-0 left-[10%] right-[10%] h-px pointer-events-none" style={{ background: "linear-gradient(90deg,transparent,rgba(69,183,186,.45),transparent)", boxShadow: "0 0 8px rgba(69,183,186,.35)" }} />

            {pdfUrl ? (
              <div className="relative z-10 w-full h-[80vh] md:h-[100vh]">
                <iframe
                  src={`${pdfUrl}#toolbar=0&navpanes=0&scrollbar=0`}
                  className="w-full h-full border-none rounded-3xl"
                  title={t("viewer.title")}
                />
                <div className="absolute inset-0 -z-10 flex flex-col items-center justify-center p-8 text-center">
                  <p className="text-xl mb-4 text-gray-300">{t("viewer.loading")}</p>
                  <a href={pdfUrl} className="text-[#45B7BA] underline text-sm">{t("viewer.openDirectly")}</a>
                </div>
              </div>
            ) : (
              <div className="relative z-10 text-center p-12 py-24 flex flex-col items-center">
                <div
                  className="w-20 h-20 rounded-full flex items-center justify-center mx-auto mb-6 bg-[#45B7BA]/10 border border-[#45B7BA]/25"
                  style={{ boxShadow: "0 0 25px rgba(69,183,186,.2)" }}
                >
                  <svg className="w-9 h-9 text-[#45B7BA] animate-pulse" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 12h6m-6 4h6m2 5H7a2 2 0 01-2-2V5a2 2 0 012-2h5.586a1 1 0 01.707.293l5.414 5.414a1 1 0 01.293.707V19a2 2 0 01-2 2z" />
                  </svg>
                </div>
                <h2 className="text-2xl font-bold mb-3 text-white">{t("empty.title")}</h2>
                <p className="text-gray-400 max-w-md mx-auto leading-relaxed">
                  {error || t("empty.description")}
                </p>
                <Link
                  href="/contact"
                  className="mt-8 inline-flex items-center gap-2 px-7 py-3 rounded-full bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-bold hover:shadow-[0_0_30px_rgba(69,183,186,.45)] hover:scale-105 transition-all duration-300"
                >
                  {t("empty.action")}
                  <svg className="w-4 h-4" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                  </svg>
                </Link>
              </div>
            )}
          </div>

        </SectionWrapper>
      </div>

    </Container>
  );
}
