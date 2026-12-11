import { type NextRequest, NextResponse } from "next/server";
import { sanityFetch, getAllClientsQuery } from "@/lib/sanity";

const supportedLocales = new Set(["ar", "en"]);

interface RawCategory {
    _id?: string;
    title?: string | { ar?: string; en?: string };
    slug?: string | { current?: string };
}

interface RawClient {
    _id: string;
    name: string;
    website?: string;
    logo?: string;
    categories?: RawCategory[];
}

const CATEGORY_CANONICAL: Record<string, { ar: string; en: string }> = {
    // Corporates / Companies
    corporate: { ar: "شركات", en: "Corporates" },
    corporates: { ar: "شركات", en: "Corporates" },
    شركات: { ar: "شركات", en: "Corporates" },
    fmcg: { ar: "شركات", en: "Corporates" },
    energy: { ar: "شركات", en: "Corporates" },
    consulting: { ar: "شركات", en: "Corporates" },
    trading: { ar: "شركات", en: "Corporates" },
    manufacturing: { ar: "شركات", en: "Corporates" },

    // Restaurants / F&B
    restaurants: { ar: "مطاعم", en: "Restaurants" },
    restaurant: { ar: "مطاعم", en: "Restaurants" },
    مطاعم: { ar: "مطاعم", en: "Restaurants" },
    "f-b": { ar: "مطاعم", en: "Restaurants" },
    "f&b": { ar: "مطاعم", en: "Restaurants" },

    // Real Estates
    "real-estates": { ar: "عقارات", en: "Real Estates" },
    "real-estate": { ar: "عقارات", en: "Real Estates" },
    عقارات: { ar: "عقارات", en: "Real Estates" },
    construction: { ar: "عقارات", en: "Real Estates" },

    // Fashion & Retail
    "fashion-retail": { ar: "أزياء وتجزئة", en: "Fashion & Retail" },
    "fashion & retail": { ar: "أزياء وتجزئة", en: "Fashion & Retail" },
    "أزياء وتجزئة": { ar: "أزياء وتجزئة", en: "Fashion & Retail" },
    retail: { ar: "أزياء وتجزئة", en: "Fashion & Retail" },

    // Technology
    technology: { ar: "تكنولوجيا", en: "Technology" },
    tech: { ar: "تكنولوجيا", en: "Technology" },
    تكنولوجيا: { ar: "تكنولوجيا", en: "Technology" },
    fintech: { ar: "تكنولوجيا", en: "Technology" },

    // Healthcare
    healthcare: { ar: "رعاية صحية", en: "Healthcare" },
    "رعاية صحية": { ar: "رعاية صحية", en: "Healthcare" },

    // Education
    education: { ar: "تعليم", en: "Education" },
    تعليم: { ar: "تعليم", en: "Education" },
};

function normalizeCategoryTitle(cat: RawCategory, locale: "ar" | "en"): string {
    const rawTitle = typeof cat.title === "string" ? cat.title : (cat.title?.[locale] || cat.title?.ar || cat.title?.en || "");
    const rawSlug = typeof cat.slug === "string" ? cat.slug : (cat.slug?.current || "");

    const key = (rawSlug || rawTitle).trim().toLowerCase();
    const canonical = CATEGORY_CANONICAL[key] || CATEGORY_CANONICAL[rawTitle.trim().toLowerCase()];

    if (canonical) {
        return canonical[locale];
    }

    return rawTitle;
}

export async function GET(request: NextRequest) {
    const requestedLocale = request.nextUrl.searchParams.get("locale") ?? "ar";
    const locale = (supportedLocales.has(requestedLocale) ? requestedLocale : "ar") as "ar" | "en";

    try {
        const rawClients = (await sanityFetch(getAllClientsQuery, { locale }, { revalidate: 60 })) as RawClient[] | null;
        const clients = (rawClients ?? []).map((client) => ({
            ...client,
            categories: (client.categories ?? []).map((category) => ({
                ...category,
                title: normalizeCategoryTitle(category, locale),
            })),
        }));

        return NextResponse.json(clients, {
            headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=300" },
        });
    } catch (err) {
        console.error("[/api/clients] Failed to fetch clients from Sanity:", err);
        return NextResponse.json({ error: "Unable to load clients" }, { status: 503 });
    }
}
