import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { notFound } from 'next/navigation';
import { ContentRenderer } from '@/components/ui';
import { Container } from '@/shared/components';
import { getAllBlogSlugs, getBlogPostBySlug } from '@/features/blog';

export async function generateStaticParams() {
  return (await getAllBlogSlugs()).map((slug) => ({ slug }));
}

export async function generateMetadata({ params }) {
  const { slug, locale } = await params;
  try {
    const post = await getBlogPostBySlug(slug, locale);
    return {
      title: post.seo?.metaTitle || `${post.title} | Outwin Blog`,
      description: post.seo?.metaDescription || post.summary,
      openGraph: {
        title: post.title,
        description: post.summary,
        images: post.image ? [post.image] : [],
      },
    };
  } catch (error) {
    if (error?.statusCode === 404) return { title: 'Blog post | Outwin' };
    throw error;
  }
}

export default async function BlogPostPage({ params }) {
  const { slug, locale } = await params;
  let post;
  try {
    post = await getBlogPostBySlug(slug, locale);
  } catch (error) {
    if (error?.statusCode === 404) {
      notFound();
    }
    throw error;
  }

  return (
    <Container>
      <header className="mb-10 rounded-2xl border border-[#45B7BA]/25 bg-[#062131] p-6 shadow-[0_24px_70px_rgba(0,0,0,0.8)] sm:p-8">
        <h1 className="mb-4 text-2xl font-extrabold leading-tight sm:text-3xl md:text-5xl">
          {post.title}
        </h1>
        <p className="text-sm text-white/65">
          {post.author} · {post.date} · {post.readTime}
        </p>
      </header>

      {post.image && (
        <div className="relative mb-10 aspect-[16/9] overflow-hidden rounded-2xl border border-[#45B7BA]/20">
          <Image src={post.image} alt={post.title} fill priority className="object-cover" />
        </div>
      )}

      <article className="rounded-2xl border border-[#45B7BA]/25 bg-[#062131] p-6 text-sm leading-relaxed text-white/90 shadow-[0_24px_70px_rgba(0,0,0,0.8)] sm:p-8 md:text-base">
        <ContentRenderer value={post.body} />
      </article>

      <Link
        href="/blogs"
        className="mt-10 inline-flex font-semibold text-[#45B7BA] hover:text-white"
      >
        {locale === 'ar' ? 'العودة للمدونة' : '← Back to all blogs'}
      </Link>
    </Container>
  );
}
