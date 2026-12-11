import { Footer } from "@/components/layouts";
import { BookingForm } from "@/features/booking/public/components/booking/BookingForm";
import StudioNavbar from "@/features/studio/public/components/StudioNavbar";
import { Suspense } from "react";

export const metadata = {
  title: "احجز جلستك | Outwin Studio",
  description: "اتبع الخطوات البسيطة التالية، وسيتواصل معك فريقنا لتأكيد الحجز خلال 24 ساعة.",
};

export default async function page({ searchParams }) {
  const resolvedSearchParams = await searchParams;
  const preselectedService = resolvedSearchParams?.service || null;

  return (
    <main className="min-h-screen bg-[#010a0f] text-white overflow-hidden relative" dir="rtl" lang="ar">
      <StudioNavbar />

      {/* ── Hero strip ────────────────────────────────────────────── */}
      <section className="relative z-10 border-b border-white/8 py-12 px-6 text-center pt-30">
        <h1 className="text-3xl sm:text-4xl font-bold text-white mb-3">
          احجز جلستك في{" "}
          <span className="text-transparent bg-clip-text bg-gradient-to-l from-[var(--color-accent)] to-[var(--color-accent-dark)]">
            Outwin Studio
          </span>
        </h1>
        <p className="text-white/45 text-sm max-w-md mx-auto leading-relaxed">
          اتبع الخطوات البسيطة التالية، وسيتواصل معك فريقنا لتأكيد الحجز خلال 24 ساعة.
        </p>
      </section>

      {/* ── Multi-step form ───────────────────────────────────────── */}
      <section className="relative z-10 px-4 py-12">
        <BookingForm preselectedService={preselectedService} />
      </section>
      <Suspense fallback={<div className="h-64 bg-black" />}>
        <Footer variant="studio" logoSrc="/assets/main-studio-logo.png" />
      </Suspense>
    </main>
  );
}