import { NextRequest, NextResponse } from 'next/server';

async function parseJsonBody<T extends Record<string, unknown>>(request: NextRequest): Promise<T | null> {
  const rawBody = await request.text();

  if (!rawBody.trim()) {
    return null;
  }

  try {
    return JSON.parse(rawBody) as T;
  } catch {
    return null;
  }
}

/**
 * API endpoint to set refresh token in httpOnly cookie
 * This endpoint is called from the client to securely store the refresh token
 */
export async function POST(request: NextRequest) {
  try {
    const body = await parseJsonBody<{ refreshToken?: string }>(request);

    if (!body) {
      return NextResponse.json(
        { error: 'Request body is required' },
        { status: 400 }
      );
    }

    const { refreshToken } = body;

    if (!refreshToken) {
      return NextResponse.json(
        { error: 'Refresh token is required' },
        { status: 400 }
      );
    }

    // Create response
    const response = NextResponse.json(
      { success: true, message: 'Refresh token set successfully' },
      { status: 200 }
    );

    // Set refresh token in httpOnly cookie
    // Refresh tokens typically have longer expiry (7-30 days)
    const refreshTokenExpiry = 7 * 24 * 60 * 60; // 7 days in seconds

    response.cookies.set('refresh-token', refreshToken, {
      httpOnly: true, // Prevents XSS attacks
      secure: process.env.NODE_ENV === 'production', // HTTPS only in production
      sameSite: 'strict', // CSRF protection
      maxAge: refreshTokenExpiry,
      path: '/', // Available for all routes
    });

    return response;
  } catch (error) {
    console.error('Error setting refresh token:', error);
    return NextResponse.json(
      { error: 'Failed to set refresh token' },
      { status: 500 }
    );
  }
}
