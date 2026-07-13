import { NextRequest, NextResponse } from 'next/server';

const AUTH_COOKIE = 'refresh-token';
const LOGIN_PATH = '/auth/login';
const DASHBOARD_PATH = '/dashboard';

const PUBLIC_PREFIXES = [
  '/auth/',
  '/auth-demo/',
  '/api/',
  '/_next/',
  '/errors/',
  '/components/',
];

const PUBLIC_EXACT = ['/', '/checkout', '/contact', '/pricing', '/forced-password-reset'];

function isPublicRoute(pathname: string): boolean {
  if (PUBLIC_EXACT.includes(pathname)) return true;
  return PUBLIC_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

const GUEST_ONLY_PREFIXES = ['/auth/login', '/auth/register', '/auth/forgot-password'];

function isGuestOnlyRoute(pathname: string): boolean {
  return GUEST_ONLY_PREFIXES.some((prefix) => pathname.startsWith(prefix));
}

export function middleware(request: NextRequest) {
  if (process.env.NEXT_PUBLIC_DEMO_MODE === 'true') {
    return NextResponse.next();
  }

  const { pathname } = request.nextUrl;
  const hasSession = request.cookies.has(AUTH_COOKIE);

  if (!isPublicRoute(pathname) && !hasSession) {
    const loginUrl = request.nextUrl.clone();
    loginUrl.pathname = LOGIN_PATH;
    loginUrl.searchParams.set('returnTo', pathname);
    return NextResponse.redirect(loginUrl);
  }

  if (hasSession && isGuestOnlyRoute(pathname)) {
    const dashboardUrl = request.nextUrl.clone();
    dashboardUrl.pathname = DASHBOARD_PATH;
    return NextResponse.redirect(dashboardUrl);
  }

  return NextResponse.next();
}

export const config = {
  matcher: [
    '/((?!_next/static|_next/image|favicon.ico|.*\\.(?:svg|png|jpg|jpeg|gif|webp|ico|css|js|woff2?|ttf|eot)).*)',
  ],
};
