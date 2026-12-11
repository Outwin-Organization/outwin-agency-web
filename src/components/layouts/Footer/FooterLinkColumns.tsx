import { Link } from "@/i18n/routing";
import { useLocale, useTranslations } from "next-intl";

interface FooterLinkColumnsProps {
  lang?: "ar" | "en";
}

const FooterLinkColumns = ({ lang }: FooterLinkColumnsProps) => {
  const routeLocale = useLocale();
  const locale = lang ?? routeLocale;
  const t = useTranslations("Footer");
  const isAr = locale === "ar";

  const footerData = {
    Company: {
      title: t("companyTitle"),
      links: [
        { name: t("aboutUs"), url: "/about" },
        { name: t("services"), url: "/services" },
        { name: t("projects"), url: "/projects" },
        { name: t("clients"), url: "/clients" },
        { name: t("portfolio"), url: "/portfolio" },
      ],
    },
    Services: {
      title: t("servicesTitle"),
      links: [
        { name: t("digitalMarketing"), url: "/services/digital-marketing" },
        { name: t("brandingAndIdentity"), url: "/services/branding-identity" },
        { name: t("mediaProduction"), url: "/services/media-production" },
        { name: t("webDevelopment"), url: "/services/website-development" },
        { name: t("influencerMarketing"), url: "/services/influencer-marketing" },
      ],
    },
    Resources: {
      title: t("resourcesTitle"),
      links: [
        { name: t("contact"), url: "/contact" },
        { name: t("blogs"), url: "/blogs" },
        { name: t("career"), url: "/career" },
      ],
    },
  };

  return (
    <div
      className={`grid grid-cols-2 md:grid-cols-3 gap-8 w-full text-start`}
      dir={isAr ? "rtl" : "ltr"}
    >
      {Object.entries(footerData).map(([key, column]) => (
        <div key={key} className="flex flex-col">
          <h3 className="text-sm font-bold mb-6 text-[#45B7BA] uppercase tracking-wider">
            {column.title}
          </h3>
          <ul className="space-y-4">
            {column.links.map((link, index) => (
              <li key={index}>
                <Link
                  href={link.url}
                  className="text-gray-400 hover:text-white transition-colors text-sm font-light tracking-wide block group relative w-fit"
                >
                  <span className="relative z-10">{link.name}</span>
                  <span
                    className={`absolute bottom-0 w-0 h-px bg-[#45B7BA] transition-all duration-300 group-hover:w-full ${isAr ? "right-0" : "left-0"
                      }`}
                  ></span>
                </Link>
              </li>
            ))}
          </ul>
        </div>
      ))}
    </div>
  );
};

export default FooterLinkColumns;
