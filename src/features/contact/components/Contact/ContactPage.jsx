"use client";

import { Container, SectionWrapper } from "@/shared/components";
import ContactForm from "./ContactForm";

import { useState, useEffect } from "react";
import { useTranslations } from "next-intl";
import { motion, MotionConfig } from "framer-motion";

import MapPin from "lucide-react/dist/esm/icons/map-pin.js";
import Phone from "lucide-react/dist/esm/icons/phone.js";
import Mail from "lucide-react/dist/esm/icons/mail.js";
import Clock from "lucide-react/dist/esm/icons/clock.js";
import Globe from "lucide-react/dist/esm/icons/globe.js";
import Copy from "lucide-react/dist/esm/icons/copy.js";
import Check from "lucide-react/dist/esm/icons/check.js";
import Navigation from "lucide-react/dist/esm/icons/navigation.js";
import MessageSquare from "lucide-react/dist/esm/icons/message-square.js";
import ArrowRight from "lucide-react/dist/esm/icons/arrow-right.js";
import Zap from "lucide-react/dist/esm/icons/zap.js";

const fadeInUp = {
  hidden: { opacity: 0, y: 30 },
  visible: { opacity: 1, y: 0, transition: { duration: 0.6, ease: [0.22, 1, 0.36, 1] } },
};

const staggerContainer = {
  hidden: { opacity: 0 },
  visible: { opacity: 1, transition: { staggerChildren: 0.12, delayChildren: 0.1 } },
};

/* ─────────────────────────────────────────────
   Reusable spotlight blob component
───────────────────────────────────────────── */
const SpotBlob = ({ style, className = "" }) => (
  <div
    className={`pointer-events-none absolute rounded-full ${className}`}
    style={style}
  />
);

const ContactPage = () => {
  const t = useTranslations("ContactPage");
  const [activeTab, setActiveTab] = useState("emails");
  const [copiedEmail, setCopiedEmail] = useState(null);
  const [mousePos, setMousePos] = useState({ x: 0, y: 0 });

  const contactData = {
    emails: [
      {
        label: t("channels.general.label"),
        email: "hello@outwinads.com",
        icon: <Mail className="w-5 h-5" />,
        description: t("channels.general.description"),
      },
      {
        label: t("channels.business.label"),
        email: "partnership@outwinads.com",
        icon: <Globe className="w-5 h-5" />,
        description: t("channels.business.description"),
      },
      {
        label: t("channels.jobs.label"),
        email: "careers@outwinads.com",
        icon: <Clock className="w-5 h-5" />,
        description: t("channels.jobs.description"),
      },
    ],
    phone: [
      {
        label: t("channels.sales.label"),
        number: "+20 102 975 2463",
        icon: <Phone className="w-5 h-5" />,
        hours: t("channels.sales.hours"),
      },
      {
        label: t("channels.support.label"),
        number: "+20 102 975 2463",
        icon: <Phone className="w-5 h-5" />,
        hours: t("channels.support.hours"),
      },
    ],
    locations: [
      {
        city: t("location.city"),
        address: t("location.address"),
        icon: <MapPin className="w-5 h-5" />,
        coordinates: { lat: 31.4285, lng: 31.8184 },
        workingHours: t("location.hours"),
      },
    ],
  };

  const handleCopyEmail = async (e, email) => {
    e.preventDefault();
    try {
      await navigator.clipboard.writeText(email);
      setCopiedEmail(email);
      setTimeout(() => setCopiedEmail(null), 2000);
    } catch (err) {
      console.error("Failed to copy email:", err);
    }
  };

  const handleSendEmail = (e, email) => {
    e.preventDefault();
    window.location.href = `mailto:${email}`;
  };

  const handleCall = (e, number) => {
    e.preventDefault();
    window.location.href = `tel:${number}`;
  };

  const openGoogleMaps = (e) => {
    if (e) e.preventDefault();
    const location = contactData.locations[0];
    const url = `https://www.google.com/maps?q=${location.coordinates.lat},${location.coordinates.lng}`;
    window.open(url, "_blank", "noopener,noreferrer");
  };

  useEffect(() => {
    const handleMouseMove = (e) => {
      setMousePos({ x: e.clientX, y: e.clientY });
    };
    window.addEventListener("mousemove", handleMouseMove);
    return () => window.removeEventListener("mousemove", handleMouseMove);
  }, []);

  const tabLabels = {
    emails: t("tabs.emails"),
    phone: t("tabs.phone"),
    locations: t("tabs.locations"),
  };

  return (
    <MotionConfig reducedMotion="user">
      <Container>

        {/* 3. Static ambient — top-left teal */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            top: "-10%",
            left: "-5%",
            width: 700,
            height: 700,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(69,183,186,0.14) 0%, transparent 70%)",
            filter: "blur(60px)",
          }}
        />

        {/* 4. Static ambient — bottom-right ocean */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            bottom: "-10%",
            right: "-5%",
            width: 650,
            height: 650,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(0,103,129,0.16) 0%, transparent 70%)",
            filter: "blur(70px)",
          }}
        />

        {/* 5. Mid-page center glow */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            top: "40%",
            left: "50%",
            transform: "translate(-50%, -50%)",
            width: 900,
            height: 400,
            borderRadius: "50%",
            background:
              "radial-gradient(ellipse, rgba(47,143,160,0.10) 0%, transparent 70%)",
            filter: "blur(80px)",
          }}
        />

        {/* 6. Diagonal light ray — top-right */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            top: -200,
            right: -100,
            width: 3,
            height: "110vh",
            background:
              "linear-gradient(180deg, rgba(69,183,186,0.18) 0%, rgba(69,183,186,0.04) 50%, transparent 100%)",
            transform: "rotate(-25deg)",
            transformOrigin: "top right",
            filter: "blur(8px)",
          }}
        />

        {/* 7. Diagonal light ray — bottom-left */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            bottom: -200,
            left: -80,
            width: 2,
            height: "80vh",
            background:
              "linear-gradient(0deg, rgba(69,183,186,0.15) 0%, rgba(69,183,186,0.04) 60%, transparent 100%)",
            transform: "rotate(20deg)",
            transformOrigin: "bottom left",
            filter: "blur(6px)",
          }}
        />

        {/* 8. Animated pulsing orb — top-center */}
        <style>{`
        @keyframes pulseOrb1 {
          0%, 100% { opacity: 0.5; transform: scale(1); }
          50% { opacity: 0.9; transform: scale(1.15); }
        }
        @keyframes pulseOrb2 {
          0%, 100% { opacity: 0.3; transform: scale(1.1); }
          50% { opacity: 0.65; transform: scale(0.9); }
        }
        @keyframes pulseOrb3 {
          0%, 100% { opacity: 0.4; transform: scale(1) translateY(0px); }
          50% { opacity: 0.7; transform: scale(1.08) translateY(-20px); }
        }
        @keyframes floatRay {
          0%, 100% { opacity: 0.12; }
          50% { opacity: 0.25; }
        }
      `}</style>

        <div
          className="pointer-events-none fixed z-0"
          style={{
            top: "8%",
            left: "35%",
            width: 350,
            height: 350,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(69,183,186,0.11) 0%, transparent 65%)",
            filter: "blur(50px)",
            animation: "pulseOrb1 5s ease-in-out infinite",
          }}
        />

        {/* 9. Animated pulsing orb — mid-right */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            top: "55%",
            right: "8%",
            width: 300,
            height: 300,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(0,103,129,0.13) 0%, transparent 65%)",
            filter: "blur(55px)",
            animation: "pulseOrb2 7s ease-in-out infinite",
          }}
        />

        {/* 10. Animated pulsing orb — mid-left */}
        <div
          className="pointer-events-none fixed z-0"
          style={{
            top: "30%",
            left: "5%",
            width: 280,
            height: 280,
            borderRadius: "50%",
            background:
              "radial-gradient(circle, rgba(69,183,186,0.08) 0%, transparent 65%)",
            filter: "blur(45px)",
            animation: "pulseOrb3 9s ease-in-out infinite",
          }}
        />

        {/* ══════════════════════════════════════════
          PAGE CONTENT  (z-10)
      ══════════════════════════════════════════ */}
        <section className="relative w-full z-10">
          <SectionWrapper>
            {/* ── HERO ── */}
            <motion.div
              className="mb-12 md:mb-16"
              variants={fadeInUp}
              initial="hidden"
              animate="visible"
            >
              <div className="relative overflow-hidden rounded-3xl">
                {/* Glass card */}
                <div className="relative bg-gradient-to-br from-[#032131]/90 to-[#02131e]/95 backdrop-blur-xl rounded-3xl border border-[#45B7BA]/45 shadow-[0_32px_80px_rgba(0,0,0,0.7),inset_0_1px_0_rgba(69,183,186,0.22)] p-10 sm:p-14 z-10">
                  {/* Hero spotlight — top-right corner beam */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      top: -80,
                      right: -60,
                      width: 500,
                      height: 500,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(69,183,186,0.18) 0%, transparent 65%)",
                      filter: "blur(60px)",
                    }}
                  />

                  {/* Hero spotlight — bottom-left accent */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      bottom: -60,
                      left: -20,
                      width: 380,
                      height: 380,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(0,103,129,0.18) 0%, transparent 60%)",
                      filter: "blur(70px)",
                    }}
                  />

                  {/* Hero spotlight — center sweep */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      top: "20%",
                      left: "30%",
                      width: 600,
                      height: 200,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(ellipse, rgba(69,183,186,0.10) 0%, transparent 70%)",
                      filter: "blur(40px)",
                    }}
                  />

                  {/* Thin glowing top-edge line */}
                  <div
                    className="absolute top-0 left-[10%] right-[10%] h-px pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(69,183,186,0.5), rgba(69,183,186,0.8), rgba(69,183,186,0.5), transparent)",
                      boxShadow: "0 0 12px rgba(69,183,186,0.5)",
                    }}
                  />

                  <div className="relative z-10 grid grid-cols-1 lg:grid-cols-[1fr_auto] gap-10 items-center">
                    <div className="max-w-3xl">
                      {/* Badge */}
                      <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#45B7BA]/10 border border-[#45B7BA]/30 text-[#45B7BA] text-xs font-semibold tracking-widest uppercase mb-6">
                        <Zap className="w-3 h-3" />
                        {t("hero.badge")}
                      </div>

                      <h1 className="text-4xl sm:text-5xl md:text-6xl lg:text-7xl flex font-extrabold leading-tight mb-6">
                        <span className="block text-white">{t("hero.title")}</span>
                        -
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#45B7BA] via-[#2F8FA0] to-[#006781]">
                          {t("hero.highlight")}
                        </span>
                      </h1>

                      <p className="text-base sm:text-lg text-gray-300 mb-8 max-w-2xl leading-relaxed">
                        {t("hero.description")}
                      </p>

                      <div className="flex flex-wrap gap-3">
                        <button
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            document
                              .getElementById("contact-form")
                              .scrollIntoView({ behavior: "smooth" });
                          }}
                          className="group inline-flex items-center gap-2 px-8 py-3.5 bg-[#4AA8AD] text-[#02090D] font-bold rounded-full hover:bg-[#78C6C8] hover:shadow-[0_0_28px_rgba(74,168,173,0.3)] transition-all duration-300 hover:scale-105 hover:cursor-pointer"
                        >
                          {t("actions.sendMessage")}
                          <ArrowRight className="w-4 h-4 transform group-hover:translate-x-1 transition-transform" />
                        </button>
                        <button
                          type="button"
                          onClick={(e) => handleCall(e, "+20 102 975 2463")}
                          className="inline-flex items-center gap-2 px-8 py-3.5 rounded-full border border-[#45B7BA]/30 text-[#45B7BA] font-semibold hover:bg-[#45B7BA]/10 hover:border-[#45B7BA]/60 transition-all duration-300 hover:cursor-pointer backdrop-blur-sm"
                        >
                          <Phone className="w-4 h-4" />
                          {t("actions.callNow")}
                        </button>
                      </div>
                    </div>

                    {/* Quick info pills */}
                    <div className="hidden lg:flex flex-col gap-3 min-w-[220px]">
                      {[
                        {
                          icon: <Clock className="w-4 h-4" />,
                          text: t("quickInfo.response"),
                        },
                        {
                          icon: <Globe className="w-4 h-4" />,
                          text: t("quickInfo.region"),
                        },
                        {
                          icon: <MessageSquare className="w-4 h-4" />,
                          text: t("quickInfo.consultation"),
                        },
                      ].map((item, i) => (
                        <div
                          key={i}
                          className="flex items-center gap-3 px-4 py-3 rounded-xl bg-white/5 border border-[#45B7BA]/15 backdrop-blur-sm hover:bg-[#45B7BA]/8 hover:border-[#45B7BA]/30 transition-all duration-300"
                          style={{
                            boxShadow: "inset 0 1px 0 rgba(69,183,186,0.08)",
                          }}
                        >
                          <span className="text-[#45B7BA]">{item.icon}</span>
                          <span className="text-sm text-gray-300 font-medium">
                            {item.text}
                          </span>
                        </div>
                      ))}
                    </div>
                  </div>

                </div>
              </div>
            </motion.div>

            {/* ── MAIN GRID ── */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              className="grid grid-cols-1 lg:grid-cols-3 gap-6 md:gap-8 mb-16 md:mb-20"
            >
              {/* ── Left: Contact Channels ── */}
              <motion.div variants={fadeInUp} className="lg:col-span-1">
                <div
                  className="relative bg-gradient-to-br from-[#032131]/90 to-[#02131e]/95 backdrop-blur-xl rounded-3xl border border-[#45B7BA]/35 p-6 sm:p-8 h-full overflow-hidden"
                  style={{
                    boxShadow:
                      "0 24px 70px rgba(0,0,0,0.7), inset 0 1px 0 rgba(69,183,186,0.12)",
                  }}
                >
                  {/* Card spotlight — top-right */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      top: -40,
                      right: -30,
                      width: 220,
                      height: 220,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(69,183,186,0.14) 0%, transparent 65%)",
                      filter: "blur(40px)",
                    }}
                  />
                  {/* Card spotlight — bottom-left */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      bottom: -30,
                      left: -20,
                      width: 180,
                      height: 180,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(0,103,129,0.12) 0%, transparent 65%)",
                      filter: "blur(40px)",
                    }}
                  />
                  {/* Glowing top edge */}
                  <div
                    className="absolute top-0 left-[15%] right-[15%] h-px pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(69,183,186,0.45), transparent)",
                      boxShadow: "0 0 8px rgba(69,183,186,0.4)",
                    }}
                  />

                  <div className="mb-7 relative z-10">
                    <h2 className="text-2xl font-bold mb-4 text-[#DAFFFF]">
                      {t("channels.title")} <span className="text-[#64C0C5]">{t("channels.highlight")}</span>
                    </h2>
                    <div className="inline-flex w-full rounded-full bg-black/40 border border-[#45B7BA]/15 p-1 backdrop-blur-sm">
                      {Object.keys(contactData).map((tab) => (
                        <button
                          key={tab}
                          type="button"
                          onClick={(e) => {
                            e.preventDefault();
                            setActiveTab(tab);
                          }}
                          className={`px-3 py-2 flex-1 rounded-full text-xs font-semibold tracking-wide transition-all duration-300 hover:cursor-pointer ${activeTab === tab
                            ? "bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black shadow-[0_0_18px_rgba(69,183,186,0.45)]"
                            : "text-gray-400 hover:text-white hover:bg-white/5"
                            }`}
                        >
                          {tabLabels[tab]}
                        </button>
                      ))}
                    </div>
                  </div>

                  <div className="space-y-3 relative z-10">
                    {/* EMAILS */}
                    {activeTab === "emails" &&
                      contactData.emails.map((item) => (
                        <div
                          key={item.email}
                          className="group relative bg-[#041c2a]/75 backdrop-blur-sm rounded-2xl border border-[#45B7BA]/15 hover:border-[#45B7BA]/45 transition-all duration-300 overflow-hidden"
                          style={{
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
                          }}
                        >
                          {/* Per-item spotlight on hover */}
                          <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background:
                                "radial-gradient(ellipse at 20% 30%, rgba(69,183,186,0.08) 0%, transparent 65%)",
                            }}
                          />
                          {/* Top inner glow line */}
                          <div
                            className="absolute top-0 left-[10%] right-[10%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background:
                                "linear-gradient(90deg, transparent, rgba(69,183,186,0.5), transparent)",
                            }}
                          />

                          <div className="px-4 pt-4 pb-3">
                            <div className="flex items-center gap-3">
                              <div
                                className="p-2 bg-gradient-to-br from-[#45B7BA]/20 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl flex-shrink-0 text-[#45B7BA]"
                                style={{
                                  boxShadow: "0 0 12px rgba(69,183,186,0.15)",
                                }}
                              >
                                {item.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white truncate">
                                  {item.label}
                                </p>
                                <p className="text-xs text-gray-400 mt-0.5 line-clamp-2">
                                  {item.description}
                                </p>
                              </div>
                            </div>
                          </div>

                          <div className="p-4">
                            <div className="mb-3 px-3 py-2.5 bg-[#020f19]/80 border border-[#45B7BA]/15 rounded-xl text-xs font-mono text-gray-300 truncate">
                              {item.email}
                            </div>
                            <div className="flex gap-2">
                              <button
                                type="button"
                                onClick={(e) => handleCopyEmail(e, item.email)}
                                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 hover:cursor-pointer bg-white/5 border border-[#45B7BA]/20 rounded-xl hover:bg-[#45B7BA]/10 hover:border-[#45B7BA]/40 hover:shadow-[0_0_12px_rgba(69,183,186,0.2)] transition-all duration-300 group/btn"
                              >
                                {copiedEmail === item.email ? (
                                  <>
                                    <Check className="w-3.5 h-3.5 text-green-400" />
                                    <span className="text-xs font-medium text-green-400">
                                      {t("actions.copied")}
                                    </span>
                                  </>
                                ) : (
                                  <>
                                    <Copy className="w-3.5 h-3.5 text-[#45B7BA] group-hover/btn:scale-110 transition-transform" />
                                    <span className="text-xs font-medium text-gray-300 group-hover/btn:text-white">
                                      {t("actions.copy")}
                                    </span>
                                  </>
                                )}
                              </button>
                              <button
                                type="button"
                                onClick={(e) => handleSendEmail(e, item.email)}
                                className="flex-1 flex items-center justify-center gap-2 px-3 py-2.5 hover:cursor-pointer bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-semibold rounded-xl hover:shadow-[0_0_25px_rgba(69,183,186,0.5)] transition-all duration-300 group/btn"
                              >
                                <Mail className="w-3.5 h-3.5 group-hover/btn:scale-110 transition-transform" />
                                <span className="text-xs font-semibold">
                                  {t("actions.send")}
                                </span>
                              </button>
                            </div>
                          </div>
                        </div>
                      ))}

                    {/* PHONE */}
                    {activeTab === "phone" &&
                      contactData.phone.map((item) => (
                        <div
                          key={item.number + item.label}
                          className="group relative bg-[#041c2a]/75 backdrop-blur-sm rounded-2xl border border-[#45B7BA]/15 hover:border-[#45B7BA]/45 transition-all duration-300 overflow-hidden"
                          style={{
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
                          }}
                        >
                          <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background:
                                "radial-gradient(ellipse at 20% 30%, rgba(69,183,186,0.08) 0%, transparent 65%)",
                            }}
                          />
                          <div
                            className="absolute top-0 left-[10%] right-[10%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background:
                                "linear-gradient(90deg, transparent, rgba(69,183,186,0.5), transparent)",
                            }}
                          />

                          <div className="px-4 pt-4 pb-3 border-b border-white/6">
                            <div className="flex items-center justify-between gap-3">
                              <div className="flex items-center gap-3">
                                <div
                                  className="p-2 bg-gradient-to-br from-[#45B7BA]/20 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl flex-shrink-0 text-[#45B7BA]"
                                  style={{
                                    boxShadow: "0 0 12px rgba(69,183,186,0.15)",
                                  }}
                                >
                                  {item.icon}
                                </div>
                                <p className="text-sm font-semibold text-white">
                                  {item.label}
                                </p>
                              </div>
                              <span className="text-xs text-gray-400 bg-[#020f19]/75 border border-[#45B7BA]/15 px-2.5 py-1 rounded-full whitespace-nowrap">
                                {item.hours}
                              </span>
                            </div>
                          </div>

                          <div className="p-4">
                            <button
                              type="button"
                              onClick={(e) => handleCall(e, item.number)}
                              className="w-full flex items-center justify-between hover:cursor-pointer px-4 py-3.5 bg-gradient-to-r from-[#45B7BA]/10 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl hover:from-[#45B7BA]/20 hover:to-[#2F8FA0]/20 hover:border-[#45B7BA]/50 hover:shadow-[0_0_20px_rgba(69,183,186,0.2)] transition-all duration-300 group/btn"
                            >
                              <div className="flex items-center gap-3">
                                <div className="p-1.5 bg-[#45B7BA]/20 rounded-lg">
                                  <Phone className="w-4 h-4 text-[#45B7BA]" />
                                </div>
                                <div className="text-left" dir="ltr">
                                  <span className="font-semibold text-sm text-white block" dir="ltr">
                                    {item.number}
                                  </span>
                                  <span className="text-xs text-gray-400">
                                    {t("actions.tapToCall")}
                                  </span>
                                </div>
                              </div>
                              <div
                                className="p-2 bg-gradient-to-br from-[#45B7BA] to-[#2F8FA0] rounded-full group-hover/btn:scale-110 transition-transform"
                                style={{
                                  boxShadow: "0 0 14px rgba(69,183,186,0.4)",
                                }}
                              >
                                <Phone className="w-3.5 h-3.5 text-black" />
                              </div>
                            </button>
                          </div>
                        </div>
                      ))}

                    {/* LOCATIONS */}
                    {activeTab === "locations" &&
                      contactData.locations.map((item) => (
                        <div
                          key={item.city}
                          className="group relative bg-[#041c2a]/75 backdrop-blur-sm rounded-2xl border border-[#45B7BA]/15 hover:border-[#45B7BA]/45 transition-all duration-300 overflow-hidden"
                          style={{
                            boxShadow: "inset 0 1px 0 rgba(255,255,255,0.03)",
                          }}
                        >
                          <div
                            className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background:
                                "radial-gradient(ellipse at 20% 30%, rgba(69,183,186,0.08) 0%, transparent 65%)",
                            }}
                          />
                          <div
                            className="absolute top-0 left-[10%] right-[10%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                            style={{
                              background:
                                "linear-gradient(90deg, transparent, rgba(69,183,186,0.5), transparent)",
                            }}
                          />

                          <div className="px-4 pt-4 pb-3 border-b border-white/6">
                            <div className="flex items-start gap-3">
                              <div
                                className="p-2 bg-gradient-to-br from-[#45B7BA]/20 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl flex-shrink-0 mt-0.5 text-[#45B7BA]"
                                style={{
                                  boxShadow: "0 0 12px rgba(69,183,186,0.15)",
                                }}
                              >
                                {item.icon}
                              </div>
                              <div className="flex-1 min-w-0">
                                <p className="text-sm font-semibold text-white mb-0.5">
                                  {item.city}
                                </p>
                                <p className="text-xs text-gray-400 mb-2">
                                  {item.address}
                                </p>
                                <span className="text-xs text-gray-500 bg-[#020f19]/75 border border-[#45B7BA]/15 px-2.5 py-1 rounded-full">
                                  {item.workingHours}
                                </span>
                              </div>
                            </div>
                          </div>

                          <div className="p-4">
                            <button
                              type="button"
                              onClick={(e) => openGoogleMaps(e)}
                              className="w-full flex items-center justify-between px-4 py-3.5 hover:cursor-pointer bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0] text-black font-semibold rounded-xl hover:shadow-[0_0_30px_rgba(69,183,186,0.55)] hover:scale-[1.02] transition-all duration-300 group/btn"
                            >
                              <div className="flex items-center gap-3">
                                <Navigation className="w-5 h-5 group-hover/btn:rotate-12 transition-transform" />
                                <div className="text-left">
                                  <span className="font-bold text-sm block">
                                    {t("actions.openMaps")}
                                  </span>
                                  <span className="text-xs text-black/65">
                                    {t("actions.directions")}
                                  </span>
                                </div>
                              </div>
                              <div className="p-1.5 bg-black/15 rounded-full">
                                <ArrowRight className="w-4 h-4" />
                              </div>
                            </button>
                          </div>
                        </div>
                      ))}
                  </div>
                </div>
              </motion.div>

              {/* ── Right: Contact Form ── */}
              <motion.div variants={fadeInUp} className="lg:col-span-2">
                <div
                  id="contact-form"
                  className="relative bg-gradient-to-br from-[#032131]/90 to-[#02131e]/95 backdrop-blur-xl rounded-3xl border border-[#45B7BA]/35 p-6 sm:p-10 h-full overflow-hidden"
                  style={{
                    boxShadow:
                      "0 24px 70px rgba(0,0,0,0.7), inset 0 1px 0 rgba(69,183,186,0.12)",
                  }}
                >
                  {/* Form spotlight — top-right */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      top: -60,
                      right: -40,
                      width: 400,
                      height: 400,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(69,183,186,0.12) 0%, transparent 65%)",
                      filter: "blur(60px)",
                    }}
                  />
                  {/* Form spotlight — bottom-left */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      bottom: -50,
                      left: -30,
                      width: 320,
                      height: 320,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(circle, rgba(0,103,129,0.12) 0%, transparent 60%)",
                      filter: "blur(60px)",
                    }}
                  />
                  {/* Form spotlight — center-mid accent */}
                  <div
                    className="absolute pointer-events-none"
                    style={{
                      top: "40%",
                      left: "30%",
                      width: 500,
                      height: 200,
                      borderRadius: "50%",
                      background:
                        "radial-gradient(ellipse, rgba(47,143,160,0.06) 0%, transparent 70%)",
                      filter: "blur(50px)",
                    }}
                  />
                  {/* Glowing top edge */}
                  <div
                    className="absolute top-0 left-[10%] right-[10%] h-px pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(69,183,186,0.5), rgba(69,183,186,0.8), rgba(69,183,186,0.5), transparent)",
                      boxShadow: "0 0 10px rgba(69,183,186,0.45)",
                    }}
                  />

                  <div className="relative z-10 mb-8">
                    <div className="flex items-center gap-3 mb-3">
                      <div
                        className="w-1 h-8 bg-gradient-to-b from-[#45B7BA] to-[#2F8FA0] rounded-full"
                        style={{ boxShadow: "0 0 14px rgba(69,183,186,0.6)" }}
                      />
                      <h2 className="text-2xl sm:text-3xl font-bold text-[#DAFFFF]">
                        {t("form.title")} {" "}
                        <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#45B7BA] to-[#2F8FA0]">
                          {t("form.highlight")}
                        </span>
                      </h2>
                    </div>
                    <p className="text-[#DAFFFF]/75 text-sm sm:text-base leading-relaxed ml-4 pl-3 border-l border-[#64C0C5]/40">
                      {t("form.description")}
                    </p>
                  </div>

                  <div className="relative z-10">
                    <ContactForm />
                  </div>
                </div>
              </motion.div>
            </motion.div>

            {/* ── BOTTOM INFO STRIP ── */}
            <motion.div
              variants={staggerContainer}
              initial="hidden"
              whileInView="visible"
              viewport={{ once: true, margin: "-80px" }}
              className="mb-16 grid grid-cols-1 sm:grid-cols-3 gap-4"
            >
              {[
                {
                  icon: <Clock className="w-5 h-5" />,
                  title: t("info.workingHours.title"),
                  desc: t("info.workingHours.description"),
                },
                {
                  icon: <MapPin className="w-5 h-5" />,
                  title: t("info.office.title"),
                  desc: t("info.office.description"),
                },
                {
                  icon: <Zap className="w-5 h-5" />,
                  title: t("info.response.title"),
                  desc: t("info.response.description"),
                },
              ].map((item, i) => (
                <motion.div
                  key={i}
                  variants={fadeInUp}
                  className="group relative bg-[#041c2a]/80 backdrop-blur-md rounded-2xl border border-[#45B7BA]/25 p-5 flex items-center gap-4 hover:border-[#C5DDDE] hover:bg-[#0C4454] transition-all duration-300 overflow-hidden"
                  style={{ boxShadow: "inset 0 1px 0 rgba(69,183,186,0.06)" }}
                >
                  {/* Strip card spotlight on hover */}
                  <div
                    className="absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background:
                        "radial-gradient(ellipse at 10% 50%, rgba(69,183,186,0.09) 0%, transparent 65%)",
                    }}
                  />
                  {/* Top edge glow on hover */}
                  <div
                    className="absolute top-0 left-[5%] right-[5%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500 pointer-events-none"
                    style={{
                      background:
                        "linear-gradient(90deg, transparent, rgba(69,183,186,0.45), transparent)",
                    }}
                  />

                  <div
                    className="p-2.5 bg-gradient-to-br from-[#45B7BA]/20 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl text-[#45B7BA] flex-shrink-0"
                    style={{ boxShadow: "0 0 12px rgba(69,183,186,0.18)" }}
                  >
                    {item.icon}
                  </div>
                  <div className="relative z-10">
                    <p className="text-xs text-[#DAFFFF]/70 font-medium uppercase tracking-widest mb-0.5">
                      {item.title}
                    </p>
                    <p className="text-sm font-semibold text-white">
                      {item.desc}
                    </p>
                  </div>
                </motion.div>
              ))}
            </motion.div>
          </SectionWrapper>
        </section>
      </Container>
    </MotionConfig>
  );
};

export default ContactPage;
