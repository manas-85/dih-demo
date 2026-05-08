import { NextRequest, NextResponse } from 'next/server';

/**
 * API endpoint to get refresh token from httpOnly cookie
 * This endpoint is used by the token refresh service to get the refresh token
 */
export async function GET(request: NextRequest) {
  try {
    // Get refresh token from httpOnly cookie
    const refreshToken = request.cookies.get('refresh-token')?.value;

    if (!refreshToken) {
      return NextResponse.json(
        { success: false, refreshToken: null, message: 'No refresh token cookie found' },
        { status: 200 }
      );
    }

    return NextResponse.json(
      { 
        success: true, 
        refreshToken,
        message: 'Refresh token retrieved successfully' 
      },
      { status: 200 }
    );
  } catch (error) {
    console.error('Error getting refresh token:', error);
    return NextResponse.json(
      { error: 'Failed to get refresh token' },
      { status: 500 }
    );
  }
}
