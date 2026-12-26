import { updateSession } from "@/lib/supabase/middleware";
import { portfolioHost, portfolioPath } from "@/lib/site-path";
import { NextResponse } from "next/server";
import type { NextRequest } from "next/server";
import createMiddleware from "next-intl/middleware";
import { locales, defaultLocale } from "./i18n/config";
import { studioPath, studioPaths } from "./app/(studio)/_lib/locales";

const intlMiddleware = createMiddleware({
  locales,
  defaultLocale,
  localePrefix: "always",
});

const studioPages = new Set<string>(studioPaths);
const georgianStudioPages = new Map<string, string>(
  studioPaths.map((path) => [studioPath("ka", path), path === "/" ? "/studio-ka" : `/studio-ka${path}`]),
);

function redirectTo(request: NextRequest, pathname: string) {
  const url = request.nextUrl.clone();
  url.pathname = pathname;
  url.search = "";
  return NextResponse.redirect(url);
}

export async function middleware(request: NextRequest) {
  const { basePath, hostname, pathname } = request.nextUrl;
  const isPortfolioHost = !basePath && hostname === portfolioHost;
  // Edge middleware runs before Netlify redirects for matching routes.
  if (!basePath && hostname === `www.${portfolioHost}`) {
    const url = request.nextUrl.clone();
    url.hostname = portfolioHost;
    return NextResponse.redirect(url, 308);
  }

  // Keep the private Maja console and Meta callback outside the store's locale routing.
  if (pathname === "/maja" || pathname.startsWith("/maja/")) {
    const local = process.env.NODE_ENV === "development" && ["localhost", "127.0.0.1"].includes(hostname);
    if (!isPortfolioHost && !local) return new NextResponse(null, { status: 404 });
    return NextResponse.next();
  }

  if (isPortfolioHost && pathname === portfolioPath) return NextResponse.next();

  // Canonicalize public links at the edge without starting the Next.js server.
  if (isPortfolioHost && pathname.endsWith("/") && pathname.length > 1) {
    const canonical = pathname.slice(0, -1);
    if (studioPages.has(canonical) || georgianStudioPages.has(canonical)) {
      const url = request.nextUrl.clone();
      url.pathname = canonical;
      return NextResponse.redirect(url, 308);
    }
  }

  // /ka is also a store route. Only MadeBySeby can use the static studio copies.
  const georgianStudioPage = georgianStudioPages.get(pathname);
  if (georgianStudioPage && !isPortfolioHost) return NextResponse.next();
  if (isPortfolioHost && (studioPages.has(pathname) || georgianStudioPage)) {
    const url = request.nextUrl.clone();
    url.pathname = georgianStudioPage ?? pathname;
    // App Router fetches and server actions must keep their original Next.js responses.
    if (
      process.env.STUDIO_STATIC_HTML === "1" &&
      (request.method === "GET" || request.method === "HEAD") &&
      request.headers.get("accept")?.includes("text/html") &&
      !request.headers.has("rsc") && !request.headers.has("next-action")
    ) {
      url.pathname = `/studio-pages${url.pathname === "/" ? "/index" : url.pathname}.html`;
      return NextResponse.rewrite(url);
    }
    return georgianStudioPage ? NextResponse.rewrite(url) : NextResponse.next();
  }

  if (isPortfolioHost && /^\/studio-ka(?:\/|$)/.test(pathname)) {
    return redirectTo(request, pathname.replace(/^\/studio-ka/, "/ka"));
  }

  // The Netlify proxy doesn't run the target deploy's edge middleware.
  const mount = isPortfolioHost && pathname.startsWith(`${portfolioPath}/`) ? portfolioPath : "";
  const storePath = pathname.slice(mount.length);

  if (storePath === "/" && !mount) {
    return redirectTo(request, `/${defaultLocale}`);
  }

  const locale = storePath.split("/")[1] || defaultLocale;

  const isAdminRoute = storePath.startsWith(`/${locale}/dashboard`);
  const isProfileRoute = storePath.startsWith(`/${locale}/profile`);
  const isAuthRoute =
    storePath.startsWith(`/${locale}/login`) ||
    storePath.startsWith(`/${locale}/signup`);

  // Public pages need no server-side auth; the browser client keeps the session fresh.
  if (!isAdminRoute && !isProfileRoute && !isAuthRoute) {
    return mount ? NextResponse.next() : intlMiddleware(request);
  }

  const { userId, getRole, supabaseResponse } = await updateSession(request);

  if (isAuthRoute && userId) {
    const redirectPath =
      (await getRole()) === "admin" ? `/${locale}/dashboard` : `/${locale}/profile`;
    return redirectTo(request, `${mount}${redirectPath}`);
  }

  if (isProfileRoute && !userId) {
    return redirectTo(request, `${mount}/${locale}/login`);
  }

  if (isAdminRoute && (await getRole()) !== "admin") {
    const redirectPath = userId ? `/${locale}/profile` : `/${locale}/login`;
    return redirectTo(request, `${mount}${redirectPath}`);
  }

  if (mount) return supabaseResponse;

  const intlResponse = intlMiddleware(request);

  if (intlResponse) {
    intlResponse.headers.forEach((value, key) => {
      supabaseResponse.headers.set(key, value);
    });
  }

  return supabaseResponse;
}

// Public localized pages (home, shop, product, contact) skip middleware entirely so the
// CDN can serve their cached HTML directly; only auth-gated pages and unprefixed paths run it.
export const config = {
  matcher: [
    "/",
    "/ka",
    "/ka/portfolio/:path*",
    "/ka/mafia/:path*",
    "/ka/skills",
    "/ka/about",
    "/(en|ka)/(dashboard|profile|login|signup)/:path*",
    "/((?!api|_next|favicon.ico|en(?:/|$)|ka(?:/|$)|.*\\..*).*)",
  ],
};
