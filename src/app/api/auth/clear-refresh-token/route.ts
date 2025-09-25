import { NextRequest, NextResponse } from 'next/server';

/**
 * API endpoint to clear refresh token from httpOnly cookie
 * This endpoint is called when logging out or when refresh token is invalid
 */
export async function POST(request: NextRequest) {
  try {
    // Create response
    const response = NextResponse.json(
      { success: true, message: 'Refresh token cleared successfully' },
      { status: 200 }
    );

    // Clear refresh token cookie
    response.cookies.set('refresh-token', '', {
      httpOnly: true,
      secure: process.env.NODE_ENV === 'production',
      sameSite: 'strict',
      maxAge: 0, // Expire immediately
      path: '/',
    });

    return response;
  } catch (error) {
    console.error('Error clearing refresh token:', error);
    return NextResponse.json(
      { error: 'Failed to clear refresh token' },
      { status: 500 }
    );
  }
}
