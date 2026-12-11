import Image from 'next/image';
import { Link } from '@/i18n/routing';
import { Container } from '@/shared/components';
import { getAllBlogPosts } from '@/features/blog';
import TopHero from '@/components/common/top-hero';
import { getTranslations } from 'next-intl/server';

interface BlogPost {
  _id?: string;
  slug: string;
  title: string;
  summary?: string;
  image?: string;
  category?: string;
  readTime?: string;
}

export async function generateMetadata({
  params,
}: {
  params: Promise<{ locale: string }>;
}) {
  const { locale } = await params;
  const t = await getTranslations({ locale: locale === 'ar' ? 'ar' : 'en', namespace: 'BlogsPage' });
  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || 'https://outwin.com';

  return {
    title: locale === 'ar' ? `${t('title')} | مدونة Outwin` : `${t('title')} | Outwin Blog`,
    description: t('description'),
    alternates: {
      canonical: `${siteUrl}/${locale}/blogs`,
      languages: {
        ar: `${siteUrl}/ar/blogs`,
        en: `${siteUrl}/en/blogs`,
      },
    },
    openGraph: {
      title: locale === 'ar' ? `${t('title')} | مدونة Outwin` : `${t('title')} | Outwin Blog`,
      description: t('description'),
      url: `${siteUrl}/${locale}/blogs`,
      type: 'website',
      images: [
        {
          url: '/Blogs Cover/Digital-Marketing.png',
          width: 1200,
          height: 630,
          alt: locale === 'ar' ? 'مدونة Outwin' : 'Outwin Blog',
        },
      ],
    },
  };
}

function BlogImage({ post, priority = false }: { post: BlogPost; priority?: boolean }) {
  return (
    <div className="relative aspect-[16/10] overflow-hidden border border-[#45B7BA]/25 bg-[#03141f]">
      {post.image ? (
        <Image
          src={post.image}
          alt={post.title}
          fill
          priority={priority}
          className="object-cover"
        />
      ) : null}
    </div>
  );
}

function BlogCard({ post, featured = false, locale }: { post: BlogPost; featured?: boolean; locale: string }) {
  return (
    <article
      className={`overflow-hidden rounded-2xl border border-[#45B7BA]/25 bg-[#0b253b] shadow-[0_24px_70px_rgba(0,0,0,0.7)] ${featured ? 'p-6 sm:p-8' : 'flex flex-col h-full'
        }`}
    >
      {!featured && <BlogImage post={post} />}
      <div className={featured ? '' : 'flex flex-1 flex-col p-5'}>
        <h2
          className={`${featured ? 'text-xl sm:text-2xl md:text-3xl' : 'text-base md:text-lg'
            } mb-3 font-bold leading-tight`}
        >
          {post.title}
        </h2>
        <p className="mb-5 flex-1 text-sm leading-relaxed text-white/75">
          {post.summary}
        </p>
        <div className="flex items-center justify-between text-xs text-white/60">
          <span>
            {post.category} · {post.readTime}
          </span>
          <Link
            href={`/blogs/${post.slug}`}
            className="font-semibold text-[#45B7BA] hover:text-white transition-colors"
          >
            {locale === 'ar' ? 'اقرأ المقال' : 'READ FULL BLOG'} ↗
          </Link>
        </div>
      </div>
    </article>
  );
}

export default async function BlogsPage({ params }: { params: Promise<{ locale: string }> }) {
  const { locale } = await params;
  const posts = await getAllBlogPosts(locale);
  const [featured, ...others] = posts;
  const t = await getTranslations({ locale: locale === 'ar' ? 'ar' : 'en', namespace: 'BlogsPage' });

  return (
    <Container>
      <div className="mb-12 grid grid-cols-1 items-stretch gap-6 lg:grid-cols-12">
        <div
          className="flex lg:col-span-7 animate-in fade-in-0 slide-in-from-bottom-8 duration-700 fill-mode-backwards"
          style={{ animationDelay: '0ms' }}
        >
          <TopHero
            title={locale === 'ar' ? 'مدونتنا' : 'OUR BLOGS'}
            description={t("description")}
            className="w-full h-full flex flex-col justify-center rounded-2xl border border-[#45B7BA]/25 bg-[#0b253b]/80 p-6 sm:p-10 backdrop-blur-md"
          />
        </div>

        <div
          className="relative min-h-[260px] w-full overflow-hidden rounded-2xl border border-[#45B7BA]/25 bg-[#03141f] shadow-2xl lg:col-span-5 animate-in fade-in-0 slide-in-from-bottom-8 duration-700 fill-mode-backwards"
          style={{ animationDelay: '150ms' }}
        >
          <Image
            src="/Blogs Cover/Digital-Marketing.png"
            alt="blogs page hero image"
            fill
            priority
            className="object-cover transition-transform duration-500 hover:scale-105"
          />
          <div className="absolute inset-0 bg-gradient-to-t from-[#0b253b]/80 via-transparent to-transparent pointer-events-none" />
        </div>
      </div>

      {!featured ? (
        <p className="py-20 text-center text-white/70">
          {locale === 'ar' ? 'لا توجد مقالات منشورة بعد.' : 'No published articles yet.'}
        </p>
      ) : (
        <>
          <div
            className="mb-14 hidden grid-cols-1 gap-6 lg:grid-cols-[minmax(0,1.1fr)_minmax(0,1.4fr)] animate-in fade-in-0 slide-in-from-bottom-8 duration-700 fill-mode-backwards"
            style={{ animationDelay: '300ms' }}
          >
            <BlogImage post={featured} priority />
            <BlogCard post={featured} featured locale={locale} />
          </div>

          <div className="mb-16 grid grid-cols-1 gap-6 md:grid-cols-3">
            {others.map((post, index) => {
              const cardDelay = 300 + index * 120;

              return (
                <div
                  key={post._id || post.slug}
                  style={{ animationDelay: `${cardDelay}ms` }}
                  className="animate-in fade-in-0 slide-in-from-bottom-8 duration-700 fill-mode-backwards"
                >
                  <BlogCard post={post} locale={locale} />
                </div>
              );
            })}
          </div>
        </>
      )}
    </Container>
  );
}
