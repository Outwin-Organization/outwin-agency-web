// features/projects/api/projects.js

/**
 * Projects API Layer
 * Priority: P0 (Core Business Logic)
 */

import {
  sanityFetch,
  fetchPaginated,
  SanityAPIError,
  getAllProjectsQuery,
  getProjectBySlugQuery,
  getFeaturedProjectsQuery,
  getProjectsByCategoryQuery,
  getProjectsByServiceSlugQuery,
  getRelatedProjectsQuery,
  searchProjectsQuery,
  createQueryParams,
} from '@/lib/sanity';

// ===== Data Transformation Utilities =====

function transformImage(image, options = {}) {
  if (!image?.asset) return null;

  const {
    width = 800,
    height = 600,
    quality = 85,
    format = 'webp',
  } = options;

  return {
    url: image.asset.url,
    alt: image.alt || '',
    caption: image.caption || '',
    lqip: image.asset.metadata?.lqip,
    dimensions: image.asset.metadata?.dimensions,
    optimized: `${image.asset.url}?w=${width}&h=${height}&q=${quality}&fm=${format}&fit=crop`,
  };
}

// mapper
function transformProject(project) {
  if (!project) return null;

  return {
    ...project,
    mainImage: transformImage(project.mainImage),
    gallery: Array.isArray(project.gallery) ? project.gallery.map(img => transformImage(img)).filter(Boolean) : [],
    category: typeof project.category === 'string'
      ? { id: project.category, title: project.category, slug: '#' }
      : project.category ? {
        id: project.category._id,
        title: project.category.title || 'Uncategorized',
        slug: project.category.slug?.current || '#',
      } : null,
    service: project.service ? {
      id: project.service._id,
      title: project.service.title || 'Uncategorized',
      slug: project.service.slug || '#',
    } : null,
    tags: Array.isArray(project.tags) ? project.tags.map(tag => ({
      id: tag._id,
      title: tag.title || '',
      slug: tag.slug || '#',
    })) : [],
    readingTime: project.description
      ? Math.ceil(project.description.length / 1000)
      : 5,
    url: project.slug?.current ? `/projects/${project.slug.current}` : '#',
  };
}

// ===== Public API Functions =====

export async function getAllProjects(options = {}) {
  const { locale = 'ar', ...fetchOptions } = options;
  try {
    const projects = await sanityFetch(
      getAllProjectsQuery,
      createQueryParams({ locale }),
      {
        cache: 'force-cache',
        revalidate: 3600,
        ...fetchOptions,
      }
    );

    return projects.map(transformProject);
  } catch (error) {
    console.error('❌ Error fetching all projects:', error);
    throw new SanityAPIError(
      'Failed to load projects',
      error.statusCode || 500,
      error
    );
  }
}

export async function getProjectBySlug(slug, options = {}) {
  if (!slug || typeof slug !== 'string') {
    throw new SanityAPIError('Invalid project slug', 400);
  }

  const { locale = 'ar', ...fetchOptions } = options;

  try {
    const project = await sanityFetch(
      getProjectBySlugQuery,
      createQueryParams({ slug, locale }),
      {
        cache: 'force-cache',
        revalidate: 3600,
        ...fetchOptions,
      }
    );

    if (!project) {
      throw new SanityAPIError('Project not found', 404);
    }

    return transformProject(project);
  } catch (error) {
    console.error(`❌ Error fetching project "${slug}":`, error);
    throw error;
  }
}

export async function getFeaturedProjects(limit = 6, locale = 'ar') {
  try {
    const projects = await sanityFetch(
      getFeaturedProjectsQuery,
      createQueryParams({ locale }),
      {
        cache: 'force-cache',
        revalidate: 1800,
      }
    );

    return projects.slice(0, limit).map(transformProject);
  } catch (error) {
    console.error('❌ Error fetching featured projects:', error);
    return [];
  }
}

export async function getProjectsByCategory(categoryId, locale = 'ar') {
  if (!categoryId) {
    throw new SanityAPIError('Category ID is required', 400);
  }

  try {
    const projects = await sanityFetch(
      getProjectsByCategoryQuery,
      createQueryParams({ categoryId, locale }),
      {
        cache: 'force-cache',
        revalidate: 3600,
      }
    );

    return projects.map(transformProject);
  } catch (error) {
    console.error(`❌ Error fetching category projects:`, error);
    throw error;
  }
}

export async function getProjectsByServiceSlug(serviceSlug, locale = 'ar') {
  if (!serviceSlug || typeof serviceSlug !== 'string') {
    throw new SanityAPIError('Service slug is required', 400);
  }

  try {
    const projects = await sanityFetch(
      getProjectsByServiceSlugQuery,
      createQueryParams({ serviceSlug, locale }),
      {
        cache: 'force-cache',
        revalidate: 3600,
      }
    );

    return projects.map(transformProject);
  } catch (error) {
    console.error(`❌ Error fetching projects for service "${serviceSlug}":`, error);
    throw error;
  }
}

export async function searchProjects(searchTerm, locale = 'ar') {
  if (!searchTerm || searchTerm.length < 2) {
    return [];
  }

  try {
    const cleanTerm = searchTerm.trim().toLowerCase();

    const projects = await sanityFetch(
      searchProjectsQuery,
      createQueryParams({
        searchTerm: `*${cleanTerm}*`,
        locale,
      }),
      {
        cache: 'no-store',
      }
    );

    return projects.map(transformProject);
  } catch (error) {
    console.error('❌ Error searching projects:', error);
    return [];
  }
}

export async function getProjectsPaginated(options = {}) {
  const { page = 1, perPage = 12, locale = 'ar' } = options;

  try {
    const result = await fetchPaginated(
      getAllProjectsQuery,
      { page, perPage, locale }
    );

    return {
      ...result,
      items: result.items.map(transformProject),
    };
  } catch (error) {
    console.error('❌ Error fetching paginated projects:', error);
    throw error;
  }
}

export async function getAllProjectSlugs() {
  try {
    const query = `*[_type == "project" && !(_id in path("drafts.**"))].slug.current`;
    const slugs = await sanityFetch(query, {}, {
      cache: 'force-cache',
      revalidate: 86400,
    });

    return slugs || [];
  } catch (error) {
    console.error('❌ Error fetching project slugs:', error);
    return [];
  }
}

export async function getRelatedProjects(slug, limit = 3, locale = 'ar') {
  try {
    const projects = await sanityFetch(
      getRelatedProjectsQuery,
      createQueryParams({ slug, limit, locale }),
      { revalidate: 3600 }
    );

    return projects.map(transformProject);
  } catch (error) {
    console.error('❌ Error fetching related projects:', error);
    return [];
  }
}

export async function getProjectsStats() {
  try {
    const query = `{
      "total": count(*[_type == "project" && !(_id in path("drafts.**"))]),
      "featured": count(*[_type == "project" && featured == true]),
      "categories": count(*[_type == "category"]),
      "byCategory": *[_type == "category"] {
        "name": title,
        "count": count(*[_type == "project" && references(^._id)])
      }
    }`;

    const stats = await sanityFetch(query, {}, {
      cache: 'force-cache',
      revalidate: 3600,
    });

    return stats;
  } catch (error) {
    console.error('❌ Error fetching stats:', error);
    return {
      total: 0,
      featured: 0,
      categories: 0,
      byCategory: [],
    };
  }
}

// ===== Export All =====
const projectsApi = {
  getAllProjects,
  getProjectBySlug,
  getFeaturedProjects,
  getProjectsByCategory,
  getProjectsByServiceSlug,
  searchProjects,
  getProjectsPaginated,
  getAllProjectSlugs,
  getRelatedProjects,
  getProjectsStats,
};

export default projectsApi;
