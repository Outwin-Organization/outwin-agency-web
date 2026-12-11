"use client";

import { useState, useRef } from "react";

const FAQItem = ({ faq, isOpen, onClick }) => {
  const divRef = useRef(null);
  const [position, setPosition] = useState({ x: 0, y: 0 });
  const [opacity, setOpacity] = useState(0);

  const handleMouseMove = (e) => {
    if (!divRef.current) return;
    const rect = divRef.current.getBoundingClientRect();
    setPosition({ x: e.clientX - rect.left, y: e.clientY - rect.top });
  };

  const handleMouseEnter = () => setOpacity(1);
  const handleMouseLeave = () => setOpacity(0);

  return (
    <div
      ref={divRef}
      onMouseMove={handleMouseMove}
      onMouseEnter={handleMouseEnter}
      onMouseLeave={handleMouseLeave}
      className={`relative border border-white/10 rounded-xl overflow-hidden transition-all duration-300 ${
        isOpen ? "bg-[#003349]/50 border-[#45B7BA]/30" : "bg-[#0b253b]/20 hover:bg-[#0b253b]/40"
      }`}
    >
      {/* Spotlight Effect */}
      <div
        className="pointer-events-none absolute -inset-px opacity-0 transition duration-300"
        style={{
          opacity,
          background: `radial-gradient(600px circle at ${position.x}px ${position.y}px, rgba(69,183,186,0.1), transparent 40%)`,
        }}
      />
      
      <button
        onClick={onClick}
        className="relative z-10 w-full flex items-center justify-between p-6 text-left focus:outline-none group"
      >
        <h3 className={`text-lg md:text-xl font-bold transition-colors duration-300 ${
          isOpen ? "text-[#45B7BA]" : "text-white group-hover:text-[#45B7BA]/80"
        }`}>
          {faq.question}
        </h3>
        <span className={`flex-shrink-0 ml-4 w-8 h-8 rounded-full flex items-center justify-center border border-white/10 transition-all duration-300 ${
          isOpen ? "bg-[#45B7BA] border-[#45B7BA] rotate-180" : "bg-transparent group-hover:border-[#45B7BA]/50"
        }`}>
          <svg 
            className={`w-4 h-4 transition-colors duration-300 ${isOpen ? "text-black" : "text-gray-400 group-hover:text-white"}`} 
            fill="none" 
            viewBox="0 0 24 24" 
            stroke="currentColor"
          >
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M19 9l-7 7-7-7" />
          </svg>
        </span>
      </button>
      <div
        className={`relative z-10 grid transition-[grid-template-rows] duration-300 ease-out ${
          isOpen ? "grid-rows-[1fr] opacity-100" : "grid-rows-[0fr] opacity-0"
        }`}
      >
        <div className="overflow-hidden">
          <div className="p-6 pt-0 text-gray-300 leading-relaxed">
            {faq.answer}
          </div>
        </div>
      </div>
    </div>
  );
};

const ServiceFAQ = ({ faqs }) => {
  // Track which FAQ is open. null means all closed.
  const [openIndex, setOpenIndex] = useState(null);

  const toggleFAQ = (index) => {
    setOpenIndex(openIndex === index ? null : index);
  };

  return (
    <div className="space-y-4">
      {faqs.map((faq, index) => (
        <FAQItem 
          key={index} 
          faq={faq} 
          isOpen={openIndex === index} 
          onClick={() => toggleFAQ(index)} 
        />
      ))}
    </div>
  );
};

export default ServiceFAQ;
