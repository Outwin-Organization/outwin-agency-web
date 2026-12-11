"use client";

import { useState, useEffect, useRef, Suspense } from "react";

import HeroSection from "@/features/studio/public/components/HeroSection";
import OverviewSection from "@/features/studio/public/components/OverviewSection";
import ServicesSection from "@/features/studio/public/components/ServicesSection";
import SpacesSection from "@/features/studio/public/components/SpacesSection";
import SetupsSection from "@/features/studio/public/components/SetupsSection";
import WhySection from "@/features/studio/public/components/WhySection";
import FaqSection from "@/features/studio/public/components/FaqSection";
import ContactSection from "@/features/studio/public/components/ContactSection";
import { Footer } from "@/components/layouts";
import StudioNavbar from "@/features/studio/public/components/StudioNavbar";
import { CTA } from "@/features/home";
import { Container } from "@/shared/components";

export default function StudioPage() {
  const [mousePos, setMousePos] = useState<{ x: number; y: number }>({ x: 0, y: 0 });
  const servicesRef = useRef<HTMLElement | null>(null);

  useEffect(() => {
    const onMove = (e: MouseEvent) => setMousePos({ x: e.clientX, y: e.clientY });
    window.addEventListener("mousemove", onMove);
    return () => window.removeEventListener("mousemove", onMove);
  }, []);

  const scrollToServices = (e: React.MouseEvent) => {
    e.preventDefault();
    servicesRef.current?.scrollIntoView({ behavior: "smooth" });
  };

  return (
    <main className="min-h-screen bg-black text-white overflow-hidden" dir="rtl" lang="ar">
      <StudioNavbar />

      {/* ─── Keyframe animations ─── */}
      <style>{`
        @keyframes stOrb1  { 0%,100%{opacity:.4;transform:scale(1)}     50%{opacity:.8;transform:scale(1.12)} }
        @keyframes stOrb2  { 0%,100%{opacity:.25;transform:scale(1.08)} 50%{opacity:.55;transform:scale(.92)} }
        @keyframes fadeUp  { from{opacity:0;transform:translateY(20px)}  to{opacity:1;transform:translateY(0)} }
        @keyframes badgePulse { 0%,100%{box-shadow:0 0 0 0 rgba(69,183,186,.3)} 50%{box-shadow:0 0 0 6px rgba(69,183,186,0)} }
        @media(prefers-reduced-motion:reduce){*{animation:none!important}}
      `}</style>

      {/* ─── Cursor spotlight ─── */}
      <div
        className="pointer-events-none fixed inset-0 z-0 transition-all duration-75"
        style={{ background: `radial-gradient(650px circle at ${mousePos.x}px ${mousePos.y}px,rgba(69,183,186,.09),transparent 65%)` }}
      />

      {/* ─── Ambient blobs ─── */}
      <div className="pointer-events-none fixed z-0"
        style={{ top: "-8%", left: "-4%", width: 650, height: 650, borderRadius: "50%", background: "radial-gradient(circle,rgba(69,183,186,.09) 0%,transparent 70%)", filter: "blur(60px)", animation: "stOrb1 5s ease-in-out infinite" }} />
      <div className="pointer-events-none fixed z-0"
        style={{ bottom: "-8%", right: "-4%", width: 600, height: 600, borderRadius: "50%", background: "radial-gradient(circle,rgba(0,103,129,.11) 0%,transparent 70%)", filter: "blur(70px)", animation: "stOrb2 7s ease-in-out infinite" }} />
      <div className="pointer-events-none fixed z-0"
        style={{ top: "40%", left: "50%", transform: "translate(-50%,-50%)", width: 900, height: 300, borderRadius: "50%", background: "radial-gradient(ellipse,rgba(47,143,160,.05) 0%,transparent 70%)", filter: "blur(80px)" }} />

      {/* ─── Page sections ─── */}
      <Container className="pt-30">
        <HeroSection onScrollToServices={scrollToServices} />
        <OverviewSection />
        <ServicesSection ref={servicesRef} />
        <SpacesSection />
        <SetupsSection />
        <WhySection />
        <FaqSection />
        <ContactSection />
        <CTA link="studio" title="جاهز تبدأ التصوير؟" description="احجز جلستك الآن وابدأ في إنتاج محتوى يستحق المشاهدة. فريقنا جاهز لدعمك من التجهيز حتى التسليم النهائي." primaryAction={{ label: "احجز جلستك الآن", href: "/studio/booking" }} />
      </Container>
      <Suspense fallback={<div className="h-64 bg-black" />}>
        <Footer variant="studio" logoSrc="/assets/main-studio-logo.png" />
      </Suspense>
    </main>
  );
}