import { NextRequest, NextResponse } from 'next/server';

/**
 * API Route for logging client-side errors
 * This endpoint receives error data from the client and logs it using our error handler
 */

// Import the error handler (we'll need to create a TypeScript version)
// For now, we'll use a simple logging approach
export async function POST(request: NextRequest) {
  try {
    const body = await request.json();
    const { error, context, level = 'error', timestamp } = body;

    if (!error) {
      return NextResponse.json(
        { error: 'Error data is required' },
        { status: 400 }
      );
    }

    // Create a structured error log entry
    const errorLog = {
      timestamp: timestamp || new Date().toISOString(),
      level,
      error: {
        name: error.name,
        message: error.message,
        stack: error.stack
      },
      context: {
        ...context,
        clientSide: true,
        url: request.url,
        method: request.method,
        userAgent: request.headers.get('user-agent'),
        ip: request.ip || request.headers.get('x-forwarded-for') || 'unknown'
      },
      request: {
        url: request.url,
        method: request.method,
        headers: Object.fromEntries(request.headers.entries())
      }
    };

    // Log to console for now (in production, this would go to our error handler)
    console.error('Client-side error logged:', JSON.stringify(errorLog, null, 2));

    // In a real implementation, you would call the error handler here:
    // errorHandler.logError(errorObj, context, level);

    return NextResponse.json({ success: true });
  } catch (error) {
    console.error('Error in log-error API route:', error);
    return NextResponse.json(
      { error: 'Failed to log error' },
      { status: 500 }
    );
  }
}
