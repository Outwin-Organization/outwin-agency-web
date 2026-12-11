"use server";

import { createQueryParams, getServiceBySlugQuery, sanityFetch } from "@/lib/sanity";

const asRecord = (value: unknown) => (
  value && typeof value === "object" && !Array.isArray(value)
    ? value as Record<string, unknown>
    : {}
);

const normalizeService = (service: Record<string, unknown>) => ({
  ...service,
  tagline: service.tagline || service.shortDescription || "",
  overview: service.overview || service.shortDescription || "",
  heroImage: service.heroImage || service.icon || null,
  mainServices: Array.isArray(service.mainServices)
    ? service.mainServices.map((item) => {
      const mainService = asRecord(item);
      return {
        ...mainService,
        features: Array.isArray(mainService.features) ? mainService.features : [],
      };
    })
    : [],
  process: Array.isArray(service.process) ? service.process : [],
  benefits: Array.isArray(service.benefits) ? service.benefits : [],
  faqs: Array.isArray(service.faqs) ? service.faqs : [],
  relatedServices: Array.isArray(service.relatedServices) ? service.relatedServices : [],
});

export async function getServiceBySlug(slug: string, locale = 'ar') {
  if (!slug) {
    return null;
  }

  const service = await sanityFetch(
    getServiceBySlugQuery,
    createQueryParams({ slug, locale }),
    { revalidate: 3600 },
  );

  return service ? normalizeService(service) : null;
}
