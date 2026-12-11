// lib/sanity/queries.js
/**
 * Optimized GROQ Queries Collection
 * Performance: Fetch only required fields, use projections efficiently
 * 
 * Best Practices Applied:
 * - Minimal field selection (no over-fetching)
 * - Efficient image fragment (only essential metadata)
 * - Draft filtering for published content only
 * - Proper ordering and limits
 */

// ===== Optimized Image Fragment (Minimal) =====
const imageFragment = `
  asset->{
    _id,
    url,
    metadata { lqip }
  },
  alt
`;

// Full image fragment (when dimensions needed)
const imageFragmentFull = `
  asset->{
    _id,
    url,
    metadata {
      lqip,
      dimensions { width, height, aspectRatio }
    }
  },
  alt,
  caption
`;

const localized = (field) => `coalesce(${field}[$locale], ${field}.en, ${field}.ar, ${field})`;
const localizedList = (field) => `coalesce(${field}[$locale], ${field}.en, ${field}.ar, ${field}, [])`;

// SEO Fragment
const seoFragment = `
  seo {
    "metaTitle": ${localized('metaTitle')},
    "metaDescription": ${localized('metaDescription')},
    ogImage { ${imageFragment} }
  }
`;

// ===== PROJECTS QUERIES =====

/**
 * Project List (Cards) - Minimal fields for performance
 */
export const getProjectsListQuery = `
  *[_type == "project" && !(_id in path("drafts.**"))] | order(publishedAt desc) {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "category": coalesce(categories[0]->{ _id, "title": ${localized('title')}, "slug": slug.current }, category),
    service->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "imageUrl": mainImage.asset->url,
    "lqip": mainImage.asset->metadata.lqip,
    publishedAt
  }
`;

export const getAllProjectsQuery = getProjectsListQuery;

/**
 * Featured Projects (Homepage) - Limited to 6
 */
export const getFeaturedProjectsQuery = `
  *[_type == "project" && featured == true && !(_id in path("drafts.**"))] | order(publishedAt desc) [0...6] {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "category": coalesce(categories[0]->{ _id, "title": ${localized('title')}, "slug": slug.current }, category),
    service->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "imageUrl": mainImage.asset->url,
    "lqip": mainImage.asset->metadata.lqip
  }
`;

/**
 * Single Project (Detail Page) - Full data
 */
export const getProjectBySlugQuery = `
  *[_type == "project" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "description": coalesce(${localized('description')}, ${localized('excerpt')}),
    "content": ${localizedList('content')},
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "category": coalesce(categories[0]->{ _id, "title": ${localized('title')}, "slug": slug.current }, category),
    service->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "client": ${localized('client')},
    year,
    "duration": ${localized('duration')},
    technologies,
    liveUrl,
    caseStudy {
      "challenge": ${localized('challenge')},
      "solution": ${localized('solution')},
      "results": ${localizedList('results')}
    },
    featured,
    publishedAt,
    mainImage { ${imageFragmentFull} },
    gallery[] { ${imageFragment} },
    video {
      type,
      url,
      "fileUrl": file.asset->url,
      "posterUrl": poster.asset->url
    },
    ${seoFragment}
  }
`;

/**
 * All Project Slugs (for generateStaticParams)
 */
export const getAllProjectSlugsQuery = `
  *[_type == "project" && !(_id in path("drafts.**"))].slug.current
`;

/**
 * Related Projects (exclude current)
 */
export const getRelatedProjectsQuery = `
  *[_type == "project" && slug.current != $slug && !(_id in path("drafts.**"))] | order(publishedAt desc) [0...$limit] {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "category": coalesce(categories[0]->{ _id, "title": ${localized('title')}, "slug": slug.current }, category),
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "imageUrl": mainImage.asset->url
  }
`;

export const getProjectsByCategoryQuery = `
  *[_type == "project" && references($categoryId) && !(_id in path("drafts.**"))] | order(publishedAt desc) {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "category": coalesce(categories[0]->{ _id, "title": ${localized('title')}, "slug": slug.current }, category),
    service->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    mainImage { ${imageFragmentFull} },
    publishedAt
  }
`;

/**
 * Projects assigned to one service. The service reference is the source of truth
 * so a project appears on a service page only after its Related Service is set.
 */
export const getProjectsByServiceSlugQuery = `
  *[_type == "project" && service->slug.current == $serviceSlug && !(_id in path("drafts.**"))]
  | order(publishedAt desc) {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "imageUrl": mainImage.asset->url,
    "lqip": mainImage.asset->metadata.lqip,
    publishedAt
  }
`;

export const searchProjectsQuery = `
  *[_type == "project" && !(_id in path("drafts.**")) && (
    lower(${localized('title')}) match $searchTerm ||
    lower(${localized('excerpt')}) match $searchTerm ||
    lower(${localized('description')}) match $searchTerm
  )] | order(publishedAt desc) {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "category": categories[0]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    service->{ _id, "title": ${localized('title')}, "slug": slug.current },
    "tags": tags[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    mainImage { ${imageFragmentFull} },
    publishedAt
  }
`;

// ===== BLOG QUERIES =====

/**
 * Blog Posts List
 */
export const getBlogPostsListQuery = `
  *[_type == "post" && !(_id in path("drafts.**"))] | order(featured desc, publishedAt desc) {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "imageUrl": mainImage.asset->url,
    "lqip": mainImage.asset->metadata.lqip,
    "authorName": ${localized('author->name')},
    "authorImage": author->image.asset->url,
    "categories": categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    featured,
    publishedAt,
    "readingTime": coalesce(readingTime, round(length(pt::text(${localizedList('body')})) / 5 / 180))
  }
`;

/**
 * Single Blog Post
 */
export const getBlogPostBySlugQuery = `
  *[_type == "post" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "excerpt": ${localized('excerpt')},
    "body": ${localizedList('body')},
    mainImage { ${imageFragmentFull} },
    author->{
      "name": ${localized('name')},
      "bio": ${localizedList('bio')},
      "image": image.asset->url
    },
    categories[]->{ _id, "title": ${localized('title')}, "slug": slug.current },
    featured,
    publishedAt,
    "readingTime": coalesce(readingTime, round(length(pt::text(${localizedList('body')})) / 5 / 180)),
    ${seoFragment}
  }
`;

/**
 * All Blog Slugs (for generateStaticParams)
 */
export const getAllBlogSlugsQuery = `
  *[_type == "post" && !(_id in path("drafts.**"))].slug.current
`;

// ===== HOMEPAGE QUERY (Single Optimized Fetch) =====

/**
 * Homepage Data - All sections in one query
 */
export const getHomepageDataQuery = `
  {
    "hero": *[_type == "homepage"][0].hero {
      "heading": ${localized('heading')},
      "subheading": ${localized('subheading')},
      heroButtons[] {
        "text": ${localized('text')},
        actionType,
        link,
        "fileUrl": file.asset->url,
        isPrimary
      },
      "backgroundImage": backgroundImage.asset->url
    },
    "stats": *[_type == "homepage"][0].stats[] {
      "label": ${localized('label')},
      value,
      dynamicSource,
      "suffix": ${localized('suffix')}
    },
    "about": *[_type == "homepage"][0].about {
      "heading": ${localized('heading')},
      "highlightedHeading": ${localized('highlightedHeading')},
      "paragraph": ${localized('paragraph')},
      "buttonText": ${localized('buttonText')},
      buttonLink,
      "image": image.asset->url
    },
    "reasons": *[_type == "homepage"][0].reasons[] {
      "title": ${localized('title')},
      "description": ${localized('description')},
      icon
    },
    "faqs": *[_type == "homepage"][0].faqs[]->{
      "question": ${localized('question')},
      "answer": ${localized('answer')}
    },
    "clients": *[_type == "homepage"][0].clients[]->{
      "name": ${localized('name')},
      "logo": logo.asset->url,
      website
    },
    "bottomCta": *[_type == "homepage"][0].bottomCta {
      "heading": ${localized('heading')},
      "subheading": ${localized('subheading')},
      "buttonText": ${localized('buttonText')},
      buttonLink
    },
    "portfolioPdf": *[_type == "homepage"][0].portfolioPdf.asset->url,
    "counts": {
      "projects": count(*[_type == "project"]),
      "clients": count(*[_type == "client"]),
      "services": count(*[_type == "service"])
    }
  }
`;

// ===== SERVICES QUERIES =====


export const getServicesListQuery = `
  *[_type == "service" && !(_id in path("drafts.**"))] | order(order asc) {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "tagline": ${localized('tagline')},
    "shortDescription": ${localized('shortDescription')},
    "icon": icon.asset->url,
    "heroImage": heroImage.asset->url,
    "startingPrice": ${localized('price')},
    "typicalDuration": ${localized('duration')},
    "overview": ${localized('overview')},
    "details": ${localized('details')},
    "whatsIncluded": mainServices[] {
      _key,
      "title": ${localized('title')},
      "description": ${localized('description')},
      "features": ${localizedList('features')}
    },
    "process": process[] {
      _key,
      "stepNumber": step,
      "title": ${localized('title')},
      "description": ${localized('description')}
    },
    "keyBenefits": ${localizedList('benefits')},
    "faqs": faqs[] {
      _key,
      "question": ${localized('question')},
      "answer": ${localized('answer')}
    },
    "relatedServices": relatedServices[]-> {
      _id,
      "title": ${localized('title')},
      "slug": slug.current
    },
    order
  }
`;

export const getServiceBySlugQuery = `
  *[_type == "service" && slug.current == $slug && !(_id in path("drafts.**"))][0] {
    _id,
    "title": ${localized('title')},
    "slug": slug.current,
    "tagline": ${localized('tagline')},
    "shortDescription": ${localized('shortDescription')},
    "icon": icon.asset->url,
    "heroImage": heroImage.asset->url,
    "overview": ${localized('overview')},
    "startingPrice": ${localized('price')},
    "typicalDuration": ${localized('duration')},
    "content": ${localizedList('content')},
    "details": ${localizedList('details')},
    mainServices[] {
      "title": ${localized('title')},
      "description": ${localized('description')},
      "features": ${localizedList('features')}
    },
    process[] {
      step,
      "title": ${localized('title')},
      "description": ${localized('description')}
    },
    "benefits": ${localizedList('benefits')},
    faqs[] {
      "question": ${localized('question')},
      "answer": ${localized('answer')}
    },
    relatedServices[]->{
      "title": ${localized('title')},
      "slug": slug.current,
      "icon": icon.asset->url
    },
    ${seoFragment}
  }
`;

// ===== SITE SETTINGS =====

export const getSiteSettingsQuery = `
  *[_type == "siteSettings"][0] {
    "companyName": ${localized('companyName')},
    "logo": logo.asset->url,
    "favicon": favicon.asset->url,
    "portfolioPdfUrl": portfolioPdf.asset->url,
    contactEmail,
    contactPhone,
    socialLinks {
      instagram,
      linkedin,
      facebook,
      behance
    }
  }
`;

export const getPortfolioPdfQuery = `
  *[_type == "siteSettings"][0] {
    "pdfUrl": portfolioPdf.asset->url
  }
`;

export const getNavbarDataQuery = `
  *[_type == "siteSettings"][0] {
    "portfolioPdfUrl": portfolioPdf.asset->url
  }
`;

// ===== CLIENTS =====

export const getAllClientsQuery = `
  *[_type == "client" && !(_id in path("drafts.**"))] | order(coalesce(name.en, name.ar, name) asc) {
    _id,
    "name": ${localized('name')},
    website,
    "logo": logo.asset->url,
    "categories": categories[]->{
      _id,
      "title": ${localized('title')},
      "slug": slug.current
    }
  }
`;

export const getActiveJobsQuery = `
  *[_type == "job" && isActive == true && !(_id in path("drafts.**"))]
    | order(deadline asc) {
      _id,
      "title": ${localized('title')},
      "slug": slug.current,
      "department": ${localized('department')},
      "location": ${localized('location')},
      "type": ${localized('type')},
      "experienceLevel": ${localized('experienceLevel')},
      "salaryRange": ${localized('salaryRange')},
      deadline,
      applyLink,
      "responsibilities": ${localizedList('responsibilities')},
      "requirements": ${localizedList('requirements')},
      "skills": ${localizedList('skills')}
    }
`;

// ===== SITEMAP =====

export const getAllSlugsQuery = `
  {
    "projects": *[_type == "project" && !(_id in path("drafts.**"))].slug.current,
    "posts": *[_type == "post" && !(_id in path("drafts.**"))].slug.current,
    "services": *[_type == "service" && !(_id in path("drafts.**"))].slug.current
  }
`;

// ===== HELPER =====

export function createQueryParams(params) {
  return Object.fromEntries(
    Object.entries(params).map(([key, value]) => [
      key,
      typeof value === 'string' ? value.trim() : value,
    ])
  );
}

// ===== DEFAULT EXPORT =====
const sanityQueries = {
  // Projects
  getAllProjectsQuery,
  getProjectsListQuery,
  getFeaturedProjectsQuery,
  getProjectBySlugQuery,
  getAllProjectSlugsQuery,
  getRelatedProjectsQuery,
  getProjectsByCategoryQuery,
  getProjectsByServiceSlugQuery,
  searchProjectsQuery,

  // Blog
  getBlogPostsListQuery,
  getBlogPostBySlugQuery,
  getAllBlogSlugsQuery,

  // Homepage
  getHomepageDataQuery,

  // Services
  getServicesListQuery,
  getServiceBySlugQuery,

  // Settings
  getSiteSettingsQuery,
  getPortfolioPdfQuery,
  getNavbarDataQuery,

  // Clients
  getAllClientsQuery,
  getActiveJobsQuery,

  // Sitemap
  getAllSlugsQuery,

  // Utils
  createQueryParams,
};

export default sanityQueries;
