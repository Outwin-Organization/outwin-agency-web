import { type NextRequest, NextResponse } from "next/server";
import { sanityFetch, getServicesListQuery } from "@/lib/sanity";

const supportedLocales = new Set(["ar", "en"]);

export async function GET(request: NextRequest) {
    const requestedLocale = request.nextUrl.searchParams.get("locale") ?? "ar";
    const locale = supportedLocales.has(requestedLocale) ? requestedLocale : "ar";

    try {
        const services = await sanityFetch(getServicesListQuery, { locale }, { revalidate: 60 });
        return NextResponse.json(services ?? [], {
            headers: { "Cache-Control": "s-maxage=60, stale-while-revalidate=300" },
        });
    } catch {
        return NextResponse.json({ error: "Unable to load services" }, { status: 503 });
    }
}
