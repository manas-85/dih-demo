import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const refreshToken = request.cookies.get('refresh-token')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { success: false, message: 'No refresh token cookie found' },
        { status: 401 }
      );
    }

    const baseUrl = process.env.NEXT_PUBLIC_API_URL || 'http://localhost:8000';
    const headers: Record<string, string> = { 'Content-Type': 'application/json' };

    const tenantId = request.cookies.get('X-Tenant-Id')?.value
      || request.headers.get('X-Tenant-Id');
    if (tenantId) {
      headers['X-Tenant-Id'] = tenantId;
    }

    let backendRes: Response;
    try {
      backendRes = await fetch(`${baseUrl}/api/v1/auth/refresh-token`, {
        method: 'POST',
        headers,
        body: JSON.stringify({ refreshToken }),
      });
    } catch (error) {
      console.error('Backend refresh unreachable:', error);
      return NextResponse.json(
        { success: false, message: 'Auth service unavailable' },
        { status: 503 }
      );
    }

    if (!backendRes.ok) {
      // Normalize backend 404/401 to 401 so the client treats this as an auth failure,
      // not a missing Next.js route.
      const status = backendRes.status === 404 || backendRes.status === 401 ? 401 : backendRes.status;
      return NextResponse.json(
        { success: false, message: 'Backend refresh failed' },
        { status }
      );
    }

    const data = await backendRes.json();

    if (!data?.accessToken) {
      return NextResponse.json(
        { success: false, message: 'No access token in refresh response' },
        { status: 502 }
      );
    }

    const response = NextResponse.json({
      success: true,
      accessToken: data.accessToken,
      expiresAt: data.expiresAt,
    });

    const newRefreshToken = data.refreshToken || refreshToken;
    const refreshTokenExpiry = 7 * 24 * 60 * 60;

    response.cookies.set('refresh-token', newRefreshToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: refreshTokenExpiry,
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Error in refresh-session:', error);
    return NextResponse.json(
      { success: false, message: 'Internal server error' },
      { status: 500 }
    );
  }
}
