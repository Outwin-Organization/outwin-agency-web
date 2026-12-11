import { createServerClient } from "@supabase/ssr";
import createMiddleware from "next-intl/middleware";
import { NextResponse, type NextRequest } from "next/server";
import { routing } from "./i18n/routing";
import { canAccessStudioDashboard, isStudioProtectedPath } from "@/lib/studio-admin/permissions";
import { securityHeaders, corsConfig } from "@/lib/utils/security/constants";

const handleI18nRouting = createMiddleware(routing);
const rateLimitMap = new Map<string, number[]>();

function secureResponse(request: NextRequest, response: NextResponse) {
  Object.entries(securityHeaders).forEach(([key, value]) => response.headers.set(key, value));
  if (process.env.NEXT_PUBLIC_SUPABASE_URL) {
    const supabaseUrl = new URL(process.env.NEXT_PUBLIC_SUPABASE_URL);
    const realtimeUrl = new URL(supabaseUrl);
    realtimeUrl.protocol = supabaseUrl.protocol === 'https:' ? 'wss:' : 'ws:';
    response.headers.set('Content-Security-Policy', securityHeaders['Content-Security-Policy']
      .replace("connect-src 'self'", `connect-src 'self' ${supabaseUrl.origin} ${realtimeUrl.origin}`));
  }
  if (!request.nextUrl.pathname.startsWith('/api/')) return response;
  const origin = request.headers.get('origin');
  if (origin && corsConfig.allowedOrigins.includes(origin)) {
    response.headers.set('Access-Control-Allow-Origin', origin);
    response.headers.set('Access-Control-Allow-Credentials', 'true');
  }
  if (request.method === 'OPTIONS') {
    const preflight = new NextResponse(null, { status: 204 });
    response.headers.forEach((value, key) => preflight.headers.set(key, value));
    preflight.headers.set('Access-Control-Allow-Methods', corsConfig.allowedMethods.join(','));
    preflight.headers.set('Access-Control-Allow-Headers', corsConfig.allowedHeaders.join(','));
    return preflight;
  }
  const ip = request.headers.get('x-forwarded-for')?.split(',')[0]?.trim() || 'unknown';
  const now = Date.now();
  const recent = (rateLimitMap.get(ip) ?? []).filter((timestamp) => now - timestamp < 60000);
  if (recent.length >= 100) {
    const limited = NextResponse.json({ error: 'Too many requests. Please try again later.' }, { status: 429 });
    response.headers.forEach((value, key) => {
      if (!key.startsWith('x-middleware')) limited.headers.set(key, value);
    });
    return limited;
  }
  recent.push(now);
  rateLimitMap.set(ip, recent);
  return response;
}

export default async function middleware(request: NextRequest) {
  const { pathname } = request.nextUrl;

  if (
    pathname.startsWith("/_next") ||
    pathname.startsWith("/favicon.ico")
  ) {
    return NextResponse.next();
  }

  if (request.headers.get('host')?.startsWith('www.')) {
    const url = request.nextUrl.clone();
    url.hostname = url.hostname.replace(/^www\./, '');
    return secureResponse(request, NextResponse.redirect(url, 301));
  }

  if (pathname === "/services" || pathname.startsWith("/services/")) {
    return NextResponse.redirect(
      new URL(`/${routing.defaultLocale}${pathname}`, request.url)
    );
  }

  // Studio and invoice routes live outside [locale]; marketing keeps next-intl routing.
  const routingResponse = () => /^\/(?:studio|invoices|api)(?:\/|$)/.test(pathname)
    ? NextResponse.next({ request })
    : handleI18nRouting(request);

  let response = routingResponse();
  const supabase = createServerClient(
    process.env.NEXT_PUBLIC_SUPABASE_URL!,
    process.env.NEXT_PUBLIC_SUPABASE_ANON_KEY!,
    {
      cookies: {
        getAll: () => request.cookies.getAll(),
        setAll(cookies) {
          const previousCookies = response.cookies.getAll();
          cookies.forEach(({ name, value }) => request.cookies.set(name, value));
          response = routingResponse();
          previousCookies.forEach((cookie) => response.cookies.set(cookie));
          cookies.forEach(({ name, value, options }) => response.cookies.set(name, value, options));
        },
      },
    }
  );

  const localeMatch = pathname.match(/^\/(ar|en)(?:\/|$)/);
  const locale = localeMatch ? localeMatch[1] : routing.defaultLocale;

  const { data: { user } } = await supabase.auth.getUser();
  if (!isStudioProtectedPath(pathname)) return secureResponse(request, response);
  if (!user) {
    const loginUrl = new URL(`/${locale}/login`, request.url);
    loginUrl.searchParams.set("next", request.nextUrl.pathname);
    const redirect = NextResponse.redirect(loginUrl);
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return secureResponse(request, redirect);
  }

  const { data: profile } = await supabase
    .from("profiles")
    .select("role")
    .eq("id", user.id)
    .maybeSingle();

  if (!profile || !canAccessStudioDashboard(profile.role)) {
    const redirect = NextResponse.redirect(new URL(`/${locale}/unauthorized`, request.url));
    response.cookies.getAll().forEach((cookie) => redirect.cookies.set(cookie));
    return secureResponse(request, redirect);
  }

  return secureResponse(request, response);
}

export const config = {
  matcher: [
    "/",
    "/(ar|en)/:path*",
    "/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|avif|ico|otf|ttf|woff2?|eot)$).*)",
  ],
  runtime: 'nodejs',
};
