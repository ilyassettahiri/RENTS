import { NextResponse } from 'next/server';

// Segments after these keep their case (store slugs, booking ids, tokens).
const KEEP_CASE_AFTER = new Set(['store', 'thank-you', 'auth', 'dashboard']);

// Root pages whose address is fixed (article slugs under /post keep their case).
const ROOT_PAGES = new Set(['faqs', 'contact-us', 'about', 'blog', 'privacy-policy', 'terms-of-service']);

// Lowercase letters, but leave percent-encodings (%C3%A8) untouched.
const lowerSegment = (segment) =>
  segment.replace(/%[0-9A-Fa-f]{2}|[A-Z]/g, (m) => (m.length === 3 ? m : m.toLowerCase()));

export function middleware(request) {
  const { pathname } = request.nextUrl;

  // 0. /en/Tamraght answered 200 with its own canonical, a duplicate of /en/tamraght for Google.
  //    Send city / section / category segments to their lowercase address (listing slugs untouched).
  const parts = pathname.split('/');
  const first = (parts[1] || '').toLowerCase();
  // Root pages with a fixed address: /About, /FAQS… answered 404 (only exact lowercase matched).
  if (ROOT_PAGES.has(first) && parts[1] !== first) {
    const url = request.nextUrl.clone();
    parts[1] = first;
    url.pathname = parts.join('/');
    return NextResponse.redirect(url, 308);
  }
  if (first === 'en' || first === 'fr') {
    const fixIndexes = [2];
    if (parts[2] && !KEEP_CASE_AFTER.has(parts[2].toLowerCase())) fixIndexes.push(3);
    // /FR/... and /En/... answered 404: the language prefix itself is lowercased too.
    let changed = parts[1] !== first;
    parts[1] = first;
    fixIndexes.forEach((i) => {
      if (parts[i]) {
        const lowered = lowerSegment(parts[i]);
        if (lowered !== parts[i]) {
          parts[i] = lowered;
          changed = true;
        }
      }
    });
    if (changed) {
      const url = request.nextUrl.clone();
      url.pathname = parts.join('/');
      return NextResponse.redirect(url, 308);
    }
  }

  // 1. Get the auth token from cookies
  const cookie = request.cookies.get('authToken');
  const token = cookie && typeof cookie === 'object' ? cookie.value : cookie;

  // 2. Strictly extract 'en' or 'fr' locale prefixes only
  const localeMatch = pathname.match(/^\/(en|fr)(\/|$)/);
  const locale = localeMatch ? localeMatch[1] : '';
  const localePrefix = locale ? `/${locale}` : '';

  // 3. Remove '/en' or '/fr' from the path to analyze the target route
  const cleanPath = pathname.replace(/^\/(en|fr)(\/|$)/, '/');

  // 4. Strict matching: must have 'en'/'fr' locale AND target '/dashboard'
  const isDashboardRoute = (locale === 'en' || locale === 'fr') && cleanPath.startsWith('/dashboard');
  const isAuthRoute = (locale === 'en' || locale === 'fr') && cleanPath.startsWith('/auth');

  // Rule A: Redirect unauthorized guests trying to access /en/dashboard/* or /fr/dashboard/*
  if (isDashboardRoute && !token) {
    const loginUrl = new URL(`${localePrefix}/auth/login`, request.url);
    loginUrl.searchParams.set('redirect', pathname); // Optional: remember where they were going
    return NextResponse.redirect(loginUrl);
  }

  // Rule B: Redirect logged-in users away from /en/auth/* or /fr/auth/* back to their dashboard
  if (isAuthRoute && token) {
    const dashboardUrl = new URL(`${localePrefix}`, request.url);
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

// MATCHING FILTER: Ignore asset requests so middleware only runs on actual page routes
export const config = {
  matcher: [
    /*
     * Match all request paths except for:
     * - api (API routes)
     * - _next (Next.js static files)
     * - Static asset extensions (.png, .jpg, .css, etc.)
     */
    '/((?!api|_next|[^?]*\\.(?:html|css|js|json|jpe?g|png|gif|svg|ico|woff2?|map)).*)',
  ],
};
