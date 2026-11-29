import { NextResponse } from 'next/server';

// admin.rents.ma is the rents.ma team's dashboard (super-admins only). This app started from the
// Minimals template, whose demo pages (home, components, product, post, payment...) were public.
// Only the dashboard and the sign-in page are reachable; everything else goes to the dashboard.
// Who may see the dashboard is checked by the AuthGuard (super-admin) and, for the data, by the
// Laravel API on every request.

// Real rents.ma admin pages. The template's demo pages inside /dashboard (banking, chat, product,
// order, invoice, post, store, review, customer, user...) are not reachable either.
const DASHBOARD_PAGES = ['articles', 'blog-setup', 'bookings', 'companies', 'customers', 'listings', 'payments', 'reviews', 'sellers', 'settings', 'activity', 'reports'];
const ALLOWED = [
  /^\/dashboard\/?$/,
  new RegExp(`^/dashboard/(${DASHBOARD_PAGES.join('|')})(/|$)`),
  /^\/auth\/jwt\/sign-in(\/|$)/,
  /^\/error(\/|$)/,
];

export function middleware(request) {
  const { pathname } = request.nextUrl;

  if (/^\/auth\/jwt\/sign-up(\/|$)/.test(pathname)) {
    const url = request.nextUrl.clone();
    url.pathname = '/auth/jwt/sign-in/';
    return NextResponse.redirect(url);
  }

  if (!ALLOWED.some((re) => re.test(pathname))) {
    const url = request.nextUrl.clone();
    url.pathname = '/dashboard/';
    url.search = '';
    return NextResponse.redirect(url);
  }

  const response = NextResponse.next();
  // Private dashboard: never in search engines
  response.headers.set('X-Robots-Tag', 'noindex, nofollow');
  return response;
}

export const config = {
  // Pages only (not Next.js files, images, fonts...)
  matcher: ['/((?!_next|api|favicon|logo|assets|fonts|.*\\.(?:png|jpe?g|svg|ico|webp|gif|woff2?|ttf|css|js|map|txt|xml)$).*)'],
};
