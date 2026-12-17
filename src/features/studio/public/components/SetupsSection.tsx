"use client";

import { useSearchParams, useRouter, usePathname } from "next/navigation";
import Image from "next/image";
import { X } from "lucide-react";
import { SETUPS } from "@/features/studio/data";

interface SetupItem {
  code: string;
  name: string;
  icon: React.ComponentType<{ className?: string }>;
  image?: string;
}

export default function SetupsSection() {
  const searchParams = useSearchParams();
  const router = useRouter();
  const pathname = usePathname();

  const currentSetupCode = searchParams.get("setup");
  const selectedSetup = (SETUPS as SetupItem[]).find((item) => item.code === currentSetupCode) || null;

  const handleOpenSetup = (code: string) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("setup", code);
    router.push(`${pathname}?${params.toString()}`, { scroll: false });
  };

  const handleCloseSetup = () => {
    const params = new URLSearchParams(searchParams.toString());
    params.delete("setup");
    const newQuery = params.toString();
    router.push(newQuery ? `${pathname}?${newQuery}` : pathname, { scroll: false });
  };

  return (
    <section id="setups" className="mb-16">
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl font-bold">
          <span className="text-white">الـ </span>
          <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#45B7BA] to-[#2F8FA0]">
            Setups
          </span>
          <span className="text-white"> المتاحة</span>
        </h2>
        <p className="text-gray-400 mt-3 max-w-lg mx-auto text-sm">
          اختر الإعداد المناسب لمحتواك
        </p>
      </div>

      <div className="grid grid-cols-2 sm:grid-cols-3 md:grid-cols-4 lg:grid-cols-5 gap-4">
        {(SETUPS as SetupItem[]).map((setup) => {
          const Icon = setup.icon;
          return (
            <button
              key={setup.code}
              type="button"
              onClick={() => handleOpenSetup(setup.code)}
              className="group relative overflow-hidden rounded-2xl border border-[#45B7BA]/10 bg-white/5 hover:border-[#45B7BA]/40 hover:bg-[#45B7BA]/5 transition-all duration-300 hover:-translate-y-1 cursor-pointer text-start w-full"
              style={{ boxShadow: "0 4px 20px rgba(0,0,0,.3)" }}
            >
              <div className="aspect-square flex items-center justify-center bg-black/20 relative overflow-hidden">
                {setup.image ? (
                  <Image
                    src={setup.image}
                    alt={setup.name}
                    fill
                    sizes="(max-width: 640px) 50vw, (max-width: 1024px) 33vw, 20vw"
                    className="object-cover transition-transform duration-300 group-hover:scale-105"
                    unoptimized
                  />
                ) : (
                  <Icon className="w-8 h-8 text-[#45B7BA]/30 group-hover:text-[#45B7BA]/70 transition-colors duration-300" />
                )}
                <div className="absolute inset-0 bg-gradient-to-t from-black/60 to-transparent" />
                <div className="absolute top-2 right-2 px-2 py-0.5 rounded-full bg-[#45B7BA]/20 border border-[#45B7BA]/30 text-[#45B7BA] text-[10px] font-bold tracking-wider">
                  {setup.code}
                </div>
              </div>
              <div className="p-3 text-center">
                <p className="text-xs font-semibold text-white/80 group-hover:text-[#45B7BA] transition-colors duration-200 leading-tight">
                  {setup.name}
                </p>
              </div>
            </button>
          );
        })}
      </div>
      {selectedSetup && (
        <div className="fixed inset-0 z-[9999] flex items-center justify-center p-4 sm:p-6">
          <button
            type="button"
            className="fixed inset-0 bg-black/85 backdrop-blur-md transition-opacity duration-300 w-full h-full cursor-default border-0"
            onClick={handleCloseSetup}
            aria-label="إغلاق النافذة"
          />

          {/* Modal Container */}
          <div
            role="dialog"
            aria-modal="true"
            aria-label={selectedSetup.name}
            className="relative z-10 w-full max-w-4xl max-h-[85vh] flex flex-col overflow-y-auto rounded-3xl border border-[#45B7BA]/30 bg-[#0b161d] p-6 sm:p-8 shadow-2xl transition-all scale-100 mt-12 sm:mt-0"
          >
            <button
              type="button"
              onClick={handleCloseSetup}
              className="absolute top-4 left-4 z-30 rounded-full bg-white/10 border border-white/20 p-2.5 text-gray-200 hover:bg-[#45B7BA] hover:text-black transition-all backdrop-blur-md shadow-lg cursor-pointer"
              aria-label="إغلاق"
            >
              <X className="w-5 h-5" />
            </button>

            <div className="relative w-full h-[280px] sm:h-[400px] rounded-2xl bg-black/60 border border-white/10 flex items-center justify-center overflow-hidden mb-6 flex-shrink-0">
              {selectedSetup.image ? (
                <Image
                  src={selectedSetup.image}
                  alt={selectedSetup.name}
                  fill
                  className="object-contain"
                  unoptimized
                />
              ) : (
                <div className="flex flex-col items-center justify-center gap-3">
                  <selectedSetup.icon className="w-24 h-24 text-[#45B7BA]/80" />
                  <span className="text-xs text-[#45B7BA]/60 tracking-widest uppercase font-mono">
                    SETUP PREVIEW
                  </span>
                </div>
              )}

              <div className="absolute top-4 right-4 px-3.5 py-1.5 rounded-full bg-[#45B7BA]/20 border border-[#45B7BA]/40 text-[#45B7BA] text-xs font-bold tracking-wider backdrop-blur-md">
                {selectedSetup.code}
              </div>
            </div>

            <div className="text-center pt-1">
              <h3 className="text-2xl sm:text-3xl font-bold text-white mb-2">
                {selectedSetup.name}
              </h3>
              <p className="text-sm sm:text-base text-gray-400 max-w-xl mx-auto">
                إعداد متكامل مخصص لجلسات التصوير وصناعة المحتوى
              </p>
            </div>
          </div>
        </div>
      )}
    </section>
  );
}