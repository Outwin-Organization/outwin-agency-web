"use client";

import { useState, useMemo } from "react";
import Image from "next/image";
import { urlFor } from "@/lib/sanity";

const ClientsGrid = ({ clients }) => {
  const [activeCategory, setActiveCategory] = useState("All");

  // Extract categories dynamically
  const categories = useMemo(() => {
    const cats = new Set(["All"]);
    clients.forEach(client => {
      client.categories?.forEach(cat => {
        if(cat.title) cats.add(cat.title);
      });
    });
    return Array.from(cats);
  }, [clients]);

  // Filter logic
  const filteredClients = useMemo(() => {
    if (activeCategory === "All") return clients;
    return clients.filter(client =>
       client.categories?.some(cat => cat.title === activeCategory)
    );
  }, [clients, activeCategory]);

  return (
    <>
      {/* Filter Section */}
      <section className="px-6 py-12 border-t border-gray-800">
        <div className="max-w-7xl mx-auto">
          {/* Category Filters */}
          <div className="flex flex-wrap gap-3">
            {categories.map((category) => (
              <button
                key={category}
                type="button"
                onClick={() => setActiveCategory(category)}
                className={`px-6 py-2 rounded-full text-sm font-medium transition-all duration-300 ${
                  activeCategory === category
                    ? "bg-[#45B7BA] text-black"
                    : "bg-gray-900 text-gray-300 hover:bg-gray-800"
                }`}
                aria-label={`Filter by ${category}`}
              >
                {category}
              </button>
            ))}
          </div>

          {/* Results Count */}
          <div className="mt-6 text-gray-400 text-sm">
            Showing {filteredClients.length}{" "}
            {filteredClients.length === 1 ? "client" : "clients"}
          </div>
        </div>
      </section>

      {/* Clients Grid */}
      <section className="px-6 py-12">
        <div className="max-w-7xl mx-auto">
          <div className="grid grid-cols-2 md:grid-cols-3 lg:grid-cols-4 xl:grid-cols-5 gap-6">
            {filteredClients.map((client, idx) => (
              <div
                key={client._id || idx}
                className="group relative aspect-[4/2] bg-gray-900 rounded-lg p-6 border border-gray-800 hover:border-[#45B7BA] transition-all duration-300 hover:shadow-lg hover:shadow-[#45B7BA]/20"
                style={{
                  animation: `fadeInUp 0.6s ease-out ${idx * 0.05}s both`,
                }}
              >
                {/* Logo */}
                <div className="relative w-full h-full flex items-center justify-center">
                  {client.logo && (
                    <Image
                        src={urlFor(client.logo).url()}
                        alt={client.name}
                        className="w-full h-full object-contain grayscale contrast-200 group-hover:grayscale-0 transition-all duration-300"
                        loading="lazy"
                        width={150}
                        height={80}
                    />
                  )}
                </div>

                {/* Hover Overlay */}
                <div className="absolute inset-0 bg-gradient-to-t from-[#45B7BA]/90 to-transparent opacity-0 group-hover:opacity-100 transition-opacity duration-300 rounded-lg flex items-end justify-center pb-4">
                  <span className="text-black font-semibold text-sm">
                    {client.categories?.[0]?.title || client.name}
                  </span>
                </div>
              </div>
            ))}
          </div>
        </div>
      </section>
    </>
  );
};

export default ClientsGrid;
