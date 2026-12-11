// Shared UI primitives for Studio sections
import { ChevronDownIcon } from "@/features/studio/shared/icons";
import { useState } from "react";

export const CARD = {
  background: "rgba(3,33,49,0.60)",
  backdropFilter: "blur(16px)",
  border: "1px solid rgba(69,183,186,.15)",
  boxShadow: "0 8px 40px rgba(0,0,0,.4)",
};

export function SectionBadge({ children }) {
  return (
    <div className="inline-flex items-center gap-2 px-4 py-1.5 rounded-full bg-[#45B7BA]/10 border border-[#45B7BA]/30 text-[#45B7BA] text-xs font-semibold tracking-widest uppercase mb-4">
      {children}
    </div>
  );
}

export function SectionTitle({ white, teal, className = "" }) {
  return (
    <h2 className={`text-3xl sm:text-4xl font-bold ${className}`}>
      {white && <span className="text-white">{white} </span>}
      <span className="text-transparent bg-clip-text bg-gradient-to-l from-[#45B7BA] to-[#2F8FA0]">{teal}</span>
    </h2>
  );
}

export function TopEdge() {
  return (
    <div
      className="absolute top-0 left-[10%] right-[10%] h-px pointer-events-none"
      style={{ background: "linear-gradient(90deg,transparent,rgba(69,183,186,.45),transparent)" }}
    />
  );
}

export function FaqItem({ q, a }) {
  const [open, setOpen] = useState(false);
  return (
    <div className="border-b last:border-0" style={{ borderColor: "rgba(69,183,186,.1)" }}>
      <button
        onClick={() => setOpen(!open)}
        className="w-full flex items-center justify-between gap-4 py-4 text-right text-white font-semibold hover:text-[#45B7BA] transition-colors duration-200 focus:outline-none"
        style={{ fontSize: 14 }}
        dir="rtl"
      >
        <span className="flex-1 text-right leading-relaxed">{q}</span>
        <ChevronDownIcon
          className="w-5 h-5 flex-shrink-0 text-[#45B7BA] transition-transform duration-300"
          style={{ transform: open ? "rotate(180deg)" : "rotate(0deg)" }}
        />
      </button>
      <div
        className={`grid transition-all duration-300 ease-in-out ${
          open ? "grid-rows-[1fr] opacity-100 pb-4" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <p className="text-sm text-gray-400 leading-relaxed text-right" dir="rtl">
            {a}
          </p>
        </div>
      </div>
    </div>
  );
}
