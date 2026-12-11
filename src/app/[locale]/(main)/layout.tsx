import type { ReactNode } from "react";
import { Suspense } from "react";
import { Navbar, Footer } from "@/components/layouts";

export default async function MarketingLayout({
  children,
  params,
}: {
  children: ReactNode;
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const fontClass = locale === "ar" ? "font-arabic" : "font-english";

  return (
    <div className={`${fontClass} bg-black text-white sm:pt-30 pt-25`}>
      <Navbar />
      {children}
      <Suspense fallback={<div className="h-64 bg-black" />}>
        <Footer />
      </Suspense>
    </div>
  );
}
//  bg-[#02090D]