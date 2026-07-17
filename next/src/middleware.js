import { NextResponse } from 'next/server';

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // 1. Next.js reads the 'authToken' cookie directly from request headers
  const token = request.cookies.get('authToken')?.value;

  // 2. Extract locale prefix dynamically (handles /en, /fr, /ar etc.)
  const localeMatch = pathname.match(/^\/([a-z]{2})(\/|$)/);
  const locale = localeMatch ? localeMatch[1] : '';
  const localePrefix = locale ? `/${locale}` : '';

  // 3. Create a clean path without the locale prefix (e.g., /en/dashboard -> /dashboard)
  const cleanPath = pathname.replace(/^\/[a-z]{2}(\/|$)/, '/');

  // Define which route trees are protected and which are auth-specific
  const isDashboardRoute = cleanPath.startsWith('/dashboard') || cleanPath.startsWith('/seller');
  const isAuthRoute = cleanPath.startsWith('/auth');

  // Rule A: Trying to access private dashboard pages without being logged in
  if (isDashboardRoute && !token) {
    const loginUrl = new URL(`${localePrefix}/auth/login`, request.url);
    return NextResponse.redirect(loginUrl);
  }

  // Rule B: Already logged in, but trying to go back to login/register pages
  if (isAuthRoute && token) {
    const dashboardUrl = new URL(`${localePrefix}/dashboard`, request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

// MATCHING FILTER: Optimizes performance so middleware only runs on page routes
export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - api (API routes)
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico, images, and public assets
     */
    '/((?!api|_next/static|_next/image|favicon.ico|images|assets|uploads).*)',
  ],
};
