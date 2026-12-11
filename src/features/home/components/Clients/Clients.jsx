"use client";

import { useTranslations, useLocale } from "next-intl";
import SectionWrapper from "@/shared/components/SectionWrapper";
import SectionHeader from "@/shared/components/SectionHeader";
import Image from "next/image";

const Clients = ({ clients = [] }) => {
  const t = useTranslations("Clients");
  const locale = useLocale();
  const isRtl = locale === "ar";
  const clientLogos = clients
    .filter((client) => client && client.logo)
    .map((client) => ({
      name: client.name,
      src: client.logo,
    }));

  return (
    <SectionWrapper id="clients-section" className="bg-black py-20">
      <SectionHeader
        title={t("title")}
        highlight={t("highlight")}
      />
      <div className="mt-12 space-y-6">
        {Array.from({ length: 4 }, (_, rowIndex) => {
          const logosPerRow = Math.floor(clientLogos.length / 4);
          const start = rowIndex * logosPerRow;
          const end = rowIndex === 3 ? clientLogos.length : start + logosPerRow;
          const rowLogos = clientLogos.slice(start, end);
          const isReverse = rowIndex >= 2;

          const trackLogos = [...rowLogos, ...rowLogos];

          return (
            <div
              key={rowIndex}
              className={`clients-row overflow-hidden ${isReverse ? "clients-row--reverse" : ""
                } ${rowIndex % 2 === 1 ? "clients-row--mobile-alt" : ""}`}
            >
              <div className="clients-track flex items-center gap-10">
                {trackLogos.map((client, idx) => (
                  <div
                    key={`${client.name}-${idx}`}
                    className="clients-logo relative w-40 aspect-[4/2] p-2 opacity-75 hover:opacity-100 transition-opacity duration-300 flex-shrink-0"
                  >
                    <Image
                      src={client.src}
                      alt={client.name}
                      fill
                      sizes="160px"
                      className="object-contain grayscale contrast-200"
                    />
                  </div>
                ))}
              </div>
            </div>
          );
        })}
      </div>

      <style jsx>{`
        .clients-track {
          animation: ${isRtl ? "clients-marquee-rtl" : "clients-marquee-ltr"} 20s linear infinite alternate;
          will-change: transform;
        }

        .clients-row--reverse .clients-track {
          animation-direction: alternate-reverse;
        }

        .clients-row:hover .clients-track {
          animation-play-state: paused;
        }

        @media (max-width: 767px) {
          .clients-track {
            animation-duration: 20s;
          }

          .clients-row .clients-track {
            animation-direction: alternate;
          }

          .clients-row--mobile-alt .clients-track {
            animation-direction: alternate-reverse;
          }
        }

        @media (min-width: 1024px) {
          .clients-track {
            animation-duration: 20s;
          }
        }

        @keyframes clients-marquee-ltr {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(-50%);
          }
        }

        @keyframes clients-marquee-rtl {
          0% {
            transform: translateX(0);
          }
          100% {
            transform: translateX(50%);
          }
        }
      `}</style>
    </SectionWrapper>
  );
};

export default Clients;