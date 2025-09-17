import { NextRequest, NextResponse } from 'next/server';

export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { email } = body;

    if (!email) {
      return NextResponse.json(
        {
          success: false,
          message: 'Email address is required',
        },
        { status: 400 }
      );
    }

    // Basic email validation
    const emailRegex = /^[^\s@]+@[^\s@]+\.[^\s@]+$/;
    if (!emailRegex.test(email)) {
      return NextResponse.json(
        {
          success: false,
          message: 'Please enter a valid email address',
        },
        { status: 400 }
      );
    }

    // Dummy forgot password logic
    // In a real application, you would:
    // 1. Check if the email exists in your database
    // 2. Generate a secure reset token
    // 3. Store the token with expiration time
    // 4. Send the reset email with the token
    // 5. Log the request for security purposes

    // For demo purposes, we'll simulate different scenarios
    const isBlockedEmail = email.includes('blocked');
    const isServerError = email.includes('server-error');
    const isRateLimited = email.includes('rate-limit');

    if (isBlockedEmail) {
      return NextResponse.json(
        {
          success: false,
          message: 'This email address is blocked. Please contact support.',
        },
        { status: 403 }
      );
    }

    if (isRateLimited) {
      return NextResponse.json(
        {
          success: false,
          message: 'Too many reset requests. Please wait 15 minutes before trying again.',
        },
        { status: 429 }
      );
    }

    if (isServerError) {
      return NextResponse.json(
        {
          success: false,
          message: 'Unable to send reset email. Please try again later.',
        },
        { status: 500 }
      );
    }

    // Simulate successful email sending
    // In a real app, you would send an actual email here
    console.log(`Reset password email sent to: ${email}`);
    
    // Simulate different email scenarios for demo
    const mockResetData = {
      email: email,
      resetToken: 'dummy-reset-token-' + Date.now(),
      expiresAt: new Date(Date.now() + 15 * 60 * 1000).toISOString(), // 15 minutes from now
      messageId: 'msg_' + Math.random().toString(36).substr(2, 9),
    };

    return NextResponse.json({
      success: true,
      message: 'Password reset email sent successfully',
      data: mockResetData,
    });

  } catch (error) {
    console.error('Forgot password error:', error);
    
    return NextResponse.json(
      {
        success: false,
        message: 'Internal server error. Please try again later.',
      },
      { status: 500 }
    );
  }
}
