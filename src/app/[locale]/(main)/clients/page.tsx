"use client";

import { useState, useEffect } from "react";
import Image from "next/image";
import { Link } from "@/i18n/routing";
import { motion, type Variants } from "framer-motion";
import { Container, SectionWrapper } from "@/shared/components";
import TopHero from "@/components/common/top-hero";
import StatsGrid from "@/components/common/stats-grid";
import { useLocale, useTranslations } from "next-intl";
import { CallToAction } from "@/features/home";

interface ClientCategory {
  _id?: string;
  title?: string;
}

interface Client {
  _id: string;
  id?: string;
  name: string;
  logo?: string;
  categories?: ClientCategory[];
}

/* ─────────────────────── Motion Variants ─────────────────────── */
const containerVariants: Variants = {
  hidden: { opacity: 0 },
  visible: {
    opacity: 1,
    transition: {
      staggerChildren: 0.18,
      delayChildren: 0.1,
    },
  },
};

const itemVariants: Variants = {
  hidden: { opacity: 0, y: 25 },
  visible: {
    opacity: 1,
    y: 0,
    transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] },
  },
};

/* ─────────────────────── Component ─────────────────────── */
const ClientsPage = () => {
  const t = useTranslations("ClientsPage");
  const locale = useLocale();
  const [allClientsData, setAllClientsData] = useState<Client[]>([]);
  const [activeCategory, setActiveCategory] = useState("All");
  const [visibleCount, setVisibleCount] = useState(20);

  useEffect(() => {
    let isMounted = true;

    fetch(`/api/clients?locale=${locale}`)
      .then((response) => {
        if (!response.ok) throw new Error("Unable to load clients");
        return response.json();
      })
      .then((clients) => {
        if (isMounted) setAllClientsData(Array.isArray(clients) ? clients : []);
      })
      .catch(() => {
        if (isMounted) setAllClientsData([]);
      });

    return () => {
      isMounted = false;
    };
  }, [locale]);

  const stats = [
    { label: "trustedClients", value: allClientsData.length > 0 ? `${allClientsData.length}+` : "90+" },
    { label: "projectsDelivered", value: "100+" },
    { label: "industriesServed", value: "15+" },
    { label: "clientSatisfaction", value: "98%" },
  ];

  const handleCategoryChange = (category: string) => {
    setActiveCategory(category);
    setVisibleCount(20);
  };

  const filteredClients = allClientsData.filter(
    (client) => activeCategory === "All" || client.categories?.some((cat) => cat.title === activeCategory)
  );

  const clientCategories = [
    "All",
    ...new Set(allClientsData.flatMap((client) => client.categories?.map((cat) => cat.title).filter(Boolean) ?? [])),
  ];

  const visibleClients = filteredClients.slice(0, visibleCount);
  const hasMore = visibleCount < filteredClients.length;


  return (
    <Container gapY="30">
      {/* ═══ GLOBAL SPOTLIGHT LAYER ═══ */}
      <style>{`
        @keyframes clientOrb1{0%,100%{opacity:.45;transform:scale(1)}50%{opacity:.85;transform:scale(1.12)}}
        @keyframes clientOrb2{0%,100%{opacity:.3;transform:scale(1.08)}50%{opacity:.6;transform:scale(.92)}}
        @keyframes clientOrb3{0%,100%{opacity:.35;transform:scale(1) translateY(0)}50%{opacity:.65;transform:scale(1.07) translateY(-14px)}}
        @media(prefers-reduced-motion:reduce){*{animation:none!important;transition:none!important}}
      `}</style>

      {/* Ambient blobs */}
      <div className="pointer-events-none fixed z-0" style={{ top: "-8%", left: "-4%", width: 650, height: 650, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.09) 0%,transparent 70%)", filter: "blur(60px)" }} />
      <div className="pointer-events-none fixed z-0" style={{ bottom: "-8%", right: "-4%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.11) 0%,transparent 70%)", filter: "blur(70px)" }} />
      <div className="pointer-events-none fixed z-0" style={{ top: "42%", left: "50%", transform: "translate(-50%,-50%)", width: 900, height: 300, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(47,143,160,.05) 0%,transparent 70%)", filter: "blur(80px)" }} />

      {/* Diagonal rays */}
      <div className="pointer-events-none fixed z-0" style={{ top: -180, right: -80, width: 3, height: "110vh", background: "linear-gradient(180deg,rgba(69,183,186,.16) 0%,rgba(69,183,186,.04) 50%,transparent 100%)", transform: "rotate(-25deg)", transformOrigin: "top right", filter: "blur(7px)" }} />
      <div className="pointer-events-none fixed z-0" style={{ bottom: -160, left: -60, width: 2, height: "80vh", background: "linear-gradient(0deg,rgba(69,183,186,.13) 0%,rgba(69,183,186,.04) 60%,transparent 100%)", transform: "rotate(20deg)", transformOrigin: "bottom left", filter: "blur(6px)" }} />

      {/* Pulsing orbs */}
      <div className="pointer-events-none fixed z-0" style={{ top: "9%", left: "36%", width: 300, height: 300, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.10) 0%,transparent 65%)", filter: "blur(50px)", animation: "clientOrb1 5s ease-in-out infinite" }} />
      <div className="pointer-events-none fixed z-0" style={{ top: "55%", right: "7%", width: 270, height: 270, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.12) 0%,transparent 65%)", filter: "blur(50px)", animation: "clientOrb2 7s ease-in-out infinite" }} />
      <div className="pointer-events-none fixed z-0" style={{ top: "32%", left: "4%", width: 250, height: 250, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.08) 0%,transparent 65%)", filter: "blur(45px)", animation: "clientOrb3 9s ease-in-out infinite" }} />

      {/* ═══ PAGE CONTENT WITH STAGGERED MOTION ═══ */}
      <section className="relative z-10 w-full">
        <SectionWrapper>
          <motion.div
            variants={containerVariants}
            initial="hidden"
            animate="visible"
            className="w-full space-y-20"
          >
            {/* ── HERO GRID ── */}
            <div className="mb-12 grid grid-cols-1 items-stretch gap-6 md:mb-16 md:gap-8 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)]">
              <motion.div variants={itemVariants} className="h-full">
                <TopHero
                  badge={t("hero.badge")}
                  title={t("hero.title")}
                  highlight={t("hero.highlight")}
                  description={t("hero.description")}
                >
                  <Link
                    href="/contact"
                    className="inline-flex items-center gap-2 rounded-full bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] px-7 py-3 font-bold text-black transition-all duration-300 hover:scale-105 hover:shadow-[0_0_30px_rgba(69,183,186,.45)]"
                  >
                    {t("hero.action")}
                    <svg className="h-4 w-4 rtl:rotate-180" fill="none" stroke="currentColor" viewBox="0 0 24 24">
                      <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M9 5l7 7-7 7" />
                    </svg>
                  </Link>
                </TopHero>
              </motion.div>

              <motion.div variants={itemVariants} className="h-full">
                <StatsGrid stats={stats} t={(key) => t(`stats.${key}`)} />
              </motion.div>
            </div>

            {/* ── FILTER BAR ── */}
            <motion.div
              variants={itemVariants}
              className="relative mb-5 overflow-hidden"
            >
              <div className="relative z-10 flex flex-wrap justify-center gap-2 sm:gap-3">
                {clientCategories.map((cat) => (
                  <button
                    key={cat}
                    type="button"
                    onClick={() => handleCategoryChange(cat)}
                    className={`px-4 sm:px-5 py-2 rounded-full text-xs sm:text-sm font-semibold transition-all duration-300 hover:cursor-pointer ${activeCategory === cat
                      ? "bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black shadow-[0_0_18px_rgba(69,183,186,.4)]"
                      : "bg-black/40 border border-[#45B7BA]/15 text-gray-300 hover:border-[#45B7BA]/35 hover:text-white hover:bg-[#45B7BA]/10"
                      }`}
                  >
                    {cat === "All" ? t("categories.All") : cat}
                  </button>
                ))}
              </div>

            </motion.div>


            <p className="relative z-10 mt-3 text-xs text-gray-500 text-center sm:text-start mb-3">
              {t("results.showing")} <span className="text-[#45B7BA] font-semibold">{visibleClients.length}</span> {t("results.of")}{" "}
              <span className="text-white font-semibold">{filteredClients.length}</span>{" "}
              {t(filteredClients.length === 1 ? "results.client" : "results.clients")}
            </p>

            <div>
              {/* ── CLIENTS GRID ── */}
              <motion.div variants={itemVariants} className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4 mb-10">
                {visibleClients.map((client, idx) => (
                  <div
                    key={client._id || client.id || idx}
                    className="relative aspect-[4/2] rounded-2xl border border-white/8 bg-[#032131]/50 backdrop-blur-sm overflow-hidden transition-transform duration-300 hover:scale-105"
                    style={{ boxShadow: "inset 0 1px 0 rgba(255,255,255,.03)" }}
                  >
                    <div className="relative z-10 w-full h-full flex items-center justify-center p-4">
                      {client.logo ? (
                        <Image
                          src={client.logo}
                          alt={client.name || "Client"}
                          className="w-full h-full object-contain grayscale contrast-200 brightness-90"
                          loading="lazy"
                          width={150}
                          height={80}
                          unoptimized
                        />
                      ) : (
                        <span className="text-xs sm:text-sm font-bold text-center text-gray-300 tracking-wide px-2 line-clamp-2">
                          {client.name}
                        </span>
                      )}
                    </div>
                  </div>
                ))}
              </motion.div>

              {/* Load More Button */}
              {hasMore && (
                <motion.div variants={itemVariants} className="flex justify-center mb-16">
                  <button
                    type="button"
                    onClick={() => setVisibleCount((p) => p + 20)}
                    className="px-8 py-3.5 rounded-full bg-[#032131]/70 backdrop-blur-sm border border-[#45B7BA]/25 text-[#45B7BA] font-semibold hover:bg-[#45B7BA] hover:text-black hover:shadow-[0_0_30px_rgba(69,183,186,.4)] hover:cursor-pointer transition-all duration-300"
                  >
                    {t("loadMore")}
                  </button>
                </motion.div>
              )}
            </div>

            {/* CTA Section */}
            <motion.div variants={itemVariants}>
              <CallToAction
                title={t("cta.title") + " " + t("cta.highlight")}
                description={t("cta.description")}
                primaryAction={{ label: t("cta.action"), href: "/contact" }}
              />
            </motion.div>
          </motion.div>
        </SectionWrapper>
      </section>
    </Container>
  );
};

export default ClientsPage;