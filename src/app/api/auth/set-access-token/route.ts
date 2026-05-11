import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { accessToken, tenantId } = body;

    if (!accessToken) {
      return NextResponse.json(
        { error: 'Access token is required' },
        { status: 400 }
      );
    }

    const response = NextResponse.json(
      { success: true, message: 'Access token set successfully' },
      { status: 200 }
    );

    const accessTokenExpiry = 15 * 60; // 15 minutes in seconds

    response.cookies.set('access-token', accessToken, {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: accessTokenExpiry,
      path: '/',
    });

    if (tenantId) {
      response.cookies.set('x-tenant-id', tenantId, {
        httpOnly: true,
        secure: process.env.NODE_ENV === 'production',
        sameSite: 'strict',
        maxAge: accessTokenExpiry,
        path: '/',
      });
    }

    return response;
  } catch (error) {
    console.error('Error setting access token:', error);
    return NextResponse.json(
      { error: 'Failed to set access token' },
      { status: 500 }
    );
  }
}
