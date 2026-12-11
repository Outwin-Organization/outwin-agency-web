"use client";

import { forwardRef } from "react";
import { CARD } from "./StudioShared";
import { SERVICES } from "@/features/studio/data";

function ServiceCard({ service }) {
  const Icon = service.icon;
  return (
    <div
      className="group relative overflow-hidden rounded-2xl p-7 flex flex-col h-full transition-all duration-300 hover:-translate-y-1"
      style={CARD}
    >
      {/* Hover spotlight */}
      <div
        className="pointer-events-none absolute inset-0 opacity-0 group-hover:opacity-100 transition-opacity duration-500 rounded-2xl"
        style={{ background: "radial-gradient(500px circle at left top,rgba(69,183,186,.12),transparent 55%)" }}
      />
      <div
        className="absolute top-0 left-[8%] right-[8%] h-px opacity-0 group-hover:opacity-100 transition-opacity duration-500"
        style={{ background: "linear-gradient(90deg,transparent,rgba(69,183,186,.65),transparent)" }}
      />


      {/* Icon + Title */}
      <div className="relative z-10 flex items-center justify-between gap-3 mb-3 flex-row">
        <div className="text-right flex-1">
          <h3 className="text-lg font-bold text-white group-hover:text-[#45B7BA] transition-colors duration-300 leading-tight">
            {service.title}
          </h3>
        </div>
        <div className="p-2.5 bg-gradient-to-br from-[#45B7BA]/20 to-[#2F8FA0]/10 border border-[#45B7BA]/25 rounded-xl flex-shrink-0 text-[#45B7BA] group-hover:shadow-[0_0_14px_rgba(69,183,186,0.3)] transition-all duration-300">
          <Icon className="w-5 h-5" />
        </div>
      </div>

      {/* Description */}
      <p className="relative z-10 text-sm text-gray-400 leading-relaxed flex-1 text-right mb-5">
        {service.description}
      </p>
    </div>
  );
}

const ServicesSection = forwardRef(function ServicesSection(_, ref) {
  return (
    <section ref={ref} id="services" className="mb-16">
      <div className="text-center mb-10">
        <h2 className="text-3xl sm:text-4xl md:text-5xl font-bold uppercase tracking-wide">
          <span className="text-white">ما الذي </span>
          <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#45B7BA] to-[#5AE9FD]">نقدمه</span>
        </h2>
      </div>
      <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-5 md:gap-6">
        {SERVICES.map((s) => (
          <ServiceCard key={s.id} service={s} />
        ))}
      </div>
    </section>
  );
});

export default ServicesSection;
