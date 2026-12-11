/**
 * PageHero Component
 * Reusable hero section for internal pages (About, Services, Projects, Clients, etc.)
 * Follows DRY principle - replaces duplicated hero sections across pages
 */
import SectionWrapper from "@/shared/components/SectionWrapper";
import { StatCard } from "@/components/ui";

const PageHero = ({
  title,
  highlightedTitle,
  description,
  stats = [],
  children, // For additional content below the description
}) => {
  return (
    <SectionWrapper>
      <div className="grid grid-cols-1 lg:grid-cols-[minmax(0,2.1fr)_minmax(0,1.3fr)] gap-6 md:gap-8 mb-12 md:mb-16">
        {/* Left: Main Content Block */}
        <div className="bg-[#032131] rounded-3xl border border-[#45B7BA]/30 shadow-[0_26px_80px_rgba(0,0,0,0.85)] p-6 sm:p-8 md:p-10 flex flex-col justify-between">
          <div>
            <h1 className="text-3xl sm:text-4xl md:text-5xl lg:text-6xl font-extrabold leading-tight">
              {title}
              {highlightedTitle && (
                <>
                  <br />
                  <span className="text-transparent bg-clip-text bg-gradient-to-r from-[#45B7BA] via-[#2F8FA0] to-[#006781]">
                    {highlightedTitle}
                  </span>
                </>
              )}
            </h1>
            {description && (
              <p className="text-sm sm:text-base text-gray-200 max-w-2xl mt-4">
                {description}
              </p>
            )}
            {children}
          </div>
        </div>

        {/* Right: Stats Grid */}
        {stats.length > 0 && (
          <div className="bg-gradient-to-br from-[#004861] via-[#007a8b] to-[#4fd1c5] rounded-3xl p-5 sm:p-6 md:p-7 shadow-[0_26px_80px_rgba(0,0,0,0.9)] grid grid-cols-2 gap-4 sm:gap-5 content-center">
            {stats.map((stat, index) => (
              <StatCard
                key={stat.label || index}
                label={stat.label}
                value={stat.value}
                suffix={stat.suffix || ""}
                variant="dark"
                className="border-none bg-black/30"
              />
            ))}
          </div>
        )}
      </div>
    </SectionWrapper>
  );
};

export default PageHero;
