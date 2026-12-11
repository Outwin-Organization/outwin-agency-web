import { notFound } from "next/navigation";
import {
  getAllProjectSlugs,
  getProjectBySlug,
  getRelatedProjects,
} from "@/features/projects/api/projects";
import { ProjectDetailView } from "@/features/projects/components";
import ErrorBoundary from "@/shared/components/ui/ErrorBoundary";

// ISR: Revalidate every 60 seconds
export const revalidate = 60;

// Generate static params for all projects
export async function generateStaticParams() {
  const slugs = await getAllProjectSlugs();
  return slugs.map((slug) => ({ slug }));
}

function normalizeProject(project) {
  if (!project) return null;

  return {
    ...project,
    imageUrl: project.imageUrl || project.mainImage?.url,
    gallery: (project.gallery || [])
      .map((image) => typeof image === "string" ? image : image?.url)
      .filter(Boolean),
    category: typeof project.category === "string"
      ? project.category
      : project.category?.title,
  };
}

async function loadProject(slug, locale) {
  try {
    return normalizeProject(await getProjectBySlug(slug, { locale }));
  } catch (error) {
    if (error?.statusCode === 404) return null;
    throw error;
  }
}

// Generate dynamic metadata for SEO
export async function generateMetadata({ params }) {
  const { slug, locale } = await params;
  const project = await loadProject(slug, locale);

  const siteUrl = process.env.NEXT_PUBLIC_SITE_URL || "https://outwin.com";

  if (!project) {
    return {
      title: "Project Not Found | Outwin",
      description: "The requested project could not be found.",
    };
  }

  const title = project.seo?.metaTitle || `${project.title} | Outwin Projects`;
  const description = project.seo?.metaDescription || project.excerpt || project.description?.slice(0, 160);
  const ogImage = project.seo?.ogImage?.asset?.url || project.imageUrl || `${siteUrl}/og-image.jpg`;

  return {
    title,
    description,
    keywords: project.technologies?.join(", ") || "digital marketing, branding, web development",

    openGraph: {
      title,
      description,
      url: `${siteUrl}/projects/${project.slug}`,
      siteName: "Outwin",
      images: [
        {
          url: ogImage,
          width: 1200,
          height: 630,
          alt: project.title,
        },
      ],
      type: "article",
      publishedTime: project.publishedAt,
    },

    twitter: {
      card: "summary_large_image",
      title,
      description,
      images: [ogImage],
    },

    alternates: {
      canonical: `${siteUrl}/projects/${project.slug}`,
    },
  };
}

export default async function ProjectPage({ params }) {
  const { slug, locale } = await params;
  const project = await loadProject(slug, locale);

  // Return 404 if project not found
  if (!project) {
    notFound();
  }

  // Get related projects
  const relatedProjects = (await getRelatedProjects(project.slug, 3, locale)).map((related) => ({
    ...related,
    slug: typeof related.slug === "string" ? related.slug : related.slug?.current,
    image: related.image || related.imageUrl || related.mainImage?.url,
    category: typeof related.category === "string"
      ? related.category
      : related.category?.title,
  }));

  // JSON-LD Structured Data for SEO
  const jsonLd = {
    "@context": "https://schema.org",
    "@type": "CreativeWork",
    name: project.title,
    description: project.description,
    image: project.imageUrl,
    author: {
      "@type": "Organization",
      name: "Outwin",
    },
    datePublished: project.publishedAt,
    provider: {
      "@type": "Organization",
      name: "Outwin",
      url: process.env.NEXT_PUBLIC_SITE_URL || "https://outwin.com",
    },
  };

  return (
    <>
      {/* JSON-LD Structured Data */}
      <script
        type="application/ld+json"
        dangerouslySetInnerHTML={{ __html: JSON.stringify(jsonLd) }}
      />

      <main className="min-h-screen bg-black">
        <ErrorBoundary>
          <ProjectDetailView project={project} relatedProjects={relatedProjects} />
        </ErrorBoundary>
      </main>
    </>
  );
}
