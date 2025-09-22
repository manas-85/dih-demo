import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { token } = body;

    if (!token) {
      return NextResponse.json(
        {
          success: false,
          message: 'Token is required',
        },
        { status: 400 }
      );
    }

    // Dummy JWT token verification logic
    // In a real application, you would:
    // 1. Verify the JWT signature
    // 2. Check token expiration
    // 3. Validate the token payload
    // 4. Check if the token has been used before (if applicable)

    // For demo purposes, we'll simulate different scenarios
    const isValidToken = token.length > 10; // Simple validation for demo
    const isExpiredToken = token.includes('expired');
    const isInvalidToken = token.includes('invalid');

    if (isInvalidToken) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid verification token',
        },
        { status: 400 }
      );
    }

    if (isExpiredToken) {
      return NextResponse.json(
        {
          success: false,
          message: 'Verification token has expired. Please request a new verification link.',
        },
        { status: 400 }
      );
    }

    if (!isValidToken) {
      return NextResponse.json(
        {
          success: false,
          message: 'Invalid token format',
        },
        { status: 400 }
      );
    }

    // Simulate successful verification
    // In a real app, you would extract user info from the JWT payload
    const mockUserData = {
      email: 'user@example.com',
      userId: '12345',
    };

    return NextResponse.json({
      success: true,
      message: 'Token verified successfully',
      data: mockUserData,
    });

  } catch (error) {
    console.error('Token verification error:', error);
    
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error during verification',
      },
      { status: 500 }
    );
  }
}
