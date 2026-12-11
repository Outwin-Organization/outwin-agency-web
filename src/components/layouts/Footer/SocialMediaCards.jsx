"use client";

import Link from "next/link";

// SVG Icons Components
const InstagramIcon = ({ className }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M12 2.163c3.204 0 3.584.012 4.85.07 3.252.148 4.771 1.691 4.919 4.919.058 1.265.069 1.645.069 4.849 0 3.205-.012 3.584-.069 4.849-.149 3.225-1.664 4.771-4.919 4.919-1.266.058-1.644.07-4.85.07-3.204 0-3.584-.012-4.849-.07-3.26-.149-4.771-1.699-4.919-4.92-.058-1.265-.07-1.644-.07-4.849 0-3.204.013-3.583.07-4.849.149-3.227 1.664-4.771 4.919-4.919 1.266-.057 1.645-.069 4.849-.069zm0-2.163c-3.259 0-3.667.014-4.947.072-4.358.2-6.78 2.618-6.98 6.98-.059 1.281-.073 1.689-.073 4.948 0 3.259.014 3.668.072 4.948.2 4.358 2.618 6.78 6.98 6.98 1.281.058 1.689.072 4.948.072 3.259 0 3.668-.014 4.948-.072 4.354-.2 6.782-2.618 6.98-6.98.059-1.28.073-1.689.073-4.948 0-3.259-.014-3.667-.072-4.947-.196-4.354-2.617-6.78-6.98-6.98-1.281-.059-1.69-.073-4.949-.073zm0 5.838c-3.403 0-6.162 2.759-6.162 6.162s2.759 6.163 6.162 6.163 6.162-2.759 6.162-6.163c0-3.403-2.759-6.162-6.162-6.162zm0 10.162c-2.209 0-4-1.79-4-4 0-2.209 1.791-4 4-4s4 1.791 4 4c0 2.21-1.791 4-4 4zm6.406-11.845c-.796 0-1.441.645-1.441 1.44s.645 1.44 1.441 1.44c.795 0 1.439-.645 1.439-1.44s-.644-1.44-1.439-1.44z" />
  </svg>
);

const LinkedInIcon = ({ className }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M20.447 20.452h-3.554v-5.569c0-1.328-.027-3.037-1.852-3.037-1.853 0-2.136 1.445-2.136 2.939v5.667H9.351V9h3.414v1.561h.046c.477-.9 1.637-1.85 3.37-1.85 3.601 0 4.267 2.37 4.267 5.455v6.286zM5.337 7.433c-1.144 0-2.063-.926-2.063-2.065 0-1.138.92-2.063 2.063-2.063 1.14 0 2.064.925 2.064 2.063 0 1.139-.925 2.065-2.064 2.065zm1.782 13.019H3.555V9h3.564v11.452zM22.225 0H1.771C.792 0 0 .774 0 1.729v20.542C0 23.227.792 24 1.771 24h20.451C23.2 24 24 23.227 24 22.271V1.729C24 .774 23.2 0 22.222 0h.003z" />
  </svg>
);

const FacebookIcon = ({ className }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M24 12.073c0-6.627-5.373-12-12-12s-12 5.373-12 12c0 5.99 4.388 10.954 10.125 11.854v-8.385H7.078v-3.47h3.047V9.43c0-3.007 1.792-4.669 4.533-4.669 1.312 0 2.686.235 2.686.235v2.953H15.83c-1.491 0-1.956.925-1.956 1.874v2.25h3.328l-.532 3.47h-2.796v8.385C19.612 23.027 24 18.062 24 12.073z" />
  </svg>
);

const BehanceIcon = ({ className }) => (
  <svg
    className={className}
    fill="currentColor"
    viewBox="0 0 24 24"
    xmlns="http://www.w3.org/2000/svg"
  >
    <path d="M22 7h-5v3h5V7zM6.88 8.16C4.6 8.16 2.76 10 2.76 12.28s1.84 4.12 4.12 4.12c2.28 0 4.12-1.84 4.12-4.12S9.16 8.16 6.88 8.16zM6.88 14.76c-1.37 0-2.48-1.11-2.48-2.48S5.51 9.8 6.88 9.8s2.48 1.11 2.48 2.48-1.11 2.48-2.48 2.48zM17.56 9.32c-2.44 0-4.33 1.63-4.33 4.22 0 2.6 1.84 4.22 4.43 4.22 1.63 0 2.94-.82 3.5-2.19l-1.33-.82c-.34.81-1.19 1.41-2.17 1.41-.95 0-1.74-.54-2.12-1.41h5.74c.05-.38.08-.73.08-1.17 0-2.34-1.55-4.26-3.8-4.26zM17.56 10.95c1.11 0 2.07.82 2.15 2.17h-4.46c.19-1.33 1.12-2.17 2.31-2.17z" />
  </svg>
);

const socialMedia = [
  {
    platform: "INSTAGRAM",
    icon: InstagramIcon,
    url: "https://www.instagram.com/outwinagency/",
    description: "Visual highlights, campaigns, and creative work.",
    bg: "#185E73",
  },
  {
    platform: "LINKEDIN",
    icon: LinkedInIcon,
    url: "https://www.linkedin.com/company/outwinagency/",
    description: "Company updates, insights, and professional news.",
    bg: "#185E73",
  },
  {
    platform: "FACEBOOK",
    icon: FacebookIcon,
    url: "https://www.facebook.com/outwinagency/",
    description: "Short-form creative content and digital trends.",
    bg: "#185E73",
  },
  {
    platform: "BEHANCE",
    icon: BehanceIcon,
    url: "https://www.behance.net/outwinagency",
    description: "Selected projects and detailed case studies.",
    bg: "#185E73",
  },
];

const SocialMediaCards = () => {
  return (
    <div className="grid grid-cols-2 gap-4 col-span-1 md:col-span-1 items-stretch">
      {socialMedia.map((item, index) => {
        const IconComponent = item.icon;
        return (
          <Link
            href={item.url}
            key={index}
            target="_blank"
            className="h-full min-h-[140px] p-4 rounded-xl shadow-lg border border-white/5 transition-all duration-300 hover:scale-[1.03] hover:border-[#45B7BA] flex flex-col justify-between"
            style={{ backgroundColor: item.bg }}
          >
            <div className="shrink-0 mb-3">
              <IconComponent className="w-6 h-6 text-white" />
            </div>
            <div className="grow flex flex-col justify-end">
              <h3 className="text-lg font-bold mb-2 leading-tight text-white">
                {item.platform}
              </h3>
              <p className="text-xs text-gray-200 leading-relaxed">
                {item.description}
              </p>
            </div>
          </Link>
        );
      })}
    </div>
  );
};

export default SocialMediaCards;
