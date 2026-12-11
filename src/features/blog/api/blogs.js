import {
  createQueryParams,
  getBlogPostBySlugQuery,
  getBlogPostsListQuery,
  getAllBlogSlugsQuery,
  sanityFetch,
  SanityAPIError,
} from '@/lib/sanity';

function imageUrl(image) {
  return image?.asset?.url || image?.url || null;
}

function transformPost(post, locale) {
  if (!post) return null;

  return {
    ...post,
    image: post.imageUrl || imageUrl(post.mainImage),
    summary: post.excerpt || '',
    category: post.categories?.[0]?.title || '',
    readTime: locale === 'ar'
      ? `${Math.max(1, post.readingTime || 1)} دقيقة`
      : `${Math.max(1, post.readingTime || 1)} min`,
    author: post.authorName || post.author?.name || 'Outwin',
    date: post.publishedAt
      ? new Intl.DateTimeFormat(locale === 'ar' ? 'ar-EG' : 'en-US', { year: 'numeric', month: 'long', day: 'numeric' }).format(new Date(post.publishedAt))
      : '',
  };
}

export async function getAllBlogPosts(locale = 'ar') {
  const posts = await sanityFetch(
    getBlogPostsListQuery,
    createQueryParams({ locale }),
    { revalidate: 3600 },
  );
  return (posts || []).map((post) => transformPost(post, locale));
}

export async function getBlogPostBySlug(slug, locale = 'ar') {
  if (!slug) throw new SanityAPIError('Invalid blog slug', 400);

  const post = await sanityFetch(
    getBlogPostBySlugQuery,
    createQueryParams({ slug, locale }),
    { revalidate: 3600 },
  );
  if (!post) throw new SanityAPIError('Blog post not found', 404);
  return transformPost(post, locale);
}

export async function getAllBlogSlugs() {
  return (await sanityFetch(getAllBlogSlugsQuery, {}, { revalidate: 86400 })) || [];
}
