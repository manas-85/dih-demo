import { NextRequest, NextResponse } from 'next/server';
import { jwtVerify } from 'jose';

// Public routes that don't require authentication
const publicRoutes = [
  '/',
  '/auth/login',
  '/auth/register',
  '/auth/forgot-password',
  '/auth/verify',
  '/api/auth/login',
  '/api/auth/register',
  '/api/auth/forgot-password',
  '/api/auth/reset-password',
  '/api/auth/set-refresh-token',
  '/api/auth/clear-refresh-token',
  '/api/auth/get-refresh-token',
];

// Routes that require authentication
const protectedRoutes = ['/dashboard', '/users', '/settings', '/reports'];

// API routes that require authentication
const protectedApiRoutes = ['/api/users', '/api/dashboard', '/api/reports', '/api/analytics'];

export default async function proxy(request: NextRequest) {
  const { pathname } = request.nextUrl;
  const token = request.cookies.get('auth-token')?.value || request.headers.get('authorization')?.replace('Bearer ', '');

  // Skip proxy for static files and Next.js internals
  if (pathname.startsWith('/_next/') || pathname.startsWith('/api/_') || pathname.includes('.') || pathname === '/favicon.ico') {
    return NextResponse.next();
  }

  // Check if route is public
  const isPublicRoute = publicRoutes.some(route => pathname === route || pathname.startsWith(`${route}/`));

  // Check if route is protected
  const isProtectedRoute = protectedRoutes.some(route => pathname.startsWith(route));

  const isProtectedApiRoute = protectedApiRoutes.some(route => pathname.startsWith(route));

  // If it's a public route, allow access
  if (isPublicRoute && !token) {
    return NextResponse.next();
  }

  // If user has token and is trying to access auth pages, redirect to dashboard
  // Exception: allow /auth/verify even with token (for account verification)
  if (token && pathname.startsWith('/auth/') && !pathname.startsWith('/auth/verify')) {
    return NextResponse.redirect(new URL('/dashboard', request.url));
  }

  // For protected routes, verify token
  if (isProtectedRoute || isProtectedApiRoute) {
    if (!token) {
      // For API routes, return 401
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Authentication required' }, { status: 401 });
      }
      // For page routes, redirect to login
      return NextResponse.redirect(new URL('/auth/login', request.url));
    }

    try {
      // Verify JWT token
      const secret = new TextEncoder().encode(process.env.JWT_SECRET || 'fallback-secret-key');

      await jwtVerify(token, secret);

      // Token is valid, continue
      const response = NextResponse.next();

      // Add security headers
      response.headers.set('X-Frame-Options', 'DENY');
      response.headers.set('X-Content-Type-Options', 'nosniff');
      response.headers.set('Referrer-Policy', 'strict-origin-when-cross-origin');
      response.headers.set('X-XSS-Protection', '1; mode=block');

      // Add CSRF token header for API requests
      if (pathname.startsWith('/api/')) {
        response.headers.set('X-CSRF-Token', generateCSRFToken());
      }

      return response;
    } catch (error) {
      console.error('Token verification failed:', error);

      // Token is invalid
      if (pathname.startsWith('/api/')) {
        return NextResponse.json({ error: 'Invalid token' }, { status: 401 });
      }

      // Clear invalid token and redirect to login
      const response = NextResponse.redirect(new URL('/auth/login', request.url));
      response.cookies.delete('auth-token');
      return response;
    }
  }

  // Rate limiting for API routes
  if (pathname.startsWith('/api/')) {
    const rateLimitResponse = await handleRateLimit(request);
    if (rateLimitResponse) {
      return rateLimitResponse;
    }
  }

  return NextResponse.next();
}

// Simple in-memory rate limiting (use Redis in production)
const rateLimitMap = new Map<string, { count: number; resetTime: number }>();

async function handleRateLimit(request: NextRequest): Promise<NextResponse | null> {
  const ip = request.headers.get('x-forwarded-for') || request.headers.get('x-real-ip') || 'anonymous';
  const now = Date.now();
  const windowMs = 15 * 60 * 1000; // 15 minutes
  const maxRequests = 100; // 100 requests per window

  const clientData = rateLimitMap.get(ip);

  if (!clientData || now > clientData.resetTime) {
    rateLimitMap.set(ip, { count: 1, resetTime: now + windowMs });
    return null;
  }

  if (clientData.count >= maxRequests) {
    return NextResponse.json(
      { error: 'Too many requests' },
      {
        status: 429,
        headers: {
          'X-RateLimit-Limit': maxRequests.toString(),
          'X-RateLimit-Remaining': '0',
          'X-RateLimit-Reset': Math.ceil(clientData.resetTime / 1000).toString(),
        },
      }
    );
  }

  clientData.count++;
  return null;
}

function generateCSRFToken(): string {
  return Math.random().toString(36).substring(2) + Date.now().toString(36);
}

export const config = {
  matcher: [
    /*
     * Match all request paths except for the ones starting with:
     * - _next/static (static files)
     * - _next/image (image optimization files)
     * - favicon.ico (favicon file)
     * - public folder files
     */
    '/((?!_next/static|_next/image|favicon.ico|public|images|icons).*)',
  ],
};


