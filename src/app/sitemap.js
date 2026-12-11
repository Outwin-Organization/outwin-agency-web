export default function sitemap() {
  const baseUrl = (process.env.NEXT_PUBLIC_SITE_URL || "https://outwin.com").replace(/\/$/, "");
  const locales = ["ar", "en"];

  const routes = [
    "",
    "/studio",
    "/about",
    "/services",
    "/projects",
    "/contact",
    "/career",
    "/blogs",
  ];

  return locales.flatMap((locale) =>
    routes.map((route) => ({
      url: `${baseUrl}/${locale}${route}`,
      lastModified: new Date(),
      changeFrequency: route === "" ? "daily" : "weekly",
      priority: route === "" ? 1.0 : 0.8,
    })),
  );
}
