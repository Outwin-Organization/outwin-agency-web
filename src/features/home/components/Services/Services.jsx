"use client";

import { useState, useEffect, useRef } from "react";
import { useTranslations } from "next-intl";
import SectionWrapper from "@/shared/components/SectionWrapper";
import SectionHeader from "@/shared/components/SectionHeader";
import ServiceCard from "@/features/services/components/ServiceCard";

const Services = ({ sanityServices = [] }) => {
  const t = useTranslations("Services");

  const serviceData = sanityServices.map((service) => ({
    id: service._id,
    slug: service.slug,
    title: service.title ?? '',
    tagline: service.tagline ?? '',
    description: service.shortDescription || service.overview || '',
    image: service.heroImage || service.icon || null,
    icon: service.icon || null,
    startingPrice: service.startingPrice || null,
    typicalDuration: service.typicalDuration || null,
    details: service.details || null,
  }));

  const [isVisible, setIsVisible] = useState(false);
  const sectionRef = useRef(null);

  useEffect(() => {
    const observer = new IntersectionObserver(
      ([entry]) => {
        if (entry.isIntersecting) {
          setIsVisible(true);
          observer.unobserve(entry.target);
        }
      },
      {
        threshold: 0.1,
      }
    );

    if (sectionRef.current) {
      observer.observe(sectionRef.current);
    }

    return () => {
      if (sectionRef.current) {
        observer.disconnect();
      }
    };
  }, []);

  return (
    <section className="w-full bg-black py-20 px-4 md:px-0">
      <SectionWrapper id="services-section">
        <SectionHeader title={t("title")} highlight={t("highlight")} subTitle={t("subTitle")} />

        <div
          ref={sectionRef}
          className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-8"
        >
          {serviceData.map((service, index) => (
            <div
              key={service.id || index}
              className={`transition-all duration-700 ease-out transform ${isVisible
                ? "opacity-100 translate-y-0"
                : "opacity-0 translate-y-12"
                }`}
              style={{ transitionDelay: `${index * 100}ms` }}
            >
              <ServiceCard data={service} />
            </div>
          ))}
        </div>
      </SectionWrapper>
    </section>
  );
};

export default Services;
